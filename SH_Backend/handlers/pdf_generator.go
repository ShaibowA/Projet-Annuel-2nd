package handlers

import (
	"example/SH_Backend/models"
	"fmt"
	"time"

	"github.com/jung-kurt/gofpdf"
)

func GenerateFactureAbonnementPDF(facture models.FactureAbonnementPrestataire, prestataire models.Prestataire) (string, error) {

	pdf := gofpdf.New("P", "mm", "A4", "")
	pdf.AddPage()

	pdf.SetFont("Arial", "", 12)

	pdf.SetFillColor(31, 125, 216)
	pdf.Rect(0, 0, 210, 40, "F")

	pdf.SetTextColor(255, 255, 255)
	pdf.SetFont("Arial", "B", 20)
	pdf.SetY(15)
	pdf.CellFormat(0, 10, "SILVERHAPPY", "", 1, "C", false, 0, "")

	pdf.SetFont("Arial", "", 12)
	pdf.SetY(25)
	pdf.CellFormat(0, 10, "Facture Abonnement", "", 1, "C", false, 0, "")

	pdf.SetTextColor(0, 0, 0)
	pdf.SetY(50)

	pdf.SetFont("Arial", "B", 14)
	pdf.CellFormat(0, 10, fmt.Sprintf("Facture N %s", facture.NumeroFacture), "", 1, "L", false, 0, "")

	pdf.SetFont("Arial", "", 11)
	pdf.Ln(5)

	dateFacture := facture.DateFacture
	if len(dateFacture) > 10 {
		t, err := time.Parse("2006-01-02T15:04:05Z07:00", dateFacture)
		if err == nil {
			dateFacture = t.Format("02/01/2006")
		} else {
			dateFacture = dateFacture[:10]
		}
	}

	pdf.CellFormat(0, 8, fmt.Sprintf("Date: %s", dateFacture), "", 1, "L", false, 0, "")

	pdf.Ln(10)
	pdf.SetFont("Arial", "B", 12)
	pdf.CellFormat(0, 8, "PRESTATAIRE", "", 1, "L", false, 0, "")
	pdf.SetFont("Arial", "", 10)
	pdf.CellFormat(0, 6, fmt.Sprintf("%s %s", prestataire.Prenom, prestataire.Nom), "", 1, "L", false, 0, "")
	pdf.CellFormat(0, 6, prestataire.Email, "", 1, "L", false, 0, "")
	if prestataire.Telephone != "" {
		pdf.CellFormat(0, 6, prestataire.Telephone, "", 1, "L", false, 0, "")
	}

	pdf.Ln(10)
	pdf.SetFont("Arial", "B", 12)
	pdf.CellFormat(0, 8, "DETAILS ABONNEMENT", "", 1, "L", false, 0, "")

	pdf.SetFont("Arial", "", 10)
	pdf.Ln(3)

	pdf.CellFormat(80, 8, "Type abonnement:", "", 0, "L", false, 0, "")
	pdf.SetFont("Arial", "B", 11)
	pdf.CellFormat(0, 8, facture.TypeAbonnement, "", 1, "L", false, 0, "")

	pdf.SetFont("Arial", "", 10)
	pdf.CellFormat(80, 8, "Montant:", "", 0, "L", false, 0, "")
	pdf.SetFont("Arial", "B", 11)
	pdf.CellFormat(0, 8, fmt.Sprintf("%.2f EUR", facture.Montant), "", 1, "L", false, 0, "")

	pdf.SetFont("Arial", "", 10)
	pdf.CellFormat(80, 8, "Statut:", "", 0, "L", false, 0, "")
	pdf.SetFont("Arial", "B", 11)
	statutTexte := "Paye"
	if facture.Statut != "paye" {
		statutTexte = facture.Statut
	}
	pdf.CellFormat(0, 8, statutTexte, "", 1, "L", false, 0, "")

	pdf.Ln(15)
	pdf.SetDrawColor(31, 125, 216)
	pdf.SetLineWidth(0.5)
	pdf.Line(20, pdf.GetY(), 190, pdf.GetY())

	pdf.Ln(5)
	pdf.SetFont("Arial", "", 10)
	pdf.SetTextColor(100, 100, 100)
	pdf.CellFormat(0, 6, "Paiement effectue via Stripe", "", 1, "L", false, 0, "")
	pdf.CellFormat(0, 6, "Merci pour votre confiance", "", 1, "L", false, 0, "")

	filename := fmt.Sprintf("uploads/pdf/factures-abonnements/%s.pdf", facture.NumeroFacture)
	err := pdf.OutputFileAndClose(filename)
	if err != nil {
		return "", err
	}

	return "/" + filename, nil
}

