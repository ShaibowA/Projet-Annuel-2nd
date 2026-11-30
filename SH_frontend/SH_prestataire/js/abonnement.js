const API = window.API_BASE + '/api';

document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    verifierRetourStripe();
    chargerAbonnement();
});

function verifierRetourStripe() {
    const urlParams = new URLSearchParams(window.location.search);
    const success = urlParams.get('success');
    const canceled = urlParams.get('canceled');

    if (success === 'true') {
        authFetch(API + '/prestataire/abonnement/activer', {
            method: 'POST'
        })
        .then(function(res) {
            if (res.ok) {
                alert('Paiement réussi! Votre abonnement est maintenant actif.');
                window.history.replaceState({}, document.title, window.location.pathname);
                location.reload();
            } else {
                alert('Paiement réussi mais erreur d\'activation. Contactez le support.');
            }
        })
        .catch(function() {
            alert('Paiement réussi mais erreur d\'activation. Contactez le support.');
        });
    } else if (canceled === 'true') {
        alert('Paiement annulé. Vous pouvez réessayer quand vous voulez.');
        window.history.replaceState({}, document.title, window.location.pathname);
    }
}

function chargerAbonnement() {
    authFetch(API + '/prestataire/abonnement')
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
                afficherAucunAbonnement();
                return;
            }
            return res.json();
        })
        .then(function(data) {
            if (data && data.id) {
                afficherAbonnement(data);
            } else {
                afficherAucunAbonnement();
            }
        })
        .catch(function() {
            afficherAucunAbonnement();
        });
}

function afficherAbonnement(abo) {
    const container = document.getElementById('abonnement-actuel');
    const badge = container.querySelector('.statut-abonnement');
    const cardBody = container.querySelector('.card-body');

    let classeStatut = '';
    let texteStatut = '';

    if (abo.statut === 'actif') {
        classeStatut = 'statut-actif';
        texteStatut = 'Actif';
    } else if (abo.statut === 'en_attente') {
        classeStatut = 'statut-en-attente';
        texteStatut = 'En attente de paiement';
    } else if (abo.statut === 'expire') {
        classeStatut = 'statut-expire';
        texteStatut = 'Expiré';
    } else {
        classeStatut = 'statut-suspendu';
        texteStatut = 'Suspendu';
    }

    badge.textContent = texteStatut;
    badge.className = 'badge ' + classeStatut;

    const dateDebut = new Date(abo.date_debut).toLocaleDateString('fr-FR');
    const dateFin = abo.date_fin ? new Date(abo.date_fin).toLocaleDateString('fr-FR') : 'Indéterminée';

    cardBody.innerHTML = `
        <div class="abonnement-details">
            <div class="detail-row">
                <span>Type d'abonnement:</span>
                <strong>${abo.type_abonnement || 'Non défini'}</strong>
            </div>
            <div class="detail-row">
                <span>Montant mensuel:</span>
                <strong>${abo.montant_mensuel.toFixed(2)} €</strong>
            </div>
            <div class="detail-row">
                <span>Date de début:</span>
                <strong>${dateDebut}</strong>
            </div>
            <div class="detail-row">
                <span>Date de fin:</span>
                <strong>${dateFin}</strong>
            </div>
        </div>
    `;

    if (abo.statut === 'expire' || abo.statut === 'en_attente') {
        cardBody.innerHTML += `
            <div style="margin-top: 20px;">
                <button class="btn-primary" onclick="payerAbonnement('basique', 29.99)">
                    <i class="fas fa-credit-card"></i> Souscrire à l'abonnement Basique
                </button>
            </div>
        `;
    }
}

function afficherAucunAbonnement() {
    const container = document.getElementById('abonnement-actuel');
    const badge = container.querySelector('.statut-abonnement');
    const cardBody = container.querySelector('.card-body');

    badge.textContent = 'Aucun abonnement';
    badge.className = 'badge statut-inactif';

    cardBody.innerHTML = `
        <div class="message-vide">
            <i class="fas fa-exclamation-triangle" style="font-size: 48px; color: #ffc107; margin-bottom: 16px;"></i>
            <p>Vous n'avez pas d'abonnement actif</p>
            <p>Souscrivez à un abonnement pour commencer à recevoir des demandes de réservation</p>
            <button class="btn-primary" onclick="payerAbonnement('basique', 29.99)" style="margin-top: 20px;">
                <i class="fas fa-credit-card"></i> Souscrire maintenant
            </button>
        </div>
    `;
}

function payerAbonnement(typeAbonnement, montant) {
    const donnees = {
        type_abonnement: typeAbonnement,
        montant_mensuel: montant
    };

    authFetch(API + '/prestataire/abonnement', {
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
            return res.json();
        } else {
            return res.json().then(function(err) {
                alert(err.error || 'Erreur lors de la création de la session de paiement');
            });
        }
    })
    .then(function(data) {
        if (data && data.url) {
            window.location.href = data.url;
        }
    });
}
