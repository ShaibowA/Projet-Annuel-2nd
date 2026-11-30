const API = 'http://localhost:8080/api/admin/prestations';
const API_CAT = 'http://localhost:8080/api/admin/categories';
let prestations = [];
let categories = [];

chargerDonnees();

function chargerDonnees() {
    fetch(API_CAT)
    .then(function(res) { return res.json(); })
    .then(function(data) {
        categories = data || [];
        remplirSelectCategories();
    });

    chargerPrestations();
}

function chargerPrestations() {
    fetch(API)
    .then(function(res) { return res.json(); })
    .then(function(data) {
        prestations = data || [];
        afficherTableau(prestations);
        calculerStats(prestations);
    });
}

function calculerStats(liste) {
    const total = liste.length;
    const actives = liste.filter(function(p) { return p.actif === true; }).length;
    const inactives = total - actives;

    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-actives').textContent = actives;
    document.getElementById('stat-inactives').textContent = inactives;
}

function afficherTableau(liste) {
    const tbody = document.getElementById('tableau');
    const vide = document.getElementById('vide');

    document.getElementById('compteur').textContent = liste.length + ' prestation(s)';

    if (liste.length == 0) {
        tbody.innerHTML = '';
        vide.style.display = 'block';
        return;
    }

    vide.style.display = 'none';
    tbody.innerHTML = '';

    for (let i = 0; i < liste.length; i++) {
        const p = liste[i];
        const cat = categories.find(function(c) { return c.id === p.categorie_id; });
        const nomCat = cat ? cat.nom : '—';

        const statutBadge = p.actif
            ? '<span class="badge vert">Active</span>'
            : '<span class="badge rouge">Inactive</span>';

        const ligne = `
            <tr>
                <td>${p.nom}</td>
                <td>${p.description || '—'}</td>
                <td>${p.prix_min ? p.prix_min + ' €' : '—'}</td>
                <td>${p.duree_min ? p.duree_min + ' min' : '—'}</td>
                <td>${nomCat}</td>
                <td>${statutBadge}</td>
                <td>
                    <button class="action bleu" onclick="ouvrirModalModif(${p.id})"><i class="bi bi-pencil"></i></button>
                    <button class="action rouge" onclick="supprimerPrestation(${p.id})"><i class="bi bi-trash"></i></button>
                </td>
            </tr>
        `;

        tbody.innerHTML += ligne;
    }
}

function remplirSelectCategories() {
    const selectAdd = document.getElementById('add-categorie');
    const selectEdit = document.getElementById('edit-categorie');

    selectAdd.innerHTML = '<option value="">Aucune</option>';
    selectEdit.innerHTML = '<option value="">Aucune</option>';

    for (let i = 0; i < categories.length; i++) {
        const cat = categories[i];
        const option = '<option value="' + cat.id + '">' + cat.nom + '</option>';
        selectAdd.innerHTML += option;
        selectEdit.innerHTML += option;
    }
}

function ajouterPrestation() {
    const nom = document.getElementById('add-nom').value;
    const description = document.getElementById('add-description').value;
    const prix = parseFloat(document.getElementById('add-prix').value) || 0;
    const duree = parseInt(document.getElementById('add-duree').value) || 0;
    const categorieId = parseInt(document.getElementById('add-categorie').value) || 0;
    const actif = document.getElementById('add-actif').checked;

    if (!nom) {
        alert('Le nom est requis');
        return;
    }

    fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            nom: nom,
            description: description,
            prix_min: prix,
            duree_min: duree,
            categorie_id: categorieId,
            actif: actif
        })
    })
    .then(function(res) { return res.json(); })
    .then(function() {
        bootstrap.Modal.getInstance(document.getElementById('modalAjout')).hide();
        document.getElementById('add-nom').value = '';
        document.getElementById('add-description').value = '';
        document.getElementById('add-prix').value = '';
        document.getElementById('add-duree').value = '';
        document.getElementById('add-categorie').value = '';
        document.getElementById('add-actif').checked = true;
        chargerPrestations();
    });
}

function ouvrirModalModif(id) {
    const p = prestations.find(function(presta) { return presta.id === id; });
    if (!p) return;

    document.getElementById('edit-id').value = p.id;
    document.getElementById('edit-nom').value = p.nom;
    document.getElementById('edit-description').value = p.description || '';
    document.getElementById('edit-prix').value = p.prix_min || '';
    document.getElementById('edit-duree').value = p.duree_min || '';
    document.getElementById('edit-categorie').value = p.categorie_id || '';
    document.getElementById('edit-actif').checked = p.actif;

    const modal = new bootstrap.Modal(document.getElementById('modalModif'));
    modal.show();
}

function modifierPrestation() {
    const id = document.getElementById('edit-id').value;
    const nom = document.getElementById('edit-nom').value;
    const description = document.getElementById('edit-description').value;
    const prix = parseFloat(document.getElementById('edit-prix').value) || 0;
    const duree = parseInt(document.getElementById('edit-duree').value) || 0;
    const categorieId = parseInt(document.getElementById('edit-categorie').value) || 0;
    const actif = document.getElementById('edit-actif').checked;

    if (!nom) {
        alert('Le nom est requis');
        return;
    }

    fetch(API + '/' + id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            nom: nom,
            description: description,
            prix_min: prix,
            duree_min: duree,
            categorie_id: categorieId,
            actif: actif
        })
    })
    .then(function(res) { return res.json(); })
    .then(function() {
        bootstrap.Modal.getInstance(document.getElementById('modalModif')).hide();
        chargerPrestations();
    });
}

function supprimerPrestation(id) {
    if (!confirm('Supprimer cette prestation ?')) return;

    fetch(API + '/' + id, { method: 'DELETE' })
    .then(function() {
        chargerPrestations();
    });
}

document.getElementById('recherche').addEventListener('input', function() {
    const recherche = this.value.toLowerCase();
    const resultats = [];

    for (let i = 0; i < prestations.length; i++) {
        const p = prestations[i];
        if (p.nom.toLowerCase().includes(recherche) || (p.description && p.description.toLowerCase().includes(recherche))) {
            resultats.push(p);
        }
    }

    afficherTableau(resultats);
    calculerStats(resultats);
});

document.getElementById('filtre').addEventListener('change', function() {
    const filtre = this.value;
    let resultats = prestations;

    if (filtre !== '') {
        const actif = filtre === 'true';
        resultats = prestations.filter(function(p) { return p.actif === actif; });
    }

    afficherTableau(resultats);
    calculerStats(resultats);
});
