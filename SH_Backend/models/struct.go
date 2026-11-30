package models

import "time"

type OneSignalReq struct {
	OnesignalID string `json:"onesignal_id"`
}

type Adherent struct {
	ID              string    `json:"id"`
	Nom             string    `json:"nom"`
	Prenom          string    `json:"prenom"`
	Email           string    `json:"email"`
	Password        string    `json:"mot_de_passe"`
	Telephone       string    `json:"telephone"`
	DateDeNaissance string    `json:"date_naissance"`
	Adresse         string    `json:"adresse"`
	Ville           string    `json:"ville"`
	CodePostal      string    `json:"code_postal"`
	DateInscription time.Time `json:"date_inscription"`
	PremierLogin    bool      `json:"premier_login"`
	Statut          string    `json:"statut"`
}

type AdherentComplet struct {
	ID              string    `json:"id"`
	Nom             string    `json:"nom"`
	Prenom          string    `json:"prenom"`
	Email           string    `json:"email"`
	Telephone       string    `json:"telephone"`
	DateDeNaissance string    `json:"date_naissance"`
	Adresse         string    `json:"adresse"`
	Ville           string    `json:"ville"`
	CodePostal      string    `json:"code_postal"`
	DateInscription time.Time `json:"date_inscription"`
	PremierLogin    bool      `json:"premier_login"`
	Statut          string    `json:"statut"`
	AbonnementActif bool      `json:"abonnement_actif"`
}

type AdherentCreate struct {
	Adherent
	Password string `json:"mot_de_passe"`
}

type RegisterAdherentRequest struct {
	Nom             string `json:"nom"`
	Prenom          string `json:"prenom"`
	Email           string `json:"email"`
	Telephone       string `json:"telephone"`
	DateDeNaissance string `json:"date_naissance"`
	Adresse         string `json:"adresse"`
	Ville           string `json:"ville"`
	CodePostal      string `json:"code_postal"`
	Password        string `json:"password"`
	PasswordConfirm string `json:"password_confirm"`
}

type RegisterPrestataireRequest struct {
	Nom             string `json:"nom"`
	Prenom          string `json:"prenom"`
	Email           string `json:"email"`
	Telephone       string `json:"telephone"`
	Entreprise      string `json:"entreprise"`
	Siret           string `json:"siret"`
	TypeService     string `json:"type_service"`
	Adresse         string `json:"adresse"`
	Ville           string `json:"ville"`
	CodePostal      string `json:"code_postal"`
	Description     string `json:"description"`
	Password        string `json:"password"`
	PasswordConfirm string `json:"password_confirm"`
}

type Prestataire struct {
	ID              int    `json:"id"`
	Nom             string `json:"nom"`
	Prenom          string `json:"prenom"`
	Email           string `json:"email"`
	Password        string `json:"password,omitempty"`
	Telephone       string `json:"telephone"`
	DateInscription string `json:"date_inscription"`
	StatutProfil    string `json:"statut_profil"`
	Statut          string `json:"statut"`
	Entreprise      string `json:"entreprise"`
	Siret           string `json:"siret"`
	TypeService     string `json:"type_service"`
	Adresse         string `json:"adresse"`
	Ville           string `json:"ville"`
	CodePostal      string `json:"code_postal"`
	Description     string `json:"description"`
}

type LoginRequest struct {
	Email      string `json:"email"`
	MotDePasse string `json:"mot_de_passe"`
}

type LoginResponse struct {
	Role string `json:"role"`
	ID   int    `json:"id"`
}

type Evenement struct {
	ID            int     `json:"id"`
	Titre         string  `json:"titre"`
	Description   string  `json:"description"`
	DateDebut     string  `json:"date_debut"`
	DateFin       string  `json:"date_fin"`
	Prix          float64 `json:"prix"`
	NbPlaces      int     `json:"nb_places"`
	TypeEvenement string  `json:"type_evenement"`
}

type Categorie struct {
	ID  int    `json:"id"`
	Nom string `json:"nom"`
}

type Article struct {
	ID          int     `json:"id"`
	Nom         string  `json:"nom"`
	Description string  `json:"description"`
	Prix        float64 `json:"prix"`
	Stock       int     `json:"stock"`
}

type Prestation struct {
	ID             int     `json:"id"`
	Nom            string  `json:"nom"`
	Tarif          float64 `json:"tarif"`
	Duree          int     `json:"duree"`
	Description    string  `json:"description"`
	Categorie      string  `json:"categorie"`
	IDPrestataire  int     `json:"id_prestataire"`
	NomPrestataire string  `json:"nom_prestataire"`
	TypePrestation string  `json:"type_prestation"`
	Lieu           string  `json:"lieu"`
	DateCreation   string  `json:"date_creation"`
	NoteMoyenne    float64 `json:"note_moyenne"`
	NbAvis         int     `json:"nb_avis"`
}

