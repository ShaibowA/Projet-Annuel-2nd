const API_CLIENT = window.API_BASE + '/api/facture-client';
const API_FOURNISSEUR = window.API_BASE + '/api/facture-fournisseur';
const API_ABONNEMENT = window.API_BASE + '/api/admin/factures-abonnement';
let listeClients = [];
let listeFournisseurs = [];
let listeAbonnements = [];
let modalClient;
let modalFournisseur;

document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    modalClient = new bootstrap.Modal(document.getElementById('modalClient'));
    modalFournisseur = new bootstrap.Modal(document.getElementById('modalFournisseur'));

    document.getElementById('recherche-client').addEventListener('input', function() {
        const recherche = this.value.toLowerCase();
        const resultats = [];
        for (let i = 0; i < listeClients.length; i++) {
            const facture = listeClients[i];
            if (facture.numero_facture.toLowerCase().includes(recherche) || (facture.nom_adherent || '').toLowerCase().includes(recherche)) {
                resultats.push(facture);
            }
        }
        afficherClients(resultats);
    });

    document.getElementById('recherche-fournisseur').addEventListener('input', function() {
        const recherche = this.value.toLowerCase();
        const resultats = [];
        for (let i = 0; i < listeFournisseurs.length; i++) {
            const facture = listeFournisseurs[i];
            if (facture.numero_facture.toLowerCase().includes(recherche) || (facture.nom_prestataire || '').toLowerCase().includes(recherche)) {
                resultats.push(facture);
            }
        }
        afficherFournisseurs(resultats);
    });

    document.getElementById('recherche-abonnement').addEventListener('input', function() {
        const recherche = this.value.toLowerCase();
        const resultats = [];
        for (let i = 0; i < listeAbonnements.length; i++) {
            const facture = listeAbonnements[i];
            if (facture.numero_facture.toLowerCase().includes(recherche) || (facture.nom_prestataire || '').toLowerCase().includes(recherche)) {
                resultats.push(facture);
            }
        }
        afficherAbonnements(resultats);
    });

    charger();
});

function charger() {
    authFetch(API_CLIENT)
    .then(function(res) { return res.json(); })
    .then(function(data) {
        listeClients = data || [];
        afficherClients(listeClients);
        document.getElementById('stat-clients').textContent = listeClients.length;
    });

    authFetch(API_FOURNISSEUR)
    .then(function(res) { return res.json(); })
    .then(function(data) {
        listeFournisseurs = data || [];
        afficherFournisseurs(listeFournisseurs);
        document.getElementById('stat-fournisseurs').textContent = listeFournisseurs.length;
    });

    authFetch(API_ABONNEMENT)
    .then(function(res) { return res.json(); })
    .then(function(data) {
        listeAbonnements = data || [];
        afficherAbonnements(listeAbonnements);
        document.getElementById('stat-abonnements').textContent = listeAbonnements.length;
    });
}

function afficherClients(listeAffichage) {
    const liste = document.getElementById('liste-clients');
    const vide = document.getElementById('vide-client');

    document.getElementById('compteur-client').textContent = listeAffichage.length + ' facture(s) client(s)';

    if (listeAffichage.length === 0) {
        liste.innerHTML = '';
        vide.style.display = 'block';
        return;
    }

    vide.style.display = 'none';
    liste.innerHTML = '';

    for (let i = 0; i < listeAffichage.length; i++) {
        const facture = listeAffichage[i];
        const date = facture.date_facture ? new Date(facture.date_facture).toLocaleDateString('fr-FR') : '—';

        let badgeStatut = '';
        if (facture.statut === 'paye') {
            badgeStatut = '<span class="badge bg-success">Payé</span>';
        } else if (facture.statut === 'impaye') {
            badgeStatut = '<span class="badge bg-warning">Impayé</span>';
        } else {
            badgeStatut = '<span class="badge bg-danger">Annulé</span>';
        }

        liste.innerHTML += `
            <tr>
                <td>${facture.numero_facture}</td>
                <td>${date}</td>
                <td>${facture.nom_adherent || '—'}</td>
                <td>${facture.montant.toFixed(2)} €</td>
                <td>${badgeStatut}</td>
                <td>
                    <button class="action" onclick="ouvrirModificationClient('${facture.id}')" title="Modifier"><i class="bi bi-pencil"></i></button>
                    <button class="action rouge" onclick="supprimerClient('${facture.id}')" title="Supprimer"><i class="bi bi-trash"></i></button>
                </td>
            </tr>
        `;
    }
}

