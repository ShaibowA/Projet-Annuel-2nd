package handlers

import (
	"encoding/json"
	"example/SH_Backend/config"
	"net/http"
	"strconv"
)

func GetTauxCommission() (float64, error) {
	var valeur string
	err := config.DB.QueryRow("SELECT valeur FROM configuration WHERE cle = 'taux_commission'").Scan(&valeur)
	if err != nil {
		return 0.01, err
	}
	taux, err := strconv.ParseFloat(valeur, 64)
	if err != nil {
		return 0.01, err
	}
	return taux, nil
}

func ConfigurationHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, PUT, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	if r.Method == http.MethodGet {
		rows, err := config.DB.Query(`
			SELECT cle, valeur, COALESCE(description, '')
			FROM configuration
			ORDER BY cle
		`)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la récupération de la configuration",
			})
			return
		}
		defer rows.Close()

		var configurations []map[string]interface{}

		for rows.Next() {
			var cle, valeur, description string
			err := rows.Scan(&cle, &valeur, &description)
			if err != nil {
				continue
			}

			configurations = append(configurations, map[string]interface{}{
				"cle":         cle,
				"valeur":      valeur,
				"description": description,
			})
		}

		respondJSON(w, http.StatusOK, configurations)
		return
	}

	if r.Method == http.MethodPut {
		var req struct {
			Cle    string `json:"cle"`
			Valeur string `json:"valeur"`
		}

		err := json.NewDecoder(r.Body).Decode(&req)
		if err != nil {
			respondJSON(w, http.StatusBadRequest, map[string]string{
				"error": "Données invalides",
			})
			return
		}

		if req.Cle == "taux_commission" {
			taux, err := strconv.ParseFloat(req.Valeur, 64)
			if err != nil || taux < 0 || taux > 1 {
				respondJSON(w, http.StatusBadRequest, map[string]string{
					"error": "Taux de commission invalide (doit être entre 0 et 1)",
				})
				return
			}
		}

		_, err = config.DB.Exec(`
			UPDATE configuration
			SET valeur = $1, date_modification = CURRENT_TIMESTAMP
			WHERE cle = $2
		`, req.Valeur, req.Cle)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la mise à jour",
			})
			return
		}

		respondJSON(w, http.StatusOK, map[string]string{
			"message": "Configuration mise à jour",
		})
		return
	}

	respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
		"error": "Méthode non autorisée",
	})
}