func GenerateFactureAbonnementAdherentPDF(facture models.FactureAbonnementAdherent, adherent models.Adherent) (string, error) {

	pdf := gofpdf.New("P", "mm", "A4", "")
	pdf.AddPage()

	pdf.SetFont("Arial", "", 12)

	pdf.SetFillColor(31, 125, 216)
	pdf.Rect(0, 0, 210, 40, "F")

	pdf.SetTextColor(255, 255, 255)
	pdf.SetFont("Arial", "B", 20)
	pdf.SetY(15)
	pdf.CellFormat(0, 10, "SILVERHAPPY", "", 1, "C", false, 0, "")

	pdf.SetFont("Arial", "", 12)
	pdf.SetY(25)
	pdf.CellFormat(0, 10, "Facture Abonnement", "", 1, "C", false, 0, "")

	pdf.SetTextColor(0, 0, 0)
	pdf.SetY(50)

	pdf.SetFont("Arial", "B", 14)
	pdf.CellFormat(0, 10, fmt.Sprintf("Facture N %s", facture.NumeroFacture), "", 1, "L", false, 0, "")

	pdf.SetFont("Arial", "", 11)
	pdf.Ln(5)

	dateFacture := facture.DateFacture
	if len(dateFacture) > 10 {
		t, err := time.Parse("2006-01-02T15:04:05Z07:00", dateFacture)
		if err == nil {
			dateFacture = t.Format("02/01/2006")
		} else {
			dateFacture = dateFacture[:10]
		}
	}

	pdf.CellFormat(0, 8, fmt.Sprintf("Date: %s", dateFacture), "", 1, "L", false, 0, "")

	pdf.Ln(10)
	pdf.SetFont("Arial", "B", 12)
	pdf.CellFormat(0, 8, "ADHERENT", "", 1, "L", false, 0, "")
	pdf.SetFont("Arial", "", 10)
	pdf.CellFormat(0, 6, fmt.Sprintf("%s %s", adherent.Prenom, adherent.Nom), "", 1, "L", false, 0, "")
	pdf.CellFormat(0, 6, adherent.Email, "", 1, "L", false, 0, "")
	if adherent.Telephone != "" {
		pdf.CellFormat(0, 6, adherent.Telephone, "", 1, "L", false, 0, "")
	}

	pdf.Ln(10)
	pdf.SetFont("Arial", "B", 12)
	pdf.CellFormat(0, 8, "DETAILS ABONNEMENT", "", 1, "L", false, 0, "")

	pdf.SetFont("Arial", "", 10)
	pdf.Ln(3)

	pdf.CellFormat(80, 8, "Type abonnement:", "", 0, "L", false, 0, "")
	pdf.SetFont("Arial", "B", 11)
	pdf.CellFormat(0, 8, facture.TypeAbonnement, "", 1, "L", false, 0, "")

	pdf.SetFont("Arial", "", 10)
	pdf.CellFormat(80, 8, "Montant:", "", 0, "L", false, 0, "")
	pdf.SetFont("Arial", "B", 11)
	pdf.CellFormat(0, 8, fmt.Sprintf("%.2f EUR", facture.Montant), "", 1, "L", false, 0, "")

	pdf.SetFont("Arial", "", 10)
	pdf.CellFormat(80, 8, "Statut:", "", 0, "L", false, 0, "")
	pdf.SetFont("Arial", "B", 11)
	statutTexte := "Paye"
	if facture.Statut != "paye" {
		statutTexte = facture.Statut
	}
	pdf.CellFormat(0, 8, statutTexte, "", 1, "L", false, 0, "")

	pdf.Ln(15)
	pdf.SetDrawColor(31, 125, 216)
	pdf.SetLineWidth(0.5)
	pdf.Line(20, pdf.GetY(), 190, pdf.GetY())

	pdf.Ln(5)
	pdf.SetFont("Arial", "", 10)
	pdf.SetTextColor(100, 100, 100)
	pdf.CellFormat(0, 6, "Paiement effectue via Stripe", "", 1, "L", false, 0, "")
	pdf.CellFormat(0, 6, "Merci pour votre confiance", "", 1, "L", false, 0, "")

	filename := fmt.Sprintf("uploads/pdf/factures-abonnements-adherent/%s.pdf", facture.NumeroFacture)
	err := pdf.OutputFileAndClose(filename)
	if err != nil {
		return "", err
	}

	return "/" + filename, nil
}

