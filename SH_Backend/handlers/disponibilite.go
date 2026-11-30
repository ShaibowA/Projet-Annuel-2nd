package handlers

import (
	"encoding/json"
	"example/SH_Backend/config"
	"example/SH_Backend/models"
	"net/http"
	"strings"
	"time"
)

func DisponibiliteHandler(w http.ResponseWriter, r *http.Request) {

	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	userID := r.Context().Value("user_id").(int)

	if r.Method == http.MethodGet {

		rows, err := config.DB.Query(`
			SELECT id, prestataire_id, date_debut, date_fin, est_disponible
			FROM disponibilite
			WHERE prestataire_id = $1
			ORDER BY date_debut ASC
		`, userID)

		if err != nil {

			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la récupération des disponibilités",
			})
			return
		}
		defer rows.Close()

		var disponibilites []models.Disponibilite

		for rows.Next() {
			var d models.Disponibilite
			err := rows.Scan(&d.ID, &d.PrestataireID, &d.DateDebut, &d.DateFin, &d.EstDisponible)
			if err != nil {
				continue
			}
			disponibilites = append(disponibilites, d)
		}

		respondJSON(w, http.StatusOK, disponibilites)
		return
	}

	if r.Method == http.MethodPost {

		var req models.CreateDisponibiliteRequest
		err := json.NewDecoder(r.Body).Decode(&req)

		if err != nil {
			respondJSON(w, http.StatusBadRequest, map[string]string{
				"error": "Données JSON pas valide",
			})
			return
		}

		if req.DateDebut == "" || req.DateFin == "" {
			respondJSON(w, http.StatusBadRequest, map[string]string{
				"error": "Les dates de début et de fin sont obligatoires",
			})
			return
		}

		dateDebut, err := time.Parse("2006-01-02 15:04:05", req.DateDebut)
		if err != nil {
			respondJSON(w, http.StatusBadRequest, map[string]string{
				"error": "Format de date_debut invalide",
			})
			return
		}

		dateFin, err := time.Parse("2006-01-02 15:04:05", req.DateFin)
		if err != nil {
			respondJSON(w, http.StatusBadRequest, map[string]string{
				"error": "Format de date_fin invalide",
			})
			return
		}

		if dateDebut.Before(time.Now()) {
			respondJSON(w, http.StatusBadRequest, map[string]string{
				"error": "Impossible de créer un créneau dans le passé",
			})
			return
		}

		if dateFin.Before(dateDebut) {
			respondJSON(w, http.StatusBadRequest, map[string]string{
				"error": "La date de fin doit être après la date de début",
			})
			return
		}

		var chevauchement int
		err = config.DB.QueryRow(`
			SELECT COUNT(*)
			FROM disponibilite
			WHERE prestataire_id = $1
			  AND (
			    (date_debut <= $2 AND date_fin >= $2)
			    OR (date_debut <= $3 AND date_fin >= $3)
			    OR (date_debut >= $2 AND date_fin <= $3)
			  )
		`, userID, req.DateDebut, req.DateFin).Scan(&chevauchement)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la vérification des chevauchements",
			})
			return
		}

		if chevauchement > 0 {
			respondJSON(w, http.StatusBadRequest, map[string]string{
				"error": "Ce créneau chevauche un créneau existant",
			})
			return
		}

		var newID int
		err = config.DB.QueryRow(`
			INSERT INTO disponibilite (prestataire_id, date_debut, date_fin, est_disponible)
			VALUES ($1, $2, $3, true)
			RETURNING id
		`, userID, req.DateDebut, req.DateFin).Scan(&newID)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la création de la disponibilité",
			})
			return
		}

		respondJSON(w, http.StatusCreated, map[string]interface{}{
			"message": "Disponibilité créée avec succès",
			"id":      newID,
		})
		return
	}

	respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
		"error": "Méthode non autorisée",
	})
}

func DisponibiliteByIDHandler(w http.ResponseWriter, r *http.Request) {

	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "DELETE, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	userID := r.Context().Value("user_id").(int)

	if r.Method == http.MethodDelete {

		pathParts := strings.Split(r.URL.Path, "/")
		id := pathParts[len(pathParts)-1]

		var prestataireID int
		err := config.DB.QueryRow(`
			SELECT prestataire_id
			FROM disponibilite
			WHERE id = $1
		`, id).Scan(&prestataireID)

		if err != nil {
			respondJSON(w, http.StatusNotFound, map[string]string{
				"error": "Disponibilité introuvable",
			})
			return
		}

		if prestataireID != userID {
			respondJSON(w, http.StatusForbidden, map[string]string{
				"error": "Vous ne pouvez pas supprimer cette disponibilité",
			})
			return
		}

		var interventionConfirmee int
		err = config.DB.QueryRow(`
			SELECT COUNT(*)
			FROM intervention
			WHERE prestataire_id = $1
			  AND statut = 'confirmee'
			  AND date_intervention::timestamp >= (SELECT date_debut FROM disponibilite WHERE id = $2)
			  AND date_intervention::timestamp <= (SELECT date_fin FROM disponibilite WHERE id = $2)
		`, userID, id).Scan(&interventionConfirmee)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la vérification des interventions",
			})
			return
		}

		if interventionConfirmee > 0 {
			respondJSON(w, http.StatusBadRequest, map[string]string{
				"error": "Impossible de supprimer, une intervention est confirmée sur ce créneau",
			})
			return
		}

		_, err = config.DB.Exec(`DELETE FROM disponibilite WHERE id = $1`, id)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la suppression",
			})
			return
		}

		respondJSON(w, http.StatusOK, map[string]string{
			"message": "Disponibilité supprimée avec succès",
		})
		return
	}

	respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
		"error": "Méthode non autorisée",
	})
}
