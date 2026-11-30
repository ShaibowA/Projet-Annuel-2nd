package handlers

import (
	"encoding/json"
	"example/SH_Backend/config"
	"example/SH_Backend/models"
	"example/SH_Backend/utils"
	"log"
	"net/http"
	"strings"

	"golang.org/x/crypto/bcrypt"
)

func getAdherent(w http.ResponseWriter, r *http.Request) {

	rows, err := config.DB.Query(`
		SELECT id, nom, prenom, email,
		COALESCE(telephone, ''),
		COALESCE(date_naissance::text, ''),
		COALESCE(adresse, ''),
		COALESCE(ville, ''),
		COALESCE(code_postal, ''),
		date_inscription, premier_login,
		COALESCE(statut, 'actif')
		FROM adherent
	`)

	if err != nil {
		log.Println("Erreur getAdherent:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	adherent := []models.Adherent{}

	for rows.Next() {
		a := models.Adherent{}
		rows.Scan(&a.ID, &a.Nom, &a.Prenom, &a.Email, &a.Telephone, &a.DateDeNaissance, &a.Adresse, &a.Ville, &a.CodePostal, &a.DateInscription, &a.PremierLogin, &a.Statut)
		adherent = append(adherent, a)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(adherent)
}

func createAdherent(w http.ResponseWriter, r *http.Request) {
	a := models.AdherentCreate{}
	err := json.NewDecoder(r.Body).Decode(&a)

	hash, err := bcrypt.GenerateFromPassword([]byte(a.Password), bcrypt.DefaultCost)
	if err != nil {
		log.Println("Erreur hash:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	err = config.DB.QueryRow(`
        INSERT INTO adherent (nom, prenom, email, mot_de_passe, telephone, date_naissance, adresse, ville, code_postal)
        VALUES ($1, $2, $3, $4, $5, NULLIF($6, '')::date, $7, $8, $9)
        RETURNING id`,
		a.Nom, a.Prenom, a.Email, string(hash), a.Telephone, a.DateDeNaissance, a.Adresse, a.Ville, a.CodePostal,
	).Scan(&a.ID)

	if err != nil {
		log.Println("Erreur INSERT adherent:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusCreated)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(a.Adherent)
}

func updateAdherent(w http.ResponseWriter, r *http.Request) {

	id := strings.TrimPrefix(r.URL.Path, "/api/adherent/")

	a := models.Adherent{}
	json.NewDecoder(r.Body).Decode(&a)

	_, err := config.DB.Exec(`
		UPDATE adherent SET nom=$1, prenom=$2, email=$3, telephone=$4,
		date_naissance=NULLIF($5, '')::date, adresse=$6, ville=$7, code_postal=$8
		WHERE id=$9`,
		a.Nom, a.Prenom, a.Email, a.Telephone, a.DateDeNaissance, a.Adresse, a.Ville, a.CodePostal, id,
	)

	if err != nil {
		log.Println("Erreur updateAdherent:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Adhérent mis à jour"})
}

func removeAdherent(w http.ResponseWriter, r *http.Request) {

	id := strings.TrimPrefix(r.URL.Path, "/api/adherent/")

	_, err := config.DB.Exec("DELETE FROM adherent WHERE id = $1", id)

	if err != nil {
		log.Println("Erreur removeAdherent:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Adhérent supprimé"})
}

func MonProfilAdherent(w http.ResponseWriter, r *http.Request) {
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

	a := models.AdherentComplet{}
	err = config.DB.QueryRow(`
        SELECT id, nom, prenom, email,
        COALESCE(telephone, ''),
        COALESCE(date_naissance::text, ''),
        COALESCE(adresse, ''),
        COALESCE(ville, ''),
        COALESCE(code_postal, ''),
        date_inscription, premier_login,
        CASE
            WHEN EXISTS (
                SELECT 1 FROM abonnement_adherent
                WHERE adherent_id = adherent.id
                AND statut = 'actif'
                AND date_fin > NOW()
            ) THEN true
            ELSE false
        END as abonnement_actif
        FROM adherent WHERE id = $1`, id,
	).Scan(&a.ID, &a.Nom, &a.Prenom, &a.Email, &a.Telephone, &a.DateDeNaissance, &a.Adresse, &a.Ville, &a.CodePostal, &a.DateInscription, &a.PremierLogin, &a.AbonnementActif)

	if err != nil {
		http.Error(w, "Adhérent non trouvé", http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(a)
}

func BannirAdherent(w http.ResponseWriter, r *http.Request) {
    setCORS(w)
    if r.Method == "OPTIONS" {
        w.WriteHeader(http.StatusOK)
        return
    }

    id := strings.TrimPrefix(r.URL.Path, "/api/adherent/bannir/")

    var statut string
    config.DB.QueryRow("SELECT statut FROM adherent WHERE id = $1", id).Scan(&statut)

    nouveauStatut := "banni"
    if statut == "banni" {
        nouveauStatut = "actif"
    }

    _, err := config.DB.Exec("UPDATE adherent SET statut = $1 WHERE id = $2", nouveauStatut, id)
    if err != nil {
        http.Error(w, err.Error(), http.StatusInternalServerError)
        return
    }

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(map[string]string{"statut": nouveauStatut})
}

func AdherentHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method == "GET" {
		getAdherent(w, r)
		return
	}

	if r.Method == "POST" {
		createAdherent(w, r)
		return
	}
}

func AdherentByIDHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method == "PUT" {
		updateAdherent(w, r)
		return
	}

	if r.Method == "DELETE" {
		removeAdherent(w, r)
		return
	}
}
