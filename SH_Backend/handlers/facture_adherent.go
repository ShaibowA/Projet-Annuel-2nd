package handlers

import (
	"example/SH_Backend/config"
	"example/SH_Backend/models"
	"net/http"
	"os"
	"strconv"
	"strings"
)

func FactureAdherentHandler(w http.ResponseWriter, r *http.Request) {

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
			SELECT fc.id, fc.numero_facture,
			       COALESCE(fc.date_facture::text, ''),
			       fc.montant, fc.statut,
			       COALESCE(fc.id_reservation, 0),
			       COALESCE(fc.id_intervention, 0),
			       COALESCE(fc.mode_paiement, ''),
			       COALESCE(fc.pdf_url, ''),
			       COALESCE(pr.nom, pr2.nom, ''),
			       COALESCE(p.prenom || ' ' || p.nom, '')
			FROM facture_client fc
			LEFT JOIN reservation r ON fc.id_reservation = r.id
			LEFT JOIN prestation pr ON r.id_prestation = pr.id
			LEFT JOIN intervention i ON fc.id_intervention = i.id
			LEFT JOIN reservation r2 ON i.reservation_id = r2.id
			LEFT JOIN prestation pr2 ON r2.id_prestation = pr2.id
			LEFT JOIN prestataire p ON i.prestataire_id = p.id
			WHERE fc.id_adherent = $1
			ORDER BY fc.date_facture DESC
		`, userID)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la récupération des factures",
			})
			return
		}
		defer rows.Close()

		var facturesList []map[string]interface{}

		for rows.Next() {
			var id, idReservation, idIntervention int
			var numeroFacture, dateFacture, statut, modePaiement, pdfUrl, nomPrestation, nomPrestataire string
			var montant float64

			err := rows.Scan(&id, &numeroFacture, &dateFacture, &montant, &statut, &idReservation, &idIntervention, &modePaiement, &pdfUrl, &nomPrestation, &nomPrestataire)
			if err != nil {
				continue
			}

			facture := map[string]interface{}{
				"id":              id,
				"numero_facture":  numeroFacture,
				"date_facture":    dateFacture,
				"montant":         montant,
				"statut":          statut,
				"id_reservation":  idReservation,
				"id_intervention": idIntervention,
				"mode_paiement":   modePaiement,
				"pdf_url":         pdfUrl,
				"nom_prestation":  nomPrestation,
				"nom_prestataire": nomPrestataire,
			}
			facturesList = append(facturesList, facture)
		}

		respondJSON(w, http.StatusOK, facturesList)
		return
	}

	respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
		"error": "Méthode non autorisée",
	})
}

func GenererPDFFactureClientHandler(w http.ResponseWriter, r *http.Request) {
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

	factureIDStr := strings.TrimPrefix(r.URL.Path, "/api/adherent/factures/pdf/")
	factureID, err := strconv.Atoi(factureIDStr)
	if err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "ID facture invalide",
		})
		return
	}

	var facture models.FactureClient
	var adherent models.Adherent
	var prestataire models.Prestataire

	err = config.DB.QueryRow(`
		SELECT fc.id, fc.numero_facture,
		       COALESCE(fc.date_facture::text, ''),
		       fc.montant, fc.statut,
		       COALESCE(fc.id_reservation, 0),
		       COALESCE(fc.mode_paiement, ''),
		       a.nom, a.prenom, a.email, COALESCE(a.telephone, ''),
		       COALESCE(a.adresse, ''), COALESCE(a.ville, ''), COALESCE(a.code_postal, ''),
		       COALESCE(p.nom, ''), COALESCE(p.prenom, ''),
		       COALESCE(p.email, ''), COALESCE(p.telephone, ''),
		       COALESCE(pr.nom, '')
		FROM facture_client fc
		JOIN adherent a ON fc.id_adherent = a.id
		LEFT JOIN intervention i ON fc.id_intervention = i.id
		LEFT JOIN prestataire p ON i.prestataire_id = p.id
		LEFT JOIN reservation r ON fc.id_reservation = r.id
		LEFT JOIN prestation pr ON r.id_prestation = pr.id
		WHERE fc.id = $1 AND fc.id_adherent = $2
	`, factureID, userID).Scan(
		&facture.ID,
		&facture.NumeroFacture,
		&facture.DateFacture,
		&facture.Montant,
		&facture.Statut,
		&facture.IDReservation,
		&facture.ModePaiement,
		&adherent.Nom,
		&adherent.Prenom,
		&adherent.Email,
		&adherent.Telephone,
		&adherent.Adresse,
		&adherent.Ville,
		&adherent.CodePostal,
		&prestataire.Nom,
		&prestataire.Prenom,
		&prestataire.Email,
		&prestataire.Telephone,
		&facture.NomPrestation,
	)

	if err != nil {
		respondJSON(w, http.StatusNotFound, map[string]string{
			"error": "Facture introuvable",
		})
		return
	}

	if facture.PdfUrl != "" {
		filePath := "." + facture.PdfUrl
		if _, err := os.Stat(filePath); err == nil {
			http.ServeFile(w, r, filePath)
			return
		}
	}

	pdfPath, err := GenerateFactureClientPDF(facture, adherent, prestataire)
	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Erreur lors de la génération du PDF",
		})
		return
	}

	_, err = config.DB.Exec(`
		UPDATE facture_client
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

func FactureInterventionPrestataireHandler(w http.ResponseWriter, r *http.Request) {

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
			SELECT ff.id, ff.numero_facture,
			       COALESCE(ff.date_facture::text, ''),
			       ff.montant, ff.commission, ff.montant_final, ff.statut,
			       COALESCE(ff.id_reservation, 0),
			       COALESCE(ff.id_intervention, 0),
			       COALESCE(ff.mode_paiement, ''),
			       COALESCE(ff.pdf_url, ''),
			       COALESCE(a.prenom || ' ' || a.nom, ''),
			       COALESCE(pr.nom, '')
			FROM facture_fournisseur ff
			LEFT JOIN intervention i ON ff.id_intervention = i.id
			LEFT JOIN adherent a ON i.adherent_id = a.id
			LEFT JOIN reservation r ON ff.id_reservation = r.id
			LEFT JOIN prestation pr ON r.id_prestation = pr.id
			WHERE ff.id_prestataire = $1
			ORDER BY ff.date_facture DESC
		`, userID)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la récupération des factures",
			})
			return
		}
		defer rows.Close()

		var facturesList []map[string]interface{}

		for rows.Next() {
			var id, idReservation, idIntervention int
			var numeroFacture, dateFacture, statut, modePaiement, pdfUrl, nomAdherent, nomPrestation string
			var montant, commission, montantFinal float64

			err := rows.Scan(&id, &numeroFacture, &dateFacture, &montant, &commission, &montantFinal, &statut, &idReservation, &idIntervention, &modePaiement, &pdfUrl, &nomAdherent, &nomPrestation)
			if err != nil {
				continue
			}

			facture := map[string]interface{}{
				"id":              id,
				"numero_facture":  numeroFacture,
				"date_facture":    dateFacture,
				"montant":         montant,
				"commission":      commission,
				"montant_final":   montantFinal,
				"statut":          statut,
				"id_reservation":  idReservation,
				"id_intervention": idIntervention,
				"mode_paiement":   modePaiement,
				"pdf_url":         pdfUrl,
				"nom_adherent":    nomAdherent,
				"nom_prestation":  nomPrestation,
			}
			facturesList = append(facturesList, facture)
		}

		respondJSON(w, http.StatusOK, facturesList)
		return
	}

	respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
		"error": "Méthode non autorisée",
	})
}

func FactureAbonnementAdherentHandler(w http.ResponseWriter, r *http.Request) {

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
			SELECT id, numero_facture, adherent_id, abonnement_id,
			       type_abonnement, montant,
			       COALESCE(date_facture::text, ''),
			       statut,
			       COALESCE(stripe_payment_intent_id, ''),
			       COALESCE(pdf_url, '')
			FROM facture_abonnement_adherent
			WHERE adherent_id = $1
			ORDER BY date_facture DESC
		`, userID)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la récupération des factures",
			})
			return
		}
		defer rows.Close()

		var factures []models.FactureAbonnementAdherent

		for rows.Next() {
			var f models.FactureAbonnementAdherent
			err := rows.Scan(
				&f.ID,
				&f.NumeroFacture,
				&f.AdherentID,
				&f.AbonnementID,
				&f.TypeAbonnement,
				&f.Montant,
				&f.DateFacture,
				&f.Statut,
				&f.StripePaymentIntentID,
				&f.PdfURL,
			)
			if err != nil {
				continue
			}
			factures = append(factures, f)
		}

		if len(factures) == 0 {
			respondJSON(w, http.StatusOK, []models.FactureAbonnementAdherent{})
			return
		}

		respondJSON(w, http.StatusOK, factures)
		return
	}

	respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
		"error": "Méthode non autorisée",
	})
}

