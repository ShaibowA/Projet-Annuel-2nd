package handlers

import (
	"encoding/json"
	"example/SH_Backend/config"
	"example/SH_Backend/utils"
	"log"
	"net/http"
	"strings"
)

func getMesCommandes(w http.ResponseWriter, r *http.Request) {
	tokenStr := strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer ")
	claims, err := utils.ValidateToken(tokenStr)
	if err != nil {
		http.Error(w, "Token invalide", http.StatusUnauthorized)
		return
	}

	idAdherent := int(claims["id"].(float64))

	rows, err := config.DB.Query(`
		SELECT id, date_commande, montant_total, statut
		FROM commande
		WHERE id_adherent = $1
		ORDER BY date_commande DESC
	`, idAdherent)

	if err != nil {
		log.Println("Erreur getMesCommandes:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	type Commande struct {
		ID           int     `json:"id"`
		DateCommande string  `json:"date_commande"`
		MontantTotal float64 `json:"montant_total"`
		Statut       string  `json:"statut"`
	}

	commandes := []Commande{}
	for rows.Next() {
		c := Commande{}
		rows.Scan(&c.ID, &c.DateCommande, &c.MontantTotal, &c.Statut)
		commandes = append(commandes, c)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(commandes)
}

func createCommande(w http.ResponseWriter, r *http.Request) {
	tokenStr := strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer ")
	claims, err := utils.ValidateToken(tokenStr)
	if err != nil {
		http.Error(w, "Token invalide", http.StatusUnauthorized)
		return
	}

	idAdherent := int(claims["id"].(float64))

	var body struct {
		Items []struct {
			IDArticle int     `json:"id"`
			Nom       string  `json:"nom"`
			Prix      float64 `json:"prix"`
			Quantite  int     `json:"quantite"`
		} `json:"items"`
		StripeSessionID string `json:"stripe_session_id"`
	}
	json.NewDecoder(r.Body).Decode(&body)

	var total float64
	for _, item := range body.Items {
		total += item.Prix * float64(item.Quantite)
	}

	var idCommande int
	err = config.DB.QueryRow(`
		INSERT INTO commande (id_adherent, montant_total, statut, stripe_session_id)
		VALUES ($1, $2, 'payee', $3)
		RETURNING id`,
		idAdherent, total, body.StripeSessionID,
	).Scan(&idCommande)

	if err != nil {
		log.Println("Erreur createCommande:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	for _, item := range body.Items {
		_, err = config.DB.Exec(`
        INSERT INTO commande_article (id_commande, id_article, nom_article, prix_unitaire, quantite)
        VALUES ($1, $2, $3, $4, $5)`,
			idCommande, item.IDArticle, item.Nom, item.Prix, item.Quantite,
		)
		if err != nil {
			log.Println("Erreur insertion article:", err)
		}

		_, err = config.DB.Exec(`
        UPDATE article SET stock = stock - $1 WHERE id = $2`,
			item.Quantite, item.IDArticle,
		)
		if err != nil {
			log.Println("Erreur mise à jour stock:", err)
		}
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"message":     "Commande créée",
		"id_commande": idCommande,
	})
}

func CommandeHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method == "GET" {
		getMesCommandes(w, r)
		return
	}

	if r.Method == "POST" {
		createCommande(w, r)
		return
	}
}
