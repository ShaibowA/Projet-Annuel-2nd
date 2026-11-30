package handlers

import (
	"crypto/rand"
	"database/sql"
	"encoding/hex"
	"encoding/json"
	"example/SH_Backend/config"
	"example/SH_Backend/utils"
	"log"
	"net/http"
	"os"
	"time"
)

func DemanderResetMotDePasse(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method != "POST" {
		http.Error(w, "Méthode non autorisée", http.StatusMethodNotAllowed)
		return
	}

	var body struct {
		Email string `json:"email"`
		Role  string `json:"role"`
	}

	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		http.Error(w, "Données invalides", http.StatusBadRequest)
		return
	}

	if body.Email == "" || body.Role == "" {
		http.Error(w, "Email et rôle requis", http.StatusBadRequest)
		return
	}

	var userID int
	var prenom, nom string
	var table string

	if body.Role == "adherent" {
		table = "adherent"
	} else if body.Role == "prestataire" {
		table = "prestataire"
	} else if body.Role == "admin" {
		table = "admin"
	} else {
		http.Error(w, "Rôle invalide", http.StatusBadRequest)
		return
	}

	err := config.DB.QueryRow("SELECT id, prenom, nom FROM "+table+" WHERE email = $1", body.Email).Scan(&userID, &prenom, &nom)
	if err != nil {
		if err == sql.ErrNoRows {
			w.WriteHeader(http.StatusNotFound)
			w.Header().Set("Content-Type", "application/json")
			json.NewEncoder(w).Encode(map[string]string{"message": "Aucun compte trouvé avec cet email"})
			return
		}
		log.Println("Erreur recherche utilisateur:", err)
		http.Error(w, "Erreur serveur", http.StatusInternalServerError)
		return
	}

	tokenBytes := make([]byte, 32)
	if _, err := rand.Read(tokenBytes); err != nil {
		http.Error(w, "Erreur génération token", http.StatusInternalServerError)
		return
	}
	token := hex.EncodeToString(tokenBytes)

	expiration := time.Now().Add(30 * time.Minute)

	_, err = config.DB.Exec(`
		INSERT INTO password_reset_token (user_id, role, token, expiration)
		VALUES ($1, $2, $3, $4)
	`, userID, body.Role, token, expiration)

	if err != nil {
		log.Println("Erreur sauvegarde token:", err)
		http.Error(w, "Erreur serveur", http.StatusInternalServerError)
		return
	}

	baseURL := os.Getenv("BASE_URL")
	if baseURL == "" {
		baseURL = "http://localhost:5500"
	}

	resetURL := baseURL + "/reset-password.html?token=" + token + "&role=" + body.Role

	data := map[string]interface{}{
		"Prenom":            prenom,
		"Nom":               nom,
		"ResetURL":          resetURL,
		"ExpirationMinutes": 30,
	}

	err = utils.SendEmail(body.Email, "Réinitialisation de votre mot de passe SilverHappy", "reset_password", data)
	if err != nil {
		log.Println("Erreur envoi email:", err)
		w.WriteHeader(http.StatusInternalServerError)
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]string{"message": "Impossible d'envoyer l'email. Vérifiez votre adresse ou réessayez plus tard."})
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Email de réinitialisation envoyé"})
}

func ResetMotDePasse(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method != "POST" {
		http.Error(w, "Méthode non autorisée", http.StatusMethodNotAllowed)
		return
	}

	var body struct {
		Token           string `json:"token"`
		Role            string `json:"role"`
		NouveauPassword string `json:"nouveau_password"`
	}

	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		http.Error(w, "Données invalides", http.StatusBadRequest)
		return
	}

	if body.Token == "" || body.Role == "" || body.NouveauPassword == "" {
		http.Error(w, "Token, rôle et nouveau mot de passe requis", http.StatusBadRequest)
		return
	}

	var userID int
	var expiration time.Time
	var used bool

	err := config.DB.QueryRow(`
		SELECT user_id, expiration, used
		FROM password_reset_token
		WHERE token = $1 AND role = $2
	`, body.Token, body.Role).Scan(&userID, &expiration, &used)

	if err != nil {
		if err == sql.ErrNoRows {
			http.Error(w, "Token invalide", http.StatusBadRequest)
			return
		}
		log.Println("Erreur vérification token:", err)
		http.Error(w, "Erreur serveur", http.StatusInternalServerError)
		return
	}

	if used {
		http.Error(w, "Token déjà utilisé", http.StatusBadRequest)
		return
	}

	if time.Now().After(expiration) {
		http.Error(w, "Token expiré", http.StatusBadRequest)
		return
	}

	hashedPassword, err := utils.HashPassword(body.NouveauPassword)
	if err != nil {
		http.Error(w, "Erreur hashage mot de passe", http.StatusInternalServerError)
		return
	}

	var table string
	if body.Role == "adherent" {
		table = "adherent"
	} else if body.Role == "prestataire" {
		table = "prestataire"
	} else if body.Role == "admin" {
		table = "admin"
	} else {
		http.Error(w, "Rôle invalide", http.StatusBadRequest)
		return
	}

	_, err = config.DB.Exec("UPDATE "+table+" SET password = $1 WHERE id = $2", hashedPassword, userID)
	if err != nil {
		log.Println("Erreur mise à jour mot de passe:", err)
		http.Error(w, "Erreur serveur", http.StatusInternalServerError)
		return
	}

	_, err = config.DB.Exec("UPDATE password_reset_token SET used = true WHERE token = $1", body.Token)
	if err != nil {
		log.Println("Erreur marquage token utilisé:", err)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Mot de passe réinitialisé avec succès"})
}

func VerifierTokenReset(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	token := r.URL.Query().Get("token")
	role := r.URL.Query().Get("role")

	if token == "" || role == "" {
		http.Error(w, "Token et rôle requis", http.StatusBadRequest)
		return
	}

	var expiration time.Time
	var used bool

	err := config.DB.QueryRow(`
		SELECT expiration, used
		FROM password_reset_token
		WHERE token = $1 AND role = $2
	`, token, role).Scan(&expiration, &used)

	if err != nil {
		if err == sql.ErrNoRows {
			http.Error(w, "Token invalide", http.StatusBadRequest)
			return
		}
		http.Error(w, "Erreur serveur", http.StatusInternalServerError)
		return
	}

	if used {
		http.Error(w, "Token déjà utilisé", http.StatusBadRequest)
		return
	}

	if time.Now().After(expiration) {
		http.Error(w, "Token expiré", http.StatusBadRequest)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"status": "valid"})
}
