package handlers

import (
	"example/SH_Backend/config"
	"example/SH_Backend/models"
	"net/http"
	"os"
	"strconv"
	"strings"
	"time"
)

func GenererPDFFactureFournisseurHandler(w http.ResponseWriter, r *http.Request) {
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

	factureIDStr := strings.TrimPrefix(r.URL.Path, "/api/prestataire/factures-interventions/pdf/")
	factureID, err := strconv.Atoi(factureIDStr)
	if err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "ID facture invalide",
		})
		return
	}

	var facture models.FactureFournisseur
	var prestataire models.Prestataire
	var adherent models.Adherent

	err = config.DB.QueryRow(`
		SELECT ff.id, ff.numero_facture,
		       COALESCE(ff.date_facture::text, ''),
		       ff.montant, ff.commission, ff.montant_final, ff.statut,
		       COALESCE(ff.id_reservation, 0),
		       COALESCE(ff.id_prestataire, 0),
		       COALESCE(ff.id_intervention, 0),
		       COALESCE(ff.mode_paiement, ''),
		       p.nom, p.prenom, p.email, COALESCE(p.telephone, ''),
		       a.nom, a.prenom, a.email, COALESCE(a.telephone, ''),
		       COALESCE(a.adresse, ''), COALESCE(a.ville, ''), COALESCE(a.code_postal, ''),
		       COALESCE(pr.nom, '')
		FROM facture_fournisseur ff
		JOIN prestataire p ON ff.id_prestataire = p.id
		LEFT JOIN intervention i ON ff.id_intervention = i.id
		LEFT JOIN adherent a ON i.adherent_id = a.id
		LEFT JOIN reservation r ON ff.id_reservation = r.id
		LEFT JOIN prestation pr ON r.id_prestation = pr.id
		WHERE ff.id = $1 AND ff.id_prestataire = $2
	`, factureID, userID).Scan(
		&facture.ID,
		&facture.NumeroFacture,
		&facture.DateFacture,
		&facture.Montant,
		&facture.Commission,
		&facture.MontantFinal,
		&facture.Statut,
		&facture.IDReservation,
		&facture.IDPrestataire,
		&facture.IDIntervention,
		&facture.ModePaiement,
		&prestataire.Nom,
		&prestataire.Prenom,
		&prestataire.Email,
		&prestataire.Telephone,
		&adherent.Nom,
		&adherent.Prenom,
		&adherent.Email,
		&adherent.Telephone,
		&adherent.Adresse,
		&adherent.Ville,
		&adherent.CodePostal,
		&facture.NomPrestation,
	)

	facture.NomAdherent = adherent.Prenom + " " + adherent.Nom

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

	pdfPath, err := GenerateFactureFournisseurPDF(facture, prestataire, adherent)
	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Erreur lors de la génération du PDF",
		})
		return
	}

	_, err = config.DB.Exec(`
		UPDATE facture_fournisseur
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

func MarquerFacturePayeeHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "PUT, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	if r.Method != http.MethodPut {
		respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
			"error": "Méthode non autorisée",
		})
		return
	}

	userID := r.Context().Value("user_id").(int)

	pathParts := strings.Split(r.URL.Path, "/")
	var factureIDStr string
	for i, part := range pathParts {
		if part == "marquer-payee" && i+1 < len(pathParts) {
			factureIDStr = pathParts[i+1]
			break
		}
	}

	factureID, err := strconv.Atoi(factureIDStr)
	if err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "ID facture invalide",
		})
		return
	}

	var interventionID int
	var statutIntervention string
	var dateIntervention string
	err = config.DB.QueryRow(`
		SELECT ff.id_intervention, i.statut, COALESCE(i.date_intervention::text, '')
		FROM facture_fournisseur ff
		JOIN intervention i ON ff.id_intervention = i.id
		WHERE ff.id = $1 AND ff.id_prestataire = $2
	`, factureID, userID).Scan(&interventionID, &statutIntervention, &dateIntervention)

	if err != nil {
		respondJSON(w, http.StatusNotFound, map[string]string{
			"error": "Facture introuvable ou accès non autorisé",
		})
		return
	}

	if statutIntervention != "realisee" {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "Impossible de marquer comme payée : l'intervention doit être au statut 'réalisée'",
		})
		return
	}

	if dateIntervention != "" {
		loc, err := time.LoadLocation("Europe/Paris")
		if err != nil {
			loc = time.Local
		}

		dateInterv, err := time.ParseInLocation("2006-01-02 15:04:05", dateIntervention[:19], loc)
		if err == nil {
			now := time.Now()
			if now.Before(dateInterv) {
				respondJSON(w, http.StatusBadRequest, map[string]string{
					"error": "Impossible de marquer comme payée avant la fin prévue de la prestation",
				})
				return
			}
		}
	}

	result, err := config.DB.Exec(`
		UPDATE facture_fournisseur
		SET statut = 'paye'
		WHERE id = $1 AND id_prestataire = $2
	`, factureID, userID)

	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Erreur lors de la mise à jour de la facture",
		})
		return
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil || rowsAffected == 0 {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Aucune facture n'a été mise à jour",
		})
		return
	}

	resultClient, err := config.DB.Exec(`
		UPDATE facture_client
		SET statut = 'paye'
		WHERE id_intervention = $1
	`, interventionID)

	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Erreur lors de la mise à jour de la facture client",
		})
		return
	}

	rowsAffectedClient, err := resultClient.RowsAffected()
	if err != nil || rowsAffectedClient == 0 {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Aucune facture client n'a été mise à jour",
		})
		return
	}

	respondJSON(w, http.StatusOK, map[string]string{
		"message": "Factures marquées comme payées",
	})
}
