let adherentConnecte = null;

document.addEventListener('DOMContentLoaded', function () {
    checkAuth();

    chargerProfil();
    chargerAbonnementProfil();

    const formProfil = document.querySelector('.profil-form');
    if (formProfil) {
        formProfil.addEventListener('submit', function (e) {
            e.preventDefault();
            sauvegarderProfil();
        });
    }
});

function chargerProfil() {
    authFetch(window.API_BASE + '/api/mon-profil-adherent')
        .then(function (res) {
            if (!res.ok) {
                throw new Error('Erreur profil');
            }
            return res.json();
        })
        .then(function (user) {
            console.log(user);
            adherentConnecte = user;
            afficherProfil();
        })
        .catch(function(err) {
            console.error(err);
        });
}

function afficherProfil() {
    const initiales = (adherentConnecte.prenom && adherentConnecte.nom)
        ? (adherentConnecte.prenom[0] + adherentConnecte.nom[0]).toUpperCase()
        : '??';

    const avatar = document.querySelector('.profil-avatar-large');
    if (avatar) {
        avatar.textContent = initiales;
    }

    const notProvided = typeof i18n === 'function' ? i18n('profile.notProvided') : 'Non renseigné';

    const nomComplet = adherentConnecte.prenom + ' ' + adherentConnecte.nom;
    const h3 = document.querySelector('.profil-info-rapide h3');
    if (h3) h3.textContent = nomComplet || notProvided;

    const infosRapides = document.querySelectorAll('.profil-info-rapide p');
    if (infosRapides.length >= 3) {
        infosRapides[0].innerHTML = '<i class="fas fa-envelope"></i> ' + (adherentConnecte.email || notProvided);
        infosRapides[1].innerHTML = '<i class="fas fa-phone"></i> ' + (adherentConnecte.telephone || notProvided);
        infosRapides[2].innerHTML = '<i class="fas fa-map-marker-alt"></i> ' + (adherentConnecte.ville || notProvided);
    }

    document.getElementById('prenom').value = adherentConnecte.prenom || '';
    document.getElementById('nom').value = adherentConnecte.nom || '';
    document.getElementById('email').value = adherentConnecte.email || '';
    document.getElementById('telephone').value = adherentConnecte.telephone || '';
    document.getElementById('date-naissance').value = adherentConnecte.date_naissance || '';
    document.getElementById('adresse').value = adherentConnecte.adresse || '';
    document.getElementById('code-postal').value = adherentConnecte.code_postal || '';
    document.getElementById('ville').value = adherentConnecte.ville || '';
}

function sauvegarderProfil() {
    const prenom = document.getElementById('prenom').value;
    const nom = document.getElementById('nom').value;
    const email = document.getElementById('email').value;

    if (!prenom || !nom || !email) {
        const requiredFieldsMsg = typeof i18n === 'function'
            ? 'Le prénom, nom et email sont obligatoires !'
            : 'Le prénom, nom et email sont obligatoires !';
        alert(requiredFieldsMsg);
        return;
    }

    const donnees = {
        prenom: prenom,
        nom: nom,
        email: email,
        telephone: document.getElementById('telephone').value,
        date_naissance: document.getElementById('date-naissance').value,
        adresse: document.getElementById('adresse').value,
        code_postal: document.getElementById('code-postal').value,
        ville: document.getElementById('ville').value
    };

    console.log('donnees a envoyer :');
    console.log(donnees);

    authFetch(window.API_BASE + '/api/adherent/' + adherentConnecte.id, {
        method: 'PUT',
        body: JSON.stringify(donnees)
    }).then(function (res) {
        if (res.ok) {
            const successMsg = typeof i18n === 'function'
                ? i18n('alerts.profileUpdated')
                : 'Profil mis à jour !';
            alert(successMsg);
            chargerProfil();
        } else {
            const errorMsg = typeof i18n === 'function'
                ? i18n('alerts.profileUpdateError')
                : 'Erreur lors de la mise à jour';
            alert(errorMsg);
        }
    });
}

document.addEventListener('languageChanged', function() {
    if (adherentConnecte) {
        afficherProfil();
    }
    chargerAbonnementProfil();
});

