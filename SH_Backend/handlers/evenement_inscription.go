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

func MesInscriptions(w http.ResponseWriter, r *http.Request) {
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

	id := int(claims["id"].(float64))

	rows, err := config.DB.Query(`
		SELECT e.id, e.titre, e.description, e.date_debut, e.date_fin, e.prix, e.nb_places, e.type_evenement,
		i.statut, i.date_inscription
		FROM evenement e
		JOIN inscription_evenement i ON e.id = i.id_evenement
		WHERE i.id_adherent = $1
	`, id)

	if err != nil {
		log.Println("Erreur MesInscriptions:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	inscriptions := []models.EvenementInscrit{}
	for rows.Next() {
		e := models.EvenementInscrit{}
		rows.Scan(&e.ID, &e.Titre, &e.Description, &e.DateDebut, &e.DateFin, &e.Prix, &e.NbPlaces, &e.TypeEvenement, &e.Statut, &e.DateInscription)
		inscriptions = append(inscriptions, e)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(inscriptions)
}

func RejoindreEvenement(w http.ResponseWriter, r *http.Request) {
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
		IDEvenement int `json:"id_evenement"`
	}
	json.NewDecoder(r.Body).Decode(&body)

	var nbPlaces, nbInscrits int
	config.DB.QueryRow("SELECT nb_places FROM evenement WHERE id = $1", body.IDEvenement).Scan(&nbPlaces)
	config.DB.QueryRow("SELECT COUNT(*) FROM inscription_evenement WHERE id_evenement = $1", body.IDEvenement).Scan(&nbInscrits)

	if nbInscrits >= nbPlaces {
		http.Error(w, "Plus de places disponibles", http.StatusBadRequest)
		return
	}

	_, err = config.DB.Exec(`
		INSERT INTO inscription_evenement (id_adherent, id_evenement)
		VALUES ($1, $2)
	`, idAdherent, body.IDEvenement)

	if err != nil {
		log.Println("Erreur RejoindreEvenement:", err)
		http.Error(w, "Déjà inscrit ou erreur", http.StatusBadRequest)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Inscription réussie"})
}

func QuitterEvenement(w http.ResponseWriter, r *http.Request) {
	setCORS(w)
	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method != "DELETE" {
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
	idEvenement := strings.TrimPrefix(r.URL.Path, "/api/evenement/quitter/")

	_, err = config.DB.Exec(`
		DELETE FROM inscription_evenement WHERE id_adherent = $1 AND id_evenement = $2
	`, idAdherent, idEvenement)

	if err != nil {
		log.Println("Erreur QuitterEvenement:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Désinscription réussie"})
}
