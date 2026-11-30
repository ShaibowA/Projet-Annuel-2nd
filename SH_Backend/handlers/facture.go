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

func getFacturesClient(w http.ResponseWriter, r *http.Request) {
	rows, err := config.DB.Query(`
		SELECT fc.id, fc.numero_facture,
		COALESCE(fc.date_facture::text, ''),
		COALESCE(fc.montant, 0),
		COALESCE(fc.statut, 'impaye'),
		COALESCE(fc.id_reservation, 0),
		COALESCE(fc.id_adherent, 0),
		COALESCE(a.prenom || ' ' || a.nom, '')
		FROM facture_client fc
		LEFT JOIN adherent a ON fc.id_adherent = a.id
		ORDER BY fc.date_facture DESC
	`)

	if err != nil {
		log.Println("Erreur getFacturesClient:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	factures := []models.FactureClient{}

	for rows.Next() {
		f := models.FactureClient{}
		rows.Scan(&f.ID, &f.NumeroFacture, &f.DateFacture, &f.Montant, &f.Statut, &f.IDReservation, &f.IDAdherent, &f.NomAdherent)
		factures = append(factures, f)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(factures)
}

func createFactureClient(w http.ResponseWriter, r *http.Request) {
	f := models.FactureClient{}
	json.NewDecoder(r.Body).Decode(&f)

	if f.NumeroFacture == "" {
		f.NumeroFacture = "FC-" + time.Now().Format("20060102150405")
	}

	err := config.DB.QueryRow(`
		INSERT INTO facture_client (numero_facture, montant, statut, id_reservation, id_adherent)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING id`,
		f.NumeroFacture, f.Montant, f.Statut, f.IDReservation, f.IDAdherent,
	).Scan(&f.ID)

	if err != nil {
		log.Println("Erreur createFactureClient:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusCreated)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(f)
}

func updateFactureClient(w http.ResponseWriter, r *http.Request) {
	id := strings.TrimPrefix(r.URL.Path, "/api/facture-client/")

	f := models.FactureClient{}
	json.NewDecoder(r.Body).Decode(&f)

	_, err := config.DB.Exec(`
		UPDATE facture_client SET numero_facture=$1, montant=$2, statut=$3, id_reservation=$4, id_adherent=$5
		WHERE id=$6`,
		f.NumeroFacture, f.Montant, f.Statut, f.IDReservation, f.IDAdherent, id,
	)

	if err != nil {
		log.Println("Erreur updateFactureClient:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Facture mise à jour"})
}

func deleteFactureClient(w http.ResponseWriter, r *http.Request) {
	id := strings.TrimPrefix(r.URL.Path, "/api/facture-client/")

	_, err := config.DB.Exec("DELETE FROM facture_client WHERE id = $1", id)

	if err != nil {
		log.Println("Erreur deleteFactureClient:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Facture supprimée"})
}

func getFacturesFournisseur(w http.ResponseWriter, r *http.Request) {
	rows, err := config.DB.Query(`
		SELECT ff.id, ff.numero_facture,
		COALESCE(ff.date_facture::text, ''),
		COALESCE(ff.montant, 0),
		COALESCE(ff.commission, 0),
		COALESCE(ff.montant_final, 0),
		COALESCE(ff.statut, 'impaye'),
		COALESCE(ff.id_reservation, 0),
		COALESCE(ff.id_prestataire, 0),
		COALESCE(p.prenom || ' ' || p.nom, '')
		FROM facture_fournisseur ff
		LEFT JOIN prestataire p ON ff.id_prestataire = p.id
		ORDER BY ff.date_facture DESC
	`)

	if err != nil {
		log.Println("Erreur getFacturesFournisseur:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	factures := []models.FactureFournisseur{}

	for rows.Next() {
		f := models.FactureFournisseur{}
		rows.Scan(&f.ID, &f.NumeroFacture, &f.DateFacture, &f.Montant, &f.Commission, &f.MontantFinal, &f.Statut, &f.IDReservation, &f.IDPrestataire, &f.NomPrestataire)
		factures = append(factures, f)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(factures)
}

func createFactureFournisseur(w http.ResponseWriter, r *http.Request) {
	f := models.FactureFournisseur{}
	json.NewDecoder(r.Body).Decode(&f)

	if f.NumeroFacture == "" {
		f.NumeroFacture = "FF-" + time.Now().Format("20060102150405")
	}

	err := config.DB.QueryRow(`
		INSERT INTO facture_fournisseur (numero_facture, montant, commission, montant_final, statut, id_reservation, id_prestataire)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
		RETURNING id`,
		f.NumeroFacture, f.Montant, f.Commission, f.MontantFinal, f.Statut, f.IDReservation, f.IDPrestataire,
	).Scan(&f.ID)

	if err != nil {
		log.Println("Erreur createFactureFournisseur:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusCreated)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(f)
}

func updateFactureFournisseur(w http.ResponseWriter, r *http.Request) {
	id := strings.TrimPrefix(r.URL.Path, "/api/facture-fournisseur/")

	f := models.FactureFournisseur{}
	json.NewDecoder(r.Body).Decode(&f)

	_, err := config.DB.Exec(`
		UPDATE facture_fournisseur SET numero_facture=$1, montant=$2, commission=$3, montant_final=$4, statut=$5, id_reservation=$6, id_prestataire=$7
		WHERE id=$8`,
		f.NumeroFacture, f.Montant, f.Commission, f.MontantFinal, f.Statut, f.IDReservation, f.IDPrestataire, id,
	)

	if err != nil {
		log.Println("Erreur updateFactureFournisseur:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Facture mise à jour"})
}

func deleteFactureFournisseur(w http.ResponseWriter, r *http.Request) {
	id := strings.TrimPrefix(r.URL.Path, "/api/facture-fournisseur/")

	_, err := config.DB.Exec("DELETE FROM facture_fournisseur WHERE id = $1", id)

	if err != nil {
		log.Println("Erreur deleteFactureFournisseur:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Facture supprimée"})
}

func FactureClientHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method == "GET" {
		getFacturesClient(w, r)
		return
	}

	if r.Method == "POST" {
		createFactureClient(w, r)
		return
	}
}

func FactureClientByIDHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method == "PUT" {
		updateFactureClient(w, r)
		return
	}

	if r.Method == "DELETE" {
		deleteFactureClient(w, r)
		return
	}
}

func FactureFournisseurHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method == "GET" {
		getFacturesFournisseur(w, r)
		return
	}

	if r.Method == "POST" {
		createFactureFournisseur(w, r)
		return
	}
}

func FactureFournisseurByIDHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method == "PUT" {
		updateFactureFournisseur(w, r)
		return
	}

	if r.Method == "DELETE" {
		deleteFactureFournisseur(w, r)
		return
	}
}
