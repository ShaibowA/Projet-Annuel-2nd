let listeDesReservations = [];
let filtreActif = 'toutes';
const adherentId = localStorage.getItem('id');
let interventionNotee = {};

document.addEventListener('DOMContentLoaded', function () {
    checkAuth();

    const boutonsFiltres = document.querySelectorAll('.filtre');
    for (let i = 0; i < boutonsFiltres.length; i++) {
        boutonsFiltres[i].addEventListener('click', function () {
            for (let j = 0; j < boutonsFiltres.length; j++) {
                boutonsFiltres[j].classList.remove('actif');
            }
            this.classList.add('actif');

            filtreActif = this.getAttribute('data-filter');
            afficher();
        });
    }

    charger();
    updatePlaceholder();
});

document.addEventListener('languageChanged', function() {
    afficher();
    updatePlaceholder();
});

function updatePlaceholder() {
    const textarea = document.getElementById('commentaire-eval');
    if (textarea && typeof i18n === 'function') {
        textarea.placeholder = i18n('reservations.evaluation.commentOptional');
    }
}

function charger() {
    authFetch(window.API_BASE + '/api/reservation')
        .then(function (res) {
            if (!res.ok) {
                throw new Error('Erreur reservations');
            }
            return res.json();
        })
        .then(function (data) {
            listeDesReservations = data || [];
            console.log('reservations chargees : ' + listeDesReservations.length);
            afficherStats();
            afficher();
        })
        .catch(function(err) {
            console.error(err);
        });
}

function afficherStats() {
    const maintenant = new Date();
    let avenir = 0;
    let terminees = 0;
    let annulees = 0;
    let total = 0;

    for (let i = 0; i < listeDesReservations.length; i++) {
        const res = listeDesReservations[i];
        if (String(res.id_adherent) != adherentId) continue;

        total++;
        const datePrevu = new Date(res.date_prevu);

        if (res.statut == 'annule' || res.statut == 'refuse') annulees++;
        else if (datePrevu > maintenant) avenir++;
        else terminees++;
    }

    const stats = document.querySelectorAll('.stat-mini .chiffre');
    if (stats.length >= 4) {
        stats[0].textContent = total;
        stats[1].textContent = avenir;
        stats[2].textContent = terminees;
        stats[3].textContent = annulees;
    }
}

