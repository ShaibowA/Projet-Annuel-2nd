let listeArticles = [];
let panier = JSON.parse(localStorage.getItem('panier') || '[]');

document.addEventListener('DOMContentLoaded', function () {
    checkAuth();

    const boutonsFiltres = document.querySelectorAll('.filtre');
    for (let i = 0; i < boutonsFiltres.length; i++) {
        boutonsFiltres[i].addEventListener('click', function () {
            for (let j = 0; j < boutonsFiltres.length; j++) {
                boutonsFiltres[j].classList.remove('actif');
            }
            this.classList.add('actif');
            afficher();
        });
    }

    const inputRecherche = document.getElementById('recherche-produit');
    if (inputRecherche) {
        updatePlaceholder();
        inputRecherche.addEventListener('input', function () {
            afficher();
        });
    }

    charger();
});

document.addEventListener('languageChanged', function() {
    updatePlaceholder();
    afficher();
});

function updatePlaceholder() {
    const inputRecherche = document.getElementById('recherche-produit');
    if (inputRecherche && typeof i18n === 'function') {
        inputRecherche.placeholder = i18n('shop.searchPlaceholder');
    }
}

function charger() {
    authFetch(window.API_BASE + '/api/article')
        .then(function (res) {
            if (!res.ok) {
                throw new Error('Erreur articles');
            }
            return res.json();
        })
        .then(function (data) {
            listeArticles = data || [];
            console.log('articles charges : ' + listeArticles.length);
            afficher();
        })
        .catch(function(err) {
            console.error(err);
        });
}

function quantiteDansPanier(id) {
    for (let i = 0; i < panier.length; i++) {
        if (panier[i].id == id) return panier[i].quantite;
    }
    return 0;
}

function afficher() {
    const container = document.querySelector('.grille-produits');
    if (!container) return;

    const inputRecherche = document.getElementById('recherche-produit');
    const textRecherche = inputRecherche ? inputRecherche.value.toLowerCase() : '';

    container.innerHTML = '';

    const articlesFiltres = [];
    for (let i = 0; i < listeArticles.length; i++) {
        const article = listeArticles[i];
        const nomOk = article.nom.toLowerCase().includes(textRecherche);
        const descOk = article.description && article.description.toLowerCase().includes(textRecherche);

        if (nomOk || descOk) {
            articlesFiltres.push(article);
        }
    }

    if (articlesFiltres.length == 0) {
        const noProductsText = typeof i18n === 'function' ? i18n('shop.noProducts') : 'Aucun produit trouvé';
        container.innerHTML = '<p style="text-align:center;padding:40px;grid-column:1/-1;">' + noProductsText + '</p>';
        return;
    }

    const icones = ['fas fa-couch', 'fas fa-lightbulb', 'fas fa-bed', 'fas fa-shirt',
        'fas fa-shoe-prints', 'fas fa-vest', 'fas fa-jar', 'fas fa-mug-hot',
        'fas fa-cheese', 'fas fa-pills', 'fas fa-heartbeat', 'fas fa-walking'];

    for (let i = 0; i < articlesFiltres.length; i++) {
        const article = articlesFiltres[i];
        const icone = icones[i % icones.length];
        const qte = quantiteDansPanier(article.id);

        let badgeStock = '';
        let badgeClass = '';
        let boutonDisabled = '';

        if (article.stock > 10) {
            badgeStock = typeof i18n === 'function' ? i18n('shop.stock.inStock') : 'En stock';
        } else if (article.stock > 0) {
            badgeStock = typeof i18n === 'function' ? i18n('shop.stock.lowStock') : 'Stock faible';
            badgeClass = 'faible';
        } else {
            badgeStock = typeof i18n === 'function' ? i18n('shop.stock.outOfStock') : 'Rupture';
            badgeClass = 'rupture';
            boutonDisabled = 'disabled';
        }

        const priceUnavailableText = typeof i18n === 'function' ? i18n('shop.priceUnavailable') : 'Prix non disponible';
        const prixAffiche = article.prix ? article.prix.toFixed(2) + ' €' : priceUnavailableText;

        const noDescriptionText = typeof i18n === 'function' ? i18n('shop.noDescription') : 'Aucune description disponible.';
        const descriptionText = article.description || noDescriptionText;

        const addToCartText = typeof i18n === 'function' ? i18n('shop.addToCart') : 'Ajouter au panier';

        let boutonHtml = '';
        if (qte > 0) {
            boutonHtml = '<div style="display:flex;align-items:center;justify-content:center;gap:15px;background:#f0f4ff;border-radius:10px;padding:10px;">'
                + '<button onclick="diminuerQuantite(' + article.id + ')" style="width:35px;height:35px;border-radius:50%;border:none;background:#1976D2;color:white;font-size:20px;cursor:pointer;">−</button>'
                + '<span style="font-size:20px;font-weight:bold;min-width:30px;text-align:center;">' + qte + '</span>'
                + '<button onclick="augmenterQuantite(' + article.id + ')" style="width:35px;height:35px;border-radius:50%;border:none;background:#1976D2;color:white;font-size:20px;cursor:pointer;" ' + boutonDisabled + '>+</button>'
                + '</div>';
        } else {
            boutonHtml = '<button class="bouton-ajouter" ' + boutonDisabled + ' onclick="ajouterPanier(' + article.id + ')">'
                + '<i class="fas fa-shopping-cart"></i> ' + addToCartText
                + '</button>';
        }

        container.innerHTML += '<div class="produit" id="produit-' + article.id + '">'
            + '<div class="image-produit">'
            + '<div class="badge-stock ' + badgeClass + '">' + badgeStock + '</div>'
            + '<i class="' + icone + ' icone-produit"></i>'
            + '</div>'
            + '<div class="info-produit">'
            + '<h3>' + article.nom + '</h3>'
            + '<p class="description">' + descriptionText + '</p>'
            + '<div class="prix-note">'
            + '<span class="prix">' + prixAffiche + '</span>'
            + '<span class="note"><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="far fa-star"></i></span>'
            + '</div>'
            + '<div id="btn-' + article.id + '">' + boutonHtml + '</div>'
            + '</div>'
            + '</div>';
    }
}

