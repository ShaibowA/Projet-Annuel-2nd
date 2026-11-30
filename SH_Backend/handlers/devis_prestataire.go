package handlers

import (
	"encoding/json"
	"example/SH_Backend/config"
	"example/SH_Backend/models"
	"net/http"
	"strings"
	"time"
)

func DevisPrestataireHandler(w http.ResponseWriter, r *http.Request) {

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
			SELECT d.id, d.reservation_id, d.prestataire_id, d.montant, d.description, d.statut,
			       COALESCE(d.date_creation::text, ''), d.numero_devis, COALESCE(d.pdf_url, ''),
			       a.nom || ' ' || a.prenom AS nom_adherent,
			       pr.nom AS nom_prestation,
			       COALESCE(r.date_prevu::text, ''),
			       pr.duree,
			       COALESCE(a.adresse, ''),
			       COALESCE(a.ville, ''),
			       COALESCE(a.code_postal, '')
			FROM devis d
			JOIN reservation r ON d.reservation_id = r.id
			JOIN prestation pr ON r.id_prestation = pr.id
			JOIN adherent a ON d.adherent_id = a.id
			WHERE d.prestataire_id = $1
			ORDER BY d.date_creation DESC
		`, userID)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la récupération des devis",
			})
			return
		}
		defer rows.Close()

		var devisList []models.DevisPrestataire

		for rows.Next() {
			var d models.DevisPrestataire
			err := rows.Scan(&d.ID, &d.ReservationID, &d.PrestataireID, &d.Montant, &d.Description, &d.Statut, &d.DateCreation, &d.NumeroDevis, &d.PdfURL, &d.NomAdherent, &d.NomPrestation, &d.DatePrevu, &d.Duree, &d.AdresseAdherent, &d.VilleAdherent, &d.CPAdherent)
			if err != nil {
				continue
			}
			devisList = append(devisList, d)
		}

		respondJSON(w, http.StatusOK, devisList)
		return
	}

	if r.Method == http.MethodPost {

		var req models.CreateDevisRequest
		err := json.NewDecoder(r.Body).Decode(&req)

		if err != nil {
			respondJSON(w, http.StatusBadRequest, map[string]string{
				"error": "Données JSON pas valide",
			})
			return
		}

		if req.ReservationID == 0 || req.Montant <= 0 {
			respondJSON(w, http.StatusBadRequest, map[string]string{
				"error": "Reservation ID et montant sont obligatoires",
			})
			return
		}

		var reservationStatut string
		var prestataireID int
		var adherentID int
		err = config.DB.QueryRow(`
			SELECT r.statut, r.id_prestataire, r.id_adherent
			FROM reservation r
			WHERE r.id = $1
		`, req.ReservationID).Scan(&reservationStatut, &prestataireID, &adherentID)

		if err != nil {
			respondJSON(w, http.StatusNotFound, map[string]string{
				"error": "Réservation introuvable",
			})
			return
		}

		if prestataireID != userID {
			respondJSON(w, http.StatusForbidden, map[string]string{
				"error": "Cette réservation ne vous appartient pas",
			})
			return
		}

		if reservationStatut != "en_attente" {
			respondJSON(w, http.StatusBadRequest, map[string]string{
				"error": "La réservation doit être en attente pour créer un devis",
			})
			return
		}

		var devisExiste int
		err = config.DB.QueryRow(`
			SELECT COUNT(*)
			FROM devis
			WHERE reservation_id = $1 AND statut = 'en_attente'
		`, req.ReservationID).Scan(&devisExiste)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la vérification des devis existants",
			})
			return
		}

		if devisExiste > 0 {
			respondJSON(w, http.StatusBadRequest, map[string]string{
				"error": "Un devis en attente existe déjà pour cette réservation",
			})
			return
		}

		numeroDevis := "DV-" + time.Now().Format("20060102150405")

		var newID int
		err = config.DB.QueryRow(`
			INSERT INTO devis (numero_devis, reservation_id, prestataire_id, adherent_id, montant, description, statut, date_creation)
			VALUES ($1, $2, $3, $4, $5, $6, 'en_attente', NOW())
			RETURNING id
		`, numeroDevis, req.ReservationID, userID, adherentID, req.Montant, req.Description).Scan(&newID)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la création du devis",
			})
			return
		}

		respondJSON(w, http.StatusCreated, map[string]interface{}{
			"message": "Devis créé avec succès",
			"id":      newID,
		})
		return
	}

	respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
		"error": "Méthode non autorisée",
	})
}

func DevisByIDPrestataireHandler(w http.ResponseWriter, r *http.Request) {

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

		var req models.UpdateDevisRequest
		err := json.NewDecoder(r.Body).Decode(&req)

		if err != nil {
			respondJSON(w, http.StatusBadRequest, map[string]string{
				"error": "Données JSON pas valide",
			})
			return
		}

		var statut string
		var prestataireID int
		err = config.DB.QueryRow(`
			SELECT statut, prestataire_id
			FROM devis
			WHERE id = $1
		`, id).Scan(&statut, &prestataireID)

		if err != nil {
			respondJSON(w, http.StatusNotFound, map[string]string{
				"error": "Devis introuvable",
			})
			return
		}

		if prestataireID != userID {
			respondJSON(w, http.StatusForbidden, map[string]string{
				"error": "Ce devis ne vous appartient pas",
			})
			return
		}

		if statut != "en_attente" {
			respondJSON(w, http.StatusBadRequest, map[string]string{
				"error": "Impossible de modifier un devis qui n'est pas en attente",
			})
			return
		}

		_, err = config.DB.Exec(`
			UPDATE devis
			SET montant = $1, description = $2
			WHERE id = $3
		`, req.Montant, req.Description, id)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la mise à jour du devis",
			})
			return
		}

		respondJSON(w, http.StatusOK, map[string]string{
			"message": "Devis mis à jour avec succès",
		})
		return
	}

	respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
		"error": "Méthode non autorisée",
	})
}

func ReservationsEnAttenteHandler(w http.ResponseWriter, r *http.Request) {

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
			SELECT r.id, r.date_reservation, r.date_prevu, r.statut,
			       r.id_adherent, r.id_prestation, r.id_prestataire,
			       a.nom || ' ' || a.prenom AS nom_adherent,
			       p.nom AS nom_prestation,
			       pr.nom || ' ' || pr.prenom AS nom_prestataire
			FROM reservation r
			JOIN adherent a ON r.id_adherent = a.id
			JOIN prestation p ON r.id_prestation = p.id
			JOIN prestataire pr ON r.id_prestataire = pr.id
			WHERE r.id_prestataire = $1 AND r.statut = 'en_attente'
			ORDER BY r.date_reservation DESC
		`, userID)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la récupération des réservations",
			})
			return
		}
		defer rows.Close()

		var reservations []models.Reservation

		for rows.Next() {
			var res models.Reservation
			err := rows.Scan(&res.ID, &res.DateReservation, &res.DatePrevu, &res.Statut,
				&res.IDAdherent, &res.IDPrestation, &res.IDPrestataire,
				&res.NomAdherent, &res.NomPrestation, &res.NomPrestataire)
			if err != nil {
				continue
			}
			reservations = append(reservations, res)
		}

		respondJSON(w, http.StatusOK, reservations)
		return
	}

	respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
		"error": "Méthode non autorisée",
	})
}
