CREATE TABLE abonnement_adherent (
    id SERIAL PRIMARY KEY,
    adherent_id INT REFERENCES adherent(id) ON DELETE CASCADE,
    type_abonnement VARCHAR(50) NOT NULL,
    montant DECIMAL(10, 2) NOT NULL,
    date_debut DATE NOT NULL,
    date_fin DATE,
    statut VARCHAR(50) DEFAULT 'actif',
    stripe_subscription_id VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
