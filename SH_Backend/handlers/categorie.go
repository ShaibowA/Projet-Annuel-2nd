package handlers

import (
	"encoding/json"
	"example/SH_Backend/config"
	"example/SH_Backend/models"
	"log"
	"net/http"
	"strings"
)

func getCategories(w http.ResponseWriter, r *http.Request) {

	rows, err := config.DB.Query(`
		SELECT id, nom
		FROM categorie_services
		ORDER BY nom ASC
	`)

	if err != nil {
		log.Println("Erreur getCategories:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	categories := []models.Categorie{}

	for rows.Next() {
		c := models.Categorie{}
		rows.Scan(&c.ID, &c.Nom)
		categories = append(categories, c)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(categories)
}

func createCategorie(w http.ResponseWriter, r *http.Request) {

	c := models.Categorie{}
	json.NewDecoder(r.Body).Decode(&c)

	err := config.DB.QueryRow(`
		INSERT INTO categorie_services (nom)
		VALUES ($1)
		RETURNING id`,
		c.Nom,
	).Scan(&c.ID)

	if err != nil {
		log.Println("Erreur createCategorie:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusCreated)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(c)
}

func updateCategorie(w http.ResponseWriter, r *http.Request) {

	id := strings.TrimPrefix(r.URL.Path, "/api/categorie/")

	c := models.Categorie{}
	json.NewDecoder(r.Body).Decode(&c)

	_, err := config.DB.Exec(`
		UPDATE categorie_services SET nom=$1
		WHERE id=$2`,
		c.Nom, id,
	)

	if err != nil {
		log.Println("Erreur updateCategorie:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Catégorie mise à jour"})
}

func deleteCategorie(w http.ResponseWriter, r *http.Request) {

	id := strings.TrimPrefix(r.URL.Path, "/api/categorie/")

	_, err := config.DB.Exec("DELETE FROM categorie_services WHERE id = $1", id)

	if err != nil {
		log.Println("Erreur deleteCategorie:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Catégorie supprimée"})
}

func CategorieHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method == "GET" {
		getCategories(w, r)
		return
	}

	if r.Method == "POST" {
		createCategorie(w, r)
		return
	}
}

func CategorieByIDHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method == "PUT" {
		updateCategorie(w, r)
		return
	}

	if r.Method == "DELETE" {
		deleteCategorie(w, r)
		return
	}
}