func GenerateFactureFournisseurPDF(facture models.FactureFournisseur, prestataire models.Prestataire, adherent models.Adherent) (string, error) {

	pdf := gofpdf.New("P", "mm", "A4", "")
	pdf.AddPage()

	pdf.SetFont("Arial", "", 12)

	pdf.SetFillColor(31, 125, 216)
	pdf.Rect(0, 0, 210, 40, "F")

	pdf.SetTextColor(255, 255, 255)
	pdf.SetFont("Arial", "B", 20)
	pdf.SetY(15)
	pdf.CellFormat(0, 10, "SILVERHAPPY", "", 1, "C", false, 0, "")

	pdf.SetFont("Arial", "", 12)
	pdf.SetY(25)
	pdf.CellFormat(0, 10, "Facture Prestation", "", 1, "C", false, 0, "")

	pdf.SetTextColor(0, 0, 0)
	pdf.SetY(50)

	pdf.SetFont("Arial", "B", 14)
	pdf.CellFormat(0, 10, fmt.Sprintf("Facture N %s", facture.NumeroFacture), "", 1, "L", false, 0, "")

	pdf.SetFont("Arial", "", 11)
	pdf.Ln(5)

	dateFacture := facture.DateFacture
	if len(dateFacture) > 10 {
		t, err := time.Parse("2006-01-02T15:04:05Z07:00", dateFacture)
		if err == nil {
			dateFacture = t.Format("02/01/2006")
		} else {
			dateFacture = dateFacture[:10]
		}
	}

	pdf.CellFormat(0, 8, fmt.Sprintf("Date: %s", dateFacture), "", 1, "L", false, 0, "")

	pdf.Ln(10)
	pdf.SetFont("Arial", "B", 12)
	pdf.CellFormat(0, 8, "PRESTATAIRE", "", 1, "L", false, 0, "")
	pdf.SetFont("Arial", "", 10)
	pdf.CellFormat(0, 6, fmt.Sprintf("%s %s", prestataire.Prenom, prestataire.Nom), "", 1, "L", false, 0, "")
	pdf.CellFormat(0, 6, prestataire.Email, "", 1, "L", false, 0, "")
	if prestataire.Telephone != "" {
		pdf.CellFormat(0, 6, prestataire.Telephone, "", 1, "L", false, 0, "")
	}

	pdf.Ln(10)
	pdf.SetFont("Arial", "B", 12)
	pdf.CellFormat(0, 8, "CLIENT", "", 1, "L", false, 0, "")
	pdf.SetFont("Arial", "", 10)
	pdf.CellFormat(0, 6, facture.NomAdherent, "", 1, "L", false, 0, "")
	pdf.CellFormat(0, 6, adherent.Email, "", 1, "L", false, 0, "")
	if adherent.Telephone != "" {
		pdf.CellFormat(0, 6, adherent.Telephone, "", 1, "L", false, 0, "")
	}
	if adherent.Adresse != "" || adherent.Ville != "" {
		adresseComplete := adherent.Adresse
		if adherent.CodePostal != "" && adherent.Ville != "" {
			adresseComplete += ", " + adherent.CodePostal + " " + adherent.Ville
		}
		pdf.CellFormat(0, 6, adresseComplete, "", 1, "L", false, 0, "")
	}

	pdf.Ln(10)
	pdf.SetFont("Arial", "B", 12)
	pdf.CellFormat(0, 8, "DETAILS DE LA PRESTATION", "", 1, "L", false, 0, "")

	pdf.SetFont("Arial", "", 10)
	pdf.Ln(3)

	if facture.NomPrestation != "" {
		pdf.CellFormat(80, 8, "Prestation:", "", 0, "L", false, 0, "")
		pdf.SetFont("Arial", "B", 11)
		pdf.CellFormat(0, 8, facture.NomPrestation, "", 1, "L", false, 0, "")
		pdf.SetFont("Arial", "", 10)
	}

	pdf.CellFormat(80, 8, "Montant brut:", "", 0, "L", false, 0, "")
	pdf.SetFont("Arial", "B", 11)
	pdf.CellFormat(0, 8, fmt.Sprintf("%.2f EUR", facture.Montant), "", 1, "L", false, 0, "")

	pdf.SetFont("Arial", "", 10)
	pdf.CellFormat(80, 8, "Commission SilverHappy:", "", 0, "L", false, 0, "")
	pdf.SetFont("Arial", "B", 11)
	pdf.CellFormat(0, 8, fmt.Sprintf("%.2f EUR", facture.Commission), "", 1, "L", false, 0, "")

	pdf.Ln(3)
	pdf.SetDrawColor(0, 0, 0)
	pdf.SetLineWidth(0.3)
	pdf.Line(20, pdf.GetY(), 190, pdf.GetY())
	pdf.Ln(3)

	pdf.SetFont("Arial", "", 10)
	pdf.CellFormat(80, 8, "Montant net a percevoir:", "", 0, "L", false, 0, "")
	pdf.SetFont("Arial", "B", 14)
	pdf.CellFormat(0, 8, fmt.Sprintf("%.2f EUR", facture.MontantFinal), "", 1, "L", false, 0, "")

	pdf.SetFont("Arial", "", 10)
	pdf.Ln(5)

	if facture.ModePaiement != "" {
		modePaiementTexte := facture.ModePaiement
		switch facture.ModePaiement {
		case "especes":
			modePaiementTexte = "Especes"
		case "carte":
			modePaiementTexte = "Carte bancaire"
		case "virement":
			modePaiementTexte = "Virement"
		case "cheque":
			modePaiementTexte = "Cheque"
		}
		pdf.CellFormat(80, 8, "Mode de paiement:", "", 0, "L", false, 0, "")
		pdf.SetFont("Arial", "B", 11)
		pdf.CellFormat(0, 8, modePaiementTexte, "", 1, "L", false, 0, "")
		pdf.SetFont("Arial", "", 10)
	}

	pdf.CellFormat(80, 8, "Statut:", "", 0, "L", false, 0, "")
	pdf.SetFont("Arial", "B", 11)
	statutTexte := "Impaye"
	if facture.Statut == "paye" {
		statutTexte = "Paye"
	}
	pdf.CellFormat(0, 8, statutTexte, "", 1, "L", false, 0, "")

	pdf.Ln(15)
	pdf.SetDrawColor(31, 125, 216)
	pdf.SetLineWidth(0.5)
	pdf.Line(20, pdf.GetY(), 190, pdf.GetY())

	pdf.Ln(5)
	pdf.SetFont("Arial", "", 10)
	pdf.SetTextColor(100, 100, 100)
	pdf.CellFormat(0, 6, "Merci pour votre service", "", 1, "L", false, 0, "")

	filename := fmt.Sprintf("uploads/pdf/factures-fournisseur/%s.pdf", facture.NumeroFacture)
	err := pdf.OutputFileAndClose(filename)
	if err != nil {
		return "", err
	}

	return "/" + filename, nil
}

