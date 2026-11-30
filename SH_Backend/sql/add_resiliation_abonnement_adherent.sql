ALTER TABLE abonnement_adherent
ADD COLUMN IF NOT EXISTS resiliation_programmee BOOLEAN DEFAULT false;

ALTER TABLE abonnement_adherent
ADD COLUMN IF NOT EXISTS date_resiliation TIMESTAMP;
