document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    chargerStatsDashboard();
    chargerProchainesInterventions();
    chargerPrestationsDashboard();
});

function chargerStatsDashboard() {
    authFetch(window.API_BASE + '/api/prestataire/interventions')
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
                return;
            }
            return res.json();
        })
        .then(function(interventions) {
            if (interventions) {
                calculerStats(interventions);
            }
        });

    authFetch(window.API_BASE + '/api/prestataire/evaluations')
        .then(function(res) {
            if (!res.ok) {
                return;
            }
            return res.json();
        })
        .then(function(evaluations) {
            if (evaluations && evaluations.length > 0) {
                calculerNoteMoyenne(evaluations);
            }
        });

    authFetch(window.API_BASE + '/api/prestataire/factures')
        .then(function(res) {
            if (!res.ok) {
                return;
            }
            return res.json();
        })
        .then(function(factures) {
            if (factures) {
                calculerCAMois(factures);
            }
        });
}

function calculerStats(interventions) {
    const maintenant = new Date();
    let interventionsAVenir = 0;
    let interventionsTerminees = 0;

    for (let i = 0; i < interventions.length; i++) {
        const inter = interventions[i];
        const dateInter = new Date(inter.date_intervention);

        if (inter.statut === 'confirmee' && dateInter > maintenant) {
            interventionsAVenir++;
        } else if (inter.statut === 'realisee') {
            interventionsTerminees++;
        }
    }

    const statCards = document.querySelectorAll('.stat-card h3');
    if (statCards.length >= 2) {
        statCards[0].textContent = interventionsAVenir;
        statCards[1].textContent = interventionsTerminees;
    }

    const statsMensuelles = document.querySelectorAll('.stat-item .stat-valeur');
    if (statsMensuelles.length >= 1) {
        const moisActuel = maintenant.getMonth() + 1;
        const anneeActuelle = maintenant.getFullYear();

        let interventionsMois = 0;
        for (let i = 0; i < interventions.length; i++) {
            const dateInter = new Date(interventions[i].date_intervention);
            if (dateInter.getMonth() + 1 === moisActuel &&
                dateInter.getFullYear() === anneeActuelle &&
                interventions[i].statut === 'realisee') {
                interventionsMois++;
            }
        }
        statsMensuelles[0].textContent = interventionsMois;
    }
}

function calculerNoteMoyenne(evaluations) {
    let somme = 0;
    for (let i = 0; i < evaluations.length; i++) {
        somme += evaluations[i].note;
    }
    const moyenne = (somme / evaluations.length).toFixed(1);

    const statCards = document.querySelectorAll('.stat-card h3');
    if (statCards.length >= 3) {
        statCards[2].textContent = moyenne + ' / 5';
    }
}

function calculerCAMois(factures) {
    const maintenant = new Date();
    const moisActuel = maintenant.getMonth() + 1;
    const anneeActuelle = maintenant.getFullYear();

    let totalMois = 0;
    for (let i = 0; i < factures.length; i++) {
        const f = factures[i];
        if (f.mois === moisActuel && f.annee === anneeActuelle) {
            totalMois += f.montant_net;
        }
    }

    const statCards = document.querySelectorAll('.stat-card h3');
    if (statCards.length >= 4) {
        statCards[3].textContent = totalMois.toFixed(2) + ' €';
    }
}

function chargerProchainesInterventions() {
    authFetch(window.API_BASE + '/api/prestataire/interventions')
        .then(function(res) {
            if (!res.ok) {
                return;
            }
            return res.json();
        })
        .then(function(interventions) {
            if (interventions) {
                afficherProchainesInterventions(interventions);
            }
        });
}

function afficherProchainesInterventions(interventions) {
    const maintenant = new Date();
    const prochaines = [];

    for (let i = 0; i < interventions.length; i++) {
        const inter = interventions[i];
        const dateInter = new Date(inter.date_intervention);
        if (inter.statut === 'confirmee' && dateInter > maintenant) {
            prochaines.push(inter);
        }
    }

    prochaines.sort(function(a, b) {
        return new Date(a.date_intervention) - new Date(b.date_intervention);
    });

    const container = document.getElementById('container-prochaines');
    if (!container) return;

    if (prochaines.length === 0) {
        container.innerHTML = '<p>Aucune intervention à venir</p>';
        return;
    }

    const top3 = prochaines.slice(0, 3);
    let html = '<div class="liste-interventions-mini">';

    for (let i = 0; i < top3.length; i++) {
        const inter = top3[i];
        const dateInter = new Date(inter.date_intervention).toLocaleDateString('fr-FR');

        html += `
            <div class="intervention-mini">
                <div>
                    <strong>${inter.nom_prestation || 'Intervention'}</strong><br>
                    <small>${dateInter} - ${inter.nom_adherent || 'Client'}</small>
                </div>
            </div>
        `;
    }

    html += '</div>';
    container.innerHTML = html;
}

function chargerPrestationsDashboard() {
    authFetch(window.API_BASE + '/api/prestataire/prestations')
        .then(function(res) {
            if (res.ok) {
                return res.text();
            }
            throw new Error("Erreur réseau");
        })
        .then(function(texte) {
            if (texte && texte.trim() !== "") {
                const prestations = JSON.parse(texte);
                afficherPrestationsDashboard(prestations);
            } else {
                afficherPrestationsDashboard([]);
            }
        })
        .catch(function(erreur) {
            console.log("Pas de prestation ou erreur :", erreur);
            afficherPrestationsDashboard([]);
        });
}

function afficherPrestationsDashboard(prestations) {
    const container = document.getElementById('container-prestations-dash');
    if (!container) return;

    if (!prestations || prestations.length === 0) {
        container.innerHTML = '<p>Aucune prestation pour le moment</p>';
        return;
    }

    const top3 = prestations.slice(0, 3);
    let html = '<div class="liste-interventions-mini">';

    for (let i = 0; i < top3.length; i++) {
        const presta = top3[i];

        html += `
            <div class="intervention-mini">
                <div>
                    <strong>${presta.nom}</strong><br>
                    <small>${presta.categorie} - ${presta.tarif} € - ${presta.duree} min</small>
                </div>
            </div>
        `;
    }

    html += '</div>';
    container.innerHTML = html;
}
