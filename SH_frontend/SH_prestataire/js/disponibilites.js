document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    setMinDateTime();
    chargerDisponibilites();

    const formDispo = document.getElementById('form-disponibilite');
    if (formDispo) {
        formDispo.addEventListener('submit', function(e) {
            e.preventDefault();
            ajouterDisponibilite();
        });
    }

    const dateDebut = document.getElementById('date-debut');
    const dateFin = document.getElementById('date-fin');

    if (dateDebut) {
        dateDebut.addEventListener('change', function() {
            if (dateFin && dateDebut.value) {
                dateFin.setAttribute('min', dateDebut.value);
            }
        });
    }
});

function setMinDateTime() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const minDateTime = `${year}-${month}-${day}T${hours}:${minutes}`;

    const dateDebut = document.getElementById('date-debut');
    const dateFin = document.getElementById('date-fin');

    if (dateDebut) {
        dateDebut.setAttribute('min', minDateTime);
    }
    if (dateFin) {
        dateFin.setAttribute('min', minDateTime);
    }
}

function chargerDisponibilites() {
    authFetch(window.API_BASE + '/api/prestataire/disponibilites')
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
        .then(function(dispos) {
            if (dispos) {
                afficherDisponibilites(dispos);
            }
        });
}

function afficherDisponibilites(dispos) {
    const container = document.getElementById('liste-disponibilites');

    if (!dispos || dispos.length === 0) {
        container.innerHTML = `
            <div class="message-vide">
                <i class="fas fa-calendar-alt" style="font-size: 48px; color: #ccc; margin-bottom: 16px;"></i>
                <p>Aucun créneau de disponibilité</p>
            </div>
        `;
        return;
    }

    let html = '';
    for (let i = 0; i < dispos.length; i++) {
        const d = dispos[i];
        const dateDebut = new Date(d.date_debut).toLocaleString('fr-FR');
        const dateFin = new Date(d.date_fin).toLocaleString('fr-FR');
        const disponible = d.est_disponible ? 'Disponible' : 'Indisponible';
        const classeStatut = d.est_disponible ? 'statut-disponible' : 'statut-indisponible';

        html += `
            <div class="carte-disponibilite">
                <div class="dispo-info">
                    <p><strong>Du:</strong> ${dateDebut}</p>
                    <p><strong>Au:</strong> ${dateFin}</p>
                    <span class="badge ${classeStatut}">${disponible}</span>
                </div>
                <div class="dispo-actions">
                    <button class="btn-danger-small" onclick="supprimerDisponibilite(${d.id})">
                        <i class="fas fa-trash"></i> Supprimer
                    </button>
                </div>
            </div>
        `;
    }

    container.innerHTML = html;
}

function ajouterDisponibilite() {
    const dateDebut = document.getElementById('date-debut').value;
    const dateFin = document.getElementById('date-fin').value;

    if (!dateDebut || !dateFin) {
        alert('Veuillez remplir tous les champs');
        return;
    }

    const debut = new Date(dateDebut);
    const fin = new Date(dateFin);
    const maintenant = new Date();

    if (debut < maintenant) {
        alert('La date de début ne peut pas être dans le passé');
        return;
    }

    if (fin <= debut) {
        alert('La date de fin doit être après la date de début');
        return;
    }

    const donnees = {
        date_debut: dateDebut,
        date_fin: dateFin
    };

    authFetch(window.API_BASE + '/api/prestataire/disponibilites', {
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
            alert('Créneau ajouté avec succès !');
            document.getElementById('form-disponibilite').reset();
            setMinDateTime();
            chargerDisponibilites();
        } else {
            return res.json().then(function(err) {
                alert(err.error || 'Erreur lors de l\'ajout du créneau');
            });
        }
    });
}

function supprimerDisponibilite(id) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce créneau ?')) {
        return;
    }

    authFetch(window.API_BASE + '/api/prestataire/disponibilites/' + id, {
        method: 'DELETE'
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
            alert('Créneau supprimé avec succès !');
            chargerDisponibilites();
        } else {
            return res.json().then(function(err) {
                alert(err.error || 'Erreur lors de la suppression');
            });
        }
    });
}
