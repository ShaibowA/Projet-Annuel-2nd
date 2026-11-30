package main

import (
	"example/SH_Backend/config"
	"example/SH_Backend/handlers"
	"example/SH_Backend/middleware"
	"fmt"
	"log"
	"net/http"

	"github.com/joho/godotenv"
)

func main() {
	if err := godotenv.Load("../.env"); err != nil {
		log.Println("Erreur chargement .env:", err)
	}

	fmt.Println("Server start at port 8080")

	config.ConnectDatabase()
	defer config.DB.Close()

	http.HandleFunc("/api/stats", handlers.StatsHandler)
	http.HandleFunc("/api/adherent", handlers.AdherentHandler)
	http.HandleFunc("/api/adherent/", handlers.AdherentByIDHandler)
	http.HandleFunc("/api/prestataire", handlers.PrestataireHandler)
	http.HandleFunc("/api/prestataire/", handlers.PrestataireByIDHandler)
	http.HandleFunc("/api/adherentr", handlers.RegisterAdherent)
	http.HandleFunc("/api/prestatairereg", handlers.RegisterPrestataire)
	http.HandleFunc("/api/login", handlers.LoginHandler)
	http.HandleFunc("/api/article", handlers.ArticleHandler)
	http.HandleFunc("/api/article/", handlers.ArticleByIDHandler)
	http.HandleFunc("/api/categorie", handlers.CategorieHandler)
	http.HandleFunc("/api/categorie/", handlers.CategorieByIDHandler)
	http.HandleFunc("/api/prestation", handlers.PrestationHandler)
	http.HandleFunc("/api/prestation/", handlers.PrestationByIDHandler)
	http.HandleFunc("/api/reservation", handlers.ReservationHandler)
	http.HandleFunc("/api/reservation/", handlers.ReservationByIDHandler)
	http.HandleFunc("/api/conseil", handlers.ConseilHandler)
	http.HandleFunc("/api/conseil/", handlers.ConseilByIDHandler)
	http.HandleFunc("/api/contrat", handlers.ContratHandler)
	http.HandleFunc("/api/contrat/", handlers.ContratByIDHandler)
	http.HandleFunc("/api/facture-client", handlers.FactureClientHandler)
	http.HandleFunc("/api/facture-client/", handlers.FactureClientByIDHandler)
	http.HandleFunc("/api/facture-fournisseur", handlers.FactureFournisseurHandler)
	http.HandleFunc("/api/facture-fournisseur/", handlers.FactureFournisseurByIDHandler)
	http.HandleFunc("/api/devis", middleware.Auth("admin", handlers.DevisHandler))
	http.HandleFunc("/api/devis/", middleware.Auth("admin", handlers.DevisByIDHandler))
	http.HandleFunc("/api/admin/users", handlers.GetAllUsers)
	http.HandleFunc("/api/admin/adherents", handlers.GetAdherents)
	http.HandleFunc("/api/admin/prestataires", handlers.GetPrestataires)
	http.HandleFunc("/api/admin/admins", handlers.GetAdmins)
	http.HandleFunc("/api/admin/users/delete", handlers.DeleteUser)
	http.HandleFunc("/api/admin/users/bannir", handlers.BannirUtilisateur)
	http.HandleFunc("/api/admin/prestataires/", handlers.UpdatePrestataire)
	http.HandleFunc("/api/admin/prestations/status", middleware.Auth("admin", handlers.GetAdminPrestationsStatus))
	http.HandleFunc("/api/create-checkout-session", middleware.Auth("", handlers.CreateCheckoutSession))
	http.HandleFunc("/api/mon-profil-adherent", middleware.Auth("", handlers.MonProfilAdherent))
	http.HandleFunc("/api/mon-profil-prestataire", middleware.Auth("", handlers.MonProfilPrestataire))
	http.HandleFunc("/api/mes-inscriptions", middleware.Auth("", handlers.MesInscriptions))
	http.HandleFunc("/api/evenement/rejoindre", middleware.Auth("", handlers.RejoindreEvenement))
	http.HandleFunc("/api/evenement/quitter/", middleware.Auth("", handlers.QuitterEvenement))
	http.HandleFunc("/api/evenement", handlers.EvenementHandler)
	http.HandleFunc("/api/evenement/", handlers.EvenementByIDHandler)
	http.HandleFunc("/api/mes-commandes", middleware.Auth("", handlers.CommandeHandler))
	http.HandleFunc("/api/conversations/toutes", middleware.Auth("admin", handlers.ToutesConversations))
	http.HandleFunc("/api/conversations", middleware.Auth("", handlers.MesConversations))
	http.HandleFunc("/api/conversation/creer", middleware.Auth("", handlers.CreerConversation))
	http.HandleFunc("/api/conversation/", middleware.Auth("", handlers.ConversationRouter))
	http.HandleFunc("/api/prestataire/mon-profil", middleware.Auth("prestataire", handlers.ProfilPrestataire))
	http.HandleFunc("/api/prestataire/disponibilites", middleware.Auth("prestataire", handlers.DisponibiliteHandler))
	http.HandleFunc("/api/prestataire/disponibilites/", middleware.Auth("prestataire", handlers.DisponibiliteByIDHandler))
	http.HandleFunc("/api/prestataire/devis", middleware.Auth("prestataire", handlers.DevisPrestataireHandler))
	http.HandleFunc("/api/prestataire/devis/", middleware.Auth("prestataire", handlers.DevisByIDPrestataireHandler))
	http.HandleFunc("/api/prestataire/devis/pdf/", middleware.Auth("prestataire", handlers.GenererPDFDevisPrestataireHandler))
	http.HandleFunc("/api/prestataire/reservations-en-attente", middleware.Auth("prestataire", handlers.ReservationsEnAttenteHandler))
	http.HandleFunc("/api/prestataire/interventions", middleware.Auth("prestataire", handlers.InterventionHandler))
	http.HandleFunc("/api/prestataire/interventions/", middleware.Auth("prestataire", handlers.InterventionByIDHandler))
	http.HandleFunc("/api/prestataire/evaluations", middleware.Auth("prestataire", handlers.EvaluationPrestataireHandler))
	http.HandleFunc("/api/prestataire/factures", middleware.Auth("prestataire", handlers.FacturePrestataireHandler))
	http.HandleFunc("/api/prestataire/factures/", middleware.Auth("prestataire", handlers.FactureByIDPrestataireHandler))
	http.HandleFunc("/api/prestataire/factures-interventions", middleware.Auth("prestataire", handlers.FactureInterventionPrestataireHandler))
	http.HandleFunc("/api/prestataire/factures-interventions/pdf/", middleware.Auth("prestataire", handlers.GenererPDFFactureFournisseurHandler))
	http.HandleFunc("/api/prestataire/factures-interventions/marquer-payee/", middleware.Auth("prestataire", handlers.MarquerFacturePayeeHandler))
	http.HandleFunc("/api/prestataire/abonnement", middleware.Auth("prestataire", handlers.AbonnementPrestataireHandler))
	http.HandleFunc("/api/prestataire/abonnement/activer", middleware.Auth("prestataire", handlers.ActiverAbonnementHandler))
	http.HandleFunc("/api/prestataire/factures-abonnement", middleware.Auth("prestataire", handlers.FactureAbonnementHandler))
	http.HandleFunc("/api/prestataire/factures-abonnement/pdf/", middleware.Auth("prestataire", handlers.GenererPDFFactureAbonnementHandler))
	http.HandleFunc("/api/reservation/refuser/", middleware.Auth("prestataire", handlers.RefuserReservation))
	http.HandleFunc("/api/reservation/confirmer/", middleware.Auth("adherent", handlers.ConfirmerReservation))
	http.HandleFunc("/api/adherent/devis", middleware.Auth("adherent", handlers.DevisAdherentHandler))
	http.HandleFunc("/api/adherent/devis/accepter/", middleware.Auth("adherent", handlers.AccepterDevisHandler))
	http.HandleFunc("/api/adherent/devis/refuser/", middleware.Auth("adherent", handlers.RefuserDevisHandler))
	http.HandleFunc("/api/adherent/devis/pdf/", middleware.Auth("adherent", handlers.GenererPDFDevisAdherentHandler))
	http.HandleFunc("/api/adherent/factures", middleware.Auth("adherent", handlers.FactureAdherentHandler))
	http.HandleFunc("/api/adherent/factures/pdf/", middleware.Auth("adherent", handlers.GenererPDFFactureClientHandler))
	http.HandleFunc("/api/adherent/factures-abonnement", middleware.Auth("adherent", handlers.FactureAbonnementAdherentHandler))
	http.HandleFunc("/api/adherent/factures-abonnement/pdf/", middleware.Auth("adherent", handlers.GenererPDFFactureAbonnementAdherentHandler))
	http.HandleFunc("/api/adherent/intervention/", middleware.Auth("adherent", handlers.EvaluerInterventionAdherentHandler))
	http.HandleFunc("/api/adherent/abonnement", middleware.Auth("adherent", handlers.AbonnementAdherentHandler))
	http.HandleFunc("/api/adherent/abonnement/activer", middleware.Auth("adherent", handlers.ActiverAbonnementAdherentHandler))
	http.HandleFunc("/api/adherent/abonnement/resilier", middleware.Auth("adherent", handlers.ResilierAbonnementAdherentHandler))
	http.HandleFunc("/api/admin/prestataire/detail/", middleware.Auth("admin", handlers.GetPrestataireDetail))
	http.HandleFunc("/api/admin/document/demander", middleware.Auth("admin", handlers.DemanderDocument))
	http.HandleFunc("/api/admin/document/valider/", middleware.Auth("admin", handlers.ValiderDocument))
	http.HandleFunc("/api/admin/factures-abonnement", middleware.Auth("admin", handlers.FactureAbonnementAdminHandler))
	http.HandleFunc("/api/admin/configuration", middleware.Auth("admin", handlers.ConfigurationHandler))
	http.HandleFunc("/api/admin/evaluations", middleware.Auth("admin", handlers.EvaluationAdminHandler))
	http.HandleFunc("/api/admin/evaluation/", middleware.Auth("admin", handlers.MasquerCommentaireHandler))
	http.HandleFunc("/api/prestataire/documents", middleware.Auth("prestataire", handlers.GetDemandesPrestataire))
	http.HandleFunc("/api/prestataire/document/upload", middleware.Auth("prestataire", handlers.UploadDocument))

	http.Handle("/uploads/", http.StripPrefix("/uploads/", http.FileServer(http.Dir("./uploads"))))

	http.HandleFunc("/api/notifications/register", handlers.RegisterPlayerID)
	http.HandleFunc("/api/notifications/send", middleware.Auth("adherent", handlers.SendNotifications))
	http.HandleFunc("/api/admin/notifications/send", middleware.Auth("admin", handlers.AdminSendNotification))
	http.HandleFunc("/api/admin/notifications/stats", middleware.Auth("admin", handlers.GetNotificationStats))
	http.HandleFunc("/api/admin/notifications/seniors", middleware.Auth("admin", handlers.GetSeniorsList))
	http.HandleFunc("/api/user-info", handlers.GetUserInfoHandler)
	http.HandleFunc("/api/users-list", handlers.GetUsersListHandler)

	http.HandleFunc("/api/password/reset/demander", handlers.DemanderResetMotDePasse)
	http.HandleFunc("/api/password/reset/valider", handlers.ResetMotDePasse)
	http.HandleFunc("/api/password/reset/verifier-token", handlers.VerifierTokenReset)

	http.HandleFunc("/api/email/verification/envoyer", handlers.EnvoyerCodeVerification)
	http.HandleFunc("/api/email/verification/verifier", handlers.VerifierCodeEmail)

	if err := http.ListenAndServe(":8080", middleware.GlobalCORS(http.DefaultServeMux)); err != nil {
		log.Fatal(err)
	}
}
