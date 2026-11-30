package handlers

import (
	"example/SH_Backend/config"
	"example/SH_Backend/models"
	"net/http"
	"os"
	"strconv"
	"strings"
)

func GenererPDFDevisPrestataireHandler(w http.ResponseWriter, r *http.Request) {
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

	devisIDStr := strings.TrimPrefix(r.URL.Path, "/api/prestataire/devis/pdf/")
	devisID, err := strconv.Atoi(devisIDStr)
	if err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "ID devis invalide",
		})
		return
	}

	var devis models.Devis
	var prestataire models.Prestataire
	var adherent models.Adherent
	var nomPrestation, datePrevu string
	var duree int

	err = config.DB.QueryRow(`
		SELECT d.id, d.numero_devis, d.reservation_id, d.prestataire_id, d.adherent_id,
		       d.montant, d.description, d.statut,
		       COALESCE(d.date_creation::text, ''),
		       d.validite_jours,
		       COALESCE(d.pdf_url, ''),
		       p.nom, p.prenom, p.email, COALESCE(p.telephone, ''),
		       a.nom, a.prenom, a.email, COALESCE(a.telephone, ''),
		       COALESCE(a.adresse, ''), COALESCE(a.ville, ''), COALESCE(a.code_postal, ''),
		       pr.nom AS nom_prestation,
		       COALESCE(r.date_prevu::text, ''),
		       pr.duree
		FROM devis d
		JOIN prestataire p ON d.prestataire_id = p.id
		JOIN adherent a ON d.adherent_id = a.id
		JOIN reservation r ON d.reservation_id = r.id
		JOIN prestation pr ON r.id_prestation = pr.id
		WHERE d.id = $1 AND d.prestataire_id = $2
	`, devisID, userID).Scan(
		&devis.ID,
		&devis.NumeroDevis,
		&devis.ReservationID,
		&devis.PrestataireID,
		&devis.AdherentID,
		&devis.Montant,
		&devis.Description,
		&devis.Statut,
		&devis.DateCreation,
		&devis.ValiditeJours,
		&devis.PdfURL,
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
		&nomPrestation,
		&datePrevu,
		&duree,
	)

	devis.NomPrestation = nomPrestation
	devis.DatePrevu = datePrevu
	devis.Duree = duree

	if err != nil {
		respondJSON(w, http.StatusNotFound, map[string]string{
			"error": "Devis introuvable",
		})
		return
	}

	if devis.PdfURL != "" {
		filePath := "." + devis.PdfURL
		if _, err := os.Stat(filePath); err == nil {
			http.ServeFile(w, r, filePath)
			return
		}
	}

	pdfPath, err := GenerateDevisPDF(devis, prestataire, adherent)
	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Erreur lors de la génération du PDF",
		})
		return
	}

	_, err = config.DB.Exec(`
		UPDATE devis
		SET pdf_url = $1
		WHERE id = $2
	`, pdfPath, devisID)

	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Erreur lors de la mise à jour",
		})
		return
	}

	filePath := "." + pdfPath
	http.ServeFile(w, r, filePath)
}

func GenererPDFDevisAdherentHandler(w http.ResponseWriter, r *http.Request) {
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

	devisIDStr := strings.TrimPrefix(r.URL.Path, "/api/adherent/devis/pdf/")
	devisID, err := strconv.Atoi(devisIDStr)
	if err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "ID devis invalide",
		})
		return
	}

	var devis models.Devis
	var prestataire models.Prestataire
	var adherent models.Adherent
	var nomPrestation, datePrevu string
	var duree int

	err = config.DB.QueryRow(`
		SELECT d.id, d.numero_devis, d.reservation_id, d.prestataire_id, d.adherent_id,
		       d.montant, d.description, d.statut,
		       COALESCE(d.date_creation::text, ''),
		       d.validite_jours,
		       COALESCE(d.pdf_url, ''),
		       p.nom, p.prenom, p.email, COALESCE(p.telephone, ''),
		       a.nom, a.prenom, a.email, COALESCE(a.telephone, ''),
		       COALESCE(a.adresse, ''), COALESCE(a.ville, ''), COALESCE(a.code_postal, ''),
		       pr.nom AS nom_prestation,
		       COALESCE(r.date_prevu::text, ''),
		       pr.duree
		FROM devis d
		JOIN prestataire p ON d.prestataire_id = p.id
		JOIN adherent a ON d.adherent_id = a.id
		JOIN reservation r ON d.reservation_id = r.id
		JOIN prestation pr ON r.id_prestation = pr.id
		WHERE d.id = $1 AND d.adherent_id = $2
	`, devisID, userID).Scan(
		&devis.ID,
		&devis.NumeroDevis,
		&devis.ReservationID,
		&devis.PrestataireID,
		&devis.AdherentID,
		&devis.Montant,
		&devis.Description,
		&devis.Statut,
		&devis.DateCreation,
		&devis.ValiditeJours,
		&devis.PdfURL,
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
		&nomPrestation,
		&datePrevu,
		&duree,
	)

	devis.NomPrestation = nomPrestation
	devis.DatePrevu = datePrevu
	devis.Duree = duree

	if err != nil {
		respondJSON(w, http.StatusNotFound, map[string]string{
			"error": "Devis introuvable",
		})
		return
	}

	if devis.PdfURL != "" {
		filePath := "." + devis.PdfURL
		if _, err := os.Stat(filePath); err == nil {
			http.ServeFile(w, r, filePath)
			return
		}
	}

	pdfPath, err := GenerateDevisPDF(devis, prestataire, adherent)
	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Erreur lors de la génération du PDF",
		})
		return
	}

	_, err = config.DB.Exec(`
		UPDATE devis
		SET pdf_url = $1
		WHERE id = $2
	`, pdfPath, devisID)

	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Erreur lors de la mise à jour",
		})
		return
	}

	filePath := "." + pdfPath
	http.ServeFile(w, r, filePath)
}
