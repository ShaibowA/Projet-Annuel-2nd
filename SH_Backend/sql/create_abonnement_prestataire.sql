CREATE TABLE IF NOT EXISTS abonnement_prestataire (
    id SERIAL PRIMARY KEY,
    prestataire_id INT NOT NULL,
    type_abonnement VARCHAR(50) NOT NULL,
    montant_mensuel DECIMAL(10,2) NOT NULL,
    statut VARCHAR(20) DEFAULT 'en_attente',
    date_debut TIMESTAMP,
    date_fin TIMESTAMP,
    FOREIGN KEY (prestataire_id) REFERENCES prestataire(id) ON DELETE CASCADE
);
