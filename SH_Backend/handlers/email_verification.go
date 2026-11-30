package handlers

import (
	"crypto/rand"
	"database/sql"
	"encoding/json"
	"example/SH_Backend/config"
	"example/SH_Backend/utils"
	"fmt"
	"log"
	"net/http"
	"time"
)

func genererCode6Chiffres() (string, error) {
	b := make([]byte, 3)
	_, err := rand.Read(b)
	if err != nil {
		return "", err
	}
	code := fmt.Sprintf("%06d", int(b[0])<<16|int(b[1])<<8|int(b[2])%1000000)
	return code[:6], nil
}

func EnvoyerCodeVerification(w http.ResponseWriter, r *http.Request) {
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
		UserID int    `json:"user_id"`
		Email  string `json:"email"`
		Role   string `json:"role"`
	}

	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		http.Error(w, "Données invalides", http.StatusBadRequest)
		return
	}

	if body.UserID == 0 || body.Email == "" || body.Role == "" {
		http.Error(w, "User ID, email et rôle requis", http.StatusBadRequest)
		return
	}

	code, err := genererCode6Chiffres()
	if err != nil {
		http.Error(w, "Erreur génération code", http.StatusInternalServerError)
		return
	}

	expiration := time.Now().Add(10 * time.Minute)

	_, err = config.DB.Exec(`
		INSERT INTO email_verification_code (user_id, role, email, code, expiration)
		VALUES ($1, $2, $3, $4, $5)
	`, body.UserID, body.Role, body.Email, code, expiration)

	if err != nil {
		log.Println("Erreur sauvegarde code:", err)
		http.Error(w, "Erreur serveur", http.StatusInternalServerError)
		return
	}

	data := map[string]any{
		"Code": code,
	}

	err = utils.SendEmail(body.Email, "Votre code de vérification SilverHappy", "email_verification", data)
	if err != nil {
		log.Println("Erreur envoi email:", err)
		w.WriteHeader(http.StatusInternalServerError)
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]string{"message": "Impossible d'envoyer l'email"})
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Code envoyé"})
}

func VerifierCodeEmail(w http.ResponseWriter, r *http.Request) {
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
		UserID int    `json:"user_id"`
		Role   string `json:"role"`
		Code   string `json:"code"`
	}

	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		http.Error(w, "Données invalides", http.StatusBadRequest)
		return
	}

	if body.UserID == 0 || body.Role == "" || body.Code == "" {
		http.Error(w, "User ID, rôle et code requis", http.StatusBadRequest)
		return
	}

	var expiration time.Time
	var used bool

	err := config.DB.QueryRow(`
		SELECT expiration, used
		FROM email_verification_code
		WHERE user_id = $1 AND role = $2 AND code = $3
		ORDER BY created_at DESC
		LIMIT 1
	`, body.UserID, body.Role, body.Code).Scan(&expiration, &used)

	if err != nil {
		if err == sql.ErrNoRows {
			http.Error(w, "Code invalide", http.StatusBadRequest)
			return
		}
		log.Println("Erreur vérification code:", err)
		http.Error(w, "Erreur serveur", http.StatusInternalServerError)
		return
	}

	if used {
		http.Error(w, "Code déjà utilisé", http.StatusBadRequest)
		return
	}

	if time.Now().After(expiration) {
		http.Error(w, "Code expiré", http.StatusBadRequest)
		return
	}

	var table string
	if body.Role == "adherent" {
		table = "adherent"
	} else if body.Role == "prestataire" {
		table = "prestataire"
	} else {
		http.Error(w, "Rôle invalide", http.StatusBadRequest)
		return
	}

	_, err = config.DB.Exec("UPDATE "+table+" SET email_verifie = TRUE WHERE id = $1", body.UserID)
	if err != nil {
		log.Println("Erreur mise à jour email_verifie:", err)
		http.Error(w, "Erreur serveur", http.StatusInternalServerError)
		return
	}

	_, err = config.DB.Exec(`
		UPDATE email_verification_code
		SET used = TRUE
		WHERE user_id = $1 AND role = $2 AND code = $3
	`, body.UserID, body.Role, body.Code)

	if err != nil {
		log.Println("Erreur marquage code utilisé:", err)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Email vérifié avec succès"})
}
