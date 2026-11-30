if (!window.API_BASE) {
    window.API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? 'http://localhost:8080'
        : 'https://51.255.192.224';
}

function authFetch(url, options) {
    const token = localStorage.getItem('token');

    if (!options) {
        options = {};
    }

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

function loadIncludes() {
    const header = document.getElementById('header-prestataire');
    const footer = document.getElementById('footer-prestataire');

    if (header) {
        fetch('header-prestataire.html')
            .then(function (res) { return res.text(); })
            .then(function (data) {
                header.innerHTML = data;

                const userId = localStorage.getItem('id');
                const role = localStorage.getItem('role');

                if (!userId || role != 'prestataire') {
                    window.location.href = '../login.html';
                    return;
                }

                authFetch(window.API_BASE + '/api/mon-profil-prestataire')
                    .then(function (res) {
                        if (!res.ok) {
                            throw new Error('Erreur profil');
                        }
                        return res.json();
                    })
                    .then(function (user) {
                        console.log(user);
                        localStorage.setItem('userId', user.id);

                        const pageActuelle = window.location.pathname.split('/').pop();
                        const pagesExclues = ['compte-en-attente.html', 'compte-refuse.html'];

                        if (!pagesExclues.includes(pageActuelle)) {
                            if (user.statut_profil === 'refuse') {
                                window.location.href = 'compte-refuse.html';
                                return;
                            } else if (user.statut_profil !== 'valide') {
                                window.location.href = 'compte-en-attente.html';
                                return;
                            }
                        }

                        document.getElementById('user-name').textContent = user.prenom + ' ' + user.nom;
                        const initiales = user.prenom[0] + user.nom[0];
                        document.getElementById('user-initials').textContent = initiales.toUpperCase();
                    })
                    .catch(function(err) {
                        console.error(err);
                    });

                document.getElementById('logout-btn').addEventListener('click', function (e) {
                    e.preventDefault();
                    localStorage.removeItem('id');
                    localStorage.removeItem('role');
                    localStorage.removeItem('token');
                    window.location.href = '../index.html';
                });

                const pageActuelle = window.location.pathname.split('/').pop();
                const liens = document.querySelectorAll('.nav-link');
                for (let i = 0; i < liens.length; i++) {
                    if (liens[i].getAttribute('href') == pageActuelle) {
                        liens[i].classList.add('nav-actif');
                    }
                }

                loadLoupeScript(function() {
                    if (typeof initLoupe === 'function') {
                        initLoupe();
                    }
                });
            });
    }

function loadLoupeScript(callback) {
    const script = document.createElement('script');
    script.src = '../assets/js/loupe.js';
    script.onload = callback;
    document.head.appendChild(script);
}

    if (footer) {
        fetch('footer-prestataire.html')
            .then(function (res) { return res.text(); })
            .then(function (data) {
                footer.innerHTML = data;
            });
    }
}

document.addEventListener('DOMContentLoaded', loadIncludes);
