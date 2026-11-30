const API              = window.API_BASE + '/api/contrat';
const API_ADHERENT     = window.API_BASE + '/api/adherent';
const API_PRESTATAIRE  = window.API_BASE + '/api/prestataire';

let donnees      = [];
let adherents    = [];
let prestataires = [];
let modal;

document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    modal = new bootstrap.Modal(document.getElementById('modalContrat'));

    document.getElementById('recherche').addEventListener('input', function() {
        const recherche = this.value.toLowerCase();
        const resultats = [];
        for (let i = 0; i < donnees.length; i++) {
            const c = donnees[i];
            if (c.nom.toLowerCase().includes(recherche) ||
                (c.nom_adherent || '').toLowerCase().includes(recherche) ||
                (c.nom_prestataire || '').toLowerCase().includes(recherche)) {
                resultats.push(c);
            }
        }
        afficher(resultats);
    });

    document.getElementById('filtre').addEventListener('change', function() {
        const filtre = this.value;
        const resultats = [];
        for (let i = 0; i < donnees.length; i++) {
            if (filtre === '' || donnees[i].statut === filtre) {
                resultats.push(donnees[i]);
            }
        }
        afficher(resultats);
    });

    chargerSelects();
    charger();
});

function chargerSelects() {
    authFetch(API_ADHERENT)
    .then(function(res) { return res.json(); })
    .then(function(data) { adherents = data || []; });

    authFetch(API_PRESTATAIRE)
    .then(function(res) { return res.json(); })
    .then(function(data) { prestataires = data || []; });
}

function remplirSelects() {
    const selAdh  = document.getElementById('contrat-adherent');
    const selPres = document.getElementById('contrat-prestataire');

    selAdh.innerHTML  = '<option value="">-- Choisir --</option>';
    selPres.innerHTML = '<option value="">-- Choisir --</option>';

    for (let i = 0; i < adherents.length; i++) {
        selAdh.innerHTML += '<option value="' + adherents[i].id + '">' + adherents[i].prenom + ' ' + adherents[i].nom + '</option>';
    }
    for (let i = 0; i < prestataires.length; i++) {
        selPres.innerHTML += '<option value="' + prestataires[i].id + '">' + prestataires[i].prenom + ' ' + prestataires[i].nom + '</option>';
    }
}

function charger() {
    authFetch(API)
    .then(function(res) { return res.json(); })
    .then(function(data) {
        donnees = data || [];
        afficher(donnees);

        let actifs   = 0;
        let termines = 0;
        let attente  = 0;

        for (let i = 0; i < donnees.length; i++) {
            if (donnees[i].statut === 'actif')      actifs++;
            if (donnees[i].statut === 'termine')    termines++;
            if (donnees[i].statut === 'en_attente') attente++;
        }

        document.getElementById('stat-total').textContent    = donnees.length;
        document.getElementById('stat-actifs').textContent   = actifs;
        document.getElementById('stat-termines').textContent = termines;
        document.getElementById('stat-attente').textContent  = attente;
    });
}

function afficher(liste) {
    const tbody = document.getElementById('tableau');
    const vide  = document.getElementById('vide');

    document.getElementById('compteur').textContent = liste.length + ' contrat(s)';

    if (liste.length === 0) {
        tbody.innerHTML = '';
        vide.style.display = 'block';
        return;
    }

    vide.style.display = 'none';
    tbody.innerHTML = '';

    for (let i = 0; i < liste.length; i++) {
        const c = liste[i];

        let badgeClass = 'bg-secondary';
        if (c.statut === 'actif')      badgeClass = 'bg-success';
        if (c.statut === 'en_attente') badgeClass = 'bg-warning text-dark';

        const debut = c.date_debut ? new Date(c.date_debut).toLocaleDateString('fr-FR') : '—';
        const fin   = c.date_fin   ? new Date(c.date_fin).toLocaleDateString('fr-FR')   : '—';

        tbody.innerHTML += `
            <tr>
                <td>${c.nom}</td>
                <td>${c.nom_adherent || '—'}</td>
                <td>${c.nom_prestataire || '—'}</td>
                <td>${debut}</td>
                <td>${fin}</td>
                <td>${c.montant > 0 ? c.montant + ' €' : '—'}</td>
                <td><span class="badge ${badgeClass}">${c.statut}</span></td>
                <td class="d-flex gap-1">
                    <button class="action" onclick="ouvrirModification(${c.id})"><i class="bi bi-pencil"></i></button>
                    <button class="action rouge" onclick="supprimer(${c.id})"><i class="bi bi-trash"></i></button>
                </td>
            </tr>
        `;
    }
}

function ouvrirModal() {
    remplirSelects();
    document.getElementById('modalTitre').textContent       = 'Nouveau contrat';
    document.getElementById('contrat-id').value             = '';
    document.getElementById('contrat-nom').value            = '';
    document.getElementById('contrat-adherent').value       = '';
    document.getElementById('contrat-prestataire').value    = '';
    document.getElementById('contrat-date-debut').value     = '';
    document.getElementById('contrat-date-fin').value       = '';
    document.getElementById('contrat-date-signature').value = '';
    document.getElementById('contrat-montant').value        = '';
    document.getElementById('contrat-statut').value         = 'en_attente';
    modal.show();
}

function ouvrirModification(id) {
    const c = donnees.find(function(x) { return x.id === id; });
    if (!c) return;

    remplirSelects();
    document.getElementById('modalTitre').textContent       = 'Modifier le contrat';
    document.getElementById('contrat-id').value             = c.id;
    document.getElementById('contrat-nom').value            = c.nom;
    document.getElementById('contrat-adherent').value       = c.id_adherent || '';
    document.getElementById('contrat-prestataire').value    = c.id_prestataire || '';
    document.getElementById('contrat-date-debut').value     = c.date_debut ? c.date_debut.slice(0, 10) : '';
    document.getElementById('contrat-date-fin').value       = c.date_fin   ? c.date_fin.slice(0, 10)   : '';
    document.getElementById('contrat-date-signature').value = c.date_signature ? c.date_signature.slice(0, 10) : '';
    document.getElementById('contrat-montant').value        = c.montant || '';
    document.getElementById('contrat-statut').value         = c.statut;
    modal.show();
}

function sauvegarder() {
    const id = document.getElementById('contrat-id').value;

    if (document.getElementById('contrat-nom').value === '') { alert('Le nom est obligatoire !'); return; }

    const data = {
        nom:            document.getElementById('contrat-nom').value,
        id_adherent:    parseInt(document.getElementById('contrat-adherent').value)    || 0,
        id_prestataire: parseInt(document.getElementById('contrat-prestataire').value) || 0,
        date_debut:     document.getElementById('contrat-date-debut').value,
        date_fin:       document.getElementById('contrat-date-fin').value,
        date_signature: document.getElementById('contrat-date-signature').value,
        montant:        parseFloat(document.getElementById('contrat-montant').value) || 0,
        statut:         document.getElementById('contrat-statut').value
    };

    if (id) {
        authFetch(API + '/' + id, { method: 'PUT', body: JSON.stringify(data) })
        .then(function() { modal.hide(); charger(); });
    } else {
        authFetch(API, { method: 'POST', body: JSON.stringify(data) })
        .then(function() { modal.hide(); charger(); });
    }
}

function supprimer(id) {
    if (!confirm('Supprimer ce contrat ?')) return;
    authFetch(API + '/' + id, { method: 'DELETE' })
    .then(function() { charger(); });
}