let devis = [];
let filtreStatut = 'tous';

document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    chargerDevis();

    const filtresBtns = document.querySelectorAll('.filtre');
    filtresBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            filtresBtns.forEach(function(b) {
                b.classList.remove('actif');
            });
            this.classList.add('actif');
            filtreStatut = this.getAttribute('data-statut');
            afficherDevis();
        });
    });
});

document.addEventListener('languageChanged', function() {
    afficherDevis();
});

function chargerDevis() {
    authFetch(window.API_BASE + '/api/adherent/devis')
        .then(function(res) {
            if (res.status === 401) {
                window.location.href = '../login.html';
                return;
            }
            if (res.status === 403) {
                const accessDeniedText = typeof i18n === 'function' ? i18n('quotes.alerts.accessDenied') : 'Accès refusé';
                alert(accessDeniedText);
                return;
            }
            if (!res.ok) {
                const serverErrorText = typeof i18n === 'function' ? i18n('quotes.alerts.serverError') : 'Erreur serveur, réessayez';
                alert(serverErrorText);
                return;
            }
            return res.json();
        })
        .then(function(data) {
            if (data) {
                devis = data;
                afficherDevis();
            }
        })
        .catch(function(err) {
            console.error(err);
        });
}

function afficherDevis() {
    const container = document.getElementById('liste-devis');

    let devisFiltres = devis;
    if (filtreStatut !== 'tous') {
        devisFiltres = devis.filter(function(d) {
            return d.statut === filtreStatut;
        });
    }

    if (!devisFiltres || devisFiltres.length === 0) {
        const noQuotesText = typeof i18n === 'function' ? i18n('quotes.noQuotes') : 'Aucun devis trouvé';
        container.innerHTML = `
            <div class="message-vide">
                <i class="fas fa-file-invoice" style="font-size: 48px; color: #ccc; margin-bottom: 16px;"></i>
                <p>` + noQuotesText + `</p>
            </div>
        `;
        return;
    }

    const lang = typeof getCurrentLanguage === 'function' ? getCurrentLanguage() : 'fr';
    const locale = lang === 'en' ? 'en-US' : 'fr-FR';

    let html = '';
    for (let i = 0; i < devisFiltres.length; i++) {
        const d = devisFiltres[i];
        const dateCreation = new Date(d.date_creation).toLocaleDateString(locale);
        const montant = d.montant.toFixed(2);

        let classeStatut = '';
        let texteStatut = '';
        let iconeStatut = '';
        if (d.statut === 'en_attente') {
            classeStatut = 'badge-warning';
            texteStatut = typeof i18n === 'function' ? i18n('quotes.status.pending') : 'En attente';
            iconeStatut = 'fa-clock';
        } else if (d.statut === 'accepte') {
            classeStatut = 'badge-success';
            texteStatut = typeof i18n === 'function' ? i18n('quotes.status.accepted') : 'Accepté';
            iconeStatut = 'fa-check-circle';
        } else if (d.statut === 'refuse') {
            classeStatut = 'badge-danger';
            texteStatut = typeof i18n === 'function' ? i18n('quotes.status.refused') : 'Refusé';
            iconeStatut = 'fa-times-circle';
        } else if (d.statut === 'annule') {
            classeStatut = 'badge-secondary';
            texteStatut = typeof i18n === 'function' ? i18n('quotes.status.cancelled') : 'Annulé';
            iconeStatut = 'fa-ban';
        }

        let datePrevu = '';
        if (d.date_prevu) {
            try {
                datePrevu = new Date(d.date_prevu).toLocaleDateString(locale);
            } catch (e) {
                datePrevu = d.date_prevu;
            }
        }

        const quoteText = typeof i18n === 'function' ? i18n('quotes.quote') : 'Devis';
        const providerLabel = typeof i18n === 'function' ? i18n('quotes.labels.provider') : 'Prestataire:';
        const createdOnLabel = typeof i18n === 'function' ? i18n('quotes.labels.createdOn') : 'Créé le:';
        const scheduledForLabel = typeof i18n === 'function' ? i18n('quotes.labels.scheduledFor') : 'Intervention prévue:';
        const amountLabel = typeof i18n === 'function' ? i18n('quotes.labels.amount') : 'Montant:';
        const validityLabel = typeof i18n === 'function' ? i18n('quotes.labels.validity') : 'Validité:';
        const descriptionLabel = typeof i18n === 'function' ? i18n('quotes.labels.description') : 'Description:';
        const daysText = typeof i18n === 'function' ? i18n('quotes.labels.days') : 'jours';
        const noDescText = typeof i18n === 'function' ? i18n('quotes.fallback.noDescription') : 'Aucune description';

        html += `
            <div class="carte-reservation">
                <div class="carte-header">
                    <div>
                        <h3>${d.nom_prestation}</h3>
                        <p class="sous-titre">${quoteText} ${d.numero_devis}</p>
                    </div>
                    <span class="badge ${classeStatut}">
                        <i class="fas ${iconeStatut}"></i> ${texteStatut}
                    </span>
                </div>
                <div class="carte-body">
                    <div class="info-ligne">
                        <i class="fas fa-user"></i>
                        <span><strong>${providerLabel}</strong> ${d.nom_prestataire}</span>
                    </div>
                    <div class="info-ligne">
                        <i class="fas fa-calendar"></i>
                        <span><strong>${createdOnLabel}</strong> ${dateCreation}</span>
                    </div>
                    ${datePrevu ? `<div class="info-ligne">
                        <i class="fas fa-calendar-check"></i>
                        <span><strong>${scheduledForLabel}</strong> ${datePrevu}</span>
                    </div>` : ''}
                    <div class="info-ligne">
                        <i class="fas fa-euro-sign"></i>
                        <span><strong>${amountLabel}</strong> ${montant} €</span>
                    </div>
                    <div class="info-ligne">
                        <i class="fas fa-hourglass-half"></i>
                        <span><strong>${validityLabel}</strong> ${d.validite_jours} ${daysText}</span>
                    </div>
                    <div class="info-ligne">
                        <i class="fas fa-info-circle"></i>
                        <span><strong>${descriptionLabel}</strong> ${d.description || noDescText}</span>
                    </div>
                </div>
        `;

        if (d.statut === 'en_attente') {
            const acceptText = typeof i18n === 'function' ? i18n('quotes.actions.accept') : 'Accepter';
            const refuseText = typeof i18n === 'function' ? i18n('quotes.actions.refuse') : 'Refuser';
            const downloadText = typeof i18n === 'function' ? i18n('quotes.actions.downloadPDF') : 'Télécharger PDF';
            html += `
                <div class="carte-actions">
                    <button class="btn-success" onclick="accepterDevis(${d.id})">
                        <i class="fas fa-check"></i> ${acceptText}
                    </button>
                    <button class="btn-danger" onclick="refuserDevis(${d.id})">
                        <i class="fas fa-times"></i> ${refuseText}
                    </button>
                    <button class="btn-primary" onclick="telechargerPDFDevis(${d.id})">
                        <i class="fas fa-file-pdf"></i> ${downloadText}
                    </button>
                </div>
            `;
        } else {
            const downloadText = typeof i18n === 'function' ? i18n('quotes.actions.downloadPDF') : 'Télécharger PDF';
            html += `
                <div class="carte-actions">
                    <button class="btn-primary" onclick="telechargerPDFDevis(${d.id})">
                        <i class="fas fa-file-pdf"></i> ${downloadText}
                    </button>
                </div>
            `;
        }

        html += `</div>`;
    }

    container.innerHTML = html;
}

