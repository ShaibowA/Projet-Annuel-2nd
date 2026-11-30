ALTER TABLE adherent ADD COLUMN IF NOT EXISTS email_verifie BOOLEAN DEFAULT FALSE;

ALTER TABLE prestataire ADD COLUMN IF NOT EXISTS email_verifie BOOLEAN DEFAULT FALSE;

UPDATE adherent SET email_verifie = TRUE WHERE email_verifie IS NULL OR date_inscription < NOW();

UPDATE prestataire SET email_verifie = TRUE WHERE email_verifie IS NULL OR date_inscription < NOW();
