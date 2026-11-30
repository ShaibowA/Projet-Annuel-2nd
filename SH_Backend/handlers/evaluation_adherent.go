package handlers

import (
	"encoding/json"
	"example/SH_Backend/config"
	"net/http"
	"strconv"
	"strings"
	"time"
)

type EvaluationRequest struct {
	Note        int    `json:"note"`
	Commentaire string `json:"commentaire"`
}

func EvaluerInterventionAdherentHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "PUT, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	if r.Method != http.MethodPut {
		respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
			"error": "Méthode non autorisée",
		})
		return
	}

	userID := r.Context().Value("user_id").(int)

	interventionIDStr := strings.TrimPrefix(r.URL.Path, "/api/adherent/intervention/")
	interventionIDStr = strings.TrimSuffix(interventionIDStr, "/evaluation")
	interventionID, err := strconv.Atoi(interventionIDStr)
	if err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "ID intervention invalide",
		})
		return
	}

	var req EvaluationRequest
	err = json.NewDecoder(r.Body).Decode(&req)
	if err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "Données JSON invalides",
		})
		return
	}

	if req.Note < 1 || req.Note > 5 {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "La note doit être entre 1 et 5",
		})
		return
	}

	var adherentID, noteSenior int
	var statut, dateIntervention string

	err = config.DB.QueryRow(`
		SELECT adherent_id, statut, COALESCE(date_intervention::text, ''), note_senior
		FROM intervention
		WHERE id = $1
	`, interventionID).Scan(&adherentID, &statut, &dateIntervention, &noteSenior)

	if err != nil {
		respondJSON(w, http.StatusNotFound, map[string]string{
			"error": "Intervention introuvable",
		})
		return
	}

	if adherentID != userID {
		respondJSON(w, http.StatusForbidden, map[string]string{
			"error": "Cette intervention ne vous appartient pas",
		})
		return
	}

	if statut != "realisee" {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "L'intervention doit être réalisée pour pouvoir être notée",
		})
		return
	}

	if noteSenior > 0 {
		respondJSON(w, http.StatusBadRequest, map[string]string{
			"error": "Cette intervention a déjà été notée",
		})
		return
	}

	if dateIntervention != "" {
		dateInterv, err := time.Parse("2006-01-02 15:04:05", dateIntervention[:19])
		if err == nil {
			now := time.Now()
			if now.Before(dateInterv) {
				respondJSON(w, http.StatusBadRequest, map[string]string{
					"error": "Vous ne pouvez pas noter une intervention avant qu'elle ait eu lieu",
				})
				return
			}
		}
	}

	_, err = config.DB.Exec(`
		UPDATE intervention
		SET note_senior = $1, commentaire_senior = $2
		WHERE id = $3
	`, req.Note, req.Commentaire, interventionID)

	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Erreur lors de l'enregistrement de l'évaluation",
		})
		return
	}

	respondJSON(w, http.StatusOK, map[string]string{
		"message": "Évaluation enregistrée avec succès",
	})
}
