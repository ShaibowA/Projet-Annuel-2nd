package models

import "time"

type Admin struct {
	ID           int       `json:"id"`
	Nom          string    `json:"nom"`
	Prenom       string    `json:"prenom"`
	Email        string    `json:"email"`
	MotDePasse   string    `json:"-"`
	Role         string    `json:"role"`
	DateCreation time.Time `json:"date_creation"`
}
