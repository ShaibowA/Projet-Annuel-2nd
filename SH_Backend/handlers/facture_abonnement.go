package handlers

import (
	"example/SH_Backend/config"
	"example/SH_Backend/models"
	"net/http"
	"os"
	"strconv"
	"strings"
)

func FactureAbonnementHandler(w http.ResponseWriter, r *http.Request) {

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
			SELECT id, numero_facture, prestataire_id, abonnement_id,
			       type_abonnement, montant,
			       COALESCE(date_facture::text, ''),
			       statut,
			       COALESCE(session_stripe_id, ''),
			       COALESCE(pdf_url, '')
			FROM facture_abonnement_prestataire
			WHERE prestataire_id = $1
			ORDER BY date_facture DESC
		`, userID)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la récupération des factures",
			})
			return
		}
		defer rows.Close()

		var factures []models.FactureAbonnementPrestataire

		for rows.Next() {
			var f models.FactureAbonnementPrestataire
			err := rows.Scan(
				&f.ID,
				&f.NumeroFacture,
				&f.PrestataireID,
				&f.AbonnementID,
				&f.TypeAbonnement,
				&f.Montant,
				&f.DateFacture,
				&f.Statut,
				&f.SessionStripeID,
				&f.PdfURL,
			)
			if err != nil {
				respondJSON(w, http.StatusInternalServerError, map[string]string{
					"error": "Erreur lors de la lecture des factures",
				})
				return
			}
			factures = append(factures, f)
		}

		if len(factures) == 0 {
			respondJSON(w, http.StatusOK, []models.FactureAbonnementPrestataire{})
			return
		}

		respondJSON(w, http.StatusOK, factures)
		return
	}

	respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
		"error": "Méthode non autorisée",
	})
}

func FactureAbonnementAdminHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	if r.Method == http.MethodGet {
		rows, err := config.DB.Query(`
			SELECT f.id, f.numero_facture, f.prestataire_id, f.abonnement_id,
			       f.type_abonnement, f.montant,
			       COALESCE(f.date_facture::text, ''),
			       f.statut,
			       COALESCE(f.session_stripe_id, ''),
			       COALESCE(f.pdf_url, ''),
			       p.nom, p.prenom, p.email
			FROM facture_abonnement_prestataire f
			JOIN prestataire p ON f.prestataire_id = p.id
			ORDER BY f.date_facture DESC
		`)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la récupération des factures",
			})
			return
		}
		defer rows.Close()

		var factures []map[string]interface{}

		for rows.Next() {
			var f models.FactureAbonnementPrestataire
			var nomPrestataire, prenomPrestataire, emailPrestataire string
			err := rows.Scan(
				&f.ID,
				&f.NumeroFacture,
				&f.PrestataireID,
				&f.AbonnementID,
				&f.TypeAbonnement,
				&f.Montant,
				&f.DateFacture,
				&f.Statut,
				&f.SessionStripeID,
				&f.PdfURL,
				&nomPrestataire,
				&prenomPrestataire,
				&emailPrestataire,
			)
			if err != nil {
				respondJSON(w, http.StatusInternalServerError, map[string]string{
					"error": "Erreur lors de la lecture des factures",
				})
				return
			}

			factures = append(factures, map[string]interface{}{
				"id":                 f.ID,
				"numero_facture":     f.NumeroFacture,
				"prestataire_id":     f.PrestataireID,
				"abonnement_id":      f.AbonnementID,
				"type_abonnement":    f.TypeAbonnement,
				"montant":            f.Montant,
				"date_facture":       f.DateFacture,
				"statut":             f.Statut,
				"session_stripe_id":  f.SessionStripeID,
				"pdf_url":            f.PdfURL,
				"nom_prestataire":    prenomPrestataire + " " + nomPrestataire,
				"email_prestataire":  emailPrestataire,
			})
		}

		if len(factures) == 0 {
			respondJSON(w, http.StatusOK, []map[string]interface{}{})
			return
		}

		respondJSON(w, http.StatusOK, factures)
		return
	}

	respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
		"error": "Méthode non autorisée",
	})
}

func GenererPDFFactureAbonnementHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	if r.Method != http.MethodGet {
		respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
			"error": "Méthode non autorisée",
		})
		return
	}

	userID := r.Context().Value("user_id").(int)

	factureIDStr := strings.TrimPrefix(r.URL.Path, "/api/prestataire/factures-abonnement/pdf/")
	factureID, err := strconv.Atoi(factureIDStr)
	if err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "ID facture invalide",
		})
		return
	}

	var facture models.FactureAbonnementPrestataire
	var prestataire models.Prestataire

	err = config.DB.QueryRow(`
		SELECT f.id, f.numero_facture, f.prestataire_id, f.abonnement_id,
		       f.type_abonnement, f.montant,
		       COALESCE(f.date_facture::text, ''),
		       f.statut,
		       COALESCE(f.session_stripe_id, ''),
		       COALESCE(f.pdf_url, ''),
		       p.nom, p.prenom, p.email, COALESCE(p.telephone, '')
		FROM facture_abonnement_prestataire f
		JOIN prestataire p ON f.prestataire_id = p.id
		WHERE f.id = $1 AND f.prestataire_id = $2
	`, factureID, userID).Scan(
		&facture.ID,
		&facture.NumeroFacture,
		&facture.PrestataireID,
		&facture.AbonnementID,
		&facture.TypeAbonnement,
		&facture.Montant,
		&facture.DateFacture,
		&facture.Statut,
		&facture.SessionStripeID,
		&facture.PdfURL,
		&prestataire.Nom,
		&prestataire.Prenom,
		&prestataire.Email,
		&prestataire.Telephone,
	)

	if err != nil {
		respondJSON(w, http.StatusNotFound, map[string]string{
			"error": "Facture introuvable",
		})
		return
	}

	if facture.PdfURL != "" {
		filePath := "." + facture.PdfURL
		if _, err := os.Stat(filePath); err == nil {
			http.ServeFile(w, r, filePath)
			return
		}
	}

	pdfPath, err := GenerateFactureAbonnementPDF(facture, prestataire)
	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Erreur lors de la génération du PDF",
		})
		return
	}

	_, err = config.DB.Exec(`
		UPDATE facture_abonnement_prestataire
		SET pdf_url = $1
		WHERE id = $2
	`, pdfPath, factureID)

	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Erreur lors de la mise à jour",
		})
		return
	}

	filePath := "." + pdfPath
	http.ServeFile(w, r, filePath)
}