func GenererPDFFactureAbonnementAdherentHandler(w http.ResponseWriter, r *http.Request) {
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

	factureIDStr := strings.TrimPrefix(r.URL.Path, "/api/adherent/factures-abonnement/pdf/")
	factureID, err := strconv.Atoi(factureIDStr)
	if err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "ID facture invalide",
		})
		return
	}

	var facture models.FactureAbonnementAdherent
	var adherent models.Adherent

	err = config.DB.QueryRow(`
		SELECT f.id, f.numero_facture, f.adherent_id, f.abonnement_id,
		       f.type_abonnement, f.montant,
		       COALESCE(f.date_facture::text, ''),
		       f.statut,
		       COALESCE(f.stripe_payment_intent_id, ''),
		       COALESCE(f.pdf_url, ''),
		       a.nom, a.prenom, a.email, COALESCE(a.telephone, '')
		FROM facture_abonnement_adherent f
		JOIN adherent a ON f.adherent_id = a.id
		WHERE f.id = $1 AND f.adherent_id = $2
	`, factureID, userID).Scan(
		&facture.ID,
		&facture.NumeroFacture,
		&facture.AdherentID,
		&facture.AbonnementID,
		&facture.TypeAbonnement,
		&facture.Montant,
		&facture.DateFacture,
		&facture.Statut,
		&facture.StripePaymentIntentID,
		&facture.PdfURL,
		&adherent.Nom,
		&adherent.Prenom,
		&adherent.Email,
		&adherent.Telephone,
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

	pdfPath, err := GenerateFactureAbonnementAdherentPDF(facture, adherent)
	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Erreur lors de la génération du PDF",
		})
		return
	}

	_, err = config.DB.Exec(`
		UPDATE facture_abonnement_adherent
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
