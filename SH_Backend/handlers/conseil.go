package handlers

import (
	"encoding/json"
	"example/SH_Backend/config"
	"example/SH_Backend/models"
	"log"
	"net/http"
	"strings"
)

func getConseils(w http.ResponseWriter, r *http.Request) {

	rows, err := config.DB.Query(`
        SELECT id, COALESCE(titre, ''), COALESCE(description, ''),
        COALESCE(date_publication::text, '')
        FROM conseil
        ORDER BY id DESC
    `)

	if err != nil {
		log.Println("Erreur getConseils:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	conseils := []models.Conseil{}

	for rows.Next() {
		c := models.Conseil{}
		rows.Scan(&c.ID, &c.Titre, &c.Description, &c.DatePublication)
		conseils = append(conseils, c)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(conseils)
}

func createConseil(w http.ResponseWriter, r *http.Request) {

	c := models.Conseil{}
	json.NewDecoder(r.Body).Decode(&c)

	err := config.DB.QueryRow(`
        INSERT INTO conseil (titre, description, date_publication)
        VALUES ($1, $2, CURRENT_DATE)
        RETURNING id`,
		c.Titre, c.Description,
	).Scan(&c.ID)

	if err != nil {
		log.Println("Erreur createConseil:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusCreated)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(c)
}

func updateConseil(w http.ResponseWriter, r *http.Request) {

	id := strings.TrimPrefix(r.URL.Path, "/api/conseil/")

	c := models.Conseil{}
	json.NewDecoder(r.Body).Decode(&c)

	_, err := config.DB.Exec(`
        UPDATE conseil SET titre=$1, description=$2
        WHERE id=$3`,
		c.Titre, c.Description, id,
	)

	if err != nil {
		log.Println("Erreur updateConseil:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Conseil mis à jour"})
}

func deleteConseil(w http.ResponseWriter, r *http.Request) {

	id := strings.TrimPrefix(r.URL.Path, "/api/conseil/")

	_, err := config.DB.Exec("DELETE FROM conseil WHERE id = $1", id)

	if err != nil {
		log.Println("Erreur deleteConseil:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Conseil supprimé"})
}

func ConseilHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method == "GET" {
		getConseils(w, r)
		return
	}
	if r.Method == "POST" {
		createConseil(w, r)
		return
	}
}

func ConseilByIDHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method == "PUT" {
		updateConseil(w, r)
		return
	}
	if r.Method == "DELETE" {
		deleteConseil(w, r)
		return
	}
}
