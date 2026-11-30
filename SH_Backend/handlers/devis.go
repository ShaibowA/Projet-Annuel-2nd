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

func getDevis(w http.ResponseWriter, r *http.Request) {
	rows, err := config.DB.Query(`
		SELECT d.id, d.numero_devis,
		COALESCE(d.date_creation::text, ''),
		d.reservation_id,
		d.prestataire_id,
		COALESCE(d.adherent_id, 0),
		COALESCE(d.montant, 0),
		COALESCE(d.description, ''),
		COALESCE(d.statut, 'en_attente'),
		COALESCE(d.validite_jours, 30),
		COALESCE(a.prenom || ' ' || a.nom, ''),
		COALESCE(p.prenom || ' ' || p.nom, '')
		FROM devis d
		LEFT JOIN adherent a ON d.adherent_id = a.id
		LEFT JOIN prestataire p ON d.prestataire_id = p.id
		ORDER BY d.date_creation DESC
	`)

	if err != nil {
		log.Println("Erreur getDevis:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	devisList := []models.Devis{}

	for rows.Next() {
		d := models.Devis{}
		rows.Scan(&d.ID, &d.NumeroDevis, &d.DateCreation, &d.ReservationID, &d.PrestataireID,
			&d.AdherentID, &d.Montant, &d.Description, &d.Statut, &d.ValiditeJours,
			&d.NomAdherent, &d.NomPrestataire)
		devisList = append(devisList, d)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(devisList)
}

func createDevis(w http.ResponseWriter, r *http.Request) {
	d := models.Devis{}
	json.NewDecoder(r.Body).Decode(&d)

	if d.NumeroDevis == "" {
		d.NumeroDevis = "DV-" + time.Now().Format("20060102150405")
	}

	if d.ValiditeJours == 0 {
		d.ValiditeJours = 30
	}

	if d.Statut == "" {
		d.Statut = "en_attente"
	}

	err := config.DB.QueryRow(`
		INSERT INTO devis (numero_devis, reservation_id, prestataire_id, adherent_id, montant, description, statut, validite_jours)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
		RETURNING id`,
		d.NumeroDevis, d.ReservationID, d.PrestataireID, d.AdherentID, d.Montant, d.Description, d.Statut, d.ValiditeJours,
	).Scan(&d.ID)

	if err != nil {
		log.Println("Erreur createDevis:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusCreated)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(d)
}

func updateDevis(w http.ResponseWriter, r *http.Request) {
	id := strings.TrimPrefix(r.URL.Path, "/api/devis/")

	d := models.Devis{}
	json.NewDecoder(r.Body).Decode(&d)

	if d.Montant <= 0 {
		http.Error(w, "Le montant doit être strictement supérieur à 0", http.StatusBadRequest)
		return
	}

	if d.ValiditeJours <= 0 {
		http.Error(w, "La validité doit être strictement supérieure à 0 jour", http.StatusBadRequest)
		return
	}

	var currentStatut string
	var interventionExists int
	err := config.DB.QueryRow(`
		SELECT d.statut, COUNT(i.id)
		FROM devis d
		LEFT JOIN intervention i ON i.reservation_id = d.reservation_id
		WHERE d.id = $1
		GROUP BY d.statut
	`, id).Scan(&currentStatut, &interventionExists)

	if err != nil {
		log.Println("Erreur vérification devis:", err)
		http.Error(w, "Devis introuvable", http.StatusNotFound)
		return
	}

	if interventionExists > 0 {
		var currentMontant float64
		err = config.DB.QueryRow(`SELECT montant FROM devis WHERE id = $1`, id).Scan(&currentMontant)
		if err == nil {
			if d.Statut != currentStatut {
				http.Error(w, "Impossible de modifier le statut: intervention déjà créée", http.StatusBadRequest)
				return
			}
			if d.Montant != currentMontant {
				http.Error(w, "Impossible de modifier le montant: intervention déjà créée", http.StatusBadRequest)
				return
			}
		}
	}

	_, err = config.DB.Exec(`
		UPDATE devis SET montant=$1, description=$2, statut=$3, validite_jours=$4
		WHERE id=$5`,
		d.Montant, d.Description, d.Statut, d.ValiditeJours, id,
	)

	if err != nil {
		log.Println("Erreur updateDevis:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Devis mis à jour"})
}

func DevisHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method == "GET" {
		getDevis(w, r)
		return
	}

	if r.Method == "POST" {
		createDevis(w, r)
		return
	}
}

func deleteDevis(w http.ResponseWriter, r *http.Request) {
	id := strings.TrimPrefix(r.URL.Path, "/api/devis/")

	var reservationID int
	err := config.DB.QueryRow(`
		SELECT reservation_id
		FROM devis
		WHERE id = $1
	`, id).Scan(&reservationID)

	if err != nil {
		log.Println("Erreur récupération devis:", err)
		http.Error(w, "Devis introuvable", http.StatusNotFound)
		return
	}

	_, err = config.DB.Exec(`UPDATE devis SET statut = 'annule' WHERE id = $1`, id)
	if err != nil {
		log.Println("Erreur annulation devis:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	_, err = config.DB.Exec(`UPDATE reservation SET statut = 'annule' WHERE id = $1`, reservationID)
	if err != nil {
		log.Println("Erreur annulation reservation:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	_, err = config.DB.Exec(`
		UPDATE intervention
		SET statut = 'annulee'
		WHERE reservation_id = $1
	`, reservationID)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Devis annulé"})
}

func DevisByIDHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method == "PUT" {
		updateDevis(w, r)
		return
	}

	if r.Method == "DELETE" {
		deleteDevis(w, r)
		return
	}

	http.Error(w, "Méthode non autorisée", http.StatusMethodNotAllowed)
}