function chargerAbonnementProfil() {
    authFetch(window.API_BASE + '/api/adherent/abonnement')
        .then(function(res) {
            if (!res.ok) return null;
            return res.json();
        })
        .then(function(data) {
            if (data && data.abonnement) {
                afficherAbonnementProfil(data.abonnement);
            } else {
                afficherAbonnementProfil(null);
            }
        })
        .catch(function(err) {
            console.error('Erreur chargement abonnement:', err);
            afficherAbonnementProfil(null);
        });
}

function afficherAbonnementProfil(abonnement) {
    const container = document.getElementById('abonnement-profil-info');
    
    const lang = typeof getCurrentLanguage === 'function' ? getCurrentLanguage() : 'fr';
    const locale = lang === 'en' ? 'en-US' : 'fr-FR';
    
    const noSubscriptionText = typeof i18n === 'function' ? i18n('profile.subscription.noSubscription') : 'Aucun abonnement';
    const noSubscriptionDescText = typeof i18n === 'function' ? i18n('profile.subscription.noSubscriptionDesc') : 'Vous n\'avez pas encore d\'abonnement actif';
    const subscribeNowText = typeof i18n === 'function' ? i18n('profile.subscription.subscribeNow') : 'Souscrire maintenant';
    
    if (!abonnement) {
        container.innerHTML = '<div class="message-info-profil"><i class="fas fa-info-circle"></i><h3>' + noSubscriptionText + '</h3><p>' + noSubscriptionDescText + '</p><a href="abonnement.html" class="btn-souscrire-profil"><i class="fas fa-crown"></i> ' + subscribeNowText + '</a></div>';
        return;
    }

    const typeText = typeof i18n === 'function' ? i18n('profile.subscription.type') : 'Type';
    const amountText = typeof i18n === 'function' ? i18n('profile.subscription.amount') : 'Montant';
    const startDateText = typeof i18n === 'function' ? i18n('profile.subscription.startDate') : 'Date de début';
    const endDateText = typeof i18n === 'function' ? i18n('profile.subscription.endDate') : 'Date de fin';
    const statusText = typeof i18n === 'function' ? i18n('profile.subscription.status') : 'Statut';
    const statusActiveText = typeof i18n === 'function' ? i18n('profile.subscription.statusActive') : 'Actif';
    const statusPendingText = typeof i18n === 'function' ? i18n('profile.subscription.statusPending') : 'En attente de paiement';
    const statusExpiredText = typeof i18n === 'function' ? i18n('profile.subscription.statusExpired') : 'Expiré';
    const cancelSubscriptionText = typeof i18n === 'function' ? i18n('profile.subscription.cancelSubscription') : 'Résilier mon abonnement';
    const renewSubscriptionText = typeof i18n === 'function' ? i18n('profile.subscription.renewSubscription') : 'Renouveler mon abonnement';
    const cancellationScheduledText = typeof i18n === 'function' ? i18n('profile.subscription.cancellationScheduled') : 'Résiliation programmée';
    const cancellationScheduledDescText = typeof i18n === 'function' ? i18n('profile.subscription.cancellationScheduledDesc') : 'Votre abonnement reste actif jusqu\'au';
    const cancellationDateText = typeof i18n === 'function' ? i18n('profile.subscription.cancellationDate') : 'Date de résiliation';

    const dateFin = abonnement.date_fin ? new Date(abonnement.date_fin).toLocaleDateString(locale) : 'N/A';
    const dateDebut = abonnement.date_debut ? new Date(abonnement.date_debut).toLocaleDateString(locale) : 'N/A';
    const dateResiliation = abonnement.date_resiliation ? new Date(abonnement.date_resiliation).toLocaleDateString(locale) : '';

    const isActif = abonnement.statut === 'actif' && abonnement.date_fin && new Date(abonnement.date_fin) > new Date();
    const isExpire = abonnement.statut === 'actif' && abonnement.date_fin && new Date(abonnement.date_fin) <= new Date();
    const isEnAttente = abonnement.statut === 'en_attente';

    let statutDisplay = '';
    if (isEnAttente) {
        statutDisplay = '<span class="badge-statut statut-pending"><i class="fas fa-clock"></i> ' + statusPendingText + '</span>';
    } else if (isExpire) {
        statutDisplay = '<span class="badge-statut statut-expired"><i class="fas fa-times-circle"></i> ' + statusExpiredText + '</span>';
    } else if (isActif) {
        statutDisplay = '<span class="badge-statut statut-active"><i class="fas fa-check-circle"></i> ' + statusActiveText + '</span>';
    }

    let html = '<div class="abonnement-details-profil">';
    html += '<div class="info-ligne-profil"><i class="fas fa-tag"></i><strong>' + typeText + ':</strong> ' + abonnement.type_abonnement + '</div>';
    html += '<div class="info-ligne-profil"><i class="fas fa-euro-sign"></i><strong>' + amountText + ':</strong> ' + abonnement.montant.toFixed(2) + ' €</div>';
    
    if (isEnAttente) {
        html += '<div class="info-ligne-profil"><i class="fas fa-calendar"></i><strong>' + startDateText + ':</strong> ' + dateDebut + '</div>';
    } else {
        html += '<div class="info-ligne-profil"><i class="fas fa-calendar"></i><strong>' + endDateText + ':</strong> ' + dateFin + '</div>';
    }
    
    html += '<div class="info-ligne-profil"><i class="fas fa-info-circle"></i><strong>' + statusText + ':</strong> ' + statutDisplay + '</div>';
    
    if (abonnement.resiliation_programmee && isActif) {
        html += '<div class="alerte-resiliation"><i class="fas fa-exclamation-triangle"></i><div><strong>' + cancellationScheduledText + '</strong><p>' + cancellationScheduledDescText + ' ' + dateFin + '</p>';
        if (dateResiliation) {
            html += '<p class="date-resiliation-text"><i class="fas fa-calendar-times"></i> ' + cancellationDateText + ': ' + dateResiliation + '</p>';
        }
        html += '</div></div>';
    } else if (isActif && !abonnement.resiliation_programmee) {
        html += '<div class="actions-abonnement-profil"><button class="btn-resilier" onclick="resilierAbonnement()"><i class="fas fa-times-circle"></i> ' + cancelSubscriptionText + '</button></div>';
    } else if (isExpire) {
        html += '<div class="actions-abonnement-profil"><a href="abonnement.html" class="btn-renouveler"><i class="fas fa-redo"></i> ' + renewSubscriptionText + '</a></div>';
    }
    
    html += '</div>';
    container.innerHTML = html;

    if (typeof applyTranslations === 'function') {
        applyTranslations();
    }
}

