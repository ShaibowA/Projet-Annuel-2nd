window.API_BASE =
    window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost'
        ? 'http://localhost:8080'
        : 'https://51.255.192.224';

function loadIncludes() {
    const header = document.getElementById('header');
    const footer = document.getElementById('footer');

    if (header) {
        fetch('header.html')
            .then(function (response) { return response.text(); })
            .then(function (data) {
                header.innerHTML = data;
                loadLoupeScript(function () {
                    if (typeof initLoupe === 'function') {
                        initLoupe();
                    }
                });
            });
    }

    if (footer) {
        fetch('footer.html')
            .then(function (response) { return response.text(); })
            .then(function (data) {
                footer.innerHTML = data;
            });
    }
}

function loadLoupeScript(callback) {
    const script = document.createElement('script');
    script.src = 'assets/js/loupe.js';
    script.onload = callback;
    script.onerror = function () {
        const altScript = document.createElement('script');
        altScript.src = '../assets/js/loupe.js';
        altScript.onload = callback;
        document.head.appendChild(altScript);
    };
    document.head.appendChild(script);
}

function authFetch(url, options = {}) {
    const token = localStorage.getItem('token');
    return fetch(url, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + token,
            ...options.headers
        }
    });
}

function checkAuth() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '../login.html';
    }
}

function redirigerAbonnement(event) {
    event.preventDefault();

    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    if (!token) {
        window.location.href = 'register.html';
        return;
    }

    if (role === 'adherent') {
        window.location.href = 'SH_senior/abonnement.html';
        return;
    }

    window.location.href = 'login.html';
}

document.addEventListener('DOMContentLoaded', loadIncludes);