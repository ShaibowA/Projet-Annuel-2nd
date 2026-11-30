package handlers

import (
	"database/sql"
	"encoding/json"
	"example/SH_Backend/config"
	"example/SH_Backend/models"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"
)

func GetPrestataireDetail(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	if r.Method != http.MethodGet {
		respondJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "Méthode non autorisée"})
		return
	}

	idStr := strings.TrimPrefix(r.URL.Path, "/api/admin/prestataire/detail/")
	prestataireID, err := strconv.Atoi(idStr)
	if err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{"error": "ID invalide"})
		return
	}

	var detail models.PrestataireDetailAdmin

	err = config.DB.QueryRow(`
		SELECT id, nom, prenom, email,
		COALESCE(telephone, ''),
		COALESCE(siret, ''),
		COALESCE(type_service, ''),
		COALESCE(date_inscription::text, ''),
		COALESCE(statut_profil, 'en_attente')
		FROM prestataire WHERE id = $1
	`, prestataireID).Scan(
		&detail.Prestataire.ID,
		&detail.Prestataire.Nom,
		&detail.Prestataire.Prenom,
		&detail.Prestataire.Email,
		&detail.Prestataire.Telephone,
		&detail.Prestataire.Siret,
		&detail.Prestataire.TypeService,
		&detail.Prestataire.DateInscription,
		&detail.Prestataire.StatutProfil,
	)

	if err == sql.ErrNoRows {
		respondJSON(w, http.StatusNotFound, map[string]string{"error": "Prestataire non trouvé"})
		return
	}
	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{"error": "Erreur serveur"})
		return
	}

	prestationRows, err := config.DB.Query(`
		SELECT id, id_prestataire, nom, description, tarif, duree, categorie
		FROM prestation WHERE id_prestataire = $1
	`, prestataireID)
	if err == nil {
		defer prestationRows.Close()
		for prestationRows.Next() {
			var p models.Prestation
			err := prestationRows.Scan(&p.ID, &p.IDPrestataire, &p.Nom, &p.Description, &p.Tarif, &p.Duree, &p.Categorie)
			if err == nil {
				detail.Prestations = append(detail.Prestations, p)
			}
		}
	}

	demandeRows, err := config.DB.Query(`
		SELECT id, id_prestataire, type_document,
		COALESCE(description, ''),
		COALESCE(statut, 'en_attente'),
		COALESCE(date_demande::text, ''),
		COALESCE(id_admin, 0)
		FROM demande_document WHERE id_prestataire = $1
		ORDER BY date_demande DESC
	`, prestataireID)
	if err == nil {
		defer demandeRows.Close()
		for demandeRows.Next() {
			var d models.DemandeDocument
			err := demandeRows.Scan(&d.ID, &d.IDPrestataire, &d.TypeDocument, &d.Description, &d.Statut, &d.DateDemande, &d.IDAdmin)
			if err == nil {
				detail.Demandes = append(detail.Demandes, d)
			}
		}
	}

	docRows, err := config.DB.Query(`
		SELECT id, id_demande_document, id_prestataire, nom_fichier, chemin_fichier,
		COALESCE(date_upload::text, ''),
		COALESCE(statut_validation, 'en_attente'),
		COALESCE(commentaire_admin, '')
		FROM document_prestataire WHERE id_prestataire = $1
		ORDER BY date_upload DESC
	`, prestataireID)
	if err == nil {
		defer docRows.Close()
		for docRows.Next() {
			var doc models.DocumentPrestataire
			err := docRows.Scan(&doc.ID, &doc.IDDemandeDocument, &doc.IDPrestataire, &doc.NomFichier, &doc.CheminFichier, &doc.DateUpload, &doc.StatutValidation, &doc.CommentaireAdmin)
			if err == nil {
				detail.Documents = append(detail.Documents, doc)
			}
		}
	}

	respondJSON(w, http.StatusOK, detail)
}

func DemanderDocument(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	if r.Method != http.MethodPost {
		respondJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "Méthode non autorisée"})
		return
	}

	var demande models.DemandeDocument
	if err := json.NewDecoder(r.Body).Decode(&demande); err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{"error": "Données invalides"})
		return
	}

	if demande.IDPrestataire == 0 || demande.TypeDocument == "" {
		respondJSON(w, http.StatusBadRequest, map[string]string{"error": "Champs obligatoires manquants"})
		return
	}

	var id int
	err := config.DB.QueryRow(`
		INSERT INTO demande_document (id_prestataire, type_document, description, id_admin, statut)
		VALUES ($1, $2, $3, $4, 'en_attente')
		RETURNING id
	`, demande.IDPrestataire, demande.TypeDocument, demande.Description, demande.IDAdmin).Scan(&id)

	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{"error": "Erreur lors de la création de la demande"})
		return
	}

	respondJSON(w, http.StatusCreated, map[string]interface{}{
		"message": "Demande créée avec succès",
		"id":      id,
	})
}

