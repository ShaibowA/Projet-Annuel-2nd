let demandes = [];

document.addEventListener('DOMContentLoaded', function () {
    checkAuth();
    charger();
});

function charger() {
    authFetch(window.API_BASE + '/api/prestataire/documents')
        .then(function (res) {
            if (!res.ok) {
                throw new Error('Erreur documents');
            }
            return res.json();
        })
        .then(function (data) {
            demandes = data || [];
            console.log('demandes chargees : ' + demandes.length);
            calculerStats();
            afficher();
        })
        .catch(function (err) {
            console.error(err);
            document.getElementById('liste-documents').innerHTML = '<p style="text-align:center;padding:30px;color:#999;">Erreur lors du chargement des demandes</p>';
        });
}

function calculerStats() {
    let enAttente = 0;
    let valide = 0;
    let recu = 0;

    for (let i = 0; i < demandes.length; i++) {
        const statut = demandes[i].demande.statut;
        if (statut === 'en_attente') {
            enAttente++;
        } else if (statut === 'valide') {
            valide++;
        } else if (statut === 'recu') {
            recu++;
        }
    }

    document.getElementById('stat-en-attente').textContent = enAttente;
    document.getElementById('stat-valide').textContent = valide;
    document.getElementById('stat-recu').textContent = recu;
}

function afficher() {
    const container = document.getElementById('liste-documents');

    if (demandes.length === 0) {
        container.innerHTML = '<p style="text-align:center;padding:30px;color:#999;">Aucune demande de document pour le moment</p>';
        return;
    }

    let html = '';

    for (let i = 0; i < demandes.length; i++) {
        const item = demandes[i];
        const demande = item.demande;
        const document = item.document;

        let badgeClass = 'badge-warning';
        let badgeText = 'En attente';

        if (demande.statut === 'valide') {
            badgeClass = 'badge-success';
            badgeText = 'Validé';
        } else if (demande.statut === 'recu') {
            badgeClass = 'badge-info';
            badgeText = 'Reçu';
        } else if (demande.statut === 'refuse') {
            badgeClass = 'badge-danger';
            badgeText = 'Refusé';
        }

        html += `
            <div class="document-card" style="background:#fff;border-radius:10px;padding:25px;margin-bottom:20px;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
                <div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:15px;">
                    <div>
                        <h3 style="margin:0 0 8px 0;font-size:18px;color:#333;">
                            <i class="fas fa-file-alt" style="color:#ffc107;margin-right:8px;"></i>
                            ${demande.type_document}
                        </h3>
                        ${demande.description ? '<p style="margin:0;color:#666;font-size:14px;">' + demande.description + '</p>' : ''}
                    </div>
                    <span class="${badgeClass}" style="padding:6px 12px;border-radius:20px;font-size:12px;font-weight:600;">
                        ${badgeText}
                    </span>
                </div>

                ${document ? `
                    <div style="background:#f8f9fa;border-radius:8px;padding:15px;margin-bottom:15px;">
                        <p style="margin:0 0 5px 0;font-size:14px;color:#333;">
                            <i class="fas fa-check-circle" style="color:#28a745;margin-right:5px;"></i>
                            <strong>Document envoyé :</strong> ${document.nom_fichier}
                        </p>
                        <p style="margin:0;font-size:13px;color:#666;">
                            <i class="fas fa-calendar" style="margin-right:5px;"></i>
                            ${formatDate(document.date_upload)}
                        </p>
                        ${document.statut_validation === 'valide' ?
                            '<p style="margin:8px 0 0 0;color:#28a745;font-weight:600;"><i class="fas fa-check"></i> Validé par l\'administrateur</p>' : ''}
                        ${document.statut_validation === 'refuse' ?
                            '<p style="margin:8px 0 0 0;color:#dc3545;font-weight:600;"><i class="fas fa-times"></i> Refusé par l\'administrateur</p>' : ''}
                        ${document.statut_validation === 'refuse' && document.commentaire_admin ?
                            '<p style="margin:5px 0 0 0;font-size:13px;color:#666;"><i>Raison : ' + document.commentaire_admin + '</i></p>' : ''}
                    </div>
                ` : ''}

                ${!document || (document && document.statut_validation === 'refuse') ? `
                    <div style="margin-top:15px;">
                        <label style="display:block;margin-bottom:8px;font-weight:600;color:#333;font-size:14px;">
                            <i class="fas fa-upload"></i> ${document ? 'Renvoyer un document' : 'Envoyer le document'}
                        </label>
                        <div style="display:flex;gap:10px;align-items:center;">
                            <input type="file" id="file-${demande.id}"
                                   style="flex:1;padding:8px;border:2px solid #ddd;border-radius:6px;font-size:14px;">
                            <button onclick="uploadDocument(${demande.id})"
                                    style="padding:10px 20px;background:#ffc107;color:#333;border:none;border-radius:6px;font-weight:600;cursor:pointer;white-space:nowrap;">
                                <i class="fas fa-cloud-upload-alt"></i> Envoyer
                            </button>
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
    }

    container.innerHTML = html;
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

    fetch(window.API_BASE + '/api/prestataire/document/upload', {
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
        alert('Document envoyé avec succès !');
        charger();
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
    const heures = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return jour + '/' + mois + '/' + annee + ' à ' + heures + ':' + minutes;
}