function accepterDevis(id) {
    const confirmText = typeof i18n === 'function' ? i18n('quotes.alerts.confirmAccept') : 'Voulez-vous vraiment accepter ce devis ?';
    if (!confirm(confirmText)) {
        return;
    }

    authFetch(window.API_BASE + '/api/adherent/devis/accepter/' + id, {
        method: 'PUT'
    })
    .then(function(res) {
        if (res.status === 401) {
            window.location.href = '../login.html';
            return;
        }
        if (res.ok) {
            const successText = typeof i18n === 'function' ? i18n('quotes.alerts.acceptSuccess') : 'Devis accepté avec succès !';
            alert(successText);
            chargerDevis();
        } else {
            return res.json().then(function(err) {
                const errorText = err.error || (typeof i18n === 'function' ? i18n('quotes.alerts.acceptError') : 'Erreur lors de l\'acceptation du devis');
                alert(errorText);
            });
        }
    })
    .catch(function(err) {
        console.error(err);
    });
}

function refuserDevis(id) {
    const confirmText = typeof i18n === 'function' ? i18n('quotes.alerts.confirmRefuse') : 'Voulez-vous vraiment refuser ce devis ?';
    if (!confirm(confirmText)) {
        return;
    }

    authFetch(window.API_BASE + '/api/adherent/devis/refuser/' + id, {
        method: 'PUT'
    })
    .then(function(res) {
        if (res.status === 401) {
            window.location.href = '../login.html';
            return;
        }
        if (res.ok) {
            const successText = typeof i18n === 'function' ? i18n('quotes.alerts.refuseSuccess') : 'Devis refusé';
            alert(successText);
            chargerDevis();
        } else {
            return res.json().then(function(err) {
                const errorText = err.error || (typeof i18n === 'function' ? i18n('quotes.alerts.refuseError') : 'Erreur lors du refus du devis');
                alert(errorText);
            });
        }
    })
    .catch(function(err) {
        console.error(err);
    });
}

function telechargerPDFDevis(devisId) {
    const url = window.API_BASE + '/api/adherent/devis/pdf/' + devisId;
    const token = localStorage.getItem('token');

    fetch(url, {
        method: 'GET',
        headers: {
            'Authorization': 'Bearer ' + token
        }
    })
    .then(function(res) {
        if (res.status === 401) {
            window.location.href = '../login.html';
            return;
        }
        if (res.status === 403) {
            const accessDeniedText = typeof i18n === 'function' ? i18n('quotes.alerts.accessDenied') : 'Accès refusé';
            alert(accessDeniedText);
            return;
        }
        if (!res.ok) {
            const pdfErrorText = typeof i18n === 'function' ? i18n('quotes.alerts.pdfError') : 'Erreur lors de la génération du PDF';
            alert(pdfErrorText);
            return;
        }
        return res.blob();
    })
    .then(function(blob) {
        if (blob) {
            const urlBlob = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = urlBlob;
            a.download = 'devis_' + devisId + '.pdf';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(urlBlob);
            document.body.removeChild(a);
        }
    })
    .catch(function(err) {
        console.error(err);
    });
}
