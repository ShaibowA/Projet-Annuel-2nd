let listePrestations = [];

document.addEventListener('DOMContentLoaded', function () {
    checkAuth();

    const inputRecherche = document.querySelector('.input-recherche');
    const selectCategorie = document.querySelector('.filtre-categorie');

    if (inputRecherche) {
        inputRecherche.addEventListener('input', function () {
            afficher();
        });
    }

    if (selectCategorie) {
        selectCategorie.addEventListener('change', function () {
            afficher();
        });
    }

    charger();
    updatePlaceholder();
});

document.addEventListener('languageChanged', function() {
    afficher();
    updatePlaceholder();
});

function updatePlaceholder() {
    const inputRecherche = document.getElementById('input-recherche');
    if (inputRecherche && typeof i18n === 'function') {
        inputRecherche.placeholder = i18n('book.searchPlaceholder');
    }
}

function charger() {
    authFetch(window.API_BASE + '/api/prestation')
        .then(function (res) {
            if (!res.ok) {
                throw new Error('Erreur prestations');
            }
            return res.json();
        })
        .then(function (data) {
            listePrestations = data || [];
            console.log('prestations chargees : ' + listePrestations.length);
            afficher();
        })
        .catch(function(err) {
            console.error(err);
        });
}

function afficher() {
    const container = document.querySelector('.grille-services');
    if (!container) return;

    const inputRecherche = document.querySelector('.input-recherche');
    const textRecherche = inputRecherche ? inputRecherche.value.toLowerCase() : '';

    container.innerHTML = '';

    const prestationsFiltrees = [];
    for (let i = 0; i < listePrestations.length; i++) {
        const p = listePrestations[i];
        if (p.nom.toLowerCase().includes(textRecherche)) {
            prestationsFiltrees.push(p);
        }
    }

    if (prestationsFiltrees.length == 0) {
        const noServiceText = typeof i18n === 'function' ? i18n('book.noService') : 'Aucun service trouvé';
        container.innerHTML = '<p style="text-align:center;padding:40px;grid-column:1/-1;">' + noServiceText + '</p>';
        return;
    }

    const icones = [
        'fas fa-hands-helping', 'fas fa-stethoscope', 'fas fa-spa',
        'fas fa-seedling', 'fas fa-broom', 'fas fa-laptop'
    ];
    const couleurs = ['aide', 'sante', 'sante', 'entretien', 'aide', 'numerique'];

    for (let i = 0; i < prestationsFiltrees.length; i++) {
        const p = prestationsFiltrees[i];
        const icone = icones[i % icones.length];
        const couleur = couleurs[i % couleurs.length];

        const minutesText = typeof i18n === 'function' ? i18n('book.duration.minutes') : 'min';
        const variableText = typeof i18n === 'function' ? i18n('book.duration.variable') : 'Variable';
        const onQuoteText = typeof i18n === 'function' ? i18n('book.price.onQuote') : 'Sur devis';
        const noDescText = typeof i18n === 'function' ? i18n('book.noDescription') : 'Aucune description';
        const bookButtonText = typeof i18n === 'function' ? i18n('book.bookButton') : 'Réserver';

        const dureeT = p.duree ? p.duree + ' ' + minutesText : variableText;
        const prixT = p.tarif ? p.tarif + ' €' : onQuoteText;

        container.innerHTML += '<div class="service-card" data-categorie="' + couleur + '">'
            + '<div class="service-icone ' + couleur + '">'
            + '<i class="' + icone + '"></i>'
            + '</div>'
            + '<div class="service-info">'
            + '<h3>' + p.nom + '</h3>'
            + '<p>' + (p.description || noDescText) + '</p>'
            + '<div class="service-prix">'
            + '<span class="prix">' + prixT + '</span>'
            + '</div>'
            + '<div class="service-details">'
            + '<span><i class="fas fa-clock"></i> ' + dureeT + '</span>'
            + '<span><i class="fas fa-user"></i> ' + (p.nom_prestataire || 'Prestataire') + '</span>'
            + afficherNote(p.note_moyenne, p.nb_avis)
            + '</div>'
            + '</div>'
            + '<button class="btn-reserver" onclick="allerAuPlanning(' + p.id + ', ' + p.id_prestataire + ')">'
            + '<i class="fas fa-calendar-plus"></i> ' + bookButtonText
            + '</button>'
            + '</div>';
    }
}

function allerAuPlanning(id, idPresta) {
    window.location.href = 'planning.html?id_prestation=' + id + '&id_prestataire=' + idPresta;
}

function afficherNote(noteMoyenne, nbAvis) {
    if (!nbAvis || nbAvis === 0) {
        const newText = typeof i18n === 'function' ? i18n('book.new') : 'Nouveau';
        return '<span><i class="fas fa-star" style="color:#ccc;"></i> ' + newText + '</span>';
    }

    const noteAffichee = noteMoyenne.toFixed(1);
    const reviewText = nbAvis > 1
        ? (typeof i18n === 'function' ? i18n('book.reviews') : 'avis')
        : (typeof i18n === 'function' ? i18n('book.review') : 'avis');

    return '<span><i class="fas fa-star" style="color:#ffc107;"></i> '
           + noteAffichee + ' (' + nbAvis + ' ' + reviewText + ')</span>';
}
