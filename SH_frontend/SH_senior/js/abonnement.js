let abonnementActuel = null;

document.addEventListener('DOMContentLoaded', function () {
    checkAuth();

    const params = new URLSearchParams(window.location.search);
    if (params.get('success') === 'true') {
        activerAbonnement();
    } else if (params.get('canceled') === 'true') {
        const canceledText = typeof i18n === 'function' ? i18n('subscriptionPage.paymentCanceled') : 'Paiement annulé';
        alert(canceledText);
        window.location.href = 'abonnement.html';
    } else {
        chargerAbonnement();
    }
});

document.addEventListener('languageChanged', function () {
    if (abonnementActuel) {
        afficherAbonnementActuel(abonnementActuel);
    } else {
        afficherAucunAbonnement();
    }
    afficherOffres();
});

function chargerAbonnement() {
    authFetch(window.API_BASE + '/api/adherent/abonnement')
        .then(function (res) { return res.json(); })
        .then(function (data) {
            if (data.abonnement) {
                abonnementActuel = data.abonnement;
                afficherAbonnementActuel(data.abonnement);
            } else {
                afficherAucunAbonnement();
            }
            afficherOffres();
        })
        .catch(function () {
            afficherAucunAbonnement();
            afficherOffres();
        });
}

function afficherAbonnementActuel(abo) {
    const container = document.getElementById('abonnement-info');
    const lang = typeof getCurrentLanguage === 'function' ? getCurrentLanguage() : 'fr';
    const locale = lang === 'en' ? 'en-US' : 'fr-FR';
    const dateDebut = abo.date_debut ? new Date(abo.date_debut).toLocaleDateString(locale) : '';
    const dateFin = abo.date_fin ? new Date(abo.date_fin).toLocaleDateString(locale) : '';

    const activeText = typeof i18n === 'function' ? i18n('subscriptionPage.active') : '✓ Actif';
    const pendingText = typeof i18n === 'function' ? i18n('subscriptionPage.pending') : 'En attente';
    let statutBadge = '<span style="color:#27AE60; font-weight:bold;">' + activeText + '</span>';
    if (abo.statut === 'en_attente') {
        statutBadge = '<span style="color:#ff9800; font-weight:bold;">' + pendingText + '</span>';
    }

    const typeLabel = typeof i18n === 'function' ? i18n('subscriptionPage.type') : 'Type';
    const amountLabel = typeof i18n === 'function' ? i18n('subscriptionPage.amount') : 'Montant';
    const statusLabel = typeof i18n === 'function' ? i18n('subscriptionPage.status') : 'Statut';
    const startLabel = typeof i18n === 'function' ? i18n('subscriptionPage.startDate') : 'Début';
    const endLabel = typeof i18n === 'function' ? i18n('subscriptionPage.endDate') : 'Fin';

    container.innerHTML = '<div style="text-align:left;">'
        + '<p><strong>' + typeLabel + ' :</strong> ' + abo.type_abonnement + '</p>'
        + '<p><strong>' + amountLabel + ' :</strong> ' + abo.montant + ' €</p>'
        + '<p><strong>' + statusLabel + ' :</strong> ' + statutBadge + '</p>'
        + '<p><strong>' + startLabel + ' :</strong> ' + dateDebut + '</p>'
        + '<p><strong>' + endLabel + ' :</strong> ' + dateFin + '</p>'
        + '</div>';
}

function afficherAucunAbonnement() {
    const container = document.getElementById('abonnement-info');
    const noSubText = typeof i18n === 'function' ? i18n('subscriptionPage.noSubscription') : 'Aucun abonnement actif';
    container.innerHTML = '<p style="color:#999;">' + noSubText + '</p>';
}

