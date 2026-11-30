if (!window.API_BASE) {
    window.API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? 'http://localhost:8080'
        : 'https://51.255.192.224';
}

const HEURE_CONNEXION = Date.now();
const ONESIGNAL_APP_ID = 'aa9d757d-412f-44c9-84d9-191743c7c450';

function authFetch(url, options) {
    const token = localStorage.getItem('token');

    if (!options) options = {};
    options.headers = {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token
    };

    return fetch(url, options);
}

function checkAuth() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '../login.html';
    }
}

function initOneSignal() {
    window.OneSignalDeferred = window.OneSignalDeferred || [];

    OneSignalDeferred.push(async function(OneSignal) {
        await OneSignal.init({
            appId: ONESIGNAL_APP_ID,
            notifyButton: { enable: false },
            allowLocalhostAsSecureOrigin: true
        });

        await OneSignal.Notifications.requestPermission();

        const playerId = await OneSignal.User.PushSubscription.id;
        console.log('player_id : ' + playerId);

        if (playerId) {
            localStorage.setItem('onesignal_player_id', playerId);
            const userId = localStorage.getItem('id');

            if (userId) {
                authFetch(window.API_BASE + '/api/notifications/register', {
                    method: 'POST',
                    body: JSON.stringify({
                        player_id: playerId,
                        id_adherent: parseInt(userId)
                    })
                }).then(function(res) {
                    if (!sessionStorage.getItem('rappel_deja_envoye')) {
                        envoyerNotificationsRappel(userId, playerId);
                        sessionStorage.setItem('rappel_deja_envoye', 'true');
                    }
                });
            }
        }

        OneSignal.Notifications.addEventListener('foregroundWillDisplay', function(event) {
            setTimeout(function() {
                event.notification.close();
                console.log("Notification fermée automatiquement après 5 secondes.");
            }, 2000);
        });
    });

    const script = document.createElement('script');
    script.src = 'https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js';
    script.defer = true;
    document.head.appendChild(script);
}

function envoyerNotificationsRappel(userId, playerId) {
    authFetch(window.API_BASE + '/api/notifications/send', {
        method: 'POST',
        body: JSON.stringify({
            id_adherent: parseInt(userId),
            player_id: playerId
        })
    }).then(function(res) {
        console.log('notifs envoyees : ' + res.status);
    });
}

function verifierAccesPage(abonnementActif) {
    const page = window.location.pathname.split('/').pop();
    const pagesBloquees = [
        'reservations.html',
        'reserver.html',
        'mes-devis.html',
        'mes-factures.html',
        'mon-planning.html',
        'planning.html'
    ];

    if (pagesBloquees.includes(page) && abonnementActif === false) {
        window.location.href = 'abonnement-requis.html';
    }
}

function loadLoupeScript(callback) {
    const script = document.createElement('script');
    script.src = '../assets/js/loupe.js';
    script.onload = callback;
    document.head.appendChild(script);
}

function loadI18nScript(callback) {
    const script = document.createElement('script');
    script.src = '../assets/js/i18n.js';
    script.onload = callback;
    document.head.appendChild(script);
}

function loadIncludes() {
    const header = document.getElementById('header-senior');
    const footer = document.getElementById('footer-senior');

    loadI18nScript(function () {
        if (typeof initI18n === 'function') {
            initI18n().then(() => {
                loadHeaderAndFooter();
            });
        } else {
            loadHeaderAndFooter();
        }
    });

    function loadHeaderAndFooter() {
        if (header) {
            fetch('header-senior.html')
                .then(response => response.text())
                .then(data => {
                    header.innerHTML = data;

                    loadLoupeScript(function () {
                        if (typeof initLoupe === 'function') {
                            initLoupe();
                        }
                    });

                    if (typeof applyTranslations === 'function') {
                        applyTranslations();
                    }

                    if (typeof initLanguageButtons === 'function') {
                        initLanguageButtons();
                    }

                    const userId = localStorage.getItem('id');
                    const role = localStorage.getItem('role');

                    if (!userId || role !== 'adherent') {
                        window.location.href = '../login.html';
                        return;
                    }

                    authFetch(window.API_BASE + '/api/mon-profil-adherent')
                        .then(res => {
                            if (!res.ok) {
                                throw new Error('Erreur profil');
                            }
                            return res.json();
                        })
                        .then(user => {
                            if (user) {
                                document.getElementById('user-name').textContent = user.prenom + ' ' + user.nom;
                                const initials = (user.prenom[0] + user.nom[0]).toUpperCase();
                                document.getElementById('user-initials').textContent = initials;

                                if (user.abonnement_actif !== undefined) {
                                    localStorage.setItem('abonnement_actif', user.abonnement_actif.toString());
                                }

                                verifierAccesPage(user.abonnement_actif);
                            }
                        })
                        .catch(err => {
                            console.error(err);
                        });

                    document.getElementById('logout-btn').addEventListener('click', function (e) {
                        e.preventDefault();
                        localStorage.removeItem('id');
                        localStorage.removeItem('role');
                        localStorage.removeItem('token');
                        localStorage.removeItem('onesignal_player_id');
                        sessionStorage.removeItem('rappel_deja_envoye');
                        window.location.href = '../index.html';
                    });

                    initOneSignal();
                });
        }

        if (footer) {
            fetch('footer-senior.html')
                .then(response => response.text())
                .then(data => {
                    footer.innerHTML = data;
                    if (typeof applyTranslations === 'function') {
                        applyTranslations();
                    }
                });
        }
    }
}

document.addEventListener('DOMContentLoaded', loadIncludes);
