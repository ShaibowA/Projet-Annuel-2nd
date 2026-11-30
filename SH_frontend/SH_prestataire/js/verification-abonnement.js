function verifierAbonnement() {
    const abonnementActif = localStorage.getItem('abonnement_actif');

    if (abonnementActif === 'false' || !abonnementActif) {
        afficherBlocageAbonnement();
        return false;
    }
    return true;
}

function afficherBlocageAbonnement() {
    const mainContent = document.querySelector('main');
    if (!mainContent) return;

    mainContent.innerHTML = '<div class="blocage-abonnement"><div class="blocage-icone"></div><h2>Abonnement requis</h2><p>Vous devez souscrire à un abonnement pour accéder à cette fonctionnalité</p><a href="abonnement.html" class="btn-abonnement">S\'abonner maintenant</a></div>';
}

function chargerStatutAbonnement() {
    authFetch(window.API_BASE + '/api/prestataire/mon-profil')
        .then(function(res) {
            if (res.ok) {
                return res.json();
            }
        })
        .then(function(user) {
            if (user) {
                localStorage.setItem('abonnement_actif', user.abonnement_actif);
                if (!user.abonnement_actif) {
                    afficherBlocageAbonnement();
                }
            }
        });
}

document.addEventListener('DOMContentLoaded', chargerStatutAbonnement);