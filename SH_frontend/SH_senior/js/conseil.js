const API_CONSEIL = window.API_BASE + '/api/conseil';
let listeConseils = [];

document.addEventListener('DOMContentLoaded', function () {
    checkAuth();

    const inputRecherche = document.getElementById('recherche-conseil');
    if (inputRecherche) {
        inputRecherche.addEventListener('input', function () {
            afficher(this.value.toLowerCase());
        });
    }

    charger();
});

function charger() {
    authFetch(API_CONSEIL)
        .then(function (res) { return res.json(); })
        .then(function (data) {
            listeConseils = data || [];
            console.log('conseils charges : ' + listeConseils.length);
            afficher('');
        });
}

document.addEventListener('languageChanged', function () {
    afficher('');
    const inputRecherche = document.getElementById('recherche-conseil');
    if (inputRecherche) {
        inputRecherche.value = '';
    }
});

function afficher(recherche) {
    const container = document.getElementById('grille-conseils');
    if (!container) return;

    const icones = [
        { icon: 'fas fa-heartbeat', color: 'linear-gradient(135deg, #E74C3C, #C0392B)' },
        { icon: 'fas fa-apple-alt', color: 'linear-gradient(135deg, #27AE60, #2ECC71)' },
        { icon: 'fas fa-brain', color: 'linear-gradient(135deg, #8E44AD, #9B59B6)' },
        { icon: 'fas fa-walking', color: 'linear-gradient(135deg, #2980B9, #3498DB)' }
    ];

    const lang = typeof getCurrentLanguage === 'function' ? getCurrentLanguage() : 'fr';
    const locale = lang === 'en' ? 'en-US' : 'fr-FR';
    const noDescText = typeof i18n === 'function' ? i18n('advicePage.noDescription') : 'Aucune description.';

    container.innerHTML = '';

    for (let i = 0; i < listeConseils.length; i++) {
        const c = listeConseils[i];
        const titre = c.titre.toLowerCase();
        const desc = (c.description || '').toLowerCase();

        if (titre.includes(recherche) || desc.includes(recherche)) {
            const iconeStyle = icones[i % icones.length];
            const dateStr = new Date(c.date_publication).toLocaleDateString(locale);

            container.innerHTML += '<div class="carte-conseil">'
                + '<div class="conseil-icone" style="background:' + iconeStyle.color + '">'
                + '<i class="' + iconeStyle.icon + '"></i>'
                + '</div>'
                + '<div class="conseil-contenu">'
                + '<h3>' + c.titre + '</h3>'
                + '<p>' + (c.description || noDescText) + '</p>'
                + '<div class="conseil-footer">'
                + '<span><i class="fas fa-calendar"></i> ' + dateStr + '</span>'
                + '</div>'
                + '</div>'
                + '</div>';
        }
    }
}