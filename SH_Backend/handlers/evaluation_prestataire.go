package handlers

import (
	"example/SH_Backend/config"
	"example/SH_Backend/models"
	"net/http"
)

func EvaluationPrestataireHandler(w http.ResponseWriter, r *http.Request) {

	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	userID := r.Context().Value("user_id").(int)

	if r.Method == http.MethodGet {

		rows, err := config.DB.Query(`
			SELECT i.id, i.id AS intervention_id, i.note_senior,
			       CASE WHEN i.commentaire_masque = true THEN 'Commentaire masqué par modération'
			            ELSE COALESCE(i.commentaire_senior, '') END AS commentaire_senior,
			       COALESCE(i.date_intervention::text, ''),
			       a.nom || ' ' || a.prenom AS nom_adherent,
			       p.nom AS nom_prestation,
			       COALESCE(i.commentaire_masque, false)
			FROM intervention i
			JOIN adherent a ON i.adherent_id = a.id
			JOIN reservation r ON i.reservation_id = r.id
			JOIN prestation p ON r.id_prestation = p.id
			WHERE i.prestataire_id = $1 AND i.note_senior > 0
			ORDER BY i.date_intervention DESC
		`, userID)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la récupération des évaluations",
			})
			return
		}
		defer rows.Close()

		var evaluations []models.Evaluation

		for rows.Next() {
			var eval models.Evaluation
			err := rows.Scan(
				&eval.ID,
				&eval.InterventionID,
				&eval.Note,
				&eval.Commentaire,
				&eval.DateEvaluation,
				&eval.NomAdherent,
				&eval.NomPrestation,
				&eval.CommentaireMasque,
			)
			if err != nil {
				continue
			}
			evaluations = append(evaluations, eval)
		}

		respondJSON(w, http.StatusOK, evaluations)
		return
	}

	respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
		"error": "Méthode non autorisée",
	})
}
