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

func MesConversations(w http.ResponseWriter, r *http.Request) {
	setCORS(w)
	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	tokenStr := strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer ")
	claims, err := utils.ValidateToken(tokenStr)
	if err != nil {
		http.Error(w, "Token invalide", http.StatusUnauthorized)
		return
	}

	idAdherent := int(claims["id"].(float64))

	rows, err := config.DB.Query(`
		SELECT c.id, c.sujet, c.statut, c.date_creation, c.date_derniere_message,
		(SELECT COUNT(*) FROM message m WHERE m.id_conversation = c.id AND m.lu = false AND m.expediteur = 'admin') as non_lus
		FROM conversation c
		WHERE c.id_adherent = $1
		ORDER BY c.date_derniere_message DESC
	`, idAdherent)

	if err != nil {
		log.Println("Erreur MesConversations:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	conversations := []models.Conversation{}
	for rows.Next() {
		c := models.Conversation{}
		rows.Scan(&c.ID, &c.Sujet, &c.Statut, &c.DateCreation, &c.DateDerniereMessage, &c.NonLus)
		conversations = append(conversations, c)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(conversations)
}

func CreerConversation(w http.ResponseWriter, r *http.Request) {
	setCORS(w)
	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}
	if r.Method != "POST" {
		http.Error(w, "Méthode non autorisée", http.StatusMethodNotAllowed)
		return
	}

	tokenStr := strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer ")
	claims, err := utils.ValidateToken(tokenStr)
	if err != nil {
		http.Error(w, "Token invalide", http.StatusUnauthorized)
		return
	}

	idAdherent := int(claims["id"].(float64))

	var body struct {
		Sujet   string `json:"sujet"`
		Message string `json:"message"`
	}
	json.NewDecoder(r.Body).Decode(&body)

	var idConversation int
	err = config.DB.QueryRow(`
		INSERT INTO conversation (id_adherent, sujet)
		VALUES ($1, $2)
		RETURNING id`,
		idAdherent, body.Sujet,
	).Scan(&idConversation)

	if err != nil {
		log.Println("Erreur CreerConversation:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	_, err = config.DB.Exec(`
		INSERT INTO message (id_conversation, expediteur, contenu)
		VALUES ($1, 'adherent', $2)`,
		idConversation, body.Message,
	)

	if err != nil {
		log.Println("Erreur premier message:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"message":         "Conversation créée",
		"id_conversation": idConversation,
	})
}

func GetMessages(w http.ResponseWriter, r *http.Request) {
	setCORS(w)
	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	idConversation := strings.TrimPrefix(r.URL.Path, "/api/conversation/")
	idConversation = strings.TrimSuffix(idConversation, "/messages")

	rows, err := config.DB.Query(`
		SELECT id, expediteur, contenu, date_envoi, lu
		FROM message
		WHERE id_conversation = $1
		ORDER BY date_envoi ASC
	`, idConversation)

	if err != nil {
		log.Println("Erreur GetMessages:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	messages := []models.Message{}
	for rows.Next() {
		m := models.Message{}
		rows.Scan(&m.ID, &m.Expediteur, &m.Contenu, &m.DateEnvoi, &m.Lu)
		messages = append(messages, m)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(messages)
}

func EnvoyerMessage(w http.ResponseWriter, r *http.Request) {
	setCORS(w)
	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}
	if r.Method != "POST" {
		http.Error(w, "Méthode non autorisée", http.StatusMethodNotAllowed)
		return
	}

	tokenStr := strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer ")
	claims, err := utils.ValidateToken(tokenStr)
	if err != nil {
		http.Error(w, "Token invalide", http.StatusUnauthorized)
		return
	}

	role := claims["role"].(string)
	idConversation := strings.TrimPrefix(r.URL.Path, "/api/conversation/")
	idConversation = strings.TrimSuffix(idConversation, "/message")

	var body struct {
		Contenu string `json:"contenu"`
	}
	json.NewDecoder(r.Body).Decode(&body)

	expediteur := role

	_, err = config.DB.Exec(`
		INSERT INTO message (id_conversation, expediteur, contenu)
		VALUES ($1, $2, $3)`,
		idConversation, expediteur, body.Contenu,
	)

	if err != nil {
		log.Println("Erreur EnvoyerMessage:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	config.DB.Exec(`
		UPDATE conversation SET date_derniere_message = NOW()
		WHERE id = $1`,
		idConversation,
	)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Message envoyé"})
}

func ToutesConversations(w http.ResponseWriter, r *http.Request) {
	setCORS(w)
	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	rows, err := config.DB.Query(`
		SELECT c.id, c.sujet, c.statut, c.date_creation, c.date_derniere_message,
		a.prenom, a.nom,
		(SELECT COUNT(*) FROM message m WHERE m.id_conversation = c.id AND m.lu = false AND m.expediteur = 'adherent') as non_lus
		FROM conversation c
		JOIN adherent a ON c.id_adherent = a.id
		ORDER BY c.date_derniere_message DESC
	`)

	if err != nil {
		log.Println("Erreur ToutesConversations:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	conversations := []models.Conversation{}
	for rows.Next() {
		c := models.Conversation{}
		rows.Scan(&c.ID, &c.Sujet, &c.Statut, &c.DateCreation, &c.DateDerniereMessage, &c.PrenomAdherent, &c.NomAdherent, &c.NonLus)
		conversations = append(conversations, c)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(conversations)
}

func ConversationRouter(w http.ResponseWriter, r *http.Request) {
	if strings.HasSuffix(r.URL.Path, "/messages") {
		GetMessages(w, r)
	} else if strings.HasSuffix(r.URL.Path, "/message") {
		EnvoyerMessage(w, r)
	}
}

func GetUserInfoHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)
	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	role := r.URL.Query().Get("role")
	id := r.URL.Query().Get("id")

	if id == "" || role == "" {
		http.Error(w, "ID et rôle requis", http.StatusBadRequest)
		return
	}

	var user struct {
		Nom    string `json:"nom"`
		Prenom string `json:"prenom"`
		Email  string `json:"email"`
		Role   string `json:"role"`
	}
	user.Role = role

	var err error
	if role == "prestataire" {
		err = config.DB.QueryRow("SELECT nom, prenom, email FROM prestataire WHERE id = $1", id).Scan(&user.Nom, &user.Prenom, &user.Email)
	} else if role == "adherent" {
		err = config.DB.QueryRow("SELECT nom, prenom, email FROM adherent WHERE id = $1", id).Scan(&user.Nom, &user.Prenom, &user.Email)
	} else {
		http.Error(w, "Rôle inconnu", http.StatusBadRequest)
		return
	}

	if err != nil {
		http.Error(w, "Utilisateur introuvable", http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(user)
}

func GetUsersListHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)
	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	role := r.URL.Query().Get("role")

	type UserItem struct {
		ID     int    `json:"id"`
		Nom    string `json:"nom"`
		Prenom string `json:"prenom"`
	}
	var users []UserItem

	var query string
	if role == "prestataire" {
		query = "SELECT id, nom, prenom FROM prestataire ORDER BY nom ASC"
	} else if role == "adherent" {
		query = "SELECT id, nom, prenom FROM adherent ORDER BY nom ASC"
	} else {
		http.Error(w, "Rôle invalide", http.StatusBadRequest)
		return
	}

	rows, err := config.DB.Query(query)
	if err != nil {
		http.Error(w, "Erreur base de données", http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	for rows.Next() {
		var u UserItem
		if err := rows.Scan(&u.ID, &u.Nom, &u.Prenom); err == nil {
			users = append(users, u)
		}
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(users)
}