function afficher() {
    const maintenant = new Date();
    const container = document.querySelector('.liste-reservations');
    if (!container) return;

    container.innerHTML = '';

    const filtrees = [];
    for (let i = 0; i < listeDesReservations.length; i++) {
        const res = listeDesReservations[i];
        if (String(res.id_adherent) != adherentId) continue;

        const datePrevu = new Date(res.date_prevu);
        let doitAfficher = false;

        if (filtreActif == 'toutes') {
            doitAfficher = true;
        } else if (filtreActif == 'avenir' && datePrevu > maintenant && res.statut != 'annule' && res.statut != 'refuse') {
            doitAfficher = true;
        } else if (filtreActif == 'en_attente' && res.statut == 'en_attente') {
            doitAfficher = true;
        } else if (filtreActif == 'confirmees' && res.statut == 'confirme') {
            doitAfficher = true;
        } else if (filtreActif == 'terminees' && datePrevu <= maintenant && res.statut != 'annule' && res.statut != 'refuse') {
            doitAfficher = true;
        } else if (filtreActif == 'annulees' && (res.statut == 'annule' || res.statut == 'refuse')) {
            doitAfficher = true;
        }

        if (doitAfficher) filtrees.push(res);
    }

    if (filtrees.length == 0) {
        const noResText = typeof i18n === 'function' ? i18n('reservations.noReservations') : 'Aucune réservation trouvée.';
        container.innerHTML = '<p style="text-align:center;padding:40px;">' + noResText + '</p>';
        return;
    }

    const lang = typeof getCurrentLanguage === 'function' ? getCurrentLanguage() : 'fr';
    const locale = lang === 'en' ? 'en-US' : 'fr-FR';

    for (let i = 0; i < filtrees.length; i++) {
        const r = filtrees[i];
        const dateObj = new Date(r.date_prevu);
        const estTermine = dateObj <= maintenant;

        const dateStr = dateObj.toLocaleDateString(locale);
        const heureStr = dateObj.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });

        let bClass = 'succes';
        let bTexte = typeof i18n === 'function' ? i18n('reservations.status.confirmed') : 'Confirmée';

        if (r.statut == 'annule') {
            bClass = 'erreur';
            bTexte = typeof i18n === 'function' ? i18n('reservations.status.cancelled') : 'Annulée';
        } else if (r.statut == 'refuse') {
            bClass = 'erreur';
            bTexte = typeof i18n === 'function' ? i18n('reservations.status.refused') : 'Refusée';
        } else if (r.statut == 'propose') {
            bClass = 'attente';
            bTexte = typeof i18n === 'function' ? i18n('reservations.status.proposed') : 'Date proposée';
        } else if (estTermine) {
            bClass = 'neutre';
            bTexte = typeof i18n === 'function' ? i18n('reservations.status.completed') : 'Terminée';
        } else if (r.statut == 'en_attente') {
            bClass = 'attente';
            bTexte = typeof i18n === 'function' ? i18n('reservations.status.pending') : 'En attente';
        }

        let btnHtml = '';
        if (r.statut == 'propose') {
            const acceptText = typeof i18n === 'function' ? i18n('reservations.accept') : 'Accepter';
            const refuseText = typeof i18n === 'function' ? i18n('reservations.refuse') : 'Refuser';
            btnHtml = '<button class="btn-action-petit success" onclick="confirmerReservation(' + r.id + ')">' + acceptText + '</button>'
                + '<button class="btn-action-petit danger" onclick="annulerReservation(' + r.id + ')">' + refuseText + '</button>';
        } else if (!estTermine && r.statut == 'en_attente') {
            const cancelText = typeof i18n === 'function' ? i18n('reservations.cancel') : 'Annuler';
            btnHtml = '<button class="btn-action-petit danger" onclick="annulerReservation(' + r.id + ')">' + cancelText + '</button>';
        } else if (r.intervention_id > 0 && r.intervention_statut == 'realisee') {
            if (r.note_senior == 0) {
                const dateIntervention = new Date(r.date_intervention);
                if (dateIntervention <= maintenant && !interventionNotee[r.intervention_id]) {
                    const rateText = typeof i18n === 'function' ? i18n('reservations.rate') : 'Noter';
                    btnHtml = '<button class="btn-action-petit success" onclick="ouvrirModaleNotation(' + r.intervention_id + ')"><i class="fas fa-star"></i> ' + rateText + '</button>';
                }
            } else {
                let etoiles = '';
                for (let j = 1; j <= 5; j++) {
                    if (j <= r.note_senior) {
                        etoiles += '<i class="fas fa-star" style="color: #ffc107;"></i>';
                    } else {
                        etoiles += '<i class="far fa-star" style="color: #ccc;"></i>';
                    }
                }

                const alreadyRatedText = typeof i18n === 'function' ? i18n('reservations.evaluation.alreadyRated') : '✓ Déjà évalué';
                btnHtml = '<div class="evaluation-donnee">'
                    + '<div class="eval-badge">' + alreadyRatedText + '</div>'
                    + '<div class="eval-note">' + etoiles + '</div>';

                if (r.commentaire_masque) {
                    const hiddenText = typeof i18n === 'function' ? i18n('reservations.evaluation.commentHidden') : 'Commentaire masqué par modération';
                    btnHtml += '<div class="eval-commentaire" style="color: #999;">' + hiddenText + '</div>';
                } else if (r.commentaire_senior && r.commentaire_senior.trim() !== '') {
                    btnHtml += '<div class="eval-commentaire">' + r.commentaire_senior + '</div>';
                }

                btnHtml += '</div>';
            }
        }

        const serviceFallback = typeof i18n === 'function' ? i18n('reservations.fallback.service') : 'Prestation';
        const providerFallback = typeof i18n === 'function' ? i18n('reservations.fallback.provider') : 'Prestataire';

        container.innerHTML += '<div class="item-reservation">'
            + '<div class="reservation-entete">'
            + '<span class="numero-reservation">#' + r.id + '</span>'
            + '<span class="badge ' + bClass + '">' + bTexte + '</span>'
            + '</div>'
            + '<div class="icone-service">'
            + '<i class="fas fa-hands-helping"></i>'
            + '</div>'
            + '<div class="info-reservation">'
            + '<h3>' + (r.nom_prestation || serviceFallback + ' ' + r.id_prestation) + '</h3>'
            + '<p><i class="fas fa-user"></i> ' + (r.nom_prestataire || providerFallback) + '</p>'
            + '<p><i class="fas fa-calendar"></i> ' + dateStr + ' à ' + heureStr + '</p>'
            + '</div>'
            + '<div class="actions-reservation">' + btnHtml + '</div>'
            + '</div>';
    }
}

