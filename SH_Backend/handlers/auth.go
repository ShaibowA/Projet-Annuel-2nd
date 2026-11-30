package handlers

import (
	"database/sql"
	"encoding/json"
	"example/SH_Backend/config"
	"example/SH_Backend/models"
	"example/SH_Backend/utils"
	"net/http"
	"strings"
)

func RegisterAdherent(w http.ResponseWriter, r *http.Request) {

	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	if r.Method != http.MethodPost {
		respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
			"error": "Methde non autorisée",
		})
		return
	}

	var req models.RegisterAdherentRequest
	err := json.NewDecoder(r.Body).Decode(&req)

	if err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "Données JSON pas valide",
		})
		return
	}

	if req.Nom == "" || req.Prenom == "" || req.Email == "" || req.Password == "" || req.PasswordConfirm == "" || req.DateDeNaissance == "" {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "Veuillez remplir tous les champs obligatoires",
		})
		return
	}

	if !strings.Contains(req.Email, "@") || !strings.Contains(req.Email, ".") {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "Adresse email invalide",
		})
		return

	}

	if len(req.Password) < 6 {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "Le mot de passe doit contenir au moins 6 caractères",
		})
		return

	}

	if req.Password != req.PasswordConfirm {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "Les mots de passe ne correspondent pas",
		})
		return

	}

	var userID int
	var emailVerifie bool
	err = config.DB.QueryRow(
		"SELECT id, COALESCE(email_verifie, false) FROM adherent WHERE email = $1",
		req.Email,
	).Scan(&userID, &emailVerifie)

	if err == nil {
		if emailVerifie {
			respondJSON(w, http.StatusConflict, map[string]string{
				"error": "Cette adresse email est déjà utilisée",
			})
			return
		} else {
			respondJSON(w, http.StatusConflict, map[string]interface{}{
				"error":          "Votre compte existe déjà mais votre email n'est pas encore vérifié.",
				"email_verifie":  false,
				"user_id":        userID,
				"email":          req.Email,
				"role":           "adherent",
			})
			return
		}
	} else if err != sql.ErrNoRows {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Erreur serveur lors de la vérification de l'email",
		})
		return
	}

	hashedPassword, err := utils.HashPassword(req.Password)
	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Erreur lors du hashage du mot de passe",
		})
		return
	}

	var newID int
	err = config.DB.QueryRow(`
	    INSERT INTO adherent
		(nom, prenom, email, mot_de_passe, telephone, date_naissance, adresse, ville, code_postal)
		VALUES($1, $2, $3, $4, $5, $6, $7, $8, $9)
		RETURNING id
	`,
		req.Nom,
		req.Prenom,
		req.Email,
		hashedPassword,
		req.Telephone,
		req.DateDeNaissance,
		req.Adresse,
		req.Ville,
		req.CodePostal,
	).Scan(&newID)

	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Une erreur technique est survenue. Veuillez réessayer",
		})
		return
	}

	respondJSON(w, http.StatusCreated, map[string]interface{}{
		"message":  "Inscription réussie !",
		"user_id":  newID,
		"email":    req.Email,
		"role":     "adherent",
		"redirect": "/verification-email.html",
	})

}

func RegisterPrestataire(w http.ResponseWriter, r *http.Request) {

	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	if r.Method != http.MethodPost {
		respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
			"error": "Méthode non autorisée",
		})
		return
	}

	var req models.RegisterPrestataireRequest
	err := json.NewDecoder(r.Body).Decode(&req)

	if err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "Données JSON pas valide",
		})
		return
	}

	if req.Nom == "" || req.Prenom == "" || req.Email == "" || req.Password == "" || req.PasswordConfirm == "" {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "Veuillez remplir tous les champs obligatoires",
		})
		return
	}

	if !strings.Contains(req.Email, "@") || !strings.Contains(req.Email, ".") {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "Adresse email invalide",
		})
		return
	}

	if len(req.Password) < 6 {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "Le mot de passe doit contenir au moins 6 caractères",
		})
		return
	}

	if req.Password != req.PasswordConfirm {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "Les mots de passe ne correspondent pas",
		})
		return
	}

	var userID int
	var emailVerifie bool
	err = config.DB.QueryRow(
		"SELECT id, COALESCE(email_verifie, false) FROM prestataire WHERE email = $1",
		req.Email,
	).Scan(&userID, &emailVerifie)

	if err == nil {
		if emailVerifie {
			respondJSON(w, http.StatusConflict, map[string]string{
				"error": "Cette adresse email est déjà utilisée",
			})
			return
		} else {
			respondJSON(w, http.StatusConflict, map[string]interface{}{
				"error":          "Votre compte existe déjà mais votre email n'est pas encore vérifié.",
				"email_verifie":  false,
				"user_id":        userID,
				"email":          req.Email,
				"role":           "prestataire",
			})
			return
		}
	} else if err != sql.ErrNoRows {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Erreur serveur lors de la vérification de l'email",
		})
		return
	}

	hashedPassword, err := utils.HashPassword(req.Password)
	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Erreur lors du hashage du mot de passe",
		})
		return
	}

	var newID int
	err = config.DB.QueryRow(`
            INSERT INTO prestataire
                (nom, prenom, email, mot_de_passe, telephone, siret, type_service, entreprise, adresse, ville, code_postal, description)
                VALUES($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
                RETURNING id
        `,
		req.Nom,
		req.Prenom,
		req.Email,
		hashedPassword,
		req.Telephone,
		req.Siret,
		req.TypeService,
		req.Entreprise,
		req.Adresse,
		req.Ville,
		req.CodePostal,
		req.Description,
	).Scan(&newID)

	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Une erreur technique est survenue. Veuillez réessayer",
		})
		return
	}

	respondJSON(w, http.StatusCreated, map[string]interface{}{
		"message":  "Inscription réussie !",
		"user_id":  newID,
		"email":    req.Email,
		"role":     "prestataire",
		"redirect": "/verification-email.html",
	})

}

func respondJSON(w http.ResponseWriter, status int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(data)
}
