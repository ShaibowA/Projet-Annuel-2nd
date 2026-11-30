let listeDesEvenements = [];
let mesInscriptions = [];
let filtreActif = 'tous';

document.addEventListener('DOMContentLoaded', function () {
    checkAuth();

    const boutonsFiltres = document.querySelectorAll('.filtre');
    for (let i = 0; i < boutonsFiltres.length; i++) {
        boutonsFiltres[i].addEventListener('click', function () {
            for (let j = 0; j < boutonsFiltres.length; j++) {
                boutonsFiltres[j].classList.remove('actif');
            }
            this.classList.add('actif');
            filtreActif = this.getAttribute('data-filter');
            afficher();
        });
    }

    charger();
});

document.addEventListener('languageChanged', function() {
    afficher();
});

function charger() {
    authFetch(window.API_BASE + '/api/evenement')
        .then(function (res) {
            if (!res.ok) {
                throw new Error('Erreur evenements');
            }
            return res.json();
        })
        .then(function (evenements) {
            listeDesEvenements = evenements || [];

            authFetch(window.API_BASE + '/api/mes-inscriptions')
                .then(function (res) {
                    if (!res.ok) {
                        throw new Error('Erreur inscriptions');
                    }
                    return res.json();
                })
                .then(function (inscriptions) {
                    mesInscriptions = inscriptions || [];
                    console.log('evenements : ' + listeDesEvenements.length + ' inscriptions : ' + mesInscriptions.length);
                    afficherStats();
                    afficher();
                })
                .catch(function(err) {
                    console.error(err);
                });
        })
        .catch(function(err) {
            console.error(err);
        });
}

function estInscrit(idEvenement) {
    for (let i = 0; i < mesInscriptions.length; i++) {
        if (String(mesInscriptions[i].id) == String(idEvenement)) {
            return true;
        }
    }
    return false;
}

function afficherStats() {
    const maintenant = new Date();
    let avenir = 0;
    let termines = 0;

    for (let i = 0; i < listeDesEvenements.length; i++) {
        const dateEvt = new Date(listeDesEvenements[i].date_debut);
        if (dateEvt > maintenant) avenir++;
        else termines++;
    }

    const stats = document.querySelectorAll('.stat-mini .chiffre');
    if (stats.length >= 4) {
        stats[0].textContent = listeDesEvenements.length;
        stats[1].textContent = avenir;
        stats[2].textContent = termines;
        stats[3].textContent = mesInscriptions.length;
    }
}

function afficher() {
    const maintenant = new Date();
    const container = document.querySelector('.liste-evenements-complete');
    if (!container) return;

    const lang = typeof getCurrentLanguage === 'function' ? getCurrentLanguage() : 'fr';
    const locale = lang === 'en' ? 'en-US' : 'fr-FR';

    container.innerHTML = '';

    for (let i = 0; i < listeDesEvenements.length; i++) {
        const evt = listeDesEvenements[i];
        const dateObj = new Date(evt.date_debut);
        const inscrit = estInscrit(evt.id);
        const estTermine = dateObj <= maintenant;

        let doitAfficher = false;
        if (filtreActif == 'tous') doitAfficher = true;
        else if (filtreActif == 'avenir' && !estTermine) doitAfficher = true;
        else if (filtreActif == 'termines' && estTermine) doitAfficher = true;
        else if (filtreActif == 'inscrits' && inscrit) doitAfficher = true;

        if (!doitAfficher) continue;

        const jour = dateObj.getDate();
        const moisOptions = { month: 'short' };
        const mois = dateObj.toLocaleDateString(locale, moisOptions);
        const dateComplete = dateObj.toLocaleDateString(locale);
        const heure = dateObj.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });

        let badgeClass = 'neutre';
        let badgeTexte = '';
        if (estTermine) {
            badgeClass = 'neutre';
            badgeTexte = typeof i18n === 'function' ? i18n('events.status.completed') : 'Terminé';
        } else if (inscrit) {
            badgeClass = 'succes';
            badgeTexte = typeof i18n === 'function' ? i18n('events.status.registered') : 'Inscrit';
        } else {
            badgeTexte = typeof i18n === 'function' ? i18n('events.status.notRegistered') : 'Non inscrit';
        }

        const placesText = typeof i18n === 'function' ? i18n('events.labels.places') : 'places';
        const reviewText = typeof i18n === 'function' ? i18n('events.labels.review') : 'Avis';
        const unregisterText = typeof i18n === 'function' ? i18n('events.labels.unregister') : 'Désinscrire';
        const registerText = typeof i18n === 'function' ? i18n('events.labels.register') : 'S\'inscrire';

        let boutonHtml = '';
        if (estTermine) {
            boutonHtml = '<button class="btn-action-petit"><i class="fas fa-star"></i> ' + reviewText + '</button>';
        } else if (inscrit) {
            boutonHtml = '<button class="btn-action-petit danger" onclick="quitterEvenement(' + evt.id + ')">' + unregisterText + '</button>';
        } else {
            boutonHtml = '<button class="btn-action-petit succes" onclick="rejoindreEvenement(' + evt.id + ')">' + registerText + '</button>';
        }

        container.innerHTML += '<div class="evenement-card ' + (estTermine ? 'termine' : '') + '">'
            + '<div class="evenement-image">'
            + '<img src="../assets/img/event-concert.png">'
            + '<div class="evenement-date-badge">'
            + '<div class="jour">' + jour + '</div>'
            + '<div class="mois">' + mois + '</div>'
            + '</div>'
            + '</div>'
            + '<div class="evenement-content">'
            + '<h3>' + evt.titre + '</h3>'
            + '<span class="badge ' + badgeClass + '">' + badgeTexte + '</span>'
            + '<div class="evenement-details">'
            + '<p><i class="fas fa-calendar"></i> ' + dateComplete + '</p>'
            + '<p><i class="fas fa-clock"></i> ' + heure + '</p>'
            + '<p><i class="fas fa-users"></i> ' + (evt.nb_places || 0) + ' ' + placesText + '</p>'
            + '</div>'
            + '<div class="evenement-footer">' + boutonHtml + '</div>'
            + '</div>'
            + '</div>';
    }
}

function rejoindreEvenement(id) {
    authFetch(window.API_BASE + '/api/evenement/rejoindre', {
        method: 'POST',
        body: JSON.stringify({ id_evenement: id })
    }).then(function (res) {
        if (res.ok) {
            const successText = typeof i18n === 'function' ? i18n('events.alerts.registerSuccess') : 'Inscription réussie !';
            alert(successText);
            charger();
        } else {
            const errorText = typeof i18n === 'function' ? i18n('events.alerts.registerError') : 'Erreur lors de l\'inscription.';
            alert(errorText);
        }
    });
}

function quitterEvenement(id) {
    const confirmText = typeof i18n === 'function' ? i18n('events.confirm.leave') : 'Voulez-vous quitter cet événement ?';
    if (!confirm(confirmText)) return;

    authFetch(window.API_BASE + '/api/evenement/quitter/' + id, { method: 'DELETE' })
        .then(function (res) {
            if (res.ok) {
                const successText = typeof i18n === 'function' ? i18n('events.alerts.unregisterSuccess') : 'Désinscription réussie !';
                alert(successText);
                charger();
            }
        });
}
