const API_PRESTATION = window.API_BASE + '/api/prestation';
const API_DOCUMENTS = window.API_BASE + '/api/prestataire/documents';
const API_UPLOAD = window.API_BASE + '/api/prestataire/document/upload';

let prestations = [];
let demandes = [];

document.addEventListener('DOMContentLoaded', function () {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '../login.html';
        return;
    }

    chargerProfilPrestataire();
    chargerPrestations();
    chargerDemandes();

    document.getElementById('logout-link').addEventListener('click', function (e) {
        e.preventDefault();
        localStorage.removeItem('id');
        localStorage.removeItem('role');
        localStorage.removeItem('token');
        window.location.href = '../index.html';
    });

    setInterval(function() {
        verifierStatut();
    }, 30000);
});

function chargerProfilPrestataire() {
    authFetch(window.API_BASE + '/api/mon-profil-prestataire')
        .then(function (res) {
            if (!res.ok) {
                if (res.status === 401 || res.status === 403) {
                    localStorage.clear();
                    window.location.href = '../login.html';
                    return;
                }
                throw new Error('Erreur lors du chargement du profil');
            }
            return res.json();
        })
        .then(function (user) {
            if (user) {
                afficherTypesServices(user.type_service);
            }
        })
        .catch(function (err) {
            console.error(err);
        });
}

function afficherTypesServices(typeService) {
    const container = document.getElementById('types-services-declares');

    if (!typeService) {
        container.innerHTML = '<span style="color: var(--text-light);">Non renseigné</span>';
        return;
    }

    const services = typeService.split(',');
    const labelServices = {
        'aide-domicile': 'Aide à domicile',
        'soins': 'Soins médicaux',
        'bricolage': 'Bricolage',
        'jardinage': 'Jardinage',
        'transport': 'Transport',
        'autre': 'Autre'
    };

    let html = '';
    for (let i = 0; i < services.length; i++) {
        const service = services[i].trim();
        const label = labelServices[service] || service;
        html += `<span class="badge-info" style="display: inline-block; padding: 6px 12px; border-radius: 20px; font-size: 13px; font-weight: 600; color: white; background: var(--info); margin-right: 8px; margin-bottom: 8px;">${label}</span>`;
    }
    container.innerHTML = html;
}

function chargerPrestations() {
    const token = localStorage.getItem('token');
    const payload = JSON.parse(atob(token.split('.')[1]));
    const monId = payload.id;

    authFetch(API_PRESTATION)
        .then(function (res) {
            if (!res.ok) {
                if (res.status === 401 || res.status === 403) {
                    localStorage.clear();
                    window.location.href = '../login.html';
                    return;
                }
                throw new Error('Erreur lors du chargement des prestations');
            }
            return res.json();
        })
        .then(function (data) {
            if (data) {
                prestations = [];
                for (let i = 0; i < data.length; i++) {
                    if (String(data[i].id_prestataire) == String(monId)) {
                        prestations.push(data[i]);
                    }
                }
                afficherPrestations();
            }
        })
        .catch(function (err) {
            console.error(err);
        });
}

function afficherPrestations() {
    const container = document.getElementById('prestations-liste');

    if (prestations.length === 0) {
        container.innerHTML = '<p class="text-muted">Aucune prestation proposée. Vous pourrez en ajouter après validation de votre compte.</p>';
        return;
    }

    let html = '';
    for (let i = 0; i < prestations.length; i++) {
        const p = prestations[i];
        html += `
            <div class="prestation-item">
                <h3>${p.nom}</h3>
                <p><strong>Tarif :</strong> ${p.tarif}€ - <strong>Durée :</strong> ${p.duree} min</p>
                <p><strong>Catégorie :</strong> ${p.categorie}</p>
                ${p.description ? '<p>' + p.description + '</p>' : ''}
            </div>
        `;
    }
    container.innerHTML = html;
}

function chargerDemandes() {
    authFetch(API_DOCUMENTS)
        .then(function (res) { return res.json(); })
        .then(function (data) {
            demandes = data || [];
            afficherDemandes();
        })
        .catch(function (err) {
            console.error(err);
        });
}