func GetDemandesPrestataire(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	if r.Method != http.MethodGet {
		respondJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "Méthode non autorisée"})
		return
	}

	prestataireIDStr := r.Context().Value("user_id")
	if prestataireIDStr == nil {
		respondJSON(w, http.StatusUnauthorized, map[string]string{"error": "Non authentifié"})
		return
	}

	prestataireID, err := strconv.Atoi(fmt.Sprintf("%v", prestataireIDStr))
	if err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{"error": "ID invalide"})
		return
	}

	type DemandeAvecDocument struct {
		Demande  models.DemandeDocument      `json:"demande"`
		Document *models.DocumentPrestataire `json:"document"`
	}

	var demandes []DemandeAvecDocument

	rows, err := config.DB.Query(`
		SELECT dd.id, dd.id_prestataire, dd.type_document,
		COALESCE(dd.description, ''),
		COALESCE(dd.statut, 'en_attente'),
		COALESCE(dd.date_demande::text, ''),
		COALESCE(dd.id_admin, 0)
		FROM demande_document dd
		WHERE dd.id_prestataire = $1
		ORDER BY dd.date_demande DESC
	`, prestataireID)

	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{"error": "Erreur serveur"})
		return
	}
	defer rows.Close()

	for rows.Next() {
		var d models.DemandeDocument
		err := rows.Scan(&d.ID, &d.IDPrestataire, &d.TypeDocument, &d.Description, &d.Statut, &d.DateDemande, &d.IDAdmin)
		if err != nil {
			continue
		}

		var doc models.DocumentPrestataire
		err = config.DB.QueryRow(`
			SELECT id, id_demande_document, id_prestataire, nom_fichier, chemin_fichier,
			COALESCE(date_upload::text, ''),
			COALESCE(statut_validation, 'en_attente'),
			COALESCE(commentaire_admin, '')
			FROM document_prestataire
			WHERE id_demande_document = $1
			ORDER BY date_upload DESC LIMIT 1
		`, d.ID).Scan(&doc.ID, &doc.IDDemandeDocument, &doc.IDPrestataire, &doc.NomFichier, &doc.CheminFichier, &doc.DateUpload, &doc.StatutValidation, &doc.CommentaireAdmin)

		if err == sql.ErrNoRows {
			demandes = append(demandes, DemandeAvecDocument{Demande: d, Document: nil})
		} else if err == nil {
			demandes = append(demandes, DemandeAvecDocument{Demande: d, Document: &doc})
		}
	}

	respondJSON(w, http.StatusOK, demandes)
}

func UploadDocument(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	if r.Method != http.MethodPost {
		respondJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "Méthode non autorisée"})
		return
	}

	prestataireIDStr := r.Context().Value("user_id")
	if prestataireIDStr == nil {
		respondJSON(w, http.StatusUnauthorized, map[string]string{"error": "Non authentifié"})
		return
	}

	prestataireID, err := strconv.Atoi(fmt.Sprintf("%v", prestataireIDStr))
	if err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{"error": "ID invalide"})
		return
	}

	err = r.ParseMultipartForm(10 << 20)
	if err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{"error": "Fichier trop volumineux"})
		return
	}

	file, handler, err := r.FormFile("document")
	if err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{"error": "Aucun fichier reçu"})
		return
	}
	defer file.Close()

	idDemandeStr := r.FormValue("id_demande_document")
	idDemande, err := strconv.Atoi(idDemandeStr)
	if err != nil || idDemande == 0 {
		respondJSON(w, http.StatusBadRequest, map[string]string{"error": "ID de demande invalide"})
		return
	}

	uploadDir := "./uploads/documents"
	os.MkdirAll(uploadDir, os.ModePerm)

	timestamp := time.Now().Unix()
	filename := fmt.Sprintf("%d_%d_%s", prestataireID, timestamp, handler.Filename)
	filepath := filepath.Join(uploadDir, filename)

	dst, err := os.Create(filepath)
	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{"error": "Erreur lors de la sauvegarde du fichier"})
		return
	}
	defer dst.Close()

	if _, err := io.Copy(dst, file); err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{"error": "Erreur lors de la copie du fichier"})
		return
	}

	var docID int
	err = config.DB.QueryRow(`
		INSERT INTO document_prestataire (id_demande_document, id_prestataire, nom_fichier, chemin_fichier, statut_validation)
		VALUES ($1, $2, $3, $4, 'en_attente')
		RETURNING id
	`, idDemande, prestataireID, handler.Filename, filepath).Scan(&docID)

	if err != nil {
		os.Remove(filepath)
		respondJSON(w, http.StatusInternalServerError, map[string]string{"error": "Erreur lors de l'enregistrement en base"})
		return
	}

	_, _ = config.DB.Exec(`UPDATE demande_document SET statut = 'recu' WHERE id = $1`, idDemande)

	respondJSON(w, http.StatusCreated, map[string]interface{}{
		"message": "Document uploadé avec succès",
		"id":      docID,
	})
}

func ValiderDocument(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "PUT, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	if r.Method != http.MethodPut {
		respondJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "Méthode non autorisée"})
		return
	}

	idStr := strings.TrimPrefix(r.URL.Path, "/api/admin/document/valider/")
	documentID, err := strconv.Atoi(idStr)
	if err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{"error": "ID invalide"})
		return
	}

	var payload struct {
		Statut      string `json:"statut"`
		Commentaire string `json:"commentaire"`
	}

	if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{"error": "Données invalides"})
		return
	}

	if payload.Statut != "valide" && payload.Statut != "refuse" {
		respondJSON(w, http.StatusBadRequest, map[string]string{"error": "Statut invalide"})
		return
	}

	_, err = config.DB.Exec(`
		UPDATE document_prestataire
		SET statut_validation = $1, commentaire_admin = $2
		WHERE id = $3
	`, payload.Statut, payload.Commentaire, documentID)

	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{"error": "Erreur lors de la mise à jour"})
		return
	}

	var idDemande int
	config.DB.QueryRow(`SELECT id_demande_document FROM document_prestataire WHERE id = $1`, documentID).Scan(&idDemande)
	if idDemande > 0 && payload.Statut == "valide" {
		_, _ = config.DB.Exec(`UPDATE demande_document SET statut = 'valide' WHERE id = $1`, idDemande)
	}

	respondJSON(w, http.StatusOK, map[string]string{"message": "Document mis à jour avec succès"})
}
