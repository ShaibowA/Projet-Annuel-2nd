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

func AbonnementAdherentHandler(w http.ResponseWriter, r *http.Request) {

	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	userID := r.Context().Value("user_id").(int)

	if r.Method == http.MethodGet {

		var abonnement models.AbonnementAdherent
		err := config.DB.QueryRow(`
			SELECT id, adherent_id, type_abonnement,
			       montant, statut,
			       COALESCE(date_debut::text, ''),
			       COALESCE(date_fin::text, ''),
			       COALESCE(stripe_subscription_id, ''),
			       COALESCE(resiliation_programmee, false),
			       COALESCE(date_resiliation::text, '')
			FROM abonnement_adherent
			WHERE adherent_id = $1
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
			&abonnement.AdherentID,
			&abonnement.TypeAbonnement,
			&abonnement.Montant,
			&abonnement.Statut,
			&abonnement.DateDebut,
			&abonnement.DateFin,
			&abonnement.StripeSubscriptionID,
			&abonnement.ResiliationProgrammee,
			&abonnement.DateResiliation,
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
			Montant        float64 `json:"montant"`
		}

		err := json.NewDecoder(r.Body).Decode(&req)

		if err != nil {
			respondJSON(w, http.StatusBadRequest, map[string]string{
				"error": "Données JSON pas valide",
			})
			return
		}

		if req.TypeAbonnement == "" || req.Montant <= 0 {
			respondJSON(w, http.StatusBadRequest, map[string]string{
				"error": "Type d'abonnement et montant sont obligatoires",
			})
			return
		}

		montantCents := int64(req.Montant * 100)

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
			SuccessURL: stripe.String("http://127.0.0.1:5500/SH_frontend/SH_senior/abonnement.html?success=true"),
			CancelURL:  stripe.String("http://127.0.0.1:5500/SH_frontend/SH_senior/abonnement.html?canceled=true"),
		}

		s, err := session.New(params)
		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de la création de la session Stripe",
			})
			return
		}

		_, err = config.DB.Exec(`
			INSERT INTO abonnement_adherent
			(adherent_id, type_abonnement, montant, statut, date_debut, stripe_subscription_id)
			VALUES ($1, $2, $3, 'en_attente', NOW(), $4)
		`, userID, req.TypeAbonnement, req.Montant, s.ID)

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

func ActiverAbonnementAdherentHandler(w http.ResponseWriter, r *http.Request) {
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

	tx, err := config.DB.Begin()
	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Erreur lors du démarrage de la transaction",
		})
		return
	}

	defer func() {
		if err != nil {
			tx.Rollback()
		}
	}()

	var abonnement models.AbonnementAdherent
	err = tx.QueryRow(`
		SELECT a.id, a.type_abonnement, a.montant, a.statut, COALESCE(a.stripe_subscription_id, '')
		FROM abonnement_adherent a
		WHERE a.adherent_id = $1
		  AND NOT EXISTS (
		      SELECT 1 FROM facture_abonnement_adherent f
		      WHERE f.abonnement_id = a.id
		  )
		ORDER BY a.date_debut DESC
		LIMIT 1
		FOR UPDATE
	`, userID).Scan(&abonnement.ID, &abonnement.TypeAbonnement, &abonnement.Montant, &abonnement.Statut, &abonnement.StripeSubscriptionID)

	if err != nil {
		respondJSON(w, http.StatusNotFound, map[string]string{
			"error": "Aucun abonnement à activer ou facture déjà générée",
		})
		return
	}

	if abonnement.StripeSubscriptionID == "" {
		respondJSON(w, http.StatusForbidden, map[string]string{
			"error": "Session Stripe manquante",
		})
		return
	}

	stripe.Key = os.Getenv("STRIPE_SECRET_KEY")
	if stripe.Key == "" {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Configuration Stripe manquante",
		})
		return
	}

	sess, err := session.Get(abonnement.StripeSubscriptionID, nil)
	if err != nil || sess.PaymentStatus != "paid" {
		respondJSON(w, http.StatusForbidden, map[string]string{
			"error": "Paiement non confirmé par Stripe",
		})
		return
	}

	if abonnement.Statut == "en_attente" {
		intervalle := "1 month"
		if abonnement.TypeAbonnement == "annuel_normal" || abonnement.TypeAbonnement == "annuel_renouvellement" {
			intervalle = "1 year"
		}
		_, err = tx.Exec(`
			UPDATE abonnement_adherent
			SET statut = 'actif', date_debut = NOW(), date_fin = NOW() + INTERVAL '`+intervalle+`'
			WHERE id = $1
		`, abonnement.ID)

		if err != nil {
			respondJSON(w, http.StatusInternalServerError, map[string]string{
				"error": "Erreur lors de l'activation",
			})
			return
		}
	}

	now := time.Now()
	numeroFacture := fmt.Sprintf("FAB-%s-%05d", now.Format("20060102"), abonnement.ID)

	_, err = tx.Exec(`
		INSERT INTO facture_abonnement_adherent
		(numero_facture, adherent_id, abonnement_id, type_abonnement, montant, date_facture, statut)
		VALUES ($1, $2, $3, $4, $5, NOW(), 'paye')
	`, numeroFacture, userID, abonnement.ID, abonnement.TypeAbonnement, abonnement.Montant)

	if err != nil {
		fmt.Printf("Erreur INSERT facture_abonnement_adherent: %v\n", err)
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": fmt.Sprintf("Erreur lors de la génération de la facture: %v", err),
		})
		return
	}

	err = tx.Commit()
	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "Erreur lors de la validation de la transaction",
		})
		return
	}

	respondJSON(w, http.StatusOK, map[string]string{
		"message": "Abonnement activé avec succès",
	})
}

func ResilierAbonnementAdherentHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	if r.Method != http.MethodPost {
		respondJSON(w, http.StatusMethodNotAllowed, map[string]string{
			"error": "Méthode non autorisée",
		})
		return
	}

	userID := r.Context().Value("user_id").(int)

	var dateFin string
	err := config.DB.QueryRow(`
		UPDATE abonnement_adherent
		SET resiliation_programmee = true,
		    date_resiliation = NOW()
		WHERE adherent_id = $1
		  AND statut = 'actif'
		  AND date_fin > NOW()
		  AND resiliation_programmee = false
		RETURNING date_fin::text
	`, userID).Scan(&dateFin)

	if err != nil {
		respondJSON(w, http.StatusNotFound, map[string]string{
			"error": "Aucun abonnement actif à résilier",
		})
		return
	}

	respondJSON(w, http.StatusOK, map[string]string{
		"message":        "Résiliation programmée avec succès",
		"date_fin_acces": dateFin,
	})
}
