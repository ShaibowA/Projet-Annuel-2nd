package handlers

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
	"time"

	"example/SH_Backend/config"
	"example/SH_Backend/models"
)

const appID = "aa9d757d-412f-44c9-84d9-191743c7c450"
const restKey = ""

func RegisterPlayerID(w http.ResponseWriter, r *http.Request) {
	if r.Method == "OPTIONS" {
		return
	}
	var data models.NotificationRegisterRequest
	json.NewDecoder(r.Body).Decode(&data)
	if data.PlayerID != "" && data.IDAdherent != 0 {
		config.DB.Exec("UPDATE adherent SET player_id = $1 WHERE id = $2", data.PlayerID, data.IDAdherent)
	}
	w.WriteHeader(http.StatusOK)
}

func SendNotifications(w http.ResponseWriter, r *http.Request) {
	if r.Method == "OPTIONS" {
		return
	}

	val := r.Context().Value("user_id")
	if val == nil {
		w.WriteHeader(http.StatusUnauthorized)
		return
	}
	userID := val.(int)

	var data models.NotificationSendRequest
	json.NewDecoder(r.Body).Decode(&data)

	var prenom, dbPID string
	config.DB.QueryRow("SELECT prenom, COALESCE(player_id, '') FROM adherent WHERE id = $1", userID).Scan(&prenom, &dbPID)

	if data.PlayerID == "" {
		data.PlayerID = dbPID
	}

	var pTitre, pDateStr, pPrestataire string
	qPres := `SELECT p.nom, r.date_prevu::text, pr.nom FROM reservation r 
	          LEFT JOIN prestation p ON r.id_prestation = p.id 
	          LEFT JOIN prestataire pr ON r.id_prestataire = pr.id 
	          WHERE r.id_adherent = $1 AND r.statut = 'confirme' AND r.date_prevu > NOW() 
	          ORDER BY r.date_prevu ASC LIMIT 1`
	errPres := config.DB.QueryRow(qPres, userID).Scan(&pTitre, &pDateStr, &pPrestataire)

	var eTitre, eDateStr string
	qEvt := `SELECT e.titre, e.date_evenement::text FROM inscription_evenement ie 
	         JOIN evenement e ON ie.evenement_id = e.id 
	         WHERE ie.adherent_id = $1 AND e.date_evenement > NOW() 
	         ORDER BY e.date_evenement ASC LIMIT 1`
	errEvt := config.DB.QueryRow(qEvt, userID).Scan(&eTitre, &eDateStr)

	msg := "Bonjour " + prenom + ", ravis de vous revoir !"

	var tPres, tEvt time.Time
	hasPres := errPres == nil && len(pDateStr) >= 16
	hasEvt := errEvt == nil && len(eDateStr) >= 16

	if hasPres {
		tPres, _ = time.Parse(time.RFC3339, pDateStr)
	}
	if hasEvt {
		tEvt, _ = time.Parse(time.RFC3339, eDateStr)
	}

	if hasPres && hasEvt {
		if tPres.Before(tEvt) {
			msg = "Prestation : " + pTitre + " avec " + pPrestataire + " le " + pDateStr[8:10] + "/" + pDateStr[5:7] + " a " + pDateStr[11:16]
		} else {
			msg = "Evenement : " + eTitre + " le " + eDateStr[8:10] + "/" + eDateStr[5:7] + " a " + eDateStr[11:16]
		}
	} else if hasPres {
		msg = "Prestation : " + pTitre + " avec " + pPrestataire + " le " + pDateStr[8:10] + "/" + pDateStr[5:7] + " a " + pDateStr[11:16]
	} else if hasEvt {
		msg = "Evenement : " + eTitre + " le " + eDateStr[8:10] + "/" + eDateStr[5:7] + " a " + eDateStr[11:16]
	}

	if data.PlayerID != "" {
		pay := map[string]interface{}{
			"app_id":                       appID,
			"include_subscription_ids":     []string{data.PlayerID},
			"headings":                     map[string]string{"en": "Silver Happy", "fr": "Silver Happy"},
			"contents":                     map[string]string{"en": msg, "fr": msg},
			"web_push_require_interaction": true,
		}
		b, _ := json.Marshal(pay)
		req, _ := http.NewRequest("POST", "https://onesignal.com/api/v1/notifications", bytes.NewBuffer(b))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Basic "+restKey)

		c := &http.Client{}
		res, _ := c.Do(req)

		if res != nil && res.Body != nil {
			defer res.Body.Close()
			buf := new(bytes.Buffer)
			buf.ReadFrom(res.Body)
		}
	} else {
		fmt.Println("Erreur : Aucun PlayerID trouve pour l'envoi")
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{
		"status":  "sent",
		"message": msg,
	})
}

