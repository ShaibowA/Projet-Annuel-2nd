CREATE TABLE IF NOT EXISTS admin (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    mot_de_passe VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'admin',
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS adherent (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    mot_de_passe VARCHAR(255) NOT NULL,
    telephone VARCHAR(20),
    date_naissance DATE,
    adresse VARCHAR(255),
    ville VARCHAR(100),
    code_postal VARCHAR(10),
    date_inscription TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    premier_login BOOLEAN DEFAULT true
);

CREATE TABLE IF NOT EXISTS prestataire (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    mot_de_passe VARCHAR(255) NOT NULL,
    telephone VARCHAR(20),
    siret VARCHAR(14),
    type_service VARCHAR(500),
    date_inscription TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    statut_profil VARCHAR(20) DEFAULT 'en_attente',
    abonnement_actif BOOLEAN DEFAULT false
);

CREATE TABLE IF NOT EXISTS categorie_services (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS services (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    tarif DECIMAL(10,2),
    duree INTEGER
);

CREATE TABLE IF NOT EXISTS evenement (
    id SERIAL PRIMARY KEY,
    titre VARCHAR(200) NOT NULL,
    description TEXT,
    date_debut TIMESTAMP,
    date_fin TIMESTAMP,
    prix DECIMAL(10,2),
    nb_places INTEGER,
    type_evenement VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS article (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    description TEXT,
    prix DECIMAL(10,2),
    stock INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS conseil (
    id SERIAL PRIMARY KEY,
    titre VARCHAR(200) NOT NULL,
    description TEXT,
    date_publication DATE DEFAULT CURRENT_DATE
);

CREATE TABLE IF NOT EXISTS contrat (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(100),
    date_signature DATE,
    date_debut DATE,
    date_fin DATE,
    statut VARCHAR(50) DEFAULT 'en_attente',
    montant DECIMAL(10,2),
    id_prestataire INTEGER REFERENCES prestataire(id) ON DELETE SET NULL,
    id_adherent INTEGER REFERENCES adherent(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS reservation (
    id SERIAL PRIMARY KEY,
    date_reservation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_prevu TIMESTAMP,
    statut VARCHAR(50) DEFAULT 'en_attente',
    id_adherent INTEGER REFERENCES adherent(id) ON DELETE CASCADE,
    id_prestation INTEGER REFERENCES services(id) ON DELETE CASCADE,
    id_prestataire INTEGER REFERENCES prestataire(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS abonnement (
    id SERIAL PRIMARY KEY,
    type_abonnement VARCHAR(50),
    formule VARCHAR(100),
    prix DECIMAL(10,2),
    statut VARCHAR(50) DEFAULT 'actif'
);

CREATE TABLE IF NOT EXISTS inscription_evenement (
    id SERIAL PRIMARY KEY,
    id_adherent INTEGER REFERENCES adherent(id) ON DELETE CASCADE,
    id_evenement INTEGER REFERENCES evenement(id) ON DELETE CASCADE,
    date_inscription TIMESTAMP DEFAULT NOW(),
    statut VARCHAR(50) DEFAULT 'inscrit',
    UNIQUE(id_adherent, id_evenement)
);