type CreationPrestation struct {
	Nom         string  `json:"nom"`
	Categorie   string  `json:"categorie"`
	Description string  `json:"description"`
	Tarif       float64 `json:"tarif"`
	Duree       int     `json:"duree"`
	Lieu        string  `json:"lieu"`
}

type ModificationPrestation struct {
	Nom         string  `json:"nom"`
	Categorie   string  `json:"categorie"`
	Description string  `json:"description"`
	Tarif       float64 `json:"tarif"`
	Duree       int     `json:"duree"`
	Lieu        string  `json:"lieu"`
}

type Reservation struct {
	ID                  int     `json:"id"`
	DateReservation     string  `json:"date_reservation"`
	DatePrevu           string  `json:"date_prevu"`
	DateProposee        string  `json:"date_proposee"`
	Duree               int     `json:"duree"`
	Statut              string  `json:"statut"`
	IDAdherent          int     `json:"id_adherent"`
	IDPrestation        int     `json:"id_prestation"`
	IDPrestataire       int     `json:"id_prestataire"`
	NomAdherent         string  `json:"nom_adherent"`
	NomPrestation       string  `json:"nom_prestation"`
	NomPrestataire      string  `json:"nom_prestataire"`
	Lieu                string  `json:"lieu"`
	Tarif               float64 `json:"tarif"`
	InterventionID      int     `json:"intervention_id"`
	InterventionStatut  string  `json:"intervention_statut"`
	DateIntervention    string  `json:"date_intervention"`
	NoteSenior          int     `json:"note_senior"`
	CommentaireSenior   string  `json:"commentaire_senior"`
	CommentaireMasque   bool    `json:"commentaire_masque"`
}

type Abonnement struct {
	ID             int     `json:"id"`
	TypeAbonnement string  `json:"type_abonnement"`
	Formule        string  `json:"formule"`
	Prix           float64 `json:"prix"`
	Statut         string  `json:"statut"`
}

type Conseil struct {
	ID              int    `json:"id"`
	Titre           string `json:"titre"`
	Description     string `json:"description"`
	DatePublication string `json:"date_publication"`
}

type Contrat struct {
	ID             int     `json:"id"`
	Nom            string  `json:"nom"`
	DateSignature  string  `json:"date_signature"`
	DateDebut      string  `json:"date_debut"`
	DateFin        string  `json:"date_fin"`
	Statut         string  `json:"statut"`
	Montant        float64 `json:"montant"`
	IDPrestataire  int     `json:"id_prestataire"`
	IDAdherent     int     `json:"id_adherent"`
	NomPrestataire string  `json:"nom_prestataire"`
	NomAdherent    string  `json:"nom_adherent"`
}

type FactureClient struct {
	ID             int     `json:"id"`
	NumeroFacture  string  `json:"numero_facture"`
	DateFacture    string  `json:"date_facture"`
	Montant        float64 `json:"montant"`
	Statut         string  `json:"statut"`
	IDReservation  int     `json:"id_reservation"`
	IDAdherent     int     `json:"id_adherent"`
	IDIntervention int     `json:"id_intervention"`
	ModePaiement   string  `json:"mode_paiement"`
	PdfUrl         string  `json:"pdf_url"`
	NomAdherent    string  `json:"nom_adherent"`
	NomPrestation  string  `json:"nom_prestation"`
	NomPrestataire string  `json:"nom_prestataire"`
}

type FactureFournisseur struct {
	ID              int     `json:"id"`
	NumeroFacture   string  `json:"numero_facture"`
	DateFacture     string  `json:"date_facture"`
	Montant         float64 `json:"montant"`
	Commission      float64 `json:"commission"`
	MontantFinal    float64 `json:"montant_final"`
	Statut          string  `json:"statut"`
	IDReservation   int     `json:"id_reservation"`
	IDPrestataire   int     `json:"id_prestataire"`
	NomPrestataire  string  `json:"nom_prestataire"`
	IDIntervention  int     `json:"id_intervention"`
	ModePaiement    string  `json:"mode_paiement"`
	PdfUrl          string  `json:"pdf_url"`
	NomAdherent     string  `json:"nom_adherent"`
	NomPrestation   string  `json:"nom_prestation"`
}

type Devis struct {
	ID             int     `json:"id"`
	NumeroDevis    string  `json:"numero_devis"`
	ReservationID  int     `json:"reservation_id"`
	PrestataireID  int     `json:"prestataire_id"`
	AdherentID     int     `json:"adherent_id"`
	Montant        float64 `json:"montant"`
	Description    string  `json:"description"`
	Statut         string  `json:"statut"`
	DateCreation   string  `json:"date_creation"`
	ValiditeJours  int     `json:"validite_jours"`
	NomAdherent    string  `json:"nom_adherent"`
	NomPrestataire string  `json:"nom_prestataire"`
	PdfURL         string  `json:"pdf_url"`
	NomPrestation  string  `json:"nom_prestation"`
	DatePrevu      string  `json:"date_prevu"`
	Duree          int     `json:"duree"`
}