function afficherDemandes() {
    const container = document.getElementById('documents-liste');

    if (demandes.length === 0) {
        container.innerHTML = '<p class="text-muted">Aucun document demandé pour le moment. L\'administration examinera votre dossier prochainement.</p>';
        return;
    }

    let html = '';
    for (let i = 0; i < demandes.length; i++) {
        const item = demandes[i];
        const demande = item.demande;
        const document = item.document;

        let classeStatut = '';
        let badgeStatut = 'En attente';
        let badgeClass = 'badge-warning';

        if (demande.statut === 'valide') {
            classeStatut = 'valide';
            badgeStatut = 'Validé';
            badgeClass = 'badge-success';
        } else if (demande.statut === 'recu') {
            badgeStatut = 'Reçu';
            badgeClass = 'badge-info';
        } else if (demande.statut === 'refuse') {
            classeStatut = 'refuse';
            badgeStatut = 'Refusé';
            badgeClass = 'badge-danger';
        }

        html += `
            <div class="document-item ${classeStatut}">
                <div class="document-header">
                    <h3><i class="fas fa-file-alt"></i> ${demande.type_document}</h3>
                    <span class="${badgeClass}" style="padding:6px 12px;border-radius:20px;font-size:12px;font-weight:600;color:white;">${badgeStatut}</span>
                </div>
                ${demande.description ? '<p class="text-muted">' + demande.description + '</p>' : ''}

                ${document ? `
                    <div class="document-info">
                        <p style="margin:0;"><i class="fas fa-check-circle" style="color:var(--success);"></i> <strong>Document envoyé :</strong> ${document.nom_fichier}</p>
                        <p style="margin:5px 0 0 0;font-size:13px;color:#666;">Envoyé le ${formatDate(document.date_upload)}</p>
                        ${document.statut_validation === 'valide' ? '<p style="margin:8px 0 0 0;color:var(--success);font-weight:600;"><i class="fas fa-check"></i> Validé par l\'administrateur</p>' : ''}
                        ${document.statut_validation === 'refuse' ? '<p style="margin:8px 0 0 0;color:var(--danger);font-weight:600;"><i class="fas fa-times"></i> Refusé par l\'administrateur</p>' : ''}
                        ${document.statut_validation === 'refuse' && document.commentaire_admin ? '<p style="margin:5px 0 0 0;font-size:13px;color:#666;"><i>Raison : ' + document.commentaire_admin + '</i></p>' : ''}
                    </div>
                ` : ''}

                ${!document || (document && document.statut_validation === 'refuse') ? `
                    <div class="upload-zone">
                        <label style="display:block;margin-bottom:8px;font-weight:600;"><i class="fas fa-upload"></i> ${document ? 'Renvoyer le document' : 'Envoyer le document'}</label>
                        <input type="file" id="file-${demande.id}">
                        <button class="btn-upload" onclick="uploadDocument(${demande.id})">
                            <i class="fas fa-cloud-upload-alt"></i> Envoyer
                        </button>
                    </div>
                ` : ''}
            </div>
        `;
    }

    container.innerHTML = html;

    const infoPara = document.getElementById('info-presta');
    if (demandes.length > 0) {
        infoPara.textContent = 'Des documents vous ont été demandés. Veuillez les fournir pour que votre compte soit validé.';
    }
}

function uploadDocument(idDemande) {
    const fileInput = document.getElementById('file-' + idDemande);
    const file = fileInput.files[0];

    if (!file) {
        alert('Veuillez sélectionner un fichier');
        return;
    }

    const formData = new FormData();
    formData.append('document', file);
    formData.append('id_demande_document', idDemande);

    const token = localStorage.getItem('token');
    if (!token) {
        alert('Session expirée');
        window.location.href = '../login.html';
        return;
    }

    fetch(API_UPLOAD, {
        method: 'POST',
        headers: {
            'Authorization': 'Bearer ' + token
        },
        body: formData
    })
    .then(function (res) {
        if (!res.ok) {
            throw new Error('Erreur lors de l\'upload');
        }
        return res.json();
    })
    .then(function (data) {
        alert('Document envoyé avec succès ! L\'administration va l\'examiner.');
        chargerDemandes();
    })
    .catch(function (err) {
        console.error(err);
        alert('Erreur lors de l\'envoi du document');
    });
}

function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const jour = String(date.getDate()).padStart(2, '0');
    const mois = String(date.getMonth() + 1).padStart(2, '0');
    const annee = date.getFullYear();
    return jour + '/' + mois + '/' + annee;
}

function verifierStatut() {
    authFetch(window.API_BASE + '/api/mon-profil-prestataire')
        .then(function (res) { return res.json(); })
        .then(function (user) {
            if (user.statut_profil === 'valide') {
                alert('Félicitations ! Votre compte a été validé. Vous allez être redirigé vers votre espace prestataire.');
                window.location.href = 'index.html';
            } else if (user.statut_profil === 'refuse') {
                window.location.href = 'compte-refuse.html';
            }
        })
        .catch(function (err) {
            console.error(err);
        });
}

function authFetch(url, options) {
    const token = localStorage.getItem('token');

    if (!options) {
        options = {};
    }

    if (!options.headers) {
        options.headers = {};
    }

    options.headers['Authorization'] = 'Bearer ' + token;

    if (options.body && !(options.body instanceof FormData)) {
        options.headers['Content-Type'] = 'application/json';
    }

    return fetch(url, options);
}
