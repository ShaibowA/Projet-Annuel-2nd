package handlers

import (
	"example/SH_Backend/config"
	"net/http"
	"strings"
)

func MasquerCommentaireHandler(w http.ResponseWriter, r *http.Request) {

	setCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method != http.MethodPut {
		respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
			"error": "Méthode non autorisée",
		})
		return
	}

	interventionIDStr := strings.TrimPrefix(r.URL.Path, "/api/admin/evaluation/")
	interventionIDStr = strings.TrimSuffix(interventionIDStr, "/masquer")

	var commentaireMasque bool
	err := config.DB.QueryRow(`
		SELECT commentaire_masque
		FROM intervention
		WHERE id = $1
	`, interventionIDStr).Scan(&commentaireMasque)

	if err != nil {
		respondJSON(w, http.StatusNotFound, map[string]string{
			"error": "Intervention introuvable",
		})
		return
	}

	nouveauStatut := !commentaireMasque

	_, err = config.DB.Exec(`
		UPDATE intervention
		SET commentaire_masque = $1
		WHERE id = $2
	`, nouveauStatut, interventionIDStr)

	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Erreur lors de la mise à jour",
		})
		return
	}

	message := "Commentaire masqué"
	if !nouveauStatut {
		message = "Commentaire démasqué"
	}

	respondJSON(w, http.StatusOK, map[string]string{
		"message": message,
		"masque":  boolToString(nouveauStatut),
	})
}

func boolToString(b bool) string {
	if b {
		return "true"
	}
	return "false"
}
