let interventions = [];
let ongletActif = 'planifiee';

document.addEventListener('DOMContentLoaded', function () {
    checkAuth();
    chargerInterventions();

    const onglets = document.querySelectorAll('.onglet');
    for (let i = 0; i < onglets.length; i++) {
        onglets[i].addEventListener('click', function () {
            for (let j = 0; j < onglets.length; j++) {
                onglets[j].classList.remove('active');
            }
            this.classList.add('active');
            ongletActif = this.getAttribute('data-onglet');
            afficherInterventions();
        });
    }
});

function chargerInterventions() {
    authFetch(window.API_BASE + '/api/prestataire/interventions')
        .then(function (res) {
            if (!res.ok) {
                throw new Error('Erreur chargement interventions');
            }
            return res.json();
        })
        .then(function (data) {
            interventions = data || [];
            calculerStats();
            afficherInterventions();
        })
        .catch(function(err) {
            console.error(err);
            const conteneurs = document.querySelectorAll('.onglet-contenu');
            for (let i = 0; i < conteneurs.length; i++) {
                conteneurs[i].innerHTML = '<p style="text-align:center;padding:30px;color:#d32f2f;">Erreur lors du chargement des interventions</p>';
            }
        });
}

function calculerStats() {
    let planifiees = 0;
    let confirmees = 0;
    let realisees = 0;
    let annulees = 0;

    for (let i = 0; i < interventions.length; i++) {
        const statut = interventions[i].statut;
        if (statut === 'planifiee') planifiees++;
        else if (statut === 'confirmee') confirmees++;
        else if (statut === 'realisee') realisees++;
        else if (statut === 'annulee') annulees++;
    }

    document.getElementById('stat-planifiees').textContent = planifiees;
    document.getElementById('stat-confirmees').textContent = confirmees;
    document.getElementById('stat-realisees').textContent = realisees;
    document.getElementById('stat-annulees').textContent = annulees;
}

function afficherInterventions() {
    const contenus = document.querySelectorAll('.onglet-contenu');
    for (let i = 0; i < contenus.length; i++) {
        contenus[i].classList.remove('active');
    }

    const container = document.getElementById(ongletActif);
    if (!container) return;
    container.classList.add('active');

    const filtre = [];
    for (let i = 0; i < interventions.length; i++) {
        if (interventions[i].statut === ongletActif) {
            filtre.push(interventions[i]);
        }
    }

    if (filtre.length === 0) {
        container.innerHTML = '<p style="text-align:center;padding:30px;color:#666;">Aucune intervention dans cette catégorie.</p>';
        return;
    }

    let html = '';
    for (let i = 0; i < filtre.length; i++) {
        const interv = filtre[i];
        html += genererCarteIntervention(interv);
    }

    container.innerHTML = html;
}

function genererCarteIntervention(interv) {
    const dateIntervention = interv.date_intervention ? new Date(interv.date_intervention).toLocaleString('fr-FR') : 'Non précisée';
    const badgeStatut = getBadgeStatut(interv.statut);
    const actions = getActionsIntervention(interv);

    return '<div class="carte-reservation">'
        + '<div class="reservation-info">'
        + '<h3>' + (interv.nom_prestation || 'Intervention #' + interv.id) + '</h3>'
        + '<p><i class="fas fa-user"></i> ' + (interv.nom_adherent || 'Adhérent') + '</p>'
        + '<p><i class="fas fa-calendar-alt"></i> ' + dateIntervention + '</p>'
        + '<p>' + badgeStatut + '</p>'
        + '</div>'
        + '<div class="reservation-actions">'
        + actions
        + '</div>'
        + '</div>';
}

function getBadgeStatut(statut) {
    const badges = {
        'planifiee': '<span class="badge badge-warning">Planifiée</span>',
        'confirmee': '<span class="badge badge-info">Confirmée</span>',
        'realisee': '<span class="badge badge-success">Réalisée</span>',
        'annulee': '<span class="badge badge-danger">Annulée</span>'
    };
    return badges[statut] || '<span class="badge">Inconnu</span>';
}

function getActionsIntervention(interv) {
    if (interv.statut === 'planifiee') {
        return '<button class="btn-success-small" onclick="confirmerIntervention(' + interv.id + ')">Confirmer</button>'
            + '<button class="btn-danger-small" onclick="annulerIntervention(' + interv.id + ')">Annuler</button>';
    } else if (interv.statut === 'confirmee') {
        return '<button class="btn-primary-small" onclick="ouvrirModalPaiement(' + interv.id + ')">Marquer comme réalisée</button>'
            + '<button class="btn-danger-small" onclick="annulerIntervention(' + interv.id + ')">Annuler</button>';
    } else if (interv.statut === 'realisee') {
        return '<p style="color:#4caf50;font-weight:bold;margin:0;">Intervention terminée</p>';
    } else if (interv.statut === 'annulee') {
        return '<p style="color:#999;margin:0;">Annulée</p>';
    }
    return '';
}

function confirmerIntervention(id) {
    if (!confirm('Confirmer cette intervention ?')) return;

    authFetch(window.API_BASE + '/api/prestataire/interventions/' + id, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            statut: 'confirmee'
        })
    })
    .then(function (res) {
        if (!res.ok) {
            throw new Error('Erreur confirmation');
        }
        return res.json();
    })
    .then(function () {
        alert('Intervention confirmée avec succès');
        chargerInterventions();
    })
    .catch(function (err) {
        console.error(err);
        alert('Erreur lors de la confirmation de l\'intervention');
    });
}

function annulerIntervention(id) {
    if (!confirm('Annuler cette intervention ?')) return;

    authFetch(window.API_BASE + '/api/prestataire/interventions/' + id, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            statut: 'annulee'
        })
    })
    .then(function (res) {
        if (!res.ok) {
            throw new Error('Erreur annulation');
        }
        return res.json();
    })
    .then(function () {
        alert('Intervention annulée');
        chargerInterventions();
    })
    .catch(function (err) {
        console.error(err);
        alert('Erreur lors de l\'annulation');
    });
}

function ouvrirModalPaiement(id) {
    document.getElementById('intervention-id').value = id;
    document.getElementById('mode-paiement').value = '';
    document.getElementById('modal-paiement').style.display = 'flex';
}

function fermerModalPaiement() {
    document.getElementById('modal-paiement').style.display = 'none';
}

function confirmerRealisation(event) {
    event.preventDefault();

    const id = document.getElementById('intervention-id').value;
    const modePaiement = document.getElementById('mode-paiement').value;

    if (!modePaiement) {
        alert('Veuillez sélectionner un mode de paiement');
        return;
    }

    authFetch(window.API_BASE + '/api/prestataire/interventions/' + id, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            statut: 'realisee',
            mode_paiement: modePaiement
        })
    })
    .then(function (res) {
        if (!res.ok) {
            return res.json().then(function(data) {
                throw new Error(data.error || 'Erreur');
            });
        }
        return res.json();
    })
    .then(function () {
        fermerModalPaiement();
        alert('Intervention marquée comme réalisée. Les factures ont été générées automatiquement.');
        chargerInterventions();
    })
    .catch(function (err) {
        console.error(err);
        alert('Erreur : ' + err.message);
    });
}
