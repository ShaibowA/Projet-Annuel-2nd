CREATE TABLE IF NOT EXISTS configuration (
    cle VARCHAR(50) PRIMARY KEY,
    valeur VARCHAR(255) NOT NULL,
    description TEXT,
    date_modification TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO configuration (cle, valeur, description)
VALUES ('taux_commission', '0.01', 'Taux de commission prélevé sur les prestations (0.01 = 1%)')
ON CONFLICT (cle) DO NOTHING;
