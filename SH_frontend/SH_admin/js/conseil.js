const API = window.API_BASE + '/api/conseil';
let listeDesConseils = [];
let modal;

document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    modal = new bootstrap.Modal(document.getElementById('modalConseil'));

    document.getElementById('recherche').addEventListener('input', function() {
        const recherche = this.value.toLowerCase();
        const resultats = [];
        for (let i = 0; i < listeDesConseils.length; i++) {
            const c = listeDesConseils[i];
            if (c.titre.toLowerCase().includes(recherche) || (c.description || '').toLowerCase().includes(recherche)) {
                resultats.push(c);
            }
        }
        afficher(resultats);
    });

    charger();
});

function charger() {
    authFetch(API)
    .then(function(res) { return res.json(); })
    .then(function(data) {
        listeDesConseils = data || [];
        afficher(listeDesConseils);
        document.getElementById('stat-total').textContent = listeDesConseils.length;
    });
}

function afficher(listeAffichage) {
    const grille = document.getElementById('grille-conseils');
    const vide   = document.getElementById('vide');

    document.getElementById('compteur').textContent = listeAffichage.length + ' conseil(s)';

    if (listeAffichage.length === 0) {
        grille.innerHTML   = '';
        vide.style.display = 'block';
        return;
    }

    vide.style.display = 'none';
    grille.innerHTML   = '';

    for (let i = 0; i < listeAffichage.length; i++) {
        const c    = listeAffichage[i];
        const date = c.date_publication ? new Date(c.date_publication).toLocaleDateString('fr-FR') : '—';

        grille.innerHTML += `
            <div class="col-md-4">
                <div class="card h-100">
                    <div class="card-body">
                        <h5 class="card-title">${c.titre}</h5>
                        <p class="card-text text-secondary" style="font-size:0.88rem;">${c.description || ''}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between align-items-center" style="font-size:0.8rem; color:#94a3b8;">
                        <span><i class="bi bi-calendar3"></i> ${date}</span>
                        <div class="d-flex gap-1">
                            <button class="action" onclick="ouvrirModification('${c.id}')" title="Modifier"><i class="bi bi-pencil"></i></button>
                            <button class="action rouge" onclick="supprimer('${c.id}')" title="Supprimer"><i class="bi bi-trash"></i></button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
}

function ouvrirModal() {
    document.getElementById('modalTitre').textContent       = 'Nouveau conseil';
    document.getElementById('conseil-id').value             = '';
    document.getElementById('conseil-titre').value          = '';
    document.getElementById('conseil-description').value    = '';
    modal.show();
}

function ouvrirModification(id) {
    const c = listeDesConseils.find(function(x) {
        return String(x.id) === String(id);
    });

    if (!c) return;

    document.getElementById('modalTitre').textContent       = 'Modifier le conseil';
    document.getElementById('conseil-id').value             = c.id;
    document.getElementById('conseil-titre').value          = c.titre;
    document.getElementById('conseil-description').value    = c.description || '';
    modal.show();
}

function sauvegarder() {
    const id = document.getElementById('conseil-id').value;

    if (document.getElementById('conseil-titre').value === '')       { alert('Le titre est obligatoire !');       return; }
    if (document.getElementById('conseil-description').value === '') { alert('La description est obligatoire !'); return; }

    const data = {
        titre:       document.getElementById('conseil-titre').value,
        description: document.getElementById('conseil-description').value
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
    if (!confirm('Supprimer ce conseil ?')) return;
    authFetch(API + '/' + id, { method: 'DELETE' })
    .then(function() { charger(); });
}