type EvenementInscrit struct {
	ID              int     `json:"id"`
	Titre           string  `json:"titre"`
	Description     string  `json:"description"`
	DateDebut       string  `json:"date_debut"`
	DateFin         string  `json:"date_fin"`
	Prix            float64 `json:"prix"`
	NbPlaces        int     `json:"nb_places"`
	TypeEvenement   string  `json:"type_evenement"`
	Statut          string  `json:"statut"`
	DateInscription string  `json:"date_inscription"`
}

type Conversation struct {
	ID                  int    `json:"id"`
	Sujet               string `json:"sujet"`
	Statut              string `json:"statut"`
	DateCreation        string `json:"date_creation"`
	DateDerniereMessage string `json:"date_derniere_message"`
	PrenomAdherent      string `json:"prenom_adherent"`
	NomAdherent         string `json:"nom_adherent"`
	NonLus              int    `json:"non_lus"`
}

type Message struct {
	ID         int    `json:"id"`
	Expediteur string `json:"expediteur"`
	Contenu    string `json:"contenu"`
	DateEnvoi  string `json:"date_envoi"`
	Lu         bool   `json:"lu"`
}

type PrestataireComplet struct {
	ID               int     `json:"id"`
	Nom              string  `json:"nom"`
	Prenom           string  `json:"prenom"`
	Email            string  `json:"email"`
	Telephone        string  `json:"telephone"`
	Siret            string  `json:"siret"`
	TypeService      string  `json:"type_service"`
	Entreprise       string  `json:"entreprise"`
	Adresse          string  `json:"adresse"`
	Ville            string  `json:"ville"`
	CodePostal       string  `json:"code_postal"`
	Description      string  `json:"description"`
	StatutValidation string  `json:"statut_validation"`
	CommissionTaux   float64 `json:"commission_taux"`
	AbonnementActif  bool    `json:"abonnement_actif"`
	DateInscription  string  `json:"date_inscription"`
}

type UpdateProfilPrestataireRequest struct {
	Telephone   string `json:"telephone"`
	Description string `json:"description"`
	TypeService string `json:"type_service"`
	Adresse     string `json:"adresse"`
	Ville       string `json:"ville"`
	CodePostal  string `json:"code_postal"`
}

type Disponibilite struct {
	ID            int    `json:"id"`
	PrestataireID int    `json:"prestataire_id"`
	DateDebut     string `json:"date_debut"`
	DateFin       string `json:"date_fin"`
	EstDisponible bool   `json:"est_disponible"`
}

type CreateDisponibiliteRequest struct {
	DateDebut string `json:"date_debut"`
	DateFin   string `json:"date_fin"`
}

type DevisPrestataire struct {
	ID             int     `json:"id"`
	NumeroDevis    string  `json:"numero_devis"`
	ReservationID  int     `json:"reservation_id"`
	PrestataireID  int     `json:"prestataire_id"`
	Montant        float64 `json:"montant"`
	Description    string  `json:"description"`
	Statut         string  `json:"statut"`
	DateCreation   string  `json:"date_creation"`
	PdfURL         string  `json:"pdf_url"`
	NomAdherent    string  `json:"nom_adherent"`
	NomPrestation  string  `json:"nom_prestation"`
	DatePrevu      string  `json:"date_prevu"`
	Duree          int     `json:"duree"`
	AdresseAdherent string `json:"adresse_adherent"`
	VilleAdherent  string  `json:"ville_adherent"`
	CPAdherent     string  `json:"cp_adherent"`
}

type CreateDevisRequest struct {
	ReservationID int     `json:"reservation_id"`
	Montant       float64 `json:"montant"`
	Description   string  `json:"description"`
}

type UpdateDevisRequest struct {
	Montant     float64 `json:"montant"`
	Description string  `json:"description"`
}

type Intervention struct {
	ID                int    `json:"id"`
	ReservationID     int    `json:"reservation_id"`
	PrestataireID     int    `json:"prestataire_id"`
	AdherentID        int    `json:"adherent_id"`
	DateIntervention  string `json:"date_intervention"`
	Statut            string `json:"statut"`
	NoteSenior        int    `json:"note_senior"`
	CommentaireSenior string `json:"commentaire_senior"`
	NomAdherent       string `json:"nom_adherent"`
	NomPrestation     string `json:"nom_prestation"`
}

