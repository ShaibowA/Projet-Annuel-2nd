let prestataireConnecte = null;

document.addEventListener('DOMContentLoaded', function () {
    checkAuth();

    chargerAbonnementProfil();

    if (!verifierAbonnement()) {
        chargerStatutAbonnement();
        return;
    }

    chargerStatutAbonnement();
    chargerProfil();

    const formProfil = document.querySelector('.formulaire-profil');
    if (formProfil) {
        formProfil.addEventListener('submit', function (e) {
            e.preventDefault();
            sauvegarderProfil();
        });
    }
});

function chargerProfil() {
    authFetch(window.API_BASE + '/api/mon-profil-prestataire')
        .then(function (res) {
            if (!res.ok) {
                throw new Error('Erreur profil');
            }
            return res.json();
        })
        .then(function (user) {
            console.log(user);
            prestataireConnecte = user;
            afficherProfil(user);
        })
        .catch(function(err) {
            console.error(err);
        });
}

function afficherProfil(user) {
    const initiales = (user.prenom && user.nom) ? (user.prenom[0] + user.nom[0]).toUpperCase() : '??';
    const avatar = document.querySelector('.avatar-initiales');
    if (avatar) {
        avatar.textContent = initiales;
    }

    const infosRapides = document.querySelectorAll('.profil-info-rapide p');
    if (infosRapides.length >= 3) {
        infosRapides[0].innerHTML = '<i class="fas fa-envelope"></i> ' + (user.email || 'Non renseigné');
        infosRapides[1].innerHTML = '<i class="fas fa-phone"></i> ' + (user.telephone || 'Non renseigné');
        infosRapides[2].innerHTML = '<i class="fas fa-building"></i> ' + (user.entreprise || 'Non renseigné');
    }

    document.getElementById('nom').value = user.nom || '';
    document.getElementById('prenom').value = user.prenom || '';
    document.getElementById('email').value = user.email || '';
    document.getElementById('telephone').value = user.telephone || '';
    document.getElementById('adresse').value = user.adresse || '';
    document.getElementById('ville').value = user.ville || '';
    document.getElementById('code-postal').value = user.code_postal || '';
    document.getElementById('entreprise').value = user.entreprise || '';
    document.getElementById('siret').value = user.siret || '';
    document.getElementById('description').value = user.description || '';

    const selectService = document.getElementById('type-service');
    if (selectService && user.type_service) {
        const premierService = user.type_service.split(',')[0].trim();
        selectService.value = premierService;
    }
}

function sauvegarderProfil() {
    const prenom = document.getElementById('prenom').value;
    const nom = document.getElementById('nom').value;
    const email = document.getElementById('email').value;

    if (!prenom || !nom || !email) {
        alert('Le prénom, nom et email sont obligatoires !');
        return;
    }

    const donnees = {
        prenom: prenom,
        nom: nom,
        email: email,
        telephone: document.getElementById('telephone').value,
        entreprise: document.getElementById('entreprise').value,
        siret: document.getElementById('siret').value,
        type_service: document.getElementById('type-service').value,
        adresse: document.getElementById('adresse').value,
        code_postal: document.getElementById('code-postal').value,
        ville: document.getElementById('ville').value,
        description: document.getElementById('description').value
    };

    console.log('donnees a envoyer :');
    console.log(donnees);

    authFetch(window.API_BASE + '/api/prestataire/' + prestataireConnecte.id, {
        method: 'PUT',
        body: JSON.stringify(donnees)
    }).then(function (res) {
        if (res.ok) {
            alert('Profil mis à jour !');
            chargerProfil();
        } else {
            alert('Erreur lors de la mise à jour');
        }
    });
}

function chargerAbonnementProfil() {
    authFetch(window.API_BASE + '/api/prestataire/abonnement')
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
    
    if (!abonnement) {
        container.innerHTML = '<div class="message-info-prestataire"><i class="fas fa-info-circle"></i><h3>Aucun abonnement</h3><p>Vous n\'avez pas encore d\'abonnement actif</p><a href="abonnement.html" class="btn-souscrire-prestataire"><i class="fas fa-crown"></i> Souscrire maintenant</a></div>';
        return;
    }

    const dateFin = abonnement.date_fin ? new Date(abonnement.date_fin).toLocaleDateString('fr-FR') : 'N/A';
    const dateDebut = abonnement.date_debut ? new Date(abonnement.date_debut).toLocaleDateString('fr-FR') : 'N/A';

    const isActif = abonnement.statut === 'actif' && abonnement.date_fin && new Date(abonnement.date_fin) > new Date();
    const isExpire = abonnement.statut === 'actif' && abonnement.date_fin && new Date(abonnement.date_fin) <= new Date();
    const isEnAttente = abonnement.statut === 'en_attente';

    let statutDisplay = '';
    if (isEnAttente) {
        statutDisplay = '<span class="badge-statut-prestataire statut-pending"><i class="fas fa-clock"></i> En attente de paiement</span>';
    } else if (isExpire) {
        statutDisplay = '<span class="badge-statut-prestataire statut-expired"><i class="fas fa-times-circle"></i> Expiré</span>';
    } else if (isActif) {
        statutDisplay = '<span class="badge-statut-prestataire statut-active"><i class="fas fa-check-circle"></i> Actif</span>';
    }

    let html = '<div class="abonnement-details-prestataire">';
    html += '<div class="info-ligne-prestataire"><i class="fas fa-tag"></i><strong>Type:</strong> ' + abonnement.type_abonnement + '</div>';
    html += '<div class="info-ligne-prestataire"><i class="fas fa-euro-sign"></i><strong>Montant mensuel:</strong> ' + (abonnement.montant_mensuel || 0).toFixed(2) + ' €</div>';
    
    if (isEnAttente) {
        html += '<div class="info-ligne-prestataire"><i class="fas fa-calendar"></i><strong>Date de début:</strong> ' + dateDebut + '</div>';
    } else {
        html += '<div class="info-ligne-prestataire"><i class="fas fa-calendar"></i><strong>Date de fin:</strong> ' + dateFin + '</div>';
    }
    
    html += '<div class="info-ligne-prestataire"><i class="fas fa-info-circle"></i><strong>Statut:</strong> ' + statutDisplay + '</div>';
    
    if (isEnAttente) {
        html += '<div class="alerte-info-prestataire"><i class="fas fa-info-circle"></i><p>Finalisez votre paiement pour activer l\'abonnement</p></div>';
    }
    
    if (isActif) {
        html += '<div class="actions-abonnement-prestataire"><a href="abonnement.html" class="btn-gerer-prestataire"><i class="fas fa-cog"></i> Gérer mon abonnement</a></div>';
    } else if (isExpire) {
        html += '<div class="actions-abonnement-prestataire"><a href="abonnement.html" class="btn-renouveler-prestataire"><i class="fas fa-redo"></i> Renouveler mon abonnement</a></div>';
    }
    
    html += '</div>';
    container.innerHTML = html;
}
