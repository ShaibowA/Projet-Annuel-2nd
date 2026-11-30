ALTER TABLE abonnement_prestataire
DROP CONSTRAINT IF EXISTS abonnement_prestataire_prestataire_id_fkey;

ALTER TABLE abonnement_prestataire
ADD CONSTRAINT abonnement_prestataire_prestataire_id_fkey
FOREIGN KEY (prestataire_id) REFERENCES prestataire(id) ON DELETE RESTRICT;