function annulerReservation(id) {
    const confirmText = typeof i18n === 'function' ? i18n('reservations.confirm.cancelReservation') : 'Voulez-vous annuler cette réservation ?';
    if (!confirm(confirmText)) return;

    authFetch(window.API_BASE + '/api/reservation/' + id, {
        method: 'PUT',
        body: JSON.stringify({ statut: 'annule' })
    }).then(function (res) {
        if (res.ok) {
            charger();
        } else {
            return res.text().then(function(err) {
                const errorText = err || (typeof i18n === 'function' ? i18n('reservations.confirm.cancellationError') : 'Erreur lors de l\'annulation');
                alert(errorText);
            });
        }
    });
}

function confirmerReservation(id) {
    authFetch(window.API_BASE + '/api/reservation/confirmer/' + id, { method: 'PUT' })
    .then(function (res) {
            if (res.ok) {
                const successText = typeof i18n === 'function' ? i18n('reservations.confirm.reservationConfirmed') : 'Réservation confirmée !';
                alert(successText);
                charger();
            }
        });
}

let interventionEnCoursNotation = null;
let noteSelectionnee = 0;

function ouvrirModaleNotation(interventionId) {
    interventionEnCoursNotation = interventionId;
    noteSelectionnee = 0;
    document.getElementById('commentaire-eval').value = '';

    const etoiles = document.querySelectorAll('.etoile-notation');
    for (let i = 0; i < etoiles.length; i++) {
        etoiles[i].classList.remove('active');
    }

    updatePlaceholder();

    document.getElementById('overlay-notation').style.display = 'block';
    document.getElementById('modaleNotation').style.display = 'block';
}

function fermerModaleNotation() {
    document.getElementById('overlay-notation').style.display = 'none';
    document.getElementById('modaleNotation').style.display = 'none';
}

function selectionnerNote(note) {
    noteSelectionnee = note;
    const etoiles = document.querySelectorAll('.etoile-notation');
    for (let i = 0; i < etoiles.length; i++) {
        if (i < note) {
            etoiles[i].classList.add('active');
        } else {
            etoiles[i].classList.remove('active');
        }
    }
}

function soumettreEvaluation() {
    if (noteSelectionnee === 0) {
        const selectRatingText = typeof i18n === 'function' ? i18n('reservations.evaluation.pleaseSelectRating') : 'Veuillez sélectionner une note !';
        alert(selectRatingText);
        return;
    }

    if (!interventionEnCoursNotation) {
        const noInterventionText = typeof i18n === 'function' ? i18n('reservations.evaluation.noInterventionSelected') : 'Erreur : aucune intervention sélectionnée';
        alert(noInterventionText);
        return;
    }

    const commentaire = document.getElementById('commentaire-eval').value;

    authFetch(window.API_BASE + '/api/adherent/intervention/' + interventionEnCoursNotation + '/evaluation', {
        method: 'PUT',
        body: JSON.stringify({ note: noteSelectionnee, commentaire: commentaire })
    }).then(function (res) {
        if (!res.ok) {
            return res.text().then(function(err) {
                const errorText = err || (typeof i18n === 'function' ? i18n('reservations.evaluation.saveError') : 'Erreur lors de l\'enregistrement de l\'évaluation');
                alert(errorText);
                throw new Error(err);
            });
        }
        return res.json();
    }).then(function(data) {
        if (data) {
            const thankYouText = typeof i18n === 'function' ? i18n('reservations.evaluation.thankYou') : 'Merci pour votre évaluation !';
            alert(thankYouText);
            interventionNotee[interventionEnCoursNotation] = true;
            fermerModaleNotation();
            charger();
        }
    }).catch(function(err) {
        console.error(err);
    });
}
