const API = window.API_BASE + '/api';

window.OneSignalDeferred = window.OneSignalDeferred || [];
window.OneSignalDeferred.push(function(OneSignal) {
    OneSignal.init({ 
        appId: "aa9d757d-412f-44c9-84d9-191743c7c450",
        persistNotification: false
    });
});

document.getElementById('form-connexion').addEventListener('submit', async function (e) {
    e.preventDefault();

    const data = {
        email: document.getElementById('email').value,
        mot_de_passe: document.getElementById('password').value
    };

    const res = await fetch(API + '/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    if (res.ok) {
        const json = await res.json();
        localStorage.setItem('token', json.token);
        localStorage.setItem('role', json.role);
        localStorage.setItem('id', json.id);
        localStorage.setItem('userId', json.id);

        if (json.role === 'prestataire') {
            localStorage.setItem('abonnement_actif', json.abonnement_actif);
            localStorage.setItem('statut_profil', json.statut_profil);
        }

        if (json.role === 'admin') {
            window.location.href = 'SH_admin/admin.html';
        } else if (json.role === 'adherent') {
            let redirectionFaite = false;

            const rediriger = () => {
                if (!redirectionFaite) {
                    redirectionFaite = true;
                    window.location.href = 'SH_senior/index.html';
                }
            };

            setTimeout(rediriger, 1000);

            window.OneSignalDeferred.push(async function(OneSignal) {
                try {
                    const playerID = OneSignal.User.PushSubscription.id;
                    
                    if (playerID) {
                        await fetch(API + '/notifications/register', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                player_id: playerID,
                                id_adherent: json.id
                            })
                        });

                        await fetch(API + '/notifications/send', {
                            method: 'POST',
                            headers: { 
                                'Content-Type': 'application/json',
                                'Authorization': 'Bearer ' + json.token
                            },
                            body: JSON.stringify({
                                player_id: playerID
                            })
                        });
                    }
                } catch (erreur) {
                    console.error(erreur);
                } finally {
                    rediriger();
                }
            });
        } else if (json.role === 'prestataire') {
            if (json.statut_profil === 'refuse') {
                window.location.href = 'SH_prestataire/compte-refuse.html';
            } else if (json.statut_profil === 'valide') {
                window.location.href = 'SH_prestataire/index.html';
            } else {
                window.location.href = 'SH_prestataire/compte-en-attente.html';
            }
        }
    } else if (res.status === 403) {
        const json = await res.json();
        if (json.message === 'banni') {
            const erreur = document.getElementById('message-erreur');
            if (erreur) {
                erreur.textContent = 'Votre compte a été banni. Contactez Silver Happy.';
                erreur.style.color = 'red';
                erreur.style.fontWeight = 'bold';
                erreur.style.marginTop = '10px';
            }
        }
    } else {
        alert('Email ou mot de passe incorrect !');
    }
});