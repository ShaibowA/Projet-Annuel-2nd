package handlers

import (
	"encoding/json"
	"example/SH_Backend/config"
	"example/SH_Backend/models"
	"example/SH_Backend/utils"
	"log"
	"net/http"
	"strings"
	"time"
)

func getReservations(w http.ResponseWriter, r *http.Request) {
	rows, err := config.DB.Query(`
    SELECT r.id,
    COALESCE(r.date_reservation::text, ''),
    COALESCE(r.date_prevu::text, ''),
    COALESCE(r.date_proposee::text, ''),
    COALESCE(p.duree, 0),
    COALESCE(r.statut, 'en_attente'),
    COALESCE(r.id_adherent, 0),
    COALESCE(r.id_prestation, 0),
    COALESCE(r.id_prestataire, 0),
    COALESCE(a.prenom || ' ' || a.nom, ''),
    COALESCE(p.nom, ''),
    COALESCE(pr.prenom || ' ' || pr.nom, ''),
    COALESCE(p.lieu, 'domicile'),
    COALESCE(p.tarif, 0),
    COALESCE(i.id, 0),
    COALESCE(i.statut, ''),
    COALESCE(i.date_intervention::text, ''),
    COALESCE(i.note_senior, 0),
    COALESCE(i.commentaire_senior, ''),
    COALESCE(i.commentaire_masque, false)
    FROM reservation r
    LEFT JOIN adherent a ON r.id_adherent = a.id
    LEFT JOIN prestation p ON r.id_prestation = p.id
    LEFT JOIN prestataire pr ON r.id_prestataire = pr.id
    LEFT JOIN intervention i ON r.id = i.reservation_id
    ORDER BY r.date_reservation DESC
`)

	if err != nil {
		log.Println("Erreur getReservations:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	reservations := []models.Reservation{}

	for rows.Next() {
		r := models.Reservation{}
		rows.Scan(&r.ID, &r.DateReservation, &r.DatePrevu, &r.DateProposee, &r.Duree, &r.Statut, &r.IDAdherent, &r.IDPrestation, &r.IDPrestataire, &r.NomAdherent, &r.NomPrestation, &r.NomPrestataire, &r.Lieu, &r.Tarif, &r.InterventionID, &r.InterventionStatut, &r.DateIntervention, &r.NoteSenior, &r.CommentaireSenior, &r.CommentaireMasque)
		reservations = append(reservations, r)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(reservations)
}

func createReservation(w http.ResponseWriter, r *http.Request) {
	res := models.Reservation{}
	json.NewDecoder(r.Body).Decode(&res)

	datePrevu, err := time.Parse(time.RFC3339, res.DatePrevu)
	if err != nil {
		log.Println("Erreur parsing date:", err)
		http.Error(w, "Format de date invalide", http.StatusBadRequest)
		return
	}

	if datePrevu.Before(time.Now()) {
		http.Error(w, "Impossible de réserver une date passée", http.StatusBadRequest)
		return
	}

	var dureePrestation int
	err = config.DB.QueryRow(`
        SELECT COALESCE(duree, 0)
        FROM prestation
        WHERE id = $1
    `, res.IDPrestation).Scan(&dureePrestation)

	if err != nil {
		log.Println("Erreur récupération durée prestation:", err)
		http.Error(w, "Prestation introuvable", http.StatusBadRequest)
		return
	}

	if dureePrestation <= 0 {
		http.Error(w, "Cette prestation ne peut pas être réservée en ligne (durée non définie)", http.StatusBadRequest)
		return
	}

	dateFin := datePrevu.Add(time.Duration(dureePrestation) * time.Minute)

	var conflitSenior int
	err = config.DB.QueryRow(`
        SELECT COUNT(*)
        FROM reservation r
        JOIN prestation p ON r.id_prestation = p.id
        WHERE r.id_adherent = $1
          AND r.statut IN ('en_attente', 'confirme')
          AND r.date_prevu < $2
          AND (r.date_prevu + (COALESCE(p.duree, 0) || ' minutes')::INTERVAL) > $3
    `, res.IDAdherent, dateFin, datePrevu).Scan(&conflitSenior)

	if err != nil {
		log.Println("Erreur vérification conflit senior:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	if conflitSenior > 0 {
		http.Error(w, "Vous avez déjà une réservation qui chevauche ce créneau", http.StatusBadRequest)
		return
	}

	var conflitPrestataire int
	err = config.DB.QueryRow(`
        SELECT COUNT(*)
        FROM reservation r
        JOIN prestation p ON r.id_prestation = p.id
        WHERE r.id_prestataire = $1
          AND r.statut IN ('en_attente', 'confirme')
          AND r.date_prevu < $2
          AND (r.date_prevu + (COALESCE(p.duree, 0) || ' minutes')::INTERVAL) > $3
    `, res.IDPrestataire, dateFin, datePrevu).Scan(&conflitPrestataire)

	if err != nil {
		log.Println("Erreur vérification conflit prestataire:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	if conflitPrestataire > 0 {
		http.Error(w, "Le prestataire n'est pas disponible sur ce créneau", http.StatusBadRequest)
		return
	}

	err = config.DB.QueryRow(`
        INSERT INTO reservation (date_reservation, date_prevu, statut, id_adherent, id_prestation, id_prestataire)
        VALUES ($1, $2, 'en_attente', $3, $4, $5)
        RETURNING id`,
		res.DateReservation, res.DatePrevu, res.IDAdherent, res.IDPrestation, res.IDPrestataire,
	).Scan(&res.ID)

	if err != nil {
		log.Println("Erreur createReservation:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusCreated)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(res)
}

func updateReservation(w http.ResponseWriter, r *http.Request) {
	id := strings.TrimPrefix(r.URL.Path, "/api/reservation/")

	res := models.Reservation{}
	json.NewDecoder(r.Body).Decode(&res)

	var statutActuel string
	err := config.DB.QueryRow(`
        SELECT statut
        FROM reservation
        WHERE id = $1
    `, id).Scan(&statutActuel)

	if err != nil {
		log.Println("Erreur récupération réservation:", err)
		http.Error(w, "Réservation introuvable", http.StatusNotFound)
		return
	}

	if res.Statut == "annule" {
		var devisAccepte int
		err = config.DB.QueryRow(`
            SELECT COUNT(*)
            FROM devis
            WHERE reservation_id = $1 AND statut = 'accepte'
        `, id).Scan(&devisAccepte)

		if err != nil {
			log.Println("Erreur vérification devis:", err)
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}

		if devisAccepte > 0 {
			http.Error(w, "Impossible d'annuler une réservation avec un devis déjà accepté. Contactez l'administration.", http.StatusForbidden)
			return
		}

		var interventionExiste int
		err = config.DB.QueryRow(`
            SELECT COUNT(*)
            FROM intervention
            WHERE reservation_id = $1
        `, id).Scan(&interventionExiste)

		if err != nil {
			log.Println("Erreur vérification intervention:", err)
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}

		if interventionExiste > 0 {
			http.Error(w, "Impossible d'annuler une réservation avec une intervention associée. Contactez l'administration.", http.StatusForbidden)
			return
		}
	}

	_, err = config.DB.Exec(`
        UPDATE reservation SET statut=$1
        WHERE id=$2`,
		res.Statut, id,
	)

	if err != nil {
		log.Println("Erreur updateReservation:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Réservation mise à jour"})
}

func deleteReservation(w http.ResponseWriter, r *http.Request) {
	id := strings.TrimPrefix(r.URL.Path, "/api/reservation/")

	_, err := config.DB.Exec("DELETE FROM reservation WHERE id = $1", id)
	if err != nil {
		log.Println("Erreur deleteReservation:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Réservation supprimée"})
}

func ValiderReservation(w http.ResponseWriter, r *http.Request) {
	setCORS(w)
	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	id := strings.TrimPrefix(r.URL.Path, "/api/reservation/valider/")

	tokenStr := strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer ")
	claims, err := utils.ValidateToken(tokenStr)
	if err != nil {
		http.Error(w, "Token invalide", http.StatusUnauthorized)
		return
	}
	idPrestataire := int(claims["id"].(float64))

	_, err = config.DB.Exec(`
        UPDATE reservation SET statut='confirme'
        WHERE id=$1 AND id_prestataire=$2`,
		id, idPrestataire,
	)

	if err != nil {
		log.Println("Erreur ValiderReservation:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Réservation confirmée"})
}

func RefuserReservation(w http.ResponseWriter, r *http.Request) {
	setCORS(w)
	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	id := strings.TrimPrefix(r.URL.Path, "/api/reservation/refuser/")

	tokenStr := strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer ")
	claims, err := utils.ValidateToken(tokenStr)
	if err != nil {
		http.Error(w, "Token invalide", http.StatusUnauthorized)
		return
	}
	idPrestataire := int(claims["id"].(float64))

	_, err = config.DB.Exec(`
        UPDATE reservation SET statut='refuse'
        WHERE id=$1 AND id_prestataire=$2`,
		id, idPrestataire,
	)

	if err != nil {
		log.Println("Erreur RefuserReservation:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Réservation refusée"})
}

func ConfirmerReservation(w http.ResponseWriter, r *http.Request) {
	setCORS(w)
	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	id := strings.TrimPrefix(r.URL.Path, "/api/reservation/confirmer/")

	_, err := config.DB.Exec(`
        UPDATE reservation SET statut='confirme', date_prevu=date_proposee
        WHERE id=$1`,
		id,
	)

	if err != nil {
		log.Println("Erreur ConfirmerReservation:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Réservation confirmée"})
}

func ReservationHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method == "GET" {
		getReservations(w, r)
		return
	}

	if r.Method == "POST" {
		createReservation(w, r)
		return
	}
}

func ReservationByIDHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method == "PUT" {
		updateReservation(w, r)
		return
	}

	if r.Method == "DELETE" {
		deleteReservation(w, r)
		return
	}

	http.Error(w, "Méthode non autorisée", http.StatusMethodNotAllowed)
}
