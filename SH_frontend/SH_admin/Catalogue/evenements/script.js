const API = 'http://localhost:8080/api/admin/evenements';
let evenements = [];

chargerEvenements();

function chargerEvenements() {
    fetch(API)
    .then(function(res) { return res.json(); })
    .then(function(data) {
        evenements = data || [];
        afficherTableau(evenements);
        calculerStats(evenements);
    });
}

function calculerStats(liste) {
    const total = liste.length;
    const actifs = liste.filter(function(e) { return e.actif === true; }).length;
    const inactifs = total - actifs;

    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-actifs').textContent = actifs;
    document.getElementById('stat-inactifs').textContent = inactifs;
}

function afficherTableau(liste) {
    const tbody = document.getElementById('tableau');
    const vide = document.getElementById('vide');

    document.getElementById('compteur').textContent = liste.length + ' événement(s)';

    if (liste.length == 0) {
        tbody.innerHTML = '';
        vide.style.display = 'block';
        return;
    }

    vide.style.display = 'none';
    tbody.innerHTML = '';

    for (let i = 0; i < liste.length; i++) {
        const e = liste[i];
        const dateDebut = e.date_debut ? new Date(e.date_debut).toLocaleDateString('fr-FR') : '—';
        const places = e.places_restantes && e.places_max ? e.places_restantes + '/' + e.places_max : '—';

        const statutBadge = e.actif
            ? '<span class="badge vert">Actif</span>'
            : '<span class="badge rouge">Inactif</span>';

        const ligne = `
            <tr>
                <td>${e.titre}</td>
                <td>${dateDebut}</td>
                <td>${e.lieu || '—'}</td>
                <td>${places}</td>
                <td>${e.prix ? e.prix + ' €' : 'Gratuit'}</td>
                <td>${statutBadge}</td>
                <td>
                    <button class="action bleu" onclick="ouvrirModalModif(${e.id})"><i class="bi bi-pencil"></i></button>
                    <button class="action rouge" onclick="supprimerEvenement(${e.id})"><i class="bi bi-trash"></i></button>
                </td>
            </tr>
        `;

        tbody.innerHTML += ligne;
    }
}

function ajouterEvenement() {
    const titre = document.getElementById('add-titre').value;
    const description = document.getElementById('add-description').value;
    const dateDebut = document.getElementById('add-date-debut').value;
    const dateFin = document.getElementById('add-date-fin').value;
    const lieu = document.getElementById('add-lieu').value;
    const placesMax = parseInt(document.getElementById('add-places-max').value) || 0;
    const placesRestantes = parseInt(document.getElementById('add-places-restantes').value) || 0;
    const prix = parseFloat(document.getElementById('add-prix').value) || 0;
    const actif = document.getElementById('add-actif').checked;

    if (!titre || !dateDebut) {
        alert('Le titre et la date de début sont requis');
        return;
    }

    fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            titre: titre,
            description: description,
            date_debut: dateDebut,
            date_fin: dateFin || null,
            lieu: lieu,
            places_max: placesMax,
            places_restantes: placesRestantes,
            prix: prix,
            actif: actif
        })
    })
    .then(function(res) { return res.json(); })
    .then(function() {
        bootstrap.Modal.getInstance(document.getElementById('modalAjout')).hide();
        document.getElementById('add-titre').value = '';
        document.getElementById('add-description').value = '';
        document.getElementById('add-date-debut').value = '';
        document.getElementById('add-date-fin').value = '';
        document.getElementById('add-lieu').value = '';
        document.getElementById('add-places-max').value = '';
        document.getElementById('add-places-restantes').value = '';
        document.getElementById('add-prix').value = '';
        document.getElementById('add-actif').checked = true;
        chargerEvenements();
    });
}

function ouvrirModalModif(id) {
    const e = evenements.find(function(evt) { return evt.id === id; });
    if (!e) return;

    document.getElementById('edit-id').value = e.id;
    document.getElementById('edit-titre').value = e.titre;
    document.getElementById('edit-description').value = e.description || '';
    document.getElementById('edit-date-debut').value = e.date_debut ? e.date_debut.slice(0, 16) : '';
    document.getElementById('edit-date-fin').value = e.date_fin ? e.date_fin.slice(0, 16) : '';
    document.getElementById('edit-lieu').value = e.lieu || '';
    document.getElementById('edit-places-max').value = e.places_max || '';
    document.getElementById('edit-places-restantes').value = e.places_restantes || '';
    document.getElementById('edit-prix').value = e.prix || '';
    document.getElementById('edit-actif').checked = e.actif;

    const modal = new bootstrap.Modal(document.getElementById('modalModif'));
    modal.show();
}

function modifierEvenement() {
    const id = document.getElementById('edit-id').value;
    const titre = document.getElementById('edit-titre').value;
    const description = document.getElementById('edit-description').value;
    const dateDebut = document.getElementById('edit-date-debut').value;
    const dateFin = document.getElementById('edit-date-fin').value;
    const lieu = document.getElementById('edit-lieu').value;
    const placesMax = parseInt(document.getElementById('edit-places-max').value) || 0;
    const placesRestantes = parseInt(document.getElementById('edit-places-restantes').value) || 0;
    const prix = parseFloat(document.getElementById('edit-prix').value) || 0;
    const actif = document.getElementById('edit-actif').checked;

    if (!titre || !dateDebut) {
        alert('Le titre et la date de début sont requis');
        return;
    }

    fetch(API + '/' + id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            titre: titre,
            description: description,
            date_debut: dateDebut,
            date_fin: dateFin || null,
            lieu: lieu,
            places_max: placesMax,
            places_restantes: placesRestantes,
            prix: prix,
            actif: actif
        })
    })
    .then(function(res) { return res.json(); })
    .then(function() {
        bootstrap.Modal.getInstance(document.getElementById('modalModif')).hide();
        chargerEvenements();
    });
}

function supprimerEvenement(id) {
    if (!confirm('Supprimer cet événement ?')) return;

    fetch(API + '/' + id, { method: 'DELETE' })
    .then(function() {
        chargerEvenements();
    });
}

document.getElementById('recherche').addEventListener('input', function() {
    const recherche = this.value.toLowerCase();
    const resultats = [];

    for (let i = 0; i < evenements.length; i++) {
        const e = evenements[i];
        if (e.titre.toLowerCase().includes(recherche) || (e.description && e.description.toLowerCase().includes(recherche)) || (e.lieu && e.lieu.toLowerCase().includes(recherche))) {
            resultats.push(e);
        }
    }

    afficherTableau(resultats);
    calculerStats(resultats);
});

document.getElementById('filtre').addEventListener('change', function() {
    const filtre = this.value;
    let resultats = evenements;

    if (filtre !== '') {
        const actif = filtre === 'true';
        resultats = evenements.filter(function(e) { return e.actif === actif; });
    }

    afficherTableau(resultats);
    calculerStats(resultats);
});
