const API = window.API_BASE + '/api/article';
let listeArticles = [];

document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    const boutonsFiltres = document.querySelectorAll('.filtre');
    const inputRecherche = document.getElementById('recherche-produit');

    for (let i = 0; i < boutonsFiltres.length; i++) {
        boutonsFiltres[i].addEventListener('click', function() {
            for (let j = 0; j < boutonsFiltres.length; j++) {
                boutonsFiltres[j].classList.remove('actif');
            }
            this.classList.add('actif');
            afficher();
        });
    }

    if (inputRecherche) {
        inputRecherche.addEventListener('input', function() {
            afficher();
        });
    }

    charger();
});

function charger() {
    authfetch(API)
        .then(function(res) { return res.json(); })
        .then(function(data) {
            listeArticles = data || [];
            afficher();
        });
}

function afficher() {
    const container = document.querySelector('.grille-produits');
    if (!container) return;

    const inputRecherche = document.getElementById('recherche-produit');
    const textRecherche = inputRecherche ? inputRecherche.value.toLowerCase() : '';

    container.innerHTML = '';

    let articlesFiltres = [];

    for (let i = 0; i < listeArticles.length; i++) {
        const article = listeArticles[i];
        const correspondRecherche = article.nom.toLowerCase().includes(textRecherche) ||
                                   (article.description && article.description.toLowerCase().includes(textRecherche));

        if (correspondRecherche) {
            articlesFiltres.push(article);
        }
    }

    if (articlesFiltres.length === 0) {
        container.innerHTML = '<p style="text-align:center;padding:40px;grid-column:1/-1;">Aucun produit trouvé</p>';
        return;
    }

    const icones = [
        'fas fa-couch',
        'fas fa-lightbulb',
        'fas fa-bed',
        'fas fa-shirt',
        'fas fa-shoe-prints',
        'fas fa-vest',
        'fas fa-jar',
        'fas fa-mug-hot',
        'fas fa-cheese',
        'fas fa-pills',
        'fas fa-heartbeat',
        'fas fa-walking'
    ];

    for (let i = 0; i < articlesFiltres.length; i++) {
        const article = articlesFiltres[i];
        const icone = icones[i % icones.length];

        const prixAffiche = article.prix ? article.prix.toFixed(2) + ' €' : 'Prix non disponible';

        container.innerHTML += `
            <div class="produit">
                <div class="image-produit">
                    <i class="${icone} icone-produit"></i>
                </div>
                <div class="info-produit">
                    <h3>${article.nom}</h3>
                    <p class="description">${article.description || 'Aucune description disponible.'}</p>
                    <div class="prix-note">
                        <span class="prix">${prixAffiche}</span>
                        <span class="note">
                            <i class="fas fa-star"></i>
                            <i class="fas fa-star"></i>
                            <i class="fas fa-star"></i>
                            <i class="fas fa-star"></i>
                            <i class="far fa-star"></i>
                            (${Math.floor(Math.random() * 50) + 10})
                        </span>
                    </div>
                    <button class="bouton-ajouter" onclick="tentativeAchat()">
                        <i class="fas fa-shopping-cart"></i> Ajouter au panier
                    </button>
                </div>
            </div>
        `;
    }
}

function tentativeAchat() {
    alert('Vous devez vous connecter pour commander !');
    window.location.href = 'login.html';
}
