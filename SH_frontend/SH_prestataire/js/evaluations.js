let evaluations = [];

document.addEventListener('DOMContentLoaded', function() {
    checkAuth();

    if (!verifierAbonnement()) {
        chargerStatutAbonnement();
        return;
    }

    chargerStatutAbonnement();
    chargerEvaluations();

    const filtreNote = document.querySelector('.filtres-evaluations select:first-child');
    const filtreTri = document.querySelector('.filtres-evaluations select:last-child');

    if (filtreNote) {
        filtreNote.addEventListener('change', function() {
            afficherEvaluations();
        });
    }

    if (filtreTri) {
        filtreTri.addEventListener('change', function() {
            afficherEvaluations();
        });
    }
});

function chargerEvaluations() {
    authFetch(window.API_BASE + '/api/prestataire/evaluations')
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
                evaluations = data;
                calculerStats();
                afficherEvaluations();
            }
        });
}

function calculerStats() {
    const noteMoyenne = document.getElementById('note-moyenne');
    const nbAvis = document.getElementById('nb-avis');
    const tauxSatisfaction = document.getElementById('taux-satisfaction');

    if (!evaluations || evaluations.length === 0) {
        if (noteMoyenne) noteMoyenne.textContent = '--';
        if (nbAvis) nbAvis.textContent = '0';
        if (tauxSatisfaction) tauxSatisfaction.textContent = '0%';
        return;
    }

    let somme = 0;
    let nbNotes5 = 0;

    for (let i = 0; i < evaluations.length; i++) {
        somme += evaluations[i].note;
        if (evaluations[i].note === 5) {
            nbNotes5++;
        }
    }

    const moyenne = (somme / evaluations.length).toFixed(1);
    const taux = ((nbNotes5 / evaluations.length) * 100).toFixed(0);

    if (noteMoyenne) noteMoyenne.textContent = moyenne + ' / 5';
    if (nbAvis) nbAvis.textContent = evaluations.length;
    if (tauxSatisfaction) tauxSatisfaction.textContent = taux + '%';
}

function afficherEvaluations() {
    const container = document.querySelector('.liste-evaluations');
    if (!container) return;

    let evalFiltrees = evaluations;

    const filtreNote = document.querySelector('.filtres-evaluations select:first-child');
    if (filtreNote && filtreNote.value !== 'tous') {
        const noteRecherchee = parseInt(filtreNote.value);
        evalFiltrees = evalFiltrees.filter(function(e) {
            return e.note === noteRecherchee;
        });
    }

    const filtreTri = document.querySelector('.filtres-evaluations select:last-child');
    if (filtreTri) {
        const tri = filtreTri.value;
        if (tri === 'recent') {
            evalFiltrees.sort(function(a, b) {
                return new Date(b.date_evaluation) - new Date(a.date_evaluation);
            });
        } else if (tri === 'ancien') {
            evalFiltrees.sort(function(a, b) {
                return new Date(a.date_evaluation) - new Date(b.date_evaluation);
            });
        } else if (tri === 'note-desc') {
            evalFiltrees.sort(function(a, b) {
                return b.note - a.note;
            });
        } else if (tri === 'note-asc') {
            evalFiltrees.sort(function(a, b) {
                return a.note - b.note;
            });
        }
    }

    if (!evalFiltrees || evalFiltrees.length === 0) {
        const message = evaluations.length === 0 ? 'Aucune évaluation pour le moment' : 'Aucune évaluation trouvée';
        container.innerHTML = `
            <div class="message-vide">
                <i class="fas fa-star" style="font-size: 48px; color: #ccc; margin-bottom: 16px;"></i>
                <p>${message}</p>
            </div>
        `;
        return;
    }

    let html = '';
    for (let i = 0; i < evalFiltrees.length; i++) {
        const e = evalFiltrees[i];
        const dateEval = new Date(e.date_evaluation).toLocaleDateString('fr-FR');

        let etoiles = '';
        for (let j = 1; j <= 5; j++) {
            if (j <= e.note) {
                etoiles += '<i class="fas fa-star" style="color: #ffc107;"></i>';
            } else {
                etoiles += '<i class="far fa-star" style="color: #ccc;"></i>';
            }
        }

        html += `
            <div class="carte-evaluation">
                <div class="eval-header">
                    <div class="eval-etoiles">${etoiles}</div>
                    <span class="eval-date">${dateEval}</span>
                </div>
                <div class="eval-details">
                    <p><strong>Client:</strong> ${e.nom_adherent || 'Anonyme'}</p>
                    <p><strong>Prestation:</strong> ${e.nom_prestation || 'Non renseigné'}</p>
                </div>
                <div class="eval-commentaire">
                    <p>${e.commentaire || 'Aucun commentaire'}</p>
                </div>
            </div>
        `;
    }

    container.innerHTML = html;
}