function afficherFournisseurs(listeAffichage) {
    const liste = document.getElementById('liste-fournisseurs');
    const vide = document.getElementById('vide-fournisseur');

    document.getElementById('compteur-fournisseur').textContent = listeAffichage.length + ' facture(s) fournisseur(s)';

    if (listeAffichage.length === 0) {
        liste.innerHTML = '';
        vide.style.display = 'block';
        return;
    }

    vide.style.display = 'none';
    liste.innerHTML = '';

    for (let i = 0; i < listeAffichage.length; i++) {
        const facture = listeAffichage[i];
        const date = facture.date_facture ? new Date(facture.date_facture).toLocaleDateString('fr-FR') : '—';

        let badgeStatut = '';
        if (facture.statut === 'paye') {
            badgeStatut = '<span class="badge bg-success">Payé</span>';
        } else if (facture.statut === 'impaye') {
            badgeStatut = '<span class="badge bg-warning">Impayé</span>';
        } else {
            badgeStatut = '<span class="badge bg-danger">Annulé</span>';
        }

        liste.innerHTML += `
            <tr>
                <td>${facture.numero_facture}</td>
                <td>${date}</td>
                <td>${facture.nom_prestataire || '—'}</td>
                <td>${facture.montant.toFixed(2)} €</td>
                <td>${facture.commission.toFixed(2)} €</td>
                <td>${facture.montant_final.toFixed(2)} €</td>
                <td>${badgeStatut}</td>
                <td>
                    <button class="action" onclick="ouvrirModificationFournisseur('${facture.id}')" title="Modifier"><i class="bi bi-pencil"></i></button>
                    <button class="action rouge" onclick="supprimerFournisseur('${facture.id}')" title="Supprimer"><i class="bi bi-trash"></i></button>
                </td>
            </tr>
        `;
    }
}

function ouvrirModalClient() {
    document.getElementById('modalTitreClient').textContent = 'Nouvelle facture client';
    document.getElementById('client-id').value = '';
    document.getElementById('client-numero').value = '';
    document.getElementById('client-montant').value = '';
    document.getElementById('client-statut').value = 'impaye';
    document.getElementById('client-reservation').value = '';
    document.getElementById('client-adherent').value = '';
    modalClient.show();
}

function ouvrirModificationClient(id) {
    const facture = listeClients.find(function(element) {
        return String(element.id) === String(id);
    });

    if (!facture) return;

    document.getElementById('modalTitreClient').textContent = 'Modifier facture client';
    document.getElementById('client-id').value = facture.id;
    document.getElementById('client-numero').value = facture.numero_facture;
    document.getElementById('client-montant').value = facture.montant;
    document.getElementById('client-statut').value = facture.statut;
    document.getElementById('client-reservation').value = facture.id_reservation || '';
    document.getElementById('client-adherent').value = facture.id_adherent || '';
    modalClient.show();
}

function sauvegarderClient() {
    const id = document.getElementById('client-id').value;

    if (document.getElementById('client-montant').value === '') {
        alert('Le montant est obligatoire !');
        return;
    }

    const donnees = {
        numero_facture: document.getElementById('client-numero').value,
        montant: parseFloat(document.getElementById('client-montant').value),
        statut: document.getElementById('client-statut').value,
        id_reservation: parseInt(document.getElementById('client-reservation').value) || 0,
        id_adherent: parseInt(document.getElementById('client-adherent').value) || 0
    };

    if (id !== '') {
        authFetch(API_CLIENT + '/' + id, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(donnees)
        })
        .then(function() { modalClient.hide(); charger(); });
    } else {
        authFetch(API_CLIENT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(donnees)
        })
        .then(function() { modalClient.hide(); charger(); });
    }
}

function supprimerClient(id) {
    if (!confirm('Supprimer cette facture client ?')) return;
    authFetch(API_CLIENT + '/' + id, { method: 'DELETE' })
    .then(function() { charger(); });
}

