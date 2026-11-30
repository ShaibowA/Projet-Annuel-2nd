package handlers

import (
	"encoding/json"
	"example/SH_Backend/config"
	"example/SH_Backend/models"
	"log"
	"net/http"
	"strings"
	"time"
)

func getEvenements(w http.ResponseWriter, r *http.Request) {

	rows, err := config.DB.Query(`
		SELECT id, titre,
		COALESCE(description, ''),
		COALESCE(date_debut::text, ''),
		COALESCE(date_fin::text, ''),
		COALESCE(prix, 0),
		COALESCE(nb_places, 0),
		COALESCE(type_evenement, '')
		FROM evenement
		ORDER BY date_debut DESC
	`)

	if err != nil {
		log.Println("Erreur getEvenements:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	evenements := []models.Evenement{}

	for rows.Next() {
		e := models.Evenement{}
		rows.Scan(&e.ID, &e.Titre, &e.Description, &e.DateDebut, &e.DateFin, &e.Prix, &e.NbPlaces, &e.TypeEvenement)
		evenements = append(evenements, e)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(evenements)
}

func createEvenement(w http.ResponseWriter, r *http.Request) {
	e := models.Evenement{}

	if err := json.NewDecoder(r.Body).Decode(&e); err != nil {
		http.Error(w, "JSON invalide", http.StatusBadRequest)
		return
	}

	if e.DateDebut != "" {
		dateDebut, err := time.Parse("2006-01-02T15:04", e.DateDebut)
		if err != nil {
			dateDebut, err = time.Parse("2006-01-02", e.DateDebut)
		}
		if err == nil && dateDebut.Before(time.Now()) {
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(http.StatusBadRequest)
			json.NewEncoder(w).Encode(map[string]string{"message": "La date de début ne peut pas être dans le passé"})
			return
		}
	}

	err := config.DB.QueryRow(`
        INSERT INTO evenement (titre, description, date_debut, date_fin, prix, nb_places, type_evenement)
        VALUES ($1, $2, $3, $4, $5 * 0.90, $6, $7)
        RETURNING id`,
		e.Titre, e.Description, e.DateDebut, e.DateFin, e.Prix, e.NbPlaces, e.TypeEvenement,
	).Scan(&e.ID)

	if err != nil {
		log.Println("Erreur createEvenement:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(e)
}

func updateEvenement(w http.ResponseWriter, r *http.Request) {

	id := strings.TrimPrefix(r.URL.Path, "/api/evenement/")

	e := models.Evenement{}
	json.NewDecoder(r.Body).Decode(&e)

	_, err := config.DB.Exec(`
		UPDATE evenement SET titre=$1, description=$2, date_debut=$3, date_fin=$4, prix=$5, nb_places=$6, type_evenement=$7
		WHERE id=$8`,
		e.Titre, e.Description, e.DateDebut, e.DateFin, e.Prix, e.NbPlaces, e.TypeEvenement, id,
	)

	if err != nil {
		log.Println("Erreur updateEvenement:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Événement mis à jour"})
}

func deleteEvenement(w http.ResponseWriter, r *http.Request) {

	id := strings.TrimPrefix(r.URL.Path, "/api/evenement/")

	_, err := config.DB.Exec("DELETE FROM evenement WHERE id = $1", id)

	if err != nil {
		log.Println("Erreur deleteEvenement:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Événement supprimé"})
}

func EvenementHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method == "GET" {
		getEvenements(w, r)
		return
	}

	if r.Method == "POST" {
		createEvenement(w, r)
		return
	}
}

func EvenementByIDHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method == "PUT" {
		updateEvenement(w, r)
		return
	}

	if r.Method == "DELETE" {
		deleteEvenement(w, r)
		return
	}
}