func GenerateFactureClientPDF(facture models.FactureClient, adherent models.Adherent, prestataire models.Prestataire) (string, error) {

	pdf := gofpdf.New("P", "mm", "A4", "")
	pdf.AddPage()

	pdf.SetFont("Arial", "", 12)

	pdf.SetFillColor(31, 125, 216)
	pdf.Rect(0, 0, 210, 40, "F")

	pdf.SetTextColor(255, 255, 255)
	pdf.SetFont("Arial", "B", 20)
	pdf.SetY(15)
	pdf.CellFormat(0, 10, "SILVERHAPPY", "", 1, "C", false, 0, "")

	pdf.SetFont("Arial", "", 12)
	pdf.SetY(25)
	pdf.CellFormat(0, 10, "Facture Client", "", 1, "C", false, 0, "")

	pdf.SetTextColor(0, 0, 0)
	pdf.SetY(50)

	pdf.SetFont("Arial", "B", 14)
	pdf.CellFormat(0, 10, fmt.Sprintf("Facture N %s", facture.NumeroFacture), "", 1, "L", false, 0, "")

	pdf.SetFont("Arial", "", 11)
	pdf.Ln(5)

	dateFacture := facture.DateFacture
	if len(dateFacture) > 10 {
		t, err := time.Parse("2006-01-02T15:04:05Z07:00", dateFacture)
		if err == nil {
			dateFacture = t.Format("02/01/2006")
		} else {
			dateFacture = dateFacture[:10]
		}
	}

	pdf.CellFormat(0, 8, fmt.Sprintf("Date: %s", dateFacture), "", 1, "L", false, 0, "")

	pdf.Ln(10)
	pdf.SetFont("Arial", "B", 12)
	pdf.CellFormat(0, 8, "CLIENT", "", 1, "L", false, 0, "")
	pdf.SetFont("Arial", "", 10)
	pdf.CellFormat(0, 6, fmt.Sprintf("%s %s", adherent.Prenom, adherent.Nom), "", 1, "L", false, 0, "")
	pdf.CellFormat(0, 6, adherent.Email, "", 1, "L", false, 0, "")
	if adherent.Telephone != "" {
		pdf.CellFormat(0, 6, adherent.Telephone, "", 1, "L", false, 0, "")
	}
	if adherent.Adresse != "" || adherent.Ville != "" {
		adresseComplete := adherent.Adresse
		if adherent.CodePostal != "" && adherent.Ville != "" {
			adresseComplete += ", " + adherent.CodePostal + " " + adherent.Ville
		}
		pdf.CellFormat(0, 6, adresseComplete, "", 1, "L", false, 0, "")
	}

	pdf.Ln(10)
	pdf.SetFont("Arial", "B", 12)
	pdf.CellFormat(0, 8, "PRESTATAIRE", "", 1, "L", false, 0, "")
	pdf.SetFont("Arial", "", 10)
	pdf.CellFormat(0, 6, fmt.Sprintf("%s %s", prestataire.Prenom, prestataire.Nom), "", 1, "L", false, 0, "")
	pdf.CellFormat(0, 6, prestataire.Email, "", 1, "L", false, 0, "")
	if prestataire.Telephone != "" {
		pdf.CellFormat(0, 6, prestataire.Telephone, "", 1, "L", false, 0, "")
	}

	pdf.Ln(10)
	pdf.SetFont("Arial", "B", 12)
	pdf.CellFormat(0, 8, "DETAILS DE LA PRESTATION", "", 1, "L", false, 0, "")

	pdf.SetFont("Arial", "", 10)
	pdf.Ln(3)

	if facture.NomPrestation != "" {
		pdf.CellFormat(80, 8, "Prestation:", "", 0, "L", false, 0, "")
		pdf.SetFont("Arial", "B", 11)
		pdf.CellFormat(0, 8, facture.NomPrestation, "", 1, "L", false, 0, "")
		pdf.SetFont("Arial", "", 10)
	}

	if facture.IDReservation != 0 {
		pdf.CellFormat(80, 8, "N Reservation:", "", 0, "L", false, 0, "")
		pdf.SetFont("Arial", "B", 11)
		pdf.CellFormat(0, 8, fmt.Sprintf("#%d", facture.IDReservation), "", 1, "L", false, 0, "")
		pdf.SetFont("Arial", "", 10)
	}

	pdf.Ln(5)
	pdf.SetDrawColor(0, 0, 0)
	pdf.SetLineWidth(0.3)
	pdf.Line(20, pdf.GetY(), 190, pdf.GetY())
	pdf.Ln(3)

	pdf.SetFont("Arial", "", 10)
	pdf.CellFormat(80, 8, "Montant total:", "", 0, "L", false, 0, "")
	pdf.SetFont("Arial", "B", 14)
	pdf.CellFormat(0, 8, fmt.Sprintf("%.2f EUR", facture.Montant), "", 1, "L", false, 0, "")

	pdf.SetFont("Arial", "", 10)
	pdf.Ln(5)

	if facture.ModePaiement != "" {
		modePaiementTexte := facture.ModePaiement
		switch facture.ModePaiement {
		case "especes":
			modePaiementTexte = "Especes"
		case "carte":
			modePaiementTexte = "Carte bancaire"
		case "virement":
			modePaiementTexte = "Virement"
		case "cheque":
			modePaiementTexte = "Cheque"
		}
		pdf.CellFormat(80, 8, "Mode de paiement:", "", 0, "L", false, 0, "")
		pdf.SetFont("Arial", "B", 11)
		pdf.CellFormat(0, 8, modePaiementTexte, "", 1, "L", false, 0, "")
		pdf.SetFont("Arial", "", 10)
	}

	pdf.CellFormat(80, 8, "Statut:", "", 0, "L", false, 0, "")
	pdf.SetFont("Arial", "B", 11)
	statutTexte := "Impaye"
	if facture.Statut == "paye" {
		statutTexte = "Paye"
	}
	pdf.CellFormat(0, 8, statutTexte, "", 1, "L", false, 0, "")

	pdf.Ln(15)
	pdf.SetDrawColor(31, 125, 216)
	pdf.SetLineWidth(0.5)
	pdf.Line(20, pdf.GetY(), 190, pdf.GetY())

	pdf.Ln(5)
	pdf.SetFont("Arial", "", 10)
	pdf.SetTextColor(100, 100, 100)
	pdf.CellFormat(0, 6, "Merci de votre confiance", "", 1, "L", false, 0, "")

	filename := fmt.Sprintf("uploads/pdf/factures-client/%s.pdf", facture.NumeroFacture)
	err := pdf.OutputFileAndClose(filename)
	if err != nil {
		return "", err
	}

	return "/" + filename, nil
}