function ouvrirModalFournisseur() {
    document.getElementById('modalTitreFournisseur').textContent = 'Nouvelle facture fournisseur';
    document.getElementById('fournisseur-id').value = '';
    document.getElementById('fournisseur-numero').value = '';
    document.getElementById('fournisseur-montant').value = '';
    document.getElementById('fournisseur-commission').value = '0';
    document.getElementById('fournisseur-montant-final').value = '';
    document.getElementById('fournisseur-statut').value = 'impaye';
    document.getElementById('fournisseur-reservation').value = '';
    document.getElementById('fournisseur-prestataire').value = '';
    modalFournisseur.show();
}

function ouvrirModificationFournisseur(id) {
    const facture = listeFournisseurs.find(function(element) {
        return String(element.id) === String(id);
    });

    if (!facture) return;

    document.getElementById('modalTitreFournisseur').textContent = 'Modifier facture fournisseur';
    document.getElementById('fournisseur-id').value = facture.id;
    document.getElementById('fournisseur-numero').value = facture.numero_facture;
    document.getElementById('fournisseur-montant').value = facture.montant;
    document.getElementById('fournisseur-commission').value = facture.commission;
    document.getElementById('fournisseur-montant-final').value = facture.montant_final;
    document.getElementById('fournisseur-statut').value = facture.statut;
    document.getElementById('fournisseur-reservation').value = facture.id_reservation || '';
    document.getElementById('fournisseur-prestataire').value = facture.id_prestataire || '';
    modalFournisseur.show();
}

function sauvegarderFournisseur() {
    const id = document.getElementById('fournisseur-id').value;

    if (document.getElementById('fournisseur-montant').value === '') {
        alert('Le montant est obligatoire !');
        return;
    }
    if (document.getElementById('fournisseur-montant-final').value === '') {
        alert('Le montant final est obligatoire !');
        return;
    }

    const donnees = {
        numero_facture: document.getElementById('fournisseur-numero').value,
        montant: parseFloat(document.getElementById('fournisseur-montant').value),
        commission: parseFloat(document.getElementById('fournisseur-commission').value) || 0,
        montant_final: parseFloat(document.getElementById('fournisseur-montant-final').value),
        statut: document.getElementById('fournisseur-statut').value,
        id_reservation: parseInt(document.getElementById('fournisseur-reservation').value) || 0,
        id_prestataire: parseInt(document.getElementById('fournisseur-prestataire').value) || 0
    };

    if (id !== '') {
        authFetch(API_FOURNISSEUR + '/' + id, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(donnees)
        })
        .then(function() { modalFournisseur.hide(); charger(); });
    } else {
        authFetch(API_FOURNISSEUR, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(donnees)
        })
        .then(function() { modalFournisseur.hide(); charger(); });
    }
}

function supprimerFournisseur(id) {
    if (!confirm('Supprimer cette facture fournisseur ?')) return;
    authFetch(API_FOURNISSEUR + '/' + id, { method: 'DELETE' })
    .then(function() { charger(); });
}

function afficherAbonnements(listeAffichage) {
    const liste = document.getElementById('liste-abonnements');
    const vide = document.getElementById('vide-abonnement');

    document.getElementById('compteur-abonnement').textContent = listeAffichage.length + ' facture(s) d\'abonnement';

    if (listeAffichage.length === 0) {
        liste.innerHTML = '';
        vide.style.display = 'block';
        return;
    }

    vide.style.display = 'none';
    liste.innerHTML = '';

    for (let i = 0; i < listeAffichage.length; i++) {
        const facture = listeAffichage[i];
        const date = facture.date_facture ? new Date(facture.date_facture).toLocaleDateString('fr-FR') : '—';

        let badgeStatut = '';
        if (facture.statut === 'paye') {
            badgeStatut = '<span class="badge bg-success">Payé</span>';
        } else if (facture.statut === 'impaye') {
            badgeStatut = '<span class="badge bg-warning">Impayé</span>';
        } else {
            badgeStatut = '<span class="badge bg-danger">Annulé</span>';
        }

        liste.innerHTML += `
            <tr>
                <td>${facture.numero_facture}</td>
                <td>${date}</td>
                <td>${facture.nom_prestataire || '—'}</td>
                <td>${facture.type_abonnement}</td>
                <td>${facture.montant.toFixed(2)} €</td>
                <td>${badgeStatut}</td>
            </tr>
        `;
    }
}
