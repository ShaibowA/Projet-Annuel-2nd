package handlers

import (
	"encoding/json"
	"example/SH_Backend/config"
	"example/SH_Backend/models"
	"log"
	"net/http"
	"strings"
)

func getContrats(w http.ResponseWriter, r *http.Request) {

	rows, err := config.DB.Query(`
		SELECT c.id, COALESCE(c.nom, ''),
		COALESCE(c.date_signature::text, ''),
		COALESCE(c.date_debut::text, ''),
		COALESCE(c.date_fin::text, ''),
		COALESCE(c.statut, 'en_attente'),
		COALESCE(c.montant, 0),
		COALESCE(c.id_prestataire, 0),
		COALESCE(c.id_adherent, 0),
		COALESCE(p.prenom || ' ' || p.nom, ''),
		COALESCE(a.prenom || ' ' || a.nom, '')
		FROM contrat c
		LEFT JOIN prestataire p ON c.id_prestataire = p.id
		LEFT JOIN adherent a ON c.id_adherent = a.id
		ORDER BY c.id DESC
	`)

	if err != nil {
		log.Println("Erreur getContrats:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	contrats := []models.Contrat{}

	for rows.Next() {
		c := models.Contrat{}
		rows.Scan(&c.ID, &c.Nom, &c.DateSignature, &c.DateDebut, &c.DateFin,
			&c.Statut, &c.Montant, &c.IDPrestataire, &c.IDAdherent,
			&c.NomPrestataire, &c.NomAdherent)
		contrats = append(contrats, c)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(contrats)
}

func createContrat(w http.ResponseWriter, r *http.Request) {

	c := models.Contrat{}
	json.NewDecoder(r.Body).Decode(&c)

	err := config.DB.QueryRow(`
		INSERT INTO contrat (nom, date_signature, date_debut, date_fin, statut, montant, id_prestataire, id_adherent)
		VALUES ($1, NULLIF($2, '')::date, NULLIF($3, '')::date, NULLIF($4, '')::date, $5, $6, NULLIF($7, 0), NULLIF($8, 0))
		RETURNING id`,
		c.Nom, c.DateSignature, c.DateDebut, c.DateFin, c.Statut, c.Montant, c.IDPrestataire, c.IDAdherent,
	).Scan(&c.ID)

	if err != nil {
		log.Println("Erreur createContrat:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusCreated)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(c)
}

func updateContrat(w http.ResponseWriter, r *http.Request) {

	id := strings.TrimPrefix(r.URL.Path, "/api/contrat/")

	c := models.Contrat{}
	json.NewDecoder(r.Body).Decode(&c)

	_, err := config.DB.Exec(`
		UPDATE contrat SET nom=$1, date_signature=NULLIF($2, '')::date, date_debut=NULLIF($3, '')::date,
		date_fin=NULLIF($4, '')::date, statut=$5, montant=$6, id_prestataire=NULLIF($7, 0), id_adherent=NULLIF($8, 0)
		WHERE id=$9`,
		c.Nom, c.DateSignature, c.DateDebut, c.DateFin, c.Statut, c.Montant, c.IDPrestataire, c.IDAdherent, id,
	)

	if err != nil {
		log.Println("Erreur updateContrat:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Contrat mis à jour"})
}

func deleteContrat(w http.ResponseWriter, r *http.Request) {

	id := strings.TrimPrefix(r.URL.Path, "/api/contrat/")

	_, err := config.DB.Exec("DELETE FROM contrat WHERE id = $1", id)

	if err != nil {
		log.Println("Erreur deleteContrat:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Contrat supprimé"})
}

func ContratHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method == "GET" {
		getContrats(w, r)
		return
	}
	if r.Method == "POST" {
		createContrat(w, r)
		return
	}
}

func ContratByIDHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method == "PUT" {
		updateContrat(w, r)
		return
	}
	if r.Method == "DELETE" {
		deleteContrat(w, r)
		return
	}
}