func GenerateDevisPDF(devis models.Devis, prestataire models.Prestataire, adherent models.Adherent) (string, error) {

	pdf := gofpdf.New("P", "mm", "A4", "")
	pdf.AddPage()

	pdf.SetFont("Arial", "", 12)

	pdf.SetFillColor(31, 125, 216)
	pdf.Rect(0, 0, 210, 40, "F")

	pdf.SetTextColor(255, 255, 255)
	pdf.SetFont("Arial", "B", 20)
	pdf.SetY(15)
	pdf.CellFormat(0, 10, "SILVERHAPPY", "", 1, "C", false, 0, "")

	pdf.SetFont("Arial", "", 12)
	pdf.SetY(25)
	pdf.CellFormat(0, 10, "Devis", "", 1, "C", false, 0, "")

	pdf.SetTextColor(0, 0, 0)
	pdf.SetY(50)

	pdf.SetFont("Arial", "B", 14)
	pdf.CellFormat(0, 10, fmt.Sprintf("Devis N %s", devis.NumeroDevis), "", 1, "L", false, 0, "")

	pdf.SetFont("Arial", "", 11)
	pdf.Ln(5)

	dateCreation := devis.DateCreation
	if len(dateCreation) > 10 {
		t, err := time.Parse("2006-01-02T15:04:05Z07:00", dateCreation)
		if err == nil {
			dateCreation = t.Format("02/01/2006")
		} else {
			dateCreation = dateCreation[:10]
		}
	}

	pdf.CellFormat(0, 8, fmt.Sprintf("Date de creation: %s", dateCreation), "", 1, "L", false, 0, "")
	pdf.CellFormat(0, 8, fmt.Sprintf("Validite: %d jours", devis.ValiditeJours), "", 1, "L", false, 0, "")

	pdf.Ln(10)
	pdf.SetFont("Arial", "B", 12)
	pdf.CellFormat(0, 8, "PRESTATAIRE", "", 1, "L", false, 0, "")
	pdf.SetFont("Arial", "", 10)
	pdf.CellFormat(0, 6, fmt.Sprintf("%s %s", prestataire.Prenom, prestataire.Nom), "", 1, "L", false, 0, "")
	pdf.CellFormat(0, 6, prestataire.Email, "", 1, "L", false, 0, "")
	if prestataire.Telephone != "" {
		pdf.CellFormat(0, 6, prestataire.Telephone, "", 1, "L", false, 0, "")
	}

	pdf.Ln(10)
	pdf.SetFont("Arial", "B", 12)
	pdf.CellFormat(0, 8, "ADHERENT", "", 1, "L", false, 0, "")
	pdf.SetFont("Arial", "", 10)
	pdf.CellFormat(0, 6, fmt.Sprintf("%s %s", adherent.Prenom, adherent.Nom), "", 1, "L", false, 0, "")
	pdf.CellFormat(0, 6, adherent.Email, "", 1, "L", false, 0, "")
	if adherent.Telephone != "" {
		pdf.CellFormat(0, 6, adherent.Telephone, "", 1, "L", false, 0, "")
	}
	if adherent.Adresse != "" || adherent.Ville != "" {
		adresseComplete := adherent.Adresse
		if adherent.CodePostal != "" && adherent.Ville != "" {
			adresseComplete += ", " + adherent.CodePostal + " " + adherent.Ville
		}
		pdf.CellFormat(0, 6, adresseComplete, "", 1, "L", false, 0, "")
	}

	pdf.Ln(10)
	pdf.SetFont("Arial", "B", 12)
	pdf.CellFormat(0, 8, "OBJET DU DEVIS", "", 1, "L", false, 0, "")
	pdf.SetFont("Arial", "", 10)
	pdf.Ln(3)

	if devis.NomPrestation != "" {
		pdf.CellFormat(80, 8, "Prestation:", "", 0, "L", false, 0, "")
		pdf.SetFont("Arial", "B", 11)
		pdf.CellFormat(0, 8, devis.NomPrestation, "", 1, "L", false, 0, "")
		pdf.SetFont("Arial", "", 10)
	}

	if devis.DatePrevu != "" {
		datePrevu := devis.DatePrevu
		if len(datePrevu) > 10 {
			t, err := time.Parse("2006-01-02T15:04:05Z07:00", datePrevu)
			if err == nil {
				datePrevu = t.Format("02/01/2006")
			} else {
				datePrevu = datePrevu[:10]
			}
		}
		pdf.CellFormat(80, 8, "Date d'intervention:", "", 0, "L", false, 0, "")
		pdf.SetFont("Arial", "B", 11)
		pdf.CellFormat(0, 8, datePrevu, "", 1, "L", false, 0, "")
		pdf.SetFont("Arial", "", 10)
	}

	if devis.Duree > 0 {
		pdf.CellFormat(80, 8, "Duree estimee:", "", 0, "L", false, 0, "")
		pdf.SetFont("Arial", "B", 11)
		var dureeTexte string
		if devis.Duree < 60 {
			dureeTexte = fmt.Sprintf("%d min", devis.Duree)
		} else if devis.Duree%60 == 0 {
			dureeTexte = fmt.Sprintf("%d heure(s)", devis.Duree/60)
		} else {
			heures := devis.Duree / 60
			minutes := devis.Duree % 60
			dureeTexte = fmt.Sprintf("%dh %dmin", heures, minutes)
		}
		pdf.CellFormat(0, 8, dureeTexte, "", 1, "L", false, 0, "")
		pdf.SetFont("Arial", "", 10)
	}

	if adherent.Adresse != "" || adherent.Ville != "" {
		pdf.CellFormat(80, 8, "Lieu d'intervention:", "", 0, "L", false, 0, "")
		pdf.SetFont("Arial", "B", 11)
		lieuIntervention := adherent.Adresse
		if adherent.CodePostal != "" && adherent.Ville != "" {
			lieuIntervention += ", " + adherent.CodePostal + " " + adherent.Ville
		}
		pdf.CellFormat(0, 8, lieuIntervention, "", 1, "L", false, 0, "")
		pdf.SetFont("Arial", "", 10)
	}

	pdf.Ln(10)
	pdf.SetFont("Arial", "B", 12)
	pdf.CellFormat(0, 8, "DETAILS DU DEVIS", "", 1, "L", false, 0, "")

	pdf.SetFont("Arial", "", 10)
	pdf.Ln(3)

	if devis.Description != "" {
		pdf.CellFormat(0, 8, "Description:", "", 1, "L", false, 0, "")
		pdf.SetFont("Arial", "", 10)
		pdf.MultiCell(0, 6, devis.Description, "", "L", false)
		pdf.Ln(3)
	}

	pdf.SetFont("Arial", "", 10)
	pdf.CellFormat(80, 8, "Montant:", "", 0, "L", false, 0, "")
	pdf.SetFont("Arial", "B", 11)
	pdf.CellFormat(0, 8, fmt.Sprintf("%.2f EUR", devis.Montant), "", 1, "L", false, 0, "")

	pdf.SetFont("Arial", "", 10)
	pdf.CellFormat(80, 8, "Statut:", "", 0, "L", false, 0, "")
	pdf.SetFont("Arial", "B", 11)
	statutTexte := "En attente"
	if devis.Statut == "accepte" {
		statutTexte = "Accepte"
	} else if devis.Statut == "refuse" {
		statutTexte = "Refuse"
	}
	pdf.CellFormat(0, 8, statutTexte, "", 1, "L", false, 0, "")

	pdf.Ln(15)
	pdf.SetDrawColor(31, 125, 216)
	pdf.SetLineWidth(0.5)
	pdf.Line(20, pdf.GetY(), 190, pdf.GetY())

	pdf.Ln(5)
	pdf.SetFont("Arial", "", 10)
	pdf.SetTextColor(100, 100, 100)
	pdf.CellFormat(0, 6, "Merci pour votre confiance", "", 1, "L", false, 0, "")

	filename := fmt.Sprintf("uploads/pdf/devis/%s.pdf", devis.NumeroDevis)
	err := pdf.OutputFileAndClose(filename)
	if err != nil {
		return "", err
	}

	return "/" + filename, nil
}
