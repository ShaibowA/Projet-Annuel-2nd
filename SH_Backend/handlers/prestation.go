package handlers

import (
	"encoding/json"
	"net/http"
	"strings"
	"time"

	"example/SH_Backend/config"
	"example/SH_Backend/middleware"
	"example/SH_Backend/models"
	"example/SH_Backend/utils"
)

func getPrestations(w http.ResponseWriter, r *http.Request) {
	rows, err := config.DB.Query(`
		SELECT p.id, COALESCE(p.nom, ''), p.tarif, p.duree,
		       COALESCE(p.description, ''), COALESCE(p.categorie, ''),
		       COALESCE(p.id_prestataire, 0),
		       COALESCE(pr.nom || ' ' || pr.prenom, ''),
		       COALESCE(p.type_prestation, 'duree_fixe'),
		       COALESCE(p.lieu, 'domicile'),
		       COALESCE((SELECT ROUND(AVG(i.note_senior)::numeric, 1)
		                 FROM intervention i
		                 WHERE i.prestataire_id = p.id_prestataire AND i.note_senior > 0), 0),
		       COALESCE((SELECT COUNT(*)
		                 FROM intervention i
		                 WHERE i.prestataire_id = p.id_prestataire AND i.note_senior > 0), 0)
		FROM prestation p
		LEFT JOIN prestataire pr ON p.id_prestataire = pr.id
		ORDER BY p.id DESC
	`)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	prestations := []models.Prestation{}
	for rows.Next() {
		p := models.Prestation{}
		err := rows.Scan(
			&p.ID, &p.Nom, &p.Tarif, &p.Duree, &p.Description, &p.Categorie,
			&p.IDPrestataire, &p.NomPrestataire, &p.TypePrestation, &p.Lieu,
			&p.NoteMoyenne, &p.NbAvis,
		)
		if err == nil {
			prestations = append(prestations, p)
		}
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(prestations)
}

func getMesPrestations(w http.ResponseWriter, r *http.Request) {
	tokenStr := strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer ")
	claims, err := utils.ValidateToken(tokenStr)
	if err != nil {
		http.Error(w, "Token invalide", http.StatusUnauthorized)
		return
	}
	userID := int(claims["id"].(float64))

	rows, err := config.DB.Query(`
		SELECT p.id, p.id_prestataire, p.nom,
		       COALESCE(p.categorie, ''), COALESCE(p.description, ''),
		       p.tarif, p.duree, COALESCE(p.lieu, ''),
		       COALESCE(p.date_creation::text, ''),
		       pr.nom || ' ' || pr.prenom AS nom_prestataire,
		       COALESCE(p.type_prestation, 'duree_fixe')
		FROM prestation p
		JOIN prestataire pr ON p.id_prestataire = pr.id
		WHERE p.id_prestataire = $1
		ORDER BY p.date_creation DESC
	`, userID)
	if err != nil {
		http.Error(w, "Erreur serveur", http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var prestations []models.Prestation
	for rows.Next() {
		var p models.Prestation
		err := rows.Scan(
			&p.ID, &p.IDPrestataire, &p.Nom, &p.Categorie, &p.Description,
			&p.Tarif, &p.Duree, &p.Lieu, &p.DateCreation, &p.NomPrestataire,
			&p.TypePrestation,
		)
		if err == nil {
			prestations = append(prestations, p)
		}
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(prestations)
}

func createPrestation(w http.ResponseWriter, r *http.Request) {
	tokenStr := strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer ")
	claims, err := utils.ValidateToken(tokenStr)
	if err != nil {
		http.Error(w, "Token invalide", http.StatusUnauthorized)
		return
	}
	idPrestataire := int(claims["id"].(float64))

	var abonnementActif bool
	var statutProfil string
	err = config.DB.QueryRow(`
		SELECT COALESCE(abonnement_actif, false), COALESCE(statut_profil, 'en_attente')
		FROM prestataire WHERE id = $1
	`, idPrestataire).Scan(&abonnementActif, &statutProfil)
	if err != nil {
		http.Error(w, "Erreur serveur", http.StatusInternalServerError)
		return
	}

	if !abonnementActif {
		http.Error(w, "Abonnement inactif", http.StatusForbidden)
		return
	}
	if statutProfil != "valide" {
		http.Error(w, "Profil non valide", http.StatusForbidden)
		return
	}

	p := models.Prestation{}
	if err := json.NewDecoder(r.Body).Decode(&p); err != nil {
		http.Error(w, "JSON invalide", http.StatusBadRequest)
		return
	}

	err = config.DB.QueryRow(`
		INSERT INTO prestation (nom, tarif, duree, description, categorie, id_prestataire, type_prestation, lieu, date_creation)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW()) RETURNING id
	`, p.Nom, p.Tarif, p.Duree, p.Description, p.Categorie, idPrestataire, p.TypePrestation, p.Lieu).Scan(&p.ID)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	p.IDPrestataire = idPrestataire
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(p)
}

func updatePrestation(w http.ResponseWriter, r *http.Request) {
	tokenStr := strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer ")
	claims, _ := utils.ValidateToken(tokenStr)
	userID := int(claims["id"].(float64))
	id := strings.TrimPrefix(r.URL.Path, "/api/prestation/")

	p := models.Prestation{}
	json.NewDecoder(r.Body).Decode(&p)

	var prestataireID int
	config.DB.QueryRow("SELECT id_prestataire FROM prestation WHERE id = $1", id).Scan(&prestataireID)

	if prestataireID != userID {
		http.Error(w, "Interdit", http.StatusForbidden)
		return
	}

	config.DB.Exec(`
		UPDATE prestation
		SET nom = $1, tarif = $2, duree = $3, description = $4, categorie = $5, type_prestation = $6, lieu = $7
		WHERE id = $8
	`, p.Nom, p.Tarif, p.Duree, p.Description, p.Categorie, p.TypePrestation, p.Lieu, id)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "ok"})
}

func deletePrestation(w http.ResponseWriter, r *http.Request) {
	id := strings.TrimPrefix(r.URL.Path, "/api/prestation/")
	config.DB.Exec("DELETE FROM prestation WHERE id = $1", id)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "supprime"})
}

