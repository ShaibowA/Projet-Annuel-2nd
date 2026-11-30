CREATE TABLE IF NOT EXISTS demande_document (
    id SERIAL PRIMARY KEY,
    id_prestataire INTEGER REFERENCES prestataire(id) ON DELETE CASCADE,
    type_document VARCHAR(100) NOT NULL,
    description TEXT,
    statut VARCHAR(20) DEFAULT 'en_attente',
    date_demande TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    id_admin INTEGER REFERENCES admin(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS document_prestataire (
    id SERIAL PRIMARY KEY,
    id_demande_document INTEGER REFERENCES demande_document(id) ON DELETE CASCADE,
    id_prestataire INTEGER REFERENCES prestataire(id) ON DELETE CASCADE,
    nom_fichier VARCHAR(255) NOT NULL,
    chemin_fichier VARCHAR(500) NOT NULL,
    date_upload TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    statut_validation VARCHAR(20) DEFAULT 'en_attente',
    commentaire_admin TEXT
);
