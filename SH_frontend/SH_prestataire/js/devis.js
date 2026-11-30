let reservations = [];
let devis = [];
let filtreStatut = 'tous';

document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    chargerReservationsEnAttente();
    chargerDevis();

    const formDevis = document.getElementById('form-devis');
    if (formDevis) {
        formDevis.addEventListener('submit', function(e) {
            e.preventDefault();
            creerDevis();
        });
    }

    const formModifier = document.getElementById('form-modifier-devis');
    if (formModifier) {
        formModifier.addEventListener('submit', function(e) {
            e.preventDefault();
            modifierDevis();
        });
    }

    const filtresBtns = document.querySelectorAll('.filtre-btn');
    filtresBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            filtresBtns.forEach(function(b) {
                b.classList.remove('active');
            });
            this.classList.add('active');
            filtreStatut = this.getAttribute('data-statut');
            afficherDevis();
        });
    });
});

function chargerReservationsEnAttente() {
    authFetch(window.API_BASE + '/api/prestataire/reservations-en-attente')
        .then(function(res) {
            if (res.status === 401) {
                window.location.href = '../login.html';
                return;
            }
            if (res.status === 403) {
                alert('Accès refusé');
                return;
            }
            if (!res.ok) {
                alert('Erreur serveur, réessayez');
                return;
            }
            return res.json();
        })
        .then(function(data) {
            if (data) {
                reservations = data;
                afficherReservations();
            }
        });
}

function afficherReservations() {
    const container = document.getElementById('liste-reservations');

    if (!reservations || reservations.length === 0) {
        container.innerHTML = `
            <div class="message-vide">
                <i class="fas fa-inbox" style="font-size: 48px; color: #ccc; margin-bottom: 16px;"></i>
                <p>Aucune nouvelle demande</p>
            </div>
        `;
        return;
    }

    let html = '';
    for (let i = 0; i < reservations.length; i++) {
        const r = reservations[i];
        const dateRes = new Date(r.date_reservation).toLocaleDateString('fr-FR');

        html += `
            <div class="carte-reservation">
                <div class="reservation-info">
                    <h3>${r.nom_prestation || 'Prestation'}</h3>
                    <p><i class="fas fa-calendar"></i> <strong>Demandé le:</strong> ${dateRes}</p>
                    <p><i class="fas fa-user"></i> <strong>Client:</strong> ${r.nom_adherent || 'Non renseigné'}</p>
                    <p><i class="fas fa-info-circle"></i> <strong>Statut:</strong> ${r.statut}</p>
                </div>
                <div class="reservation-actions">
                    <button class="btn-primary" onclick="afficherFormDevis(${r.id}, '${r.nom_prestation}')">
                        <i class="fas fa-file-invoice"></i> Créer un devis
                    </button>
                </div>
            </div>
        `;
    }

    container.innerHTML = html;
}

function afficherFormDevis(reservationId, nomPrestation) {
    document.getElementById('reservation-id').value = reservationId;
    document.getElementById('reservation-info').value = nomPrestation;
    document.getElementById('montant').value = '';
    document.getElementById('description').value = '';

    document.getElementById('section-form-devis').style.display = 'block';
    document.getElementById('section-form-devis').scrollIntoView({ behavior: 'smooth' });
}

function annulerDevis() {
    document.getElementById('form-devis').reset();
    document.getElementById('section-form-devis').style.display = 'none';
}

function creerDevis() {
    const reservationId = parseInt(document.getElementById('reservation-id').value);
    const montant = parseFloat(document.getElementById('montant').value);
    const description = document.getElementById('description').value;

    if (!reservationId || !montant || !description) {
        alert('Veuillez remplir tous les champs');
        return;
    }

    const donnees = {
        reservation_id: reservationId,
        montant: montant,
        description: description
    };

    authFetch(window.API_BASE + '/api/prestataire/devis', {
        method: 'POST',
        body: JSON.stringify(donnees)
    })
    .then(function(res) {
        if (res.status === 401) {
            window.location.href = '../login.html';
            return;
        }
        if (res.status === 403) {
            alert('Accès refusé');
            return;
        }
        if (res.ok) {
            alert('Devis créé avec succès !');
            annulerDevis();
            chargerReservationsEnAttente();
            chargerDevis();
        } else {
            return res.json().then(function(err) {
                alert(err.error || 'Erreur lors de la création du devis');
            });
        }
    });
}

function chargerDevis() {
    authFetch(window.API_BASE + '/api/prestataire/devis')
        .then(function(res) {
            if (res.status === 401) {
                window.location.href = '../login.html';
                return;
            }
            if (res.status === 403) {
                alert('Accès refusé');
                return;
            }
            if (!res.ok) {
                alert('Erreur serveur, réessayez');
                return;
            }
            return res.json();
        })
        .then(function(data) {
            if (data) {
                devis = data;
                afficherDevis();
            }
        });
}

