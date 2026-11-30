package handlers

import (
	"database/sql"
	"example/SH_Backend/config"
	"net/http"
	"strings"
)

func DevisAdherentHandler(w http.ResponseWriter, r *http.Request) {

	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	userID := r.Context().Value("user_id").(int)

	if r.Method == http.MethodGet {

		rows, err := config.DB.Query(`
			SELECT d.id, d.numero_devis, d.reservation_id, d.prestataire_id,
			       d.montant, d.description, d.statut,
			       COALESCE(d.date_creation::text, ''), d.validite_jours,
			       COALESCE(d.pdf_url, ''),
			       p.nom || ' ' || p.prenom AS nom_prestataire,
			       pr.nom AS nom_prestation,
			       COALESCE(r.date_prevu::text, ''),
			       pr.duree
			FROM devis d
			JOIN prestataire p ON d.prestataire_id = p.id
			JOIN reservation r ON d.reservation_id = r.id
			JOIN prestation pr ON r.id_prestation = pr.id
			WHERE d.adherent_id = $1
			ORDER BY d.date_creation DESC
		`, userID)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la récupération des devis",
			})
			return
		}
		defer rows.Close()

		var devisList []map[string]interface{}

		for rows.Next() {
			var id, reservationID, prestataireID, validiteJours, duree int
			var numeroDevis, description, statut, dateCreation, pdfURL, nomPrestataire, nomPrestation, datePrevu string
			var montant float64

			err := rows.Scan(&id, &numeroDevis, &reservationID, &prestataireID,
				&montant, &description, &statut, &dateCreation, &validiteJours,
				&pdfURL, &nomPrestataire, &nomPrestation, &datePrevu, &duree)
			if err != nil {
				continue
			}

			devis := map[string]interface{}{
				"id":               id,
				"numero_devis":     numeroDevis,
				"reservation_id":   reservationID,
				"prestataire_id":   prestataireID,
				"montant":          montant,
				"description":      description,
				"statut":           statut,
				"date_creation":    dateCreation,
				"validite_jours":   validiteJours,
				"pdf_url":          pdfURL,
				"nom_prestataire":  nomPrestataire,
				"nom_prestation":   nomPrestation,
				"date_prevu":       datePrevu,
				"duree":            duree,
			}
			devisList = append(devisList, devis)
		}

		respondJSON(w, http.StatusOK, devisList)
		return
	}

	respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
		"error": "Méthode non autorisée",
	})
}

func AccepterDevisHandler(w http.ResponseWriter, r *http.Request) {

	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "PUT, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	userID := r.Context().Value("user_id").(int)

	if r.Method == http.MethodPut {

		pathParts := strings.Split(r.URL.Path, "/")
		id := pathParts[len(pathParts)-1]

		var adherentID, reservationID int
		var statut string
		err := config.DB.QueryRow(`
			SELECT adherent_id, reservation_id, statut
			FROM devis
			WHERE id = $1
		`, id).Scan(&adherentID, &reservationID, &statut)

		if err != nil {
			respondJSON(w, http.StatusNotFound, map[string]string{
				"error": "Devis introuvable",
			})
			return
		}

		if adherentID != userID {
			respondJSON(w, http.StatusForbidden, map[string]string{
				"error": "Ce devis ne vous appartient pas",
			})
			return
		}

		if statut != "en_attente" {
			respondJSON(w, http.StatusBadRequest, map[string]string{
				"error": "Ce devis ne peut plus être modifié",
			})
			return
		}

		var prestataireID int
		var datePrevu sql.NullTime
		err = config.DB.QueryRow(`
			SELECT r.id_prestataire, r.date_prevu
			FROM reservation r
			WHERE r.id = $1
		`, reservationID).Scan(&prestataireID, &datePrevu)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la récupération de la réservation",
			})
			return
		}

		_, err = config.DB.Exec(`UPDATE devis SET statut = 'accepte' WHERE id = $1`, id)
		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de l'acceptation du devis",
			})
			return
		}

		_, err = config.DB.Exec(`UPDATE reservation SET statut = 'confirme' WHERE id = $1`, reservationID)
		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la mise à jour de la réservation",
			})
			return
		}

		_, err = config.DB.Exec(`
			INSERT INTO intervention (reservation_id, prestataire_id, adherent_id, date_intervention, statut)
			VALUES ($1, $2, $3, $4, 'planifiee')
		`, reservationID, prestataireID, userID, datePrevu)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la création de l'intervention",
			})
			return
		}

		respondJSON(w, http.StatusOK, map[string]string{
			"message": "Devis accepté avec succès",
		})
		return
	}

	respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
		"error": "Méthode non autorisée",
	})
}

func RefuserDevisHandler(w http.ResponseWriter, r *http.Request) {

	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "PUT, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	userID := r.Context().Value("user_id").(int)

	if r.Method == http.MethodPut {

		pathParts := strings.Split(r.URL.Path, "/")
		id := pathParts[len(pathParts)-1]

		var adherentID, reservationID int
		var statut string
		err := config.DB.QueryRow(`
			SELECT adherent_id, reservation_id, statut
			FROM devis
			WHERE id = $1
		`, id).Scan(&adherentID, &reservationID, &statut)

		if err != nil {
			respondJSON(w, http.StatusNotFound, map[string]string{
				"error": "Devis introuvable",
			})
			return
		}

		if adherentID != userID {
			respondJSON(w, http.StatusForbidden, map[string]string{
				"error": "Ce devis ne vous appartient pas",
			})
			return
		}

		if statut != "en_attente" {
			respondJSON(w, http.StatusBadRequest, map[string]string{
				"error": "Ce devis ne peut plus être modifié",
			})
			return
		}

		_, err = config.DB.Exec(`UPDATE devis SET statut = 'refuse' WHERE id = $1`, id)
		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors du refus du devis",
			})
			return
		}

		_, err = config.DB.Exec(`UPDATE reservation SET statut = 'refuse' WHERE id = $1`, reservationID)
		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la mise à jour de la réservation",
			})
			return
		}

		respondJSON(w, http.StatusOK, map[string]string{
			"message": "Devis refusé",
		})
		return
	}

	respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
		"error": "Méthode non autorisée",
	})
}
