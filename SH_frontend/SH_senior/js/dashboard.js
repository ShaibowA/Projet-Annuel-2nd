let adherentConnecte = null;
let listeEvenements = [];
let listeReservations = [];

document.addEventListener('DOMContentLoaded', function () {
    checkAuth();

    authFetch(window.API_BASE + '/api/mon-profil-adherent')
        .then(function (res) {
            if (!res.ok) {
                throw new Error('Erreur profil');
            }
            return res.json();
        })
        .then(function (user) {
            adherentConnecte = user;
            console.log(user);

            const h1 = document.getElementById('welcome-message');
            if (h1 && typeof i18n === 'function') {
                h1.textContent = i18n('dashboard.hello') + ' ' + user.prenom + ' !';
            } else if (h1) {
                h1.textContent = 'Bonjour ' + user.prenom + ' !';
            }

            chargerReservations();
            chargerEvenements();
        })
        .catch(function(err) {
            console.error(err);
        });
});

function chargerReservations() {
    authFetch(window.API_BASE + '/api/reservation')
        .then(function (res) {
            if (!res.ok) {
                throw new Error('Erreur reservations');
            }
            return res.json();
        })
        .then(function (reservations) {
            listeReservations = reservations || [];
            afficherStats();
            afficherProchainesReservations();
        })
        .catch(function(err) {
            console.error(err);
        });
}

function afficherStats() {
    const maintenant = new Date();
    let reservationsAvenir = 0;

    for (let i = 0; i < listeReservations.length; i++) {
        const res = listeReservations[i];
        if (String(res.id_adherent) === String(adherentConnecte.id)) {
            const datePrevu = new Date(res.date_prevu);
            if (datePrevu > maintenant && res.statut !== 'annule') {
                reservationsAvenir++;
            }
        }
    }

    let evenementsAvenir = 0;
    for (let i = 0; i < listeEvenements.length; i++) {
        const dateEvt = new Date(listeEvenements[i].date_debut || listeEvenements[i].date_evenement);
        if (dateEvt > maintenant) {
            evenementsAvenir++;
        }
    }

    const stats = document.querySelectorAll('.chiffre');
    if (stats.length >= 4) {
        stats[0].textContent = reservationsAvenir;
        stats[1].textContent = evenementsAvenir;
        stats[2].textContent = '0';
        stats[3].textContent = 'Silver';
    }
}

function afficherProchainesReservations() {
    const container = document.querySelector('.liste-reservations');
    if (!container) return;

    container.innerHTML = '';

    const maintenant = new Date();
    const rdvAvenir = [];

    for (let i = 0; i < listeReservations.length; i++) {
        const res = listeReservations[i];
        if (String(res.id_adherent) === String(adherentConnecte.id)) {
            const datePrevu = new Date(res.date_prevu);
            if (datePrevu > maintenant && res.statut !== 'annule') {
                rdvAvenir.push(res);
            }
        }
    }

    rdvAvenir.sort(function (a, b) {
        return new Date(a.date_prevu) - new Date(b.date_prevu);
    });

    let limite = rdvAvenir.length;
    if (limite > 3) limite = 3;

    for (let i = 0; i < limite; i++) {
        const r = rdvAvenir[i];
        const dateTexte = new Date(r.date_prevu).toLocaleDateString(getCurrentLanguage() === 'en' ? 'en-US' : 'fr-FR');

        let badgeClass = 'succes';
        let badgeTexte = typeof i18n === 'function' ? i18n('dashboard.confirmed') : 'Confirmée';
        if (r.statut === 'en_attente') {
            badgeClass = 'attente';
            badgeTexte = typeof i18n === 'function' ? i18n('dashboard.toConfirm') : 'À confirmer';
        }

        const serviceName = r.nom_prestation || (typeof i18n === 'function' ? i18n('dashboard.service') : 'Prestation') + ' #' + r.id_prestation;
        const datePrefix = typeof i18n === 'function' && getCurrentLanguage() === 'fr' ? i18n('common.on') + ' ' : '';

        container.innerHTML += '<div class="item-reservation">'
            + '<div class="icone-service"><i class="fas fa-calendar-check"></i></div>'
            + '<div class="info-reservation">'
            + '<h3>' + serviceName + '</h3>'
            + '<p>' + datePrefix + dateTexte + '</p>'
            + '</div>'
            + '<span class="badge ' + badgeClass + '">' + badgeTexte + '</span>'
            + '</div>';
    }

    if (rdvAvenir.length === 0) {
        const emptyMessage = typeof i18n === 'function' ? i18n('dashboard.noReservations') : 'Aucune réservation prévue pour le moment';
        container.innerHTML = '<p style="text-align:center;padding:20px;">' + emptyMessage + '</p>';
    }
}

function chargerEvenements() {
    authFetch(window.API_BASE + '/api/mes-inscriptions')
        .then(function (res) {
            if (!res.ok) {
                throw new Error('Erreur evenements');
            }
            return res.json();
        })
        .then(function (evenements) {
            listeEvenements = evenements || [];
            afficherStats();
            afficherProchainsEvenements();
        })
        .catch(function(err) {
            console.error(err);
        });
}

function afficherProchainsEvenements() {
    const maintenant = new Date();
    const evtsAvenir = [];

    for (let i = 0; i < listeEvenements.length; i++) {
        const dateEvt = new Date(listeEvenements[i].date_debut || listeEvenements[i].date_evenement);
        if (dateEvt > maintenant) {
            evtsAvenir.push(listeEvenements[i]);
        }
    }

    evtsAvenir.sort(function (a, b) {
        const dA = new Date(a.date_debut || a.date_evenement);
        const dB = new Date(b.date_debut || b.date_evenement);
        return dA - dB;
    });

    const container = document.querySelector('.liste-evenements');
    if (!container) return;

    container.innerHTML = '';

    let limite = evtsAvenir.length;
    if (limite > 2) limite = 2;

    for (let i = 0; i < limite; i++) {
        const evt = evtsAvenir[i];
        const dateObj = new Date(evt.date_debut || evt.date_evenement);
        const jour = dateObj.getDate();
        const mois = dateObj.toLocaleDateString(getCurrentLanguage() === 'en' ? 'en-US' : 'fr-FR', { month: 'short' }).toUpperCase();
        const location = evt.lieu || (typeof i18n === 'function' ? i18n('common.location') : 'Paris et alentours');
        const registeredText = typeof i18n === 'function' ? i18n('dashboard.registered') : 'Inscrit';

        container.innerHTML += '<div class="item-evenement">'
            + '<div class="date-evenement">'
            + '<div class="jour">' + jour + '</div>'
            + '<div class="mois">' + mois + '</div>'
            + '</div>'
            + '<div class="info-evenement">'
            + '<h3>' + evt.titre + '</h3>'
            + '<p><i class="fas fa-map-marker-alt"></i> ' + location + '</p>'
            + '</div>'
            + '<span class="badge succes">' + registeredText + '</span>'
            + '</div>';
    }

    if (evtsAvenir.length === 0) {
        const emptyMessage = typeof i18n === 'function' ? i18n('empty.noEvents') : 'Aucun événement';
        container.innerHTML = '<p style="text-align:center;padding:20px;">' + emptyMessage + '</p>';
    }
}

document.addEventListener('languageChanged', function() {
    if (adherentConnecte) {
        const h1 = document.getElementById('welcome-message');
        if (h1 && typeof i18n === 'function') {
            h1.textContent = i18n('dashboard.hello') + ' ' + adherentConnecte.prenom + ' !';
        }
        afficherProchainesReservations();
        afficherProchainsEvenements();
    }
});