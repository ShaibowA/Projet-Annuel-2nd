const API = window.API_BASE + '/api/article';
let listeDesArticles = [];
let modal;

document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    modal = new bootstrap.Modal(document.getElementById('modalArticle'));

    document.getElementById('recherche').addEventListener('input', function() {
        const recherche = this.value.toLowerCase();
        const resultats = [];
        for (let i = 0; i < listeDesArticles.length; i++) {
            const article = listeDesArticles[i];
            if (article.nom.toLowerCase().includes(recherche) || (article.description || '').toLowerCase().includes(recherche)) {
                resultats.push(article);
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
        listeDesArticles = data || [];
        afficher(listeDesArticles);
        document.getElementById('stat-total').textContent = listeDesArticles.length;
    });
}

function afficher(listeAffichage) {
    const grille = document.getElementById('grille-articles');
    const vide   = document.getElementById('vide');

    document.getElementById('compteur').textContent = listeAffichage.length + ' article(s)';

    if (listeAffichage.length === 0) {
        grille.innerHTML   = '';
        vide.style.display = 'block';
        return;
    }

    vide.style.display = 'none';
    grille.innerHTML   = '';

    for (let i = 0; i < listeAffichage.length; i++) {
        const article = listeAffichage[i];

        grille.innerHTML += `
            <div class="col-md-4">
                <div class="card h-100">
                    <div class="card-body">
                        <h5 class="card-title">${article.nom}</h5>
                        <p class="card-text text-secondary" style="font-size:0.88rem;">${article.description || ''}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between align-items-center" style="font-size:0.9rem;">
                        <div class="d-flex gap-3">
                            <span><i class="bi bi-cash-stack"></i> Prix: ${article.prix} €</span>
                            <span><i class="bi bi-box-seam"></i> Stock: ${article.stock}</span>
                        </div>
                        <div class="d-flex gap-1">
                            <button class="action" onclick="ouvrirModification('${article.id}')" title="Modifier"><i class="bi bi-pencil"></i></button>
                            <button class="action rouge" onclick="supprimer('${article.id}')" title="Supprimer"><i class="bi bi-trash"></i></button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
}

function ouvrirModal() {
    document.getElementById('modalTitre').textContent       = 'Nouvel article';
    document.getElementById('article-id').value             = '';
    document.getElementById('article-nom').value            = '';
    document.getElementById('article-description').value    = '';
    document.getElementById('article-prix').value           = '';
    document.getElementById('article-stock').value          = '';
    modal.show();
}

function ouvrirModification(id) {
    const articleTrouve = listeDesArticles.find(function(element) {
        return String(element.id) === String(id);
    });

    if (!articleTrouve) return;

    document.getElementById('modalTitre').textContent       = 'Modifier l\'article';
    document.getElementById('article-id').value             = articleTrouve.id;
    document.getElementById('article-nom').value            = articleTrouve.nom;
    document.getElementById('article-description').value    = articleTrouve.description || '';
    document.getElementById('article-prix').value           = articleTrouve.prix;
    document.getElementById('article-stock').value          = articleTrouve.stock;
    modal.show();
}

function sauvegarder() {
    const id = document.getElementById('article-id').value;

    if (document.getElementById('article-nom').value === '')   { alert('Le nom est obligatoire !'); return; }
    if (document.getElementById('article-prix').value === '')  { alert('Le prix est obligatoire !'); return; }
    if (document.getElementById('article-stock').value === '') { alert('Le stock est obligatoire !'); return; }

    const donneesFormulaire = {
        nom:         document.getElementById('article-nom').value,
        description: document.getElementById('article-description').value,
        prix:        parseFloat(document.getElementById('article-prix').value),
        stock:       parseInt(document.getElementById('article-stock').value)
    };

    if (id !== '') {
        authFetch(API + '/' + id, { method: 'PUT', body: JSON.stringify(donneesFormulaire) })
        .then(function() { modal.hide(); charger(); });
    } else {
        authFetch(API, { method: 'POST', body: JSON.stringify(donneesFormulaire) })
        .then(function() { modal.hide(); charger(); });
    }
}

function supprimer(id) {
    if (!confirm('Supprimer cet article ?')) return;
    authFetch(API + '/' + id, { method: 'DELETE' })
    .then(function() { charger(); });
}