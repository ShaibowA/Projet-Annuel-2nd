package handlers

import (
	"encoding/json"
	"example/SH_Backend/config"
	"example/SH_Backend/models"
	"log"
	"net/http"
	"strings"
)

func getArticles(w http.ResponseWriter, r *http.Request) {

	rows, err := config.DB.Query(`
		SELECT id, COALESCE(nom, ''), COALESCE(description, ''),
		COALESCE(prix, 0), COALESCE(stock, 0)
		FROM article
		ORDER BY id DESC
	`)

	if err != nil {
		log.Println("Erreur getArticles:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	articles := []models.Article{}

	for rows.Next() {
		a := models.Article{}
		rows.Scan(&a.ID, &a.Nom, &a.Description, &a.Prix, &a.Stock)
		articles = append(articles, a)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(articles)
}

func createArticle(w http.ResponseWriter, r *http.Request) {

	a := models.Article{}
	json.NewDecoder(r.Body).Decode(&a)

	err := config.DB.QueryRow(`
		INSERT INTO article (nom, description, prix, stock)
		VALUES ($1, $2, $3 * 0.20, $4)
		RETURNING id`,
		a.Nom, a.Description, a.Prix, a.Stock,
	).Scan(&a.ID)

	if err != nil {
		log.Println("Erreur createArticle:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusCreated)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(a)
}

func updateArticle(w http.ResponseWriter, r *http.Request) {

	id := strings.TrimPrefix(r.URL.Path, "/api/article/")

	a := models.Article{}
	json.NewDecoder(r.Body).Decode(&a)

	_, err := config.DB.Exec(`
		UPDATE article SET nom=$1, description=$2, prix=$3, stock=$4
		WHERE id=$5`,
		a.Nom, a.Description, a.Prix, a.Stock, id,
	)

	if err != nil {
		log.Println("Erreur updateArticle:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Article mis à jour"})
}

func deleteArticle(w http.ResponseWriter, r *http.Request) {

	id := strings.TrimPrefix(r.URL.Path, "/api/article/")

	_, err := config.DB.Exec("DELETE FROM article WHERE id = $1", id)

	if err != nil {
		log.Println("Erreur deleteArticle:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Article supprimé"})
}

func ArticleHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method == "GET" {
		getArticles(w, r)
		return
	}
	if r.Method == "POST" {
		createArticle(w, r)
		return
	}
}

func ArticleByIDHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method == "PUT" {
		updateArticle(w, r)
		return
	}
	if r.Method == "DELETE" {
		deleteArticle(w, r)
		return
	}
}