function resilierAbonnement() {
    const confirmCancelText = typeof i18n === 'function' ? i18n('profile.subscription.confirmCancel') : 'Êtes-vous sûr de vouloir résilier votre abonnement ? Vous conserverez l\'accès jusqu\'à la date de fin.';
    const cancellationSuccessText = typeof i18n === 'function' ? i18n('profile.subscription.cancellationSuccess') : 'Résiliation programmée avec succès';
    const cancellationErrorText = typeof i18n === 'function' ? i18n('profile.subscription.cancellationError') : 'Erreur lors de la résiliation';
    const noActiveToCancel = typeof i18n === 'function' ? i18n('profile.subscription.noActiveToCancel') : 'Aucun abonnement actif à résilier';

    if (!confirm(confirmCancelText)) {
        return;
    }

    authFetch(window.API_BASE + '/api/adherent/abonnement/resilier', {
        method: 'POST'
    })
        .then(function(res) {
            return res.json();
        })
        .then(function(data) {
            if (data.message) {
                alert(cancellationSuccessText);
                chargerAbonnementProfil();
            } else if (data.error) {
                if (data.error === 'Aucun abonnement actif à résilier') {
                    alert(noActiveToCancel);
                } else {
                    alert(data.error);
                }
            }
        })
        .catch(function(err) {
            console.error('Erreur résiliation:', err);
            alert(cancellationErrorText);
        });
}
