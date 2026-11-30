const API = 'http://localhost:8080/api/admin/categories';
let categories = [];

chargerCategories();

function chargerCategories() {
    fetch(API)
    .then(function(res) {
        return res.json();
    })
    .then(function(data) {
        categories = data || [];
        afficherTableau(categories);
        document.getElementById('stat-total').textContent = categories.length;
    });
}

function afficherTableau(liste) {
    const tbody = document.getElementById('tableau');
    const vide = document.getElementById('vide');

    document.getElementById('compteur').textContent = liste.length + ' catégorie(s)';

    if (liste.length == 0) {
        tbody.innerHTML = '';
        vide.style.display = 'block';
        return;
    }

    vide.style.display = 'none';
    tbody.innerHTML = '';

    for (let i = 0; i < liste.length; i++) {
        const cat = liste[i];

        const ligne = `
            <tr>
                <td>${cat.nom}</td>
                <td>${cat.description || '—'}</td>
                <td><i class="bi ${cat.icone || 'bi-tag'}"></i> ${cat.icone || '—'}</td>
                <td>
                    <button class="action bleu" onclick="ouvrirModalModif(${cat.id})"><i class="bi bi-pencil"></i></button>
                    <button class="action rouge" onclick="supprimerCategorie(${cat.id})"><i class="bi bi-trash"></i></button>
                </td>
            </tr>
        `;

        tbody.innerHTML += ligne;
    }
}

function ajouterCategorie() {
    const nom = document.getElementById('add-nom').value;
    const description = document.getElementById('add-description').value;
    const icone = document.getElementById('add-icone').value;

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
            icone: icone
        })
    })
    .then(function(res) {
        return res.json();
    })
    .then(function() {
        bootstrap.Modal.getInstance(document.getElementById('modalAjout')).hide();
        document.getElementById('add-nom').value = '';
        document.getElementById('add-description').value = '';
        document.getElementById('add-icone').value = '';
        chargerCategories();
    });
}

function ouvrirModalModif(id) {
    const cat = categories.find(function(c) { return c.id === id; });
    if (!cat) return;

    document.getElementById('edit-id').value = cat.id;
    document.getElementById('edit-nom').value = cat.nom;
    document.getElementById('edit-description').value = cat.description || '';
    document.getElementById('edit-icone').value = cat.icone || '';

    const modal = new bootstrap.Modal(document.getElementById('modalModif'));
    modal.show();
}

function modifierCategorie() {
    const id = document.getElementById('edit-id').value;
    const nom = document.getElementById('edit-nom').value;
    const description = document.getElementById('edit-description').value;
    const icone = document.getElementById('edit-icone').value;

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
            icone: icone
        })
    })
    .then(function(res) {
        return res.json();
    })
    .then(function() {
        bootstrap.Modal.getInstance(document.getElementById('modalModif')).hide();
        chargerCategories();
    });
}

function supprimerCategorie(id) {
    if (!confirm('Supprimer cette catégorie ?')) return;

    fetch(API + '/' + id, {
        method: 'DELETE'
    })
    .then(function() {
        chargerCategories();
    });
}

document.getElementById('recherche').addEventListener('input', function() {
    const recherche = this.value.toLowerCase();
    const resultats = [];

    for (let i = 0; i < categories.length; i++) {
        const cat = categories[i];
        if (cat.nom.toLowerCase().includes(recherche) || (cat.description && cat.description.toLowerCase().includes(recherche))) {
            resultats.push(cat);
        }
    }

    afficherTableau(resultats);
});
