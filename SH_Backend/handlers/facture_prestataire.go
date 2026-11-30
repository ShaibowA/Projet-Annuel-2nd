package handlers

import (
	"example/SH_Backend/config"
	"example/SH_Backend/models"
	"net/http"
	"strings"
)

func FacturePrestataireHandler(w http.ResponseWriter, r *http.Request) {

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
			SELECT id, prestataire_id, mois, annee, montant_brut, commission_sh,
			       montant_net, nb_interventions,
			       COALESCE(date_generation::text, ''),
			       COALESCE(pdf_url, '')
			FROM facture_prestataire
			WHERE prestataire_id = $1
			ORDER BY annee DESC, mois DESC
		`, userID)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la récupération des factures",
			})
			return
		}
		defer rows.Close()

		var factures []models.FactureMensuelle

		for rows.Next() {
			var f models.FactureMensuelle
			err := rows.Scan(
				&f.ID,
				&f.PrestataireID,
				&f.Mois,
				&f.Annee,
				&f.MontantBrut,
				&f.CommissionSH,
				&f.MontantNet,
				&f.NbInterventions,
				&f.DateGeneration,
				&f.PdfUrl,
			)
			if err != nil {
				continue
			}
			factures = append(factures, f)
		}

		respondJSON(w, http.StatusOK, factures)
		return
	}

	respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
		"error": "Méthode non autorisée",
	})
}

func FactureByIDPrestataireHandler(w http.ResponseWriter, r *http.Request) {

	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	userID := r.Context().Value("user_id").(int)

	if r.Method == http.MethodGet {

		pathParts := strings.Split(r.URL.Path, "/")
		id := pathParts[len(pathParts)-1]

		var facture models.FactureMensuelle
		err := config.DB.QueryRow(`
			SELECT id, prestataire_id, mois, annee, montant_brut, commission_sh,
			       montant_net, nb_interventions,
			       COALESCE(date_generation::text, ''),
			       COALESCE(pdf_url, '')
			FROM facture_prestataire
			WHERE id = $1 AND prestataire_id = $2
		`, id, userID).Scan(
			&facture.ID,
			&facture.PrestataireID,
			&facture.Mois,
			&facture.Annee,
			&facture.MontantBrut,
			&facture.CommissionSH,
			&facture.MontantNet,
			&facture.NbInterventions,
			&facture.DateGeneration,
			&facture.PdfUrl,
		)

		if err != nil {
			respondJSON(w, http.StatusNotFound, map[string]string{
				"error": "Facture introuvable",
			})
			return
		}

		rows, err := config.DB.Query(`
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
			  AND i.statut = 'realisee'
			  AND EXTRACT(MONTH FROM i.date_intervention) = $2
			  AND EXTRACT(YEAR FROM i.date_intervention) = $3
			ORDER BY i.date_intervention ASC
		`, userID, facture.Mois, facture.Annee)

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

		detail := models.FactureDetail{
			Facture:       facture,
			Interventions: interventions,
		}

		respondJSON(w, http.StatusOK, detail)
		return
	}

	respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
		"error": "Méthode non autorisée",
	})
}
