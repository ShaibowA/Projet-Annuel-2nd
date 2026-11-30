package handlers

import (
	"database/sql"
	"encoding/json"
	"example/SH_Backend/config"
	"example/SH_Backend/models"
	"net/http"
	"strings"
)

func GetAllUsers(w http.ResponseWriter, r *http.Request) {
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

	var utilisateurs []models.Utilisateur

	rowsAdherents, err := config.DB.Query(`
        SELECT id, nom, prenom, email, date_inscription
        FROM adherent
    `)
	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Erreur serveur",
		})
		return
	}
	defer rowsAdherents.Close()

	for rowsAdherents.Next() {
		var u models.Utilisateur
		var dateInscription sql.NullTime
		err := rowsAdherents.Scan(&u.ID, &u.Nom, &u.Prenom, &u.Email, &dateInscription)
		if err != nil {
			continue
		}
		u.Type = "adherent"
		if dateInscription.Valid {
			u.DateInscription = dateInscription.Time.Format("2006-01-02")
		}
		utilisateurs = append(utilisateurs, u)
	}

	rowsPrestataires, err := config.DB.Query(`
        SELECT id, nom, prenom, email, date_inscription, statut_profil
        FROM prestataire
    `)
	if err == nil {
		defer rowsPrestataires.Close()
		for rowsPrestataires.Next() {
			var u models.Utilisateur
			var dateInscription sql.NullTime
			err := rowsPrestataires.Scan(&u.ID, &u.Nom, &u.Prenom, &u.Email, &dateInscription, &u.Statut)
			if err != nil {
				continue
			}
			u.Type = "prestataire"
			if dateInscription.Valid {
				u.DateInscription = dateInscription.Time.Format("2006-01-02")
			}
			utilisateurs = append(utilisateurs, u)
		}
	}

	rowsAdmins, err := config.DB.Query(`
        SELECT id, nom, prenom, email, date_creation
        FROM admin
    `)
	if err == nil {
		defer rowsAdmins.Close()
		for rowsAdmins.Next() {
			var u models.Utilisateur
			var dateCreation sql.NullTime
			err := rowsAdmins.Scan(&u.ID, &u.Nom, &u.Prenom, &u.Email, &dateCreation)
			if err != nil {
				continue
			}
			u.Type = "admin"
			if dateCreation.Valid {
				u.DateInscription = dateCreation.Time.Format("2006-01-02")
			}
			utilisateurs = append(utilisateurs, u)
		}
	}

	respondJSON(w, http.StatusOK, utilisateurs)
}

func GetAdherents(w http.ResponseWriter, r *http.Request) {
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

	rows, err := config.DB.Query(`
        SELECT id, nom, prenom, email, telephone, date_naissance, adresse, ville, code_postal, date_inscription, premier_login
        FROM adherent
    `)
	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Erreur serveur",
		})
		return
	}
	defer rows.Close()

	var adherents []models.Adherent
	for rows.Next() {
		var a models.Adherent
		var telephone, dateNaissance, adresse, ville, codePostal sql.NullString
		err := rows.Scan(&a.ID, &a.Nom, &a.Prenom, &a.Email, &telephone, &dateNaissance, &adresse, &ville, &codePostal, &a.DateInscription, &a.PremierLogin)
		if err != nil {
			continue
		}
		if telephone.Valid {
			a.Telephone = telephone.String
		}
		if dateNaissance.Valid {
			a.DateDeNaissance = dateNaissance.String
		}
		if adresse.Valid {
			a.Adresse = adresse.String
		}
		if ville.Valid {
			a.Ville = ville.String
		}
		if codePostal.Valid {
			a.CodePostal = codePostal.String
		}
		adherents = append(adherents, a)
	}

	respondJSON(w, http.StatusOK, adherents)
}

func GetPrestataires(w http.ResponseWriter, r *http.Request) {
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

	rows, err := config.DB.Query(`
        SELECT id, nom, prenom, email, telephone, date_inscription, statut_profil
        FROM prestataire
    `)
	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Erreur serveur",
		})
		return
	}
	defer rows.Close()

	var prestataires []models.Prestataire
	for rows.Next() {
		var p models.Prestataire
		var telephone sql.NullString
		err := rows.Scan(&p.ID, &p.Nom, &p.Prenom, &p.Email, &telephone, &p.DateInscription, &p.StatutProfil)
		if err != nil {
			continue
		}
		if telephone.Valid {
			p.Telephone = telephone.String
		}
		prestataires = append(prestataires, p)
	}

	respondJSON(w, http.StatusOK, prestataires)
}

