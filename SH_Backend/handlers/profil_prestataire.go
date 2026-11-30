package handlers

import (
	"encoding/json"
	"example/SH_Backend/config"
	"example/SH_Backend/models"
	"net/http"
)

func ProfilPrestataire(w http.ResponseWriter, r *http.Request) {

	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, PUT, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	userID := r.Context().Value("user_id").(int)

	if r.Method == http.MethodGet {

		var profil models.PrestataireComplet
		err := config.DB.QueryRow(`
			SELECT id, nom, prenom, email, telephone, siret, type_service, entreprise,
			       adresse, ville, code_postal, description, statut_profil,
			       COALESCE(abonnement_actif, false),
			       COALESCE(date_inscription::text, '')
			FROM prestataire
			WHERE id = $1
		`, userID).Scan(
			&profil.ID,
			&profil.Nom,
			&profil.Prenom,
			&profil.Email,
			&profil.Telephone,
			&profil.Siret,
			&profil.TypeService,
			&profil.Entreprise,
			&profil.Adresse,
			&profil.Ville,
			&profil.CodePostal,
			&profil.Description,
			&profil.StatutValidation,
			&profil.AbonnementActif,
			&profil.DateInscription,
		)
		profil.CommissionTaux = 0.01

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la récupération du profil",
			})
			return
		}

		respondJSON(w, http.StatusOK, profil)
		return
	}

	if r.Method == http.MethodPut {

		var req models.UpdateProfilPrestataireRequest
		err := json.NewDecoder(r.Body).Decode(&req)

		if err != nil {
			respondJSON(w, http.StatusBadRequest, map[string]string{
				"error": "Données JSON pas valide",
			})
			return
		}

		_, err = config.DB.Exec(`
			UPDATE prestataire
			SET telephone = $1, description = $2, type_service = $3,
			    adresse = $4, ville = $5, code_postal = $6
			WHERE id = $7
		`, req.Telephone, req.Description, req.TypeService, req.Adresse, req.Ville, req.CodePostal, userID)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la mise à jour du profil",
			})
			return
		}

		respondJSON(w, http.StatusOK, map[string]string{
			"message": "Profil mis à jour avec succès",
		})
		return
	}

	respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
		"error": "Méthode non autorisée",
	})
}
