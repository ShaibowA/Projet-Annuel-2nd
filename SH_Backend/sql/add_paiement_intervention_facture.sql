ALTER TABLE intervention ADD COLUMN mode_paiement VARCHAR(50);

ALTER TABLE facture_client ADD COLUMN id_intervention INT REFERENCES intervention(id) ON DELETE SET NULL;
ALTER TABLE facture_client ADD COLUMN mode_paiement VARCHAR(50);

ALTER TABLE facture_fournisseur ADD COLUMN id_intervention INT REFERENCES intervention(id) ON DELETE SET NULL;
ALTER TABLE facture_fournisseur ADD COLUMN mode_paiement VARCHAR(50);
