package handlers

import (
	"encoding/json"
	"example/SH_Backend/config"
	"example/SH_Backend/models"
	"fmt"
	"net/http"
	"os"
	"time"

	"github.com/stripe/stripe-go/v72"
	"github.com/stripe/stripe-go/v72/checkout/session"
)

func AbonnementPrestataireHandler(w http.ResponseWriter, r *http.Request) {

	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	userID := r.Context().Value("user_id").(int)

	if r.Method == http.MethodGet {

		var abonnement models.AbonnementPrestataire
		err := config.DB.QueryRow(`
			SELECT id, prestataire_id, type_abonnement,
			       montant_mensuel, statut,
			       COALESCE(date_debut::text, ''),
			       COALESCE(date_fin::text, '')
			FROM abonnement_prestataire
			WHERE prestataire_id = $1
			ORDER BY
			    CASE
			        WHEN statut = 'actif' AND date_fin > NOW() THEN 1
			        WHEN statut = 'en_attente' THEN 2
			        ELSE 3
			    END,
			    date_debut DESC
			LIMIT 1
		`, userID).Scan(
			&abonnement.ID,
			&abonnement.PrestataireID,
			&abonnement.TypeAbonnement,
			&abonnement.MontantMensuel,
			&abonnement.Statut,
			&abonnement.DateDebut,
			&abonnement.DateFin,
		)

		if err != nil {
			respondJSON(w, http.StatusOK, map[string]interface{}{
				"message":    "Aucun abonnement",
				"abonnement": nil,
			})
			return
		}

		respondJSON(w, http.StatusOK, map[string]interface{}{
			"abonnement": abonnement,
		})
		return
	}

	if r.Method == http.MethodPost {

		stripe.Key = os.Getenv("STRIPE_SECRET_KEY")
		if stripe.Key == "" {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Configuration Stripe manquante",
			})
			return
		}

		var req struct {
			TypeAbonnement string  `json:"type_abonnement"`
			MontantMensuel float64 `json:"montant_mensuel"`
		}

		err := json.NewDecoder(r.Body).Decode(&req)

		if err != nil {
			respondJSON(w, http.StatusBadRequest, map[string]string{
				"error": "Données JSON pas valide",
			})
			return
		}

		if req.TypeAbonnement == "" || req.MontantMensuel <= 0 {
			respondJSON(w, http.StatusBadRequest, map[string]string{
				"error": "Type d'abonnement et montant sont obligatoires",
			})
			return
		}

		montantCents := int64(req.MontantMensuel * 100)

		params := &stripe.CheckoutSessionParams{
			PaymentMethodTypes: stripe.StringSlice([]string{"card"}),
			LineItems: []*stripe.CheckoutSessionLineItemParams{
				{
					PriceData: &stripe.CheckoutSessionLineItemPriceDataParams{
						Currency: stripe.String("eur"),
						ProductData: &stripe.CheckoutSessionLineItemPriceDataProductDataParams{
							Name: stripe.String("Abonnement Silver Happy - " + req.TypeAbonnement),
						},
						UnitAmount: stripe.Int64(montantCents),
					},
					Quantity: stripe.Int64(1),
				},
			},
			Mode:       stripe.String(string(stripe.CheckoutSessionModePayment)),
			SuccessURL: stripe.String("http://127.0.0.1:5500/SH_frontend/SH_prestataire/abonnement.html?success=true"),
			CancelURL:  stripe.String("http://127.0.0.1:5500/SH_frontend/SH_prestataire/abonnement.html?canceled=true"),
		}

		s, err := session.New(params)
		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la création de la session Stripe",
			})
			return
		}

		_, err = config.DB.Exec(`
			INSERT INTO abonnement_prestataire
			(prestataire_id, type_abonnement, montant_mensuel, statut, date_debut)
			VALUES ($1, $2, $3, 'en_attente', NOW())
		`, userID, req.TypeAbonnement, req.MontantMensuel)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de l'enregistrement de l'abonnement",
			})
			return
		}

		respondJSON(w, http.StatusOK, map[string]string{
			"session_id": s.ID,
			"url":        s.URL,
		})
		return
	}

	respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
		"error": "Méthode non autorisée",
	})
}

func ActiverAbonnementHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method != "POST" {
		respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
			"error": "Méthode non autorisée",
		})
		return
	}

	userID := r.Context().Value("user_id").(int)

	var abonnement models.AbonnementPrestataire
	err := config.DB.QueryRow(`
		SELECT a.id, a.type_abonnement, a.montant_mensuel, a.statut
		FROM abonnement_prestataire a
		WHERE a.prestataire_id = $1
		  AND NOT EXISTS (
		      SELECT 1 FROM facture_abonnement_prestataire f
		      WHERE f.abonnement_id = a.id
		  )
		ORDER BY a.date_debut DESC
		LIMIT 1
	`, userID).Scan(&abonnement.ID, &abonnement.TypeAbonnement, &abonnement.MontantMensuel, &abonnement.Statut)

	if err != nil {
		respondJSON(w, http.StatusNotFound, map[string]string{
			"error": "Aucun abonnement à activer ou facture déjà générée",
		})
		return
	}

	if abonnement.Statut == "en_attente" {
		_, err = config.DB.Exec(`
			UPDATE abonnement_prestataire
			SET statut = 'actif', date_debut = NOW(), date_fin = NOW() + INTERVAL '1 month'
			WHERE id = $1
		`, abonnement.ID)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de l'activation",
			})
			return
		}

		_, err = config.DB.Exec(`
			UPDATE prestataire
			SET abonnement_actif = true
			WHERE id = $1
		`, userID)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la mise à jour du profil",
			})
			return
		}
	}

	now := time.Now()
	numeroFacture := fmt.Sprintf("FAB-%s-%05d", now.Format("20060102"), abonnement.ID)

	_, err = config.DB.Exec(`
		INSERT INTO facture_abonnement_prestataire
		(numero_facture, prestataire_id, abonnement_id, type_abonnement, montant, date_facture, statut)
		VALUES ($1, $2, $3, $4, $5, NOW(), 'paye')
	`, numeroFacture, userID, abonnement.ID, abonnement.TypeAbonnement, abonnement.MontantMensuel)

	if err != nil {
		fmt.Printf("Erreur INSERT facture_abonnement_prestataire: %v\n", err)
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": fmt.Sprintf("Erreur lors de la génération de la facture: %v", err),
		})
		return
	}

	respondJSON(w, http.StatusOK, map[string]string{
		"message": "Abonnement activé avec succès",
	})
}
