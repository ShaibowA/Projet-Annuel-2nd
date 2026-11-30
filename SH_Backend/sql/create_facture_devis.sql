CREATE TABLE IF NOT EXISTS devis (
    id SERIAL PRIMARY KEY,
    numero_devis VARCHAR(50) UNIQUE NOT NULL,
    reservation_id INT NOT NULL,
    prestataire_id INT NOT NULL,
    adherent_id INT,
    montant DECIMAL(10,2) NOT NULL,
    description TEXT,
    statut VARCHAR(20) DEFAULT 'en_attente',
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    validite_jours INT DEFAULT 30,
    FOREIGN KEY (reservation_id) REFERENCES reservation(id) ON DELETE CASCADE,
    FOREIGN KEY (prestataire_id) REFERENCES prestataire(id) ON DELETE CASCADE,
    FOREIGN KEY (adherent_id) REFERENCES adherent(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS intervention (
    id SERIAL PRIMARY KEY,
    reservation_id INT NOT NULL,
    prestataire_id INT NOT NULL,
    adherent_id INT NOT NULL,
    date_intervention TIMESTAMP,
    statut VARCHAR(50) DEFAULT 'en_attente',
    note_senior INT DEFAULT 0 CHECK (note_senior >= 0 AND note_senior <= 5),
    commentaire_senior TEXT,
    FOREIGN KEY (reservation_id) REFERENCES reservation(id) ON DELETE CASCADE,
    FOREIGN KEY (prestataire_id) REFERENCES prestataire(id) ON DELETE CASCADE,
    FOREIGN KEY (adherent_id) REFERENCES adherent(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS facture_prestataire (
    id SERIAL PRIMARY KEY,
    prestataire_id INT NOT NULL,
    mois INT NOT NULL CHECK (mois >= 1 AND mois <= 12),
    annee INT NOT NULL,
    montant_brut DECIMAL(10,2) DEFAULT 0,
    commission_sh DECIMAL(10,2) DEFAULT 0,
    montant_net DECIMAL(10,2) DEFAULT 0,
    nb_interventions INT DEFAULT 0,
    date_generation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    pdf_url VARCHAR(255),
    FOREIGN KEY (prestataire_id) REFERENCES prestataire(id) ON DELETE CASCADE,
    UNIQUE(prestataire_id, mois, annee)
);

CREATE TABLE IF NOT EXISTS facture_client (
    id SERIAL PRIMARY KEY,
    numero_facture VARCHAR(50) UNIQUE NOT NULL,
    date_facture TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    montant DECIMAL(10,2) NOT NULL,
    statut VARCHAR(20) DEFAULT 'impaye',
    id_reservation INT,
    id_adherent INT,
    FOREIGN KEY (id_reservation) REFERENCES reservation(id) ON DELETE SET NULL,
    FOREIGN KEY (id_adherent) REFERENCES adherent(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS facture_fournisseur (
    id SERIAL PRIMARY KEY,
    numero_facture VARCHAR(50) UNIQUE NOT NULL,
    date_facture TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    montant DECIMAL(10,2) NOT NULL,
    commission DECIMAL(10,2) DEFAULT 0,
    montant_final DECIMAL(10,2) NOT NULL,
    statut VARCHAR(20) DEFAULT 'impaye',
    id_reservation INT,
    id_prestataire INT,
    FOREIGN KEY (id_reservation) REFERENCES reservation(id) ON DELETE SET NULL,
    FOREIGN KEY (id_prestataire) REFERENCES prestataire(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS facture_abonnement_prestataire (
    id SERIAL PRIMARY KEY,
    numero_facture VARCHAR(50) UNIQUE NOT NULL,
    prestataire_id INT NOT NULL,
    abonnement_id INT NOT NULL,
    type_abonnement VARCHAR(50) NOT NULL,
    montant DECIMAL(10,2) NOT NULL,
    date_facture TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    statut VARCHAR(20) DEFAULT 'paye',
    session_stripe_id VARCHAR(255),
    pdf_url VARCHAR(255),
    FOREIGN KEY (prestataire_id) REFERENCES prestataire(id) ON DELETE CASCADE,
    FOREIGN KEY (abonnement_id) REFERENCES abonnement_prestataire(id) ON DELETE CASCADE
);