function afficherOffres() {
    const estRenouvellement = abonnementActuel !== null &&
                              abonnementActuel.statut === 'actif' &&
                              abonnementActuel.date_fin &&
                              new Date(abonnementActuel.date_fin) > new Date();
    const grid = document.getElementById('offres-grid');

    const monthlyText = typeof i18n === 'function' ? i18n('subscriptionPage.monthly') : 'Mensuel';
    const yearlyText = typeof i18n === 'function' ? i18n('subscriptionPage.yearly') : 'Annuel';
    const saveBadgeText = typeof i18n === 'function' ? i18n('subscriptionPage.saveBadge') : 'Économisez 12€/an';
    const perMonthText = typeof i18n === 'function' ? i18n('subscriptionPage.perMonth') : 'par mois';
    const perYearText = typeof i18n === 'function' ? i18n('subscriptionPage.perYear') : 'par an';
    const subscribeText = typeof i18n === 'function' ? i18n('subscriptionPage.subscribe') : 'Souscrire';

    const unlimitedAccessText = typeof i18n === 'function' ? i18n('subscriptionPage.benefits.unlimitedAccess') : 'Accès illimité aux services';
    const bookingsText = typeof i18n === 'function' ? i18n('subscriptionPage.benefits.bookings') : 'Réservations de prestations';
    const quotesInvoicesText = typeof i18n === 'function' ? i18n('subscriptionPage.benefits.quotesInvoices') : 'Devis et factures';
    const personalPlanningText = typeof i18n === 'function' ? i18n('subscriptionPage.benefits.personalPlanning') : 'Planning personnalisé';
    const bestPriceText = typeof i18n === 'function' ? i18n('subscriptionPage.benefits.bestPrice') : 'Meilleur tarif';

    const offres = [
        {
            titre: monthlyText,
            prix: estRenouvellement ? 3 : 4,
            type: estRenouvellement ? 'mensuel_renouvellement' : 'mensuel_normal',
            periodicite: perMonthText,
            avantages: [
                unlimitedAccessText,
                bookingsText,
                quotesInvoicesText,
                personalPlanningText
            ]
        },
        {
            titre: yearlyText,
            prix: estRenouvellement ? 35 : 40,
            type: estRenouvellement ? 'annuel_renouvellement' : 'annuel_normal',
            periodicite: perYearText,
            badge: saveBadgeText,
            avantages: [
                unlimitedAccessText,
                bookingsText,
                quotesInvoicesText,
                personalPlanningText,
                bestPriceText
            ]
        }
    ];

    grid.innerHTML = '';

    for (let i = 0; i < offres.length; i++) {
        const offre = offres[i];
        const carte = document.createElement('div');
        carte.className = 'carte';
        carte.style.cssText = 'position:relative; padding:30px; text-align:center;';

        let badgeHTML = '';
        if (offre.badge) {
            badgeHTML = '<div style="position:absolute; top:10px; right:10px; background:#27AE60; color:white; padding:5px 10px; border-radius:5px; font-size:12px; font-weight:bold;">'
                + offre.badge + '</div>';
        }

        let avantagesHTML = '<ul style="list-style:none; padding:0; margin:20px 0; text-align:left;">';
        for (let j = 0; j < offre.avantages.length; j++) {
            avantagesHTML += '<li style="margin:10px 0;"><i class="fas fa-check" style="color:#27AE60; margin-right:10px;"></i>' + offre.avantages[j] + '</li>';
        }
        avantagesHTML += '</ul>';

        carte.innerHTML = badgeHTML
            + '<h3 style="margin-bottom:10px;">' + offre.titre + '</h3>'
            + '<p style="font-size:36px; font-weight:bold; color:#2C3E50; margin:20px 0;">' + offre.prix + ' €</p>'
            + '<p style="color:#666; margin-bottom:20px;">' + offre.periodicite + '</p>'
            + avantagesHTML
            + '<button class="bouton-principal" style="width:100%; padding:15px; font-size:16px;" onclick="payerAbonnement(\'' + offre.type + '\', ' + offre.prix + ')">'
            + '<i class="fas fa-credit-card"></i> ' + subscribeText
            + '</button>';

        grid.appendChild(carte);
    }
}

function payerAbonnement(type, montant) {
    const confirmTemplate = typeof i18n === 'function' ? i18n('subscriptionPage.confirmSubscribe') : 'Souscrire à l\'abonnement {type} pour {amount} € ?';
    const confirmText = confirmTemplate.replace('{type}', type).replace('{amount}', montant);
    if (!confirm(confirmText)) {
        return;
    }

    authFetch(window.API_BASE + '/api/adherent/abonnement', {
        method: 'POST',
        body: JSON.stringify({
            type_abonnement: type,
            montant: montant
        })
    })
        .then(function (res) { return res.json(); })
        .then(function (data) {
            if (data.url) {
                window.location.href = data.url;
            } else {
                const errorText = typeof i18n === 'function' ? i18n('subscriptionPage.sessionError') : 'Erreur lors de la création de la session de paiement';
                alert(errorText);
            }
        })
        .catch(function (err) {
            const errorPrefix = typeof i18n === 'function' ? i18n('subscriptionPage.error') : 'Erreur : ';
            alert(errorPrefix + err);
        });
}

function activerAbonnement() {
    authFetch(window.API_BASE + '/api/adherent/abonnement/activer', {
        method: 'POST'
    })
        .then(function (res) {
            if (res.ok) {
                return res.json();
            } else {
                throw new Error('Erreur activation');
            }
        })
        .then(function () {
            const successText = typeof i18n === 'function' ? i18n('subscriptionPage.activationSuccess') : 'Abonnement activé avec succès !';
            alert(successText);
            localStorage.setItem('abonnement_actif', 'true');
            window.location.href = 'index.html';
        })
        .catch(function (err) {
            const errorPrefix = typeof i18n === 'function' ? i18n('subscriptionPage.activationError') : 'Erreur activation : ';
            alert(errorPrefix + err.message);
            window.location.href = 'abonnement.html';
        });
}