function ajouterPanier(id) {
    let article = null;
    for (let i = 0; i < listeArticles.length; i++) {
        if (listeArticles[i].id == id) {
            article = listeArticles[i];
            break;
        }
    }
    if (!article) return;

    const qte = quantiteDansPanier(id);
    if (qte >= article.stock) {
        const insufficientStockText = typeof i18n === 'function' ? i18n('shop.alerts.insufficientStock') : 'Stock insuffisant ! Il ne reste que';
        const itemsText = typeof i18n === 'function' ? i18n('shop.alerts.items') : 'article(s).';
        alert(insufficientStockText + ' ' + article.stock + ' ' + itemsText);
        return;
    }

    let trouve = false;
    for (let i = 0; i < panier.length; i++) {
        if (panier[i].id == id) {
            panier[i].quantite++;
            trouve = true;
            break;
        }
    }
    if (!trouve) {
        panier.push({ id: article.id, nom: article.nom, prix: article.prix, quantite: 1, stock: article.stock });
    }

    sauvegarderPanier();
    afficher();
    ouvrirPanier();
}

function augmenterQuantite(id) {
    let article = null;
    for (let i = 0; i < listeArticles.length; i++) {
        if (listeArticles[i].id == id) {
            article = listeArticles[i];
            break;
        }
    }
    if (!article) return;

    const qte = quantiteDansPanier(id);
    if (qte >= article.stock) {
        const insufficientStockShortText = typeof i18n === 'function' ? i18n('shop.alerts.insufficientStockShort') : 'Stock insuffisant !';
        alert(insufficientStockShortText);
        return;
    }

    for (let i = 0; i < panier.length; i++) {
        if (panier[i].id == id) {
            panier[i].quantite++;
            break;
        }
    }

    sauvegarderPanier();
    afficher();
    afficherSidebar();
}

function diminuerQuantite(id) {
    for (let i = 0; i < panier.length; i++) {
        if (panier[i].id == id) {
            panier[i].quantite--;
            if (panier[i].quantite <= 0) {
                panier.splice(i, 1);
            }
            break;
        }
    }

    sauvegarderPanier();
    afficher();
    afficherSidebar();
}

function sauvegarderPanier() {
    localStorage.setItem('panier', JSON.stringify(panier));
}

function ouvrirPanier() {
    document.getElementById('sidebar-panier').style.right = '0';
    document.getElementById('overlay-panier').style.display = 'block';
    afficherSidebar();
}

function fermerPanier() {
    document.getElementById('sidebar-panier').style.right = '-420px';
    document.getElementById('overlay-panier').style.display = 'none';
}

function afficherSidebar() {
    const liste = document.getElementById('sidebar-liste-panier');
    let total = 0;

    if (panier.length == 0) {
        const emptyText = typeof i18n === 'function' ? i18n('shop.sidebar.empty') : 'Votre panier est vide';
        liste.innerHTML = '<p style="text-align:center;padding:40px;color:#999;">' + emptyText + '</p>';
        document.getElementById('sidebar-montant').textContent = '0.00 €';
        return;
    }

    liste.innerHTML = '';

    for (let i = 0; i < panier.length; i++) {
        const item = panier[i];
        const sousTotal = item.prix * item.quantite;
        total += sousTotal;

        liste.innerHTML += '<div style="display:flex;justify-content:space-between;align-items:center;padding:15px 0;border-bottom:1px solid #f0f0f0;">'
            + '<div>'
            + '<div style="font-weight:600;margin-bottom:5px;">' + item.nom + '</div>'
            + '<div style="color:#1976D2;font-weight:bold;">' + item.prix.toFixed(2) + ' €</div>'
            + '</div>'
            + '<div style="display:flex;align-items:center;gap:10px;">'
            + '<button onclick="diminuerQuantite(' + item.id + ')" style="width:30px;height:30px;border-radius:50%;border:none;background:#f0f0f0;cursor:pointer;font-size:16px;">−</button>'
            + '<span style="font-weight:bold;">' + item.quantite + '</span>'
            + '<button onclick="augmenterQuantite(' + item.id + ')" style="width:30px;height:30px;border-radius:50%;border:none;background:#f0f0f0;cursor:pointer;font-size:16px;">+</button>'
            + '</div>'
            + '</div>';
    }

    document.getElementById('sidebar-montant').textContent = total.toFixed(2) + ' €';
}
