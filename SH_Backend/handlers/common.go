package handlers

import (
	"encoding/json"
	"example/SH_Backend/config"
	"net/http"
)

func setCORS(w http.ResponseWriter) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
	w.Header().Set("Content-Type", "application/json")
}

func StatsHandler(w http.ResponseWriter, r *http.Request) {
	setCORS(w)
	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	var stats struct {
		Adherent    int `json:"adherent"`
		Prestataire int `json:"prestataire"`
	}

	config.DB.QueryRow("SELECT COUNT(*) FROM adherent").Scan(&stats.Adherent)
	config.DB.QueryRow("SELECT COUNT(*) FROM prestataire").Scan(&stats.Prestataire)

	json.NewEncoder(w).Encode(stats)
}