func GetAdminPrestationsStatus(w http.ResponseWriter, r *http.Request) {
	q := `SELECT r.id, COALESCE(r.date_prevu::text, ''), COALESCE(r.statut, ''), COALESCE(p.lieu, ''), COALESCE(p.tarif, 0), 
	      COALESCE(a.prenom || ' ' || a.nom, a.nom, 'Senior'), COALESCE(p.nom, 'Prestation'), COALESCE(pr.nom || ' ' || pr.prenom, pr.nom, 'Expert'),
	      COALESCE(p.duree, 0)
	      FROM reservation r 
	      LEFT JOIN adherent a ON r.id_adherent = a.id 
	      LEFT JOIN prestation p ON r.id_prestation = p.id 
	      LEFT JOIN prestataire pr ON r.id_prestataire = pr.id 
	      ORDER BY r.date_prevu DESC`

	rows, err := config.DB.Query(q)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	futur := []interface{}{}
	courant := []interface{}{}
	passe := []interface{}{}
	maintenant := time.Now()

	for rows.Next() {
		var id, duree int
		var d, s, l, na, np, npr string
		var t float64
		rows.Scan(&id, &d, &s, &l, &t, &na, &np, &npr, &duree)

		item := map[string]interface{}{
			"id": id, "date": d, "statut": s, "lieu": l, "tarif": t,
			"senior": na, "prestation": np, "expert": npr, "duree": duree,
		}

		tParsed, errP := time.Parse(time.RFC3339, d)
		if errP == nil {
			if tParsed.After(maintenant) {
				futur = append(futur, item)
			} else if maintenant.Sub(tParsed).Hours() <= 2 && maintenant.Sub(tParsed).Hours() >= 0 {
				courant = append(courant, item)
			} else {
				passe = append(passe, item)
			}
		} else {
			passe = append(passe, item)
		}
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"a_venir":  futur,
		"en_cours": courant,
		"passes":   passe,
	})
}

func PrestationHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "POST, GET, OPTIONS, PUT, DELETE")
	w.Header().Set("Access-Control-Allow-Headers", "Accept, Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}
	if r.Method == "GET" {
		getPrestations(w, r)
		return
	}
	if r.Method == "POST" {
		middleware.Auth("prestataire", http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			createPrestation(w, r)
		})).ServeHTTP(w, r)
		return
	}
	http.Error(w, "Méthode non autorisée", http.StatusMethodNotAllowed)
}

func MesPrestationsHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Authorization, Content-Type")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}
	middleware.Auth("prestataire", http.HandlerFunc(getMesPrestations)).ServeHTTP(w, r)
}

func PrestationByIDHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "PUT, DELETE, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Authorization, Content-Type")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}
	if r.Method == "PUT" {
		middleware.Auth("prestataire", http.HandlerFunc(updatePrestation)).ServeHTTP(w, r)
		return
	}
	if r.Method == "DELETE" {
		middleware.Auth("prestataire", http.HandlerFunc(deletePrestation)).ServeHTTP(w, r)
		return
	}
}
