package handlers

import (
	"encoding/json"
	"example/SH_Backend/config"
	"example/SH_Backend/models"
	"fmt"
	"net/http"
	"strings"
	"time"
)

func InterventionHandler(w http.ResponseWriter, r *http.Request) {

	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	userID := r.Context().Value("user_id").(int)

	if r.Method == http.MethodGet {

		statutFiltre := r.URL.Query().Get("statut")

		query := `
			SELECT i.id, i.reservation_id, i.prestataire_id, i.adherent_id,
			       COALESCE(i.date_intervention::text, ''), i.statut,
			       COALESCE(i.note_senior, 0), COALESCE(i.commentaire_senior, ''),
			       a.nom || ' ' || a.prenom AS nom_adherent,
			       p.nom AS nom_prestation
			FROM intervention i
			JOIN adherent a ON i.adherent_id = a.id
			JOIN reservation r ON i.reservation_id = r.id
			JOIN prestation p ON r.id_prestation = p.id
			WHERE i.prestataire_id = $1
		`

		args := []interface{}{userID}

		if statutFiltre != "" {
			query += " AND i.statut = $2"
			args = append(args, statutFiltre)
		}

		query += " ORDER BY i.date_intervention DESC"

		rows, err := config.DB.Query(query, args...)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la récupération des interventions",
			})
			return
		}
		defer rows.Close()

		var interventions []models.Intervention

		for rows.Next() {
			var interv models.Intervention
			err := rows.Scan(
				&interv.ID,
				&interv.ReservationID,
				&interv.PrestataireID,
				&interv.AdherentID,
				&interv.DateIntervention,
				&interv.Statut,
				&interv.NoteSenior,
				&interv.CommentaireSenior,
				&interv.NomAdherent,
				&interv.NomPrestation,
			)
			if err != nil {
				continue
			}
			interventions = append(interventions, interv)
		}

		respondJSON(w, http.StatusOK, interventions)
		return
	}

	respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
		"error": "Méthode non autorisée",
	})
}