func GetAdmins(w http.ResponseWriter, r *http.Request) {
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

	rows, err := config.DB.Query(`
        SELECT id, nom, prenom, email, role, date_creation
        FROM admin
    `)
	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Erreur serveur",
		})
		return
	}
	defer rows.Close()

	var admins []models.Admin
	for rows.Next() {
		var a models.Admin
		err := rows.Scan(&a.ID, &a.Nom, &a.Prenom, &a.Email, &a.Role, &a.DateCreation)
		if err != nil {
			continue
		}
		admins = append(admins, a)
	}

	respondJSON(w, http.StatusOK, admins)
}

func DeleteUser(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "DELETE, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	if r.Method != http.MethodDelete {
		respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
			"error": "Méthode non autorisée",
		})
		return
	}

	var req struct {
		ID   int    `json:"id"`
		Type string `json:"type"`
	}

	err := json.NewDecoder(r.Body).Decode(&req)
	if err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "Données JSON pas valide",
		})
		return
	}

	if req.ID <= 0 || req.Type == "" {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "ID et type requis",
		})
		return
	}

	var query string
	switch req.Type {
	case "adherent":
		query = "DELETE FROM adherent WHERE id = $1"
	case "prestataire":
		query = "DELETE FROM prestataire WHERE id = $1"
	case "admin":
		query = "DELETE FROM admin WHERE id = $1"
	default:
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "Type invalide",
		})
		return
	}

	result, err := config.DB.Exec(query, req.ID)
	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error":   "Erreur lors de la suppression",
			"details": err.Error(),
		})
		return
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Erreur serveur",
		})
		return
	}

	if rowsAffected == 0 {
		respondJSON(w, http.StatusNotFound, map[string]string{
			"error": "Utilisateur non trouvé",
		})
		return
	}

	respondJSON(w, http.StatusOK, map[string]string{
		"message": "Utilisateur supprimé avec succès",
	})
}

func UpdatePrestataire(w http.ResponseWriter, r *http.Request) {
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

	pathParts := strings.Split(strings.Trim(r.URL.Path, "/"), "/")
	if len(pathParts) < 4 {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "ID manquant",
		})
		return
	}
	prestataireID := pathParts[3]

	var req struct {
		Statut string `json:"statut"`
	}

	err := json.NewDecoder(r.Body).Decode(&req)
	if err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "Données JSON pas valide",
		})
		return
	}

	if req.Statut != "valide" && req.Statut != "refuse" {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "Statut invalide",
		})
		return
	}

	result, err := config.DB.Exec("UPDATE prestataire SET statut_profil = $1 WHERE id = $2", req.Statut, prestataireID)
	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error":   "Erreur lors de la mise à jour",
			"details": err.Error(),
		})
		return
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Erreur serveur",
		})
		return
	}

	if rowsAffected == 0 {
		respondJSON(w, http.StatusNotFound, map[string]string{
			"error": "Prestataire non trouvé",
		})
		return
	}

	respondJSON(w, http.StatusOK, map[string]string{
		"message": "Statut mis à jour avec succès",
	})
}

func BannirUtilisateur(w http.ResponseWriter, r *http.Request) {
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

	var req struct {
		ID     int    `json:"id"`
		Type   string `json:"type"`
		Action string `json:"action"`
	}

	err := json.NewDecoder(r.Body).Decode(&req)
	if err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "Données JSON pas valide",
		})
		return
	}

	if req.ID <= 0 || req.Type == "" || req.Action == "" {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "ID, type et action requis",
		})
		return
	}

	if req.Action != "bannir" && req.Action != "debannir" {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "Action invalide. Utilisez 'bannir' ou 'debannir'",
		})
		return
	}

	actif := false
	if req.Action == "debannir" {
		actif = true
	}

	var query string
	switch req.Type {
	case "adherent":
		query = "UPDATE adherent SET actif = $1 WHERE id = $2"
	case "prestataire":
		query = "UPDATE prestataire SET actif = $1 WHERE id = $2"
	default:
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "Type invalide",
		})
		return
	}

	result, err := config.DB.Exec(query, actif, req.ID)
	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error":   "Erreur lors de la mise à jour",
			"details": err.Error(),
		})
		return
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Erreur serveur",
		})
		return
	}

	if rowsAffected == 0 {
		respondJSON(w, http.StatusNotFound, map[string]string{
			"error": "Utilisateur non trouvé",
		})
		return
	}

	message := "Utilisateur banni avec succès"
	if req.Action == "debannir" {
		message = "Utilisateur débanni avec succès"
	}

	respondJSON(w, http.StatusOK, map[string]string{
		"message": message,
	})
}