type UpdateInterventionRequest struct {
	Statut       string `json:"statut"`
	ModePaiement string `json:"mode_paiement"`
}

type Evaluation struct {
	ID                int    `json:"id"`
	InterventionID    int    `json:"intervention_id"`
	Note              int    `json:"note"`
	Commentaire       string `json:"commentaire"`
	DateEvaluation    string `json:"date_evaluation"`
	NomAdherent       string `json:"nom_adherent"`
	NomPrestataire    string `json:"nom_prestataire"`
	NomPrestation     string `json:"nom_prestation"`
	CommentaireMasque bool   `json:"commentaire_masque"`
}

type FactureMensuelle struct {
	ID              int     `json:"id"`
	PrestataireID   int     `json:"prestataire_id"`
	Mois            int     `json:"mois"`
	Annee           int     `json:"annee"`
	MontantBrut     float64 `json:"montant_brut"`
	CommissionSH    float64 `json:"commission_sh"`
	MontantNet      float64 `json:"montant_net"`
	NbInterventions int     `json:"nb_interventions"`
	DateGeneration  string  `json:"date_generation"`
	PdfUrl          string  `json:"pdf_url"`
}

type FactureDetail struct {
	Facture       FactureMensuelle `json:"facture"`
	Interventions []Intervention   `json:"interventions"`
}

type AbonnementPrestataire struct {
	ID             int     `json:"id"`
	PrestataireID  int     `json:"prestataire_id"`
	TypeAbonnement string  `json:"type_abonnement"`
	MontantMensuel float64 `json:"montant_mensuel"`
	Statut         string  `json:"statut"`
	DateDebut      string  `json:"date_debut"`
	DateFin        string  `json:"date_fin"`
}

type FactureAbonnementPrestataire struct {
	ID              int     `json:"id"`
	NumeroFacture   string  `json:"numero_facture"`
	PrestataireID   int     `json:"prestataire_id"`
	AbonnementID    int     `json:"abonnement_id"`
	TypeAbonnement  string  `json:"type_abonnement"`
	Montant         float64 `json:"montant"`
	DateFacture     string  `json:"date_facture"`
	Statut          string  `json:"statut"`
	SessionStripeID string  `json:"session_stripe_id"`
	PdfURL          string  `json:"pdf_url"`
}

type DemandeDocument struct {
	ID            int    `json:"id"`
	IDPrestataire int    `json:"id_prestataire"`
	TypeDocument  string `json:"type_document"`
	Description   string `json:"description"`
	Statut        string `json:"statut"`
	DateDemande   string `json:"date_demande"`
	IDAdmin       int    `json:"id_admin"`
}

type DocumentPrestataire struct {
	ID                int    `json:"id"`
	IDDemandeDocument int    `json:"id_demande_document"`
	IDPrestataire     int    `json:"id_prestataire"`
	NomFichier        string `json:"nom_fichier"`
	CheminFichier     string `json:"chemin_fichier"`
	DateUpload        string `json:"date_upload"`
	StatutValidation  string `json:"statut_validation"`
	CommentaireAdmin  string `json:"commentaire_admin"`
}

type PrestataireDetailAdmin struct {
	Prestataire Prestataire           `json:"prestataire"`
	Prestations []Prestation          `json:"prestations"`
	Demandes    []DemandeDocument     `json:"demandes"`
	Documents   []DocumentPrestataire `json:"documents"`
}

type NotificationRegisterRequest struct {
	PlayerID   string `json:"player_id"`
	IDAdherent int    `json:"id_adherent"`
}

type NotificationSendRequest struct {
	PlayerID string `json:"player_id"`
}

type AbonnementAdherent struct {
	ID                   int     `json:"id"`
	AdherentID           int     `json:"adherent_id"`
	TypeAbonnement       string  `json:"type_abonnement"`
	Montant              float64 `json:"montant"`
	Statut               string  `json:"statut"`
	DateDebut            string  `json:"date_debut"`
	DateFin              string  `json:"date_fin"`
	StripeSubscriptionID string  `json:"stripe_subscription_id"`
	ResiliationProgrammee bool   `json:"resiliation_programmee"`
	DateResiliation      string  `json:"date_resiliation"`
}

type FactureAbonnementAdherent struct {
	ID                    int     `json:"id"`
	NumeroFacture         string  `json:"numero_facture"`
	AdherentID            int     `json:"adherent_id"`
	AbonnementID          int     `json:"abonnement_id"`
	TypeAbonnement        string  `json:"type_abonnement"`
	Montant               float64 `json:"montant"`
	DateFacture           string  `json:"date_facture"`
	Statut                string  `json:"statut"`
	StripePaymentIntentID string  `json:"stripe_payment_intent_id"`
	PdfURL                string  `json:"pdf_url"`
}
