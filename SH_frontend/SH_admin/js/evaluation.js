let listeEvaluations = [];
let filtreNote = 'tous';

document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    charger();

    const filtre = document.getElementById('filtre-note');
    if (filtre) {
        filtre.addEventListener('change', function() {
            filtreNote = this.value;
            afficher();
        });
    }
});

function charger() {
    authFetch(window.API_BASE + '/api/admin/evaluations')
        .then(function(res) {
            if (!res.ok) {
                throw new Error('Erreur evaluations');
            }
            return res.json();
        })
        .then(function(data) {
            listeEvaluations = data || [];
            console.log('evaluations chargees : ' + listeEvaluations.length);
            calculerStats();
            afficher();
        })
        .catch(function(err) {
            console.error(err);
        });
}

function calculerStats() {
    const statTotal = document.getElementById('stat-total');
    const statMoyenne = document.getElementById('stat-moyenne');
    const statSatisfaction = document.getElementById('stat-satisfaction');

    if (!listeEvaluations || listeEvaluations.length === 0) {
        if (statTotal) statTotal.textContent = '0';
        if (statMoyenne) statMoyenne.textContent = '—';
        if (statSatisfaction) statSatisfaction.textContent = '0%';
        return;
    }

    let somme = 0;
    let nbNotes5 = 0;

    for (let i = 0; i < listeEvaluations.length; i++) {
        somme += listeEvaluations[i].note;
        if (listeEvaluations[i].note === 5) {
            nbNotes5++;
        }
    }

    const moyenne = (somme / listeEvaluations.length).toFixed(1);
    const tauxSatisfaction = ((nbNotes5 / listeEvaluations.length) * 100).toFixed(0);

    if (statTotal) statTotal.textContent = listeEvaluations.length;
    if (statMoyenne) statMoyenne.textContent = moyenne + ' / 5';
    if (statSatisfaction) statSatisfaction.textContent = tauxSatisfaction + '%';
}

function afficher() {
    const liste = document.getElementById('liste-evaluations');
    const vide = document.getElementById('vide');
    const compteur = document.getElementById('compteur');

    if (!liste) return;

    let evalFiltrees = listeEvaluations;

    if (filtreNote !== 'tous') {
        const noteRecherchee = parseInt(filtreNote);
        evalFiltrees = [];
        for (let i = 0; i < listeEvaluations.length; i++) {
            if (listeEvaluations[i].note === noteRecherchee) {
                evalFiltrees.push(listeEvaluations[i]);
            }
        }
    }

    if (compteur) {
        compteur.textContent = evalFiltrees.length + ' évaluation' + (evalFiltrees.length > 1 ? 's' : '');
    }

    if (evalFiltrees.length === 0) {
        liste.innerHTML = '';
        if (vide) vide.style.display = 'block';
        return;
    }

    if (vide) vide.style.display = 'none';
    liste.innerHTML = '';

    for (let i = 0; i < evalFiltrees.length; i++) {
        const e = evalFiltrees[i];
        const dateEval = e.date_evaluation ? new Date(e.date_evaluation).toLocaleDateString('fr-FR') : '—';

        let etoiles = '';
        for (let j = 1; j <= 5; j++) {
            if (j <= e.note) {
                etoiles += '<i class="fas fa-star" style="color: #ffc107;"></i>';
            } else {
                etoiles += '<i class="far fa-star" style="color: #ccc;"></i>';
            }
        }

        const commentaire = e.commentaire || 'Aucun commentaire';
        const commentaireMasque = e.commentaire_masque;

        let btnAction = '';
        if (commentaire !== 'Aucun commentaire') {
            if (commentaireMasque) {
                btnAction = '<button class="action" onclick="masquerCommentaire(' + e.intervention_id + ', false)" title="Démasquer"><i class="bi bi-eye"></i></button>';
            } else {
                btnAction = '<button class="action rouge" onclick="masquerCommentaire(' + e.intervention_id + ', true)" title="Masquer"><i class="bi bi-eye-slash"></i></button>';
            }
        }

        let commentaireHtml = commentaire;
        if (commentaireMasque) {
            commentaireHtml = '<span style="color: #999; font-style: italic;">' + commentaire + '</span> <span class="badge bg-warning text-dark">Masqué</span>';
        }

        liste.innerHTML += '<tr>' +
            '<td>' + dateEval + '</td>' +
            '<td>' + (e.nom_adherent || '—') + '</td>' +
            '<td>' + (e.nom_prestataire || '—') + '</td>' +
            '<td>' + (e.nom_prestation || '—') + '</td>' +
            '<td>' + etoiles + '</td>' +
            '<td>' + commentaireHtml + '</td>' +
            '<td>' + btnAction + '</td>' +
            '</tr>';
    }
}

function masquerCommentaire(interventionId, masquer) {
    const action = masquer ? 'masquer' : 'démasquer';
    if (!confirm('Voulez-vous ' + action + ' ce commentaire ?')) return;

    authFetch(window.API_BASE + '/api/admin/evaluation/' + interventionId + '/masquer', {
        method: 'PUT'
    }).then(function(res) {
        if (!res.ok) {
            return res.text().then(function(err) {
                alert(err || 'Erreur lors de la modération');
                throw new Error(err);
            });
        }
        return res.json();
    }).then(function(data) {
        if (data) {
            alert(data.message || 'Commentaire modéré');
            charger();
        }
    });
}
