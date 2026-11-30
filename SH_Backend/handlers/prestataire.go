package handlers

import (
	"encoding/json"
	"example/SH_Backend/config"
	"example/SH_Backend/models"
	"example/SH_Backend/utils"
	"golang.org/x/crypto/bcrypt"
	"log"
	"net/http"
	"strings"
)

func getPrestataire(w http.ResponseWriter, r *http.Request) {

	rows, err := config.DB.Query(`
      SELECT id, nom, prenom, email,
      COALESCE(telephone, ''),
      COALESCE(entreprise, ''),
      COALESCE(date_inscription::text, ''),
      COALESCE(statut_profil, 'en_attente')
      FROM prestataire
      ORDER BY id DESC
    `)

	if err != nil {
		log.Println("Erreur getPrestataire:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	prestataires := []models.Prestataire{}

	for rows.Next() {
		p := models.Prestataire{}
		rows.Scan(&p.ID, &p.Nom, &p.Prenom, &p.Email, &p.Telephone, &p.Entreprise, &p.DateInscription, &p.StatutProfil)
		prestataires = append(prestataires, p)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(prestataires)
}

func createPrestataire(w http.ResponseWriter, r *http.Request) {
	p := models.Prestataire{}

	err := json.NewDecoder(r.Body).Decode(&p)
	if err != nil {
		log.Println("Erreur décodage JSON:", err)
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(p.Password), bcrypt.DefaultCost)
	if err != nil {
		log.Println("Erreur hash:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	err = config.DB.QueryRow(`
		INSERT INTO prestataire (nom, prenom, email, mot_de_passe, telephone, siret, entreprise, adresse, ville, code_postal)
		VALUES ($1, $2, $3, $4, $5, NULLIF($6, ''), NULLIF($7, ''), $8, $9, $10)
		RETURNING id`,
		p.Nom, p.Prenom, p.Email, string(hash), p.Telephone, p.Siret, p.Entreprise, p.Adresse, p.Ville, p.CodePostal,
	).Scan(&p.ID)

	if err != nil {
		log.Println("Erreur INSERT prestataire:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusCreated)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(p)
}

func updatePrestataire(w http.ResponseWriter, r *http.Request) {

	id := strings.TrimPrefix(r.URL.Path, "/api/prestataire/")

	p := models.Prestataire{}
	json.NewDecoder(r.Body).Decode(&p)

	_, err := config.DB.Exec(`
        UPDATE prestataire
        SET nom=$1, prenom=$2, email=$3, telephone=$4,
            entreprise=$5, siret=$6, type_service=$7,
            adresse=$8, ville=$9, code_postal=$10, description=$11
        WHERE id=$12`,
		p.Nom, p.Prenom, p.Email, p.Telephone,
		p.Entreprise, p.Siret, p.TypeService,
		p.Adresse, p.Ville, p.CodePostal, p.Description,
		id,
	)

	if err != nil {
		log.Println("Erreur updatePrestataire:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Prestataire mis à jour"})
}

func removePrestataire(w http.ResponseWriter, r *http.Request) {

	id := strings.TrimPrefix(r.URL.Path, "/api/prestataire/")

	var statut string
	var dateFin string
	err := config.DB.QueryRow(`
		SELECT statut, COALESCE(date_fin::text, '')
		FROM abonnement_prestataire
		WHERE prestataire_id = $1
		ORDER BY date_debut DESC
		LIMIT 1
	`, id).Scan(&statut, &dateFin)

	if err == nil {
		if statut == "actif" || statut == "resilie" {
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(http.StatusBadRequest)
			json.NewEncoder(w).Encode(map[string]string{
				"error": "Impossible de supprimer ce prestataire : abonnement actif jusqu'au " + dateFin,
			})
			return
		}
	}

	config.DB.Exec("DELETE FROM intervention WHERE prestataire_id = $1", id)
	config.DB.Exec("DELETE FROM facture_fournisseur WHERE id_prestataire = $1", id)
	config.DB.Exec("DELETE FROM facture_prestataire WHERE prestataire_id = $1", id)
	config.DB.Exec("DELETE FROM reservation WHERE id_prestataire = $1", id)
	config.DB.Exec("DELETE FROM contrat WHERE id_prestataire = $1", id)
	config.DB.Exec("DELETE FROM abonnement_prestataire WHERE prestataire_id = $1", id)
	config.DB.Exec("DELETE FROM prestation WHERE id_prestataire = $1", id)

	_, err = config.DB.Exec("DELETE FROM prestataire WHERE id = $1", id)

	if err != nil {
		log.Println("Erreur finale removePrestataire:", err)
		http.Error(w, "Impossible de supprimer le prestataire", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]string{"message": "Prestataire et toutes ses données supprimés avec succès"})
}

func MonProfilPrestataire(w http.ResponseWriter, r *http.Request) {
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

    p := models.Prestataire{}
    err = config.DB.QueryRow(`
        SELECT id, nom, prenom, email,
        COALESCE(telephone, ''), COALESCE(entreprise, ''),
        COALESCE(siret, ''), COALESCE(type_service, ''),
        COALESCE(adresse, ''), COALESCE(ville, ''),
        COALESCE(code_postal, ''), COALESCE(description, ''),
        COALESCE(statut_profil, 'en_attente')
        FROM prestataire WHERE id = $1`, id,
    ).Scan(&p.ID, &p.Nom, &p.Prenom, &p.Email, &p.Telephone, &p.Entreprise, &p.Siret, &p.TypeService, &p.Adresse, &p.Ville, &p.CodePostal, &p.Description, &p.StatutProfil)

    if err != nil {
        http.Error(w, "Prestataire non trouvé", http.StatusNotFound)
        return
    }

	w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(p)
}

func BannirPrestataire(w http.ResponseWriter, r *http.Request) {
    setCORS(w)
    if r.Method == "OPTIONS" {
        w.WriteHeader(http.StatusOK)
        return
    }

    id := strings.TrimPrefix(r.URL.Path, "/api/prestataire/bannir/")

    var statut string
    config.DB.QueryRow("SELECT statut FROM prestataire WHERE id = $1", id).Scan(&statut)

    nouveauStatut := "banni"
    if statut == "banni" {
        nouveauStatut = "actif"
    }

    _, err := config.DB.Exec("UPDATE prestataire SET statut = $1 WHERE id = $2", nouveauStatut, id)
    if err != nil {
        http.Error(w, err.Error(), http.StatusInternalServerError)
        return
    }

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(map[string]string{"statut": nouveauStatut})
}

func PrestataireHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method == "GET" {
		getPrestataire(w, r)
		return
	}

	if r.Method == "POST" {
		createPrestataire(w, r)
		return
	}

}

func PrestataireByIDHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method == "PUT" {
		updatePrestataire(w, r)
		return
	}

	if r.Method == "DELETE" {
		removePrestataire(w, r)
		return
	}
}
