package handlers

import (
	"encoding/json"
	"example/SH_Backend/config"
	"example/SH_Backend/models"
	"example/SH_Backend/utils"
	"log"
	"net/http"
	"strings"
)

func loginCheck(email, mdp string) (string, int) {
	var id int
	var hashedPassword string
	var statut string
	var emailVerifie bool

	err := config.DB.QueryRow("SELECT id, mot_de_passe FROM admin WHERE email = $1", email).Scan(&id, &hashedPassword)
	if err == nil && utils.CheckPasswordHash(mdp, hashedPassword) {
		return "admin", id
	}

	err = config.DB.QueryRow("SELECT id, mot_de_passe, statut, COALESCE(email_verifie, false) FROM adherent WHERE email = $1", email).Scan(&id, &hashedPassword, &statut, &emailVerifie)
	if err == nil && utils.CheckPasswordHash(mdp, hashedPassword) {
		if statut == "banni" {
			return "banni", 0
		}
		if !emailVerifie {
			return "email_non_verifie:adherent", id
		}
		return "adherent", id
	}

	err = config.DB.QueryRow("SELECT id, mot_de_passe, statut, COALESCE(email_verifie, false) FROM prestataire WHERE email = $1", email).Scan(&id, &hashedPassword, &statut, &emailVerifie)
	if err == nil && utils.CheckPasswordHash(mdp, hashedPassword) {
		if statut == "banni" {
			return "banni", 0
		}
		if !emailVerifie {
			return "email_non_verifie:prestataire", id
		}
		return "prestataire", id
	}

	return "", 0
}
func LoginHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method != "POST" {
		http.Error(w, "Méthode non autorisée", http.StatusMethodNotAllowed)
		return
	}
	req := models.LoginRequest{}
	json.NewDecoder(r.Body).Decode(&req)

	role, id := loginCheck(req.Email, req.MotDePasse)

	if role == "banni" {
    	w.Header().Set("Content-Type", "application/json")
    	w.WriteHeader(http.StatusForbidden)
    	json.NewEncoder(w).Encode(map[string]string{"message": "banni"})
    	return
	}

	if strings.HasPrefix(role, "email_non_verifie:") {
		realRole := strings.TrimPrefix(role, "email_non_verifie:")
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusForbidden)
		json.NewEncoder(w).Encode(map[string]interface{}{
			"message": "Veuillez vérifier votre adresse email avant de vous connecter.",
			"email_non_verifie": true,
			"user_id": id,
			"email": req.Email,
			"role": realRole,
		})
		return
	}

	if role == "" {
		log.Println("Connexion échouée pour:", req.Email)
		w.WriteHeader(http.StatusUnauthorized)
		json.NewEncoder(w).Encode(map[string]string{"message": "Email ou mot de passe incorrect"})
		return
	}

	token, err := utils.GenerateToken(id, role)
	if err != nil {
		http.Error(w, "Erreur génération token", http.StatusInternalServerError)
		return
	}

	var abonnementActif bool
	var statutProfil string
	if role == "prestataire" {
		err = config.DB.QueryRow("SELECT COALESCE(abonnement_actif, false), COALESCE(statut_profil, 'en_attente') FROM prestataire WHERE id = $1", id).Scan(&abonnementActif, &statutProfil)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"token":            token,
		"role":             role,
		"id":               id,
		"abonnement_actif": abonnementActif,
		"statut_profil":    statutProfil,
	})
}