func InterventionByIDHandler(w http.ResponseWriter, r *http.Request) {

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

		var req models.UpdateInterventionRequest
		err := json.NewDecoder(r.Body).Decode(&req)

		if err != nil {
			respondJSON(w, http.StatusBadRequest, map[string]string{
				"error": "Données JSON pas valide",
			})
			return
		}

		if req.Statut == "" {
			respondJSON(w, http.StatusBadRequest, map[string]string{
				"error": "Le statut est obligatoire",
			})
			return
		}

		var statutActuel string
		var prestataireID, reservationID int
		err = config.DB.QueryRow(`
			SELECT statut, prestataire_id, reservation_id
			FROM intervention
			WHERE id = $1
		`, id).Scan(&statutActuel, &prestataireID, &reservationID)

		if err != nil {
			respondJSON(w, http.StatusNotFound, map[string]string{
				"error": "Intervention introuvable",
			})
			return
		}

		if prestataireID != userID {
			respondJSON(w, http.StatusForbidden, map[string]string{
				"error": "Cette intervention ne vous appartient pas",
			})
			return
		}

		transitionsAutorisees := map[string][]string{
			"planifiee": {"confirmee", "annulee"},
			"confirmee": {"realisee", "annulee"},
			"realisee":  {},
			"annulee":   {},
		}

		autorisee := false
		for _, statutPossible := range transitionsAutorisees[statutActuel] {
			if req.Statut == statutPossible {
				autorisee = true
				break
			}
		}

		if !autorisee {
			respondJSON(w, http.StatusBadRequest, map[string]string{
				"error": "Transition de statut non autorisée",
			})
			return
		}

		if req.Statut == "annulee" {
			var facturesExistantes int
			err = config.DB.QueryRow(`
				SELECT COUNT(*)
				FROM facture_client
				WHERE id_intervention = $1
			`, id).Scan(&facturesExistantes)

			if err != nil {
				respondJSON(w, http.StatusInternalServerError, map[string]string{
					"error": "Erreur lors de la vérification des factures",
				})
				return
			}

			if facturesExistantes > 0 {
				respondJSON(w, http.StatusForbidden, map[string]string{
					"error": "Impossible d'annuler une intervention déjà facturée. Contactez l'administration.",
				})
				return
			}

			_, err = config.DB.Exec(`
				UPDATE reservation
				SET statut = 'annule'
				WHERE id = $1
			`, reservationID)

			if err != nil {
				respondJSON(w, http.StatusInternalServerError, map[string]string{
					"error": "Erreur lors de la mise à jour de la réservation",
				})
				return
			}

			_, err = config.DB.Exec(`
				UPDATE devis
				SET statut = 'annule'
				WHERE reservation_id = $1
			`, reservationID)

			if err != nil {
				respondJSON(w, http.StatusInternalServerError, map[string]string{
					"error": "Erreur lors de la mise à jour du devis",
				})
				return
			}
		}

		if req.Statut == "realisee" {
			if req.ModePaiement == "" {
				respondJSON(w, http.StatusBadRequest, map[string]string{
					"error": "Le mode de paiement est obligatoire pour marquer l'intervention comme réalisée",
				})
				return
			}

			var adherentID int
			err = config.DB.QueryRow(`
				SELECT adherent_id
				FROM intervention
				WHERE id = $1
			`, id).Scan(&adherentID)

			if err != nil {
				respondJSON(w, http.StatusInternalServerError, map[string]string{
					"error": "Erreur lors de la récupération de l'intervention",
				})
				return
			}

			var montant float64
			err = config.DB.QueryRow(`
				SELECT montant
				FROM devis
				WHERE reservation_id = $1 AND statut = 'accepte'
				LIMIT 1
			`, reservationID).Scan(&montant)

			if err != nil {
				respondJSON(w, http.StatusBadRequest, map[string]string{
					"error": "Aucun devis accepté trouvé pour cette intervention",
				})
				return
			}

			tauxCommission, err := GetTauxCommission()
			if err != nil {
				tauxCommission = 0.01
			}
			commission := montant * tauxCommission
			montantFinal := montant - commission

			timestamp := time.Now().Unix()
			numeroFactureClient := fmt.Sprintf("FC-%s-%d", id, timestamp)
			numeroFactureFournisseur := fmt.Sprintf("FF-%s-%d", id, timestamp)

			_, err = config.DB.Exec(`
				INSERT INTO facture_client (numero_facture, montant, statut, id_reservation, id_adherent, id_intervention, mode_paiement)
				VALUES ($1, $2, 'impaye', $3, $4, $5, $6)
			`, numeroFactureClient, montant, reservationID, adherentID, id, req.ModePaiement)

			if err != nil {
				respondJSON(w, http.StatusInternalServerError, map[string]string{
					"error": "Erreur lors de la création de la facture client",
				})
				return
			}

			_, err = config.DB.Exec(`
				INSERT INTO facture_fournisseur (numero_facture, montant, commission, montant_final, statut, id_reservation, id_prestataire, id_intervention, mode_paiement)
				VALUES ($1, $2, $3, $4, 'impaye', $5, $6, $7, $8)
			`, numeroFactureFournisseur, montant, commission, montantFinal, reservationID, prestataireID, id, req.ModePaiement)

			if err != nil {
				respondJSON(w, http.StatusInternalServerError, map[string]string{
					"error": "Erreur lors de la création de la facture fournisseur",
				})
				return
			}
		}

		updateQuery := "UPDATE intervention SET statut = $1"
		updateParams := []interface{}{req.Statut}

		if req.ModePaiement != "" {
			updateQuery += ", mode_paiement = $2 WHERE id = $3"
			updateParams = append(updateParams, req.ModePaiement, id)
		} else {
			updateQuery += " WHERE id = $2"
			updateParams = append(updateParams, id)
		}

		_, err = config.DB.Exec(updateQuery, updateParams...)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la mise à jour de l'intervention",
			})
			return
		}

		respondJSON(w, http.StatusOK, map[string]string{
			"message": "Intervention mise à jour avec succès",
		})
		return
	}

	respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
		"error": "Méthode non autorisée",
	})
}