func AdminSendNotification(w http.ResponseWriter, r *http.Request) {
	var b struct {
		Cible    string `json:"cible"`
		SeniorID int    `json:"senior_id"`
		Titre    string `json:"titre"`
		Message  string `json:"message"`
	}
	json.NewDecoder(r.Body).Decode(&b)

	compteur := 0

	if b.Cible == "TOUS" {
		rows, _ := config.DB.Query("SELECT player_id FROM adherent WHERE player_id IS NOT NULL AND player_id != ''")
		if rows != nil {
			defer rows.Close()
			for rows.Next() {
				var pid string
				rows.Scan(&pid)
				p := map[string]interface{}{
					"app_id":                   appID,
					"include_subscription_ids": []string{pid},
					"headings":                 map[string]string{"en": b.Titre, "fr": b.Titre},
					"contents":                 map[string]string{"en": b.Message, "fr": b.Message},
				}
				js, _ := json.Marshal(p)
				req, _ := http.NewRequest("POST", "https://onesignal.com/api/v1/notifications", bytes.NewBuffer(js))
				req.Header.Set("Authorization", "Basic "+restKey)
				req.Header.Set("Content-Type", "application/json")
				(&http.Client{}).Do(req)
				compteur++
			}
		}
	} else {
		var pid string
		config.DB.QueryRow("SELECT player_id FROM adherent WHERE id = $1", b.SeniorID).Scan(&pid)
		if pid != "" {
			p := map[string]interface{}{
				"app_id":                   appID,
				"include_subscription_ids": []string{pid},
				"headings":                 map[string]string{"en": b.Titre, "fr": b.Titre},
				"contents":                 map[string]string{"en": b.Message, "fr": b.Message},
			}
			js, _ := json.Marshal(p)
			req, _ := http.NewRequest("POST", "https://onesignal.com/api/v1/notifications", bytes.NewBuffer(js))
			req.Header.Set("Authorization", "Basic "+restKey)
			req.Header.Set("Content-Type", "application/json")
			(&http.Client{}).Do(req)
			compteur++
		}
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"status":  "ok",
		"message": "Notification(s) expédiée(s) avec succès",
		"count":   compteur,
	})
}

func GetNotificationStats(w http.ResponseWriter, r *http.Request) {
	var t, a int
	config.DB.QueryRow("SELECT COUNT(*) FROM adherent").Scan(&t)
	config.DB.QueryRow("SELECT COUNT(*) FROM adherent WHERE player_id IS NOT NULL AND player_id != ''").Scan(&a)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]int{
		"total":        t,
		"seniors":      a,
		"prestataires": 0,
		"erreurs":      0,
	})
}

func GetSeniorsList(w http.ResponseWriter, r *http.Request) {
	rows, _ := config.DB.Query("SELECT id, prenom, nom, email FROM adherent WHERE player_id IS NOT NULL AND player_id != ''")
	var l []map[string]interface{}
	if rows != nil {
		defer rows.Close()
		for rows.Next() {
			var id int
			var p, n, e string
			rows.Scan(&id, &p, &n, &e)
			l = append(l, map[string]interface{}{"id": id, "prenom": p, "nom": n, "email": e})
		}
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(l)
}