function afficherDevis() {
    const container = document.getElementById('liste-devis');

    let devisFiltres = devis;
    if (filtreStatut !== 'tous') {
        devisFiltres = devis.filter(function(d) {
            return d.statut === filtreStatut;
        });
    }

    if (!devisFiltres || devisFiltres.length === 0) {
        container.innerHTML = `
            <div class="message-vide">
                <i class="fas fa-file-invoice" style="font-size: 48px; color: #ccc; margin-bottom: 16px;"></i>
                <p>Aucun devis trouvé</p>
            </div>
        `;
        return;
    }

    let html = '';
    for (let i = 0; i < devisFiltres.length; i++) {
        const d = devisFiltres[i];
        const dateCreation = new Date(d.date_creation).toLocaleDateString('fr-FR');
        const montant = d.montant.toFixed(2);

        let classeStatut = '';
        let texteStatut = '';
        if (d.statut === 'en_attente') {
            classeStatut = 'statut-en-attente';
            texteStatut = 'En attente';
        } else if (d.statut === 'accepte') {
            classeStatut = 'statut-accepte';
            texteStatut = 'Accepté';
        } else if (d.statut === 'refuse') {
            classeStatut = 'statut-refuse';
            texteStatut = 'Refusé';
        } else if (d.statut === 'annule') {
            classeStatut = 'statut-annule';
            texteStatut = 'Annulé';
        }

        let datePrevu = '';
        if (d.date_prevu) {
            try {
                datePrevu = new Date(d.date_prevu).toLocaleDateString('fr-FR');
            } catch (e) {
                datePrevu = d.date_prevu;
            }
        }

        html += `
            <div class="carte-devis">
                <div class="devis-info">
                    <h3>${d.nom_prestation || 'Devis #' + d.id}</h3>
                    <p><i class="fas fa-user"></i> <strong>Client:</strong> ${d.nom_adherent || 'Non renseigné'}</p>
                    <p><i class="fas fa-calendar"></i> <strong>Créé le:</strong> ${dateCreation}</p>
                    ${datePrevu ? `<p><i class="fas fa-calendar-check"></i> <strong>Intervention prévue:</strong> ${datePrevu}</p>` : ''}
                    <p><i class="fas fa-euro-sign"></i> <strong>Montant:</strong> ${montant} €</p>
                    <p><i class="fas fa-info-circle"></i> <strong>Description:</strong> ${d.description}</p>
                    <span class="badge ${classeStatut}">${texteStatut}</span>
                </div>
                <div class="devis-actions">
        `;

        if (d.statut === 'en_attente') {
            html += `
                <button class="btn-secondary-small" onclick="ouvrirModalModifier(${d.id}, ${d.montant}, '${d.description.replace(/'/g, "\\'")}')">
                    <i class="fas fa-edit"></i> Modifier
                </button>
            `;
        }

        html += `
                    <button class="btn-primary-small" onclick="telechargerPDFDevis(${d.id})">
                        <i class="fas fa-file-pdf"></i> Télécharger PDF
                    </button>
                </div>
            </div>
        `;
    }

    container.innerHTML = html;
}

function ouvrirModalModifier(devisId, montant, description) {
    document.getElementById('modifier-devis-id').value = devisId;
    document.getElementById('modifier-montant').value = montant;
    document.getElementById('modifier-description').value = description;
    document.getElementById('modal-modifier').style.display = 'block';
}

function fermerModalModifier() {
    document.getElementById('modal-modifier').style.display = 'none';
    document.getElementById('form-modifier-devis').reset();
}

function modifierDevis() {
    const devisId = parseInt(document.getElementById('modifier-devis-id').value);
    const montant = parseFloat(document.getElementById('modifier-montant').value);
    const description = document.getElementById('modifier-description').value;

    if (!montant || !description) {
        alert('Veuillez remplir tous les champs');
        return;
    }

    const donnees = {
        montant: montant,
        description: description
    };

    authFetch(window.API_BASE + '/api/prestataire/devis/' + devisId, {
        method: 'PUT',
        body: JSON.stringify(donnees)
    })
    .then(function(res) {
        if (res.status === 401) {
            window.location.href = '../login.html';
            return;
        }
        if (res.status === 403) {
            alert('Accès refusé');
            return;
        }
        if (res.ok) {
            alert('Devis modifié avec succès !');
            fermerModalModifier();
            chargerDevis();
        } else {
            return res.json().then(function(err) {
                alert(err.error || 'Erreur lors de la modification');
            });
        }
    });
}

function telechargerPDFDevis(devisId) {
    const url = window.API_BASE + '/api/prestataire/devis/pdf/' + devisId;
    const token = localStorage.getItem('token');

    fetch(url, {
        method: 'GET',
        headers: {
            'Authorization': 'Bearer ' + token
        }
    })
    .then(function(res) {
        if (res.status === 401) {
            window.location.href = '../login.html';
            return;
        }
        if (res.status === 403) {
            alert('Accès refusé');
            return;
        }
        if (!res.ok) {
            alert('Erreur lors de la génération du PDF');
            return;
        }
        return res.blob();
    })
    .then(function(blob) {
        if (blob) {
            const urlBlob = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = urlBlob;
            a.download = 'devis_' + devisId + '.pdf';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(urlBlob);
            document.body.removeChild(a);
        }
    });
}
