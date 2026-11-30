package models

type Utilisateur struct {
	ID              int    `json:"id"`
	Nom             string `json:"nom"`
	Prenom          string `json:"prenom"`
	Email           string `json:"email"`
	Type            string `json:"type"`
	DateInscription string `json:"date_inscription"`
	Statut          string `json:"statut,omitempty"`
}
