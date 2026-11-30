CREATE TABLE facture_abonnement_adherent (
    id SERIAL PRIMARY KEY,
    adherent_id INT REFERENCES adherent(id) ON DELETE CASCADE,
    abonnement_id INT REFERENCES abonnement_adherent(id) ON DELETE CASCADE,
    numero_facture VARCHAR(50),
    type_abonnement VARCHAR(50),
    montant DECIMAL(10, 2) NOT NULL,
    date_facture DATE NOT NULL,
    statut VARCHAR(50) DEFAULT 'non_payee',
    stripe_payment_intent_id VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
