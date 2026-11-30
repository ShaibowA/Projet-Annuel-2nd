let factures = [];
let facturesAbonnement = [];

document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    chargerFactures();
    chargerFacturesAbonnement();
    initialiserOnglets();
});

document.addEventListener('languageChanged', function() {
    afficherFactures();
    afficherFacturesAbonnement();
});

function chargerFactures() {
    authFetch(window.API_BASE + '/api/adherent/factures')
        .then(function(res) {
            if (res.status === 401) {
                window.location.href = '../login.html';
                return;
            }
            if (res.status === 403) {
                const accessDeniedText = typeof i18n === 'function' ? i18n('invoices.alerts.accessDenied') : 'Accès refusé';
                alert(accessDeniedText);
                return;
            }
            if (!res.ok) {
                const serverErrorText = typeof i18n === 'function' ? i18n('invoices.alerts.serverError') : 'Erreur serveur, réessayez';
                alert(serverErrorText);
                return;
            }
            return res.json();
        })
        .then(function(data) {
            if (data) {
                factures = data;
                afficherFactures();
            }
        });
}

function afficherFactures() {
    const container = document.getElementById('liste-factures');

    const lang = typeof getCurrentLanguage === 'function' ? getCurrentLanguage() : 'fr';
    const locale = lang === 'en' ? 'en-US' : 'fr-FR';

    if (!factures || factures.length === 0) {
        const noInvoicesText = typeof i18n === 'function' ? i18n('invoices.noInvoices') : 'Aucune facture trouvée';
        container.innerHTML = `
            <div class="message-vide">
                <i class="fas fa-file-invoice-dollar" style="font-size: 48px; color: #ccc; margin-bottom: 16px;"></i>
                <p>${noInvoicesText}</p>
            </div>
        `;
        return;
    }

    const invoiceText = typeof i18n === 'function' ? i18n('invoices.invoice') : 'Facture';
    const dateLabel = typeof i18n === 'function' ? i18n('invoices.date') : 'Date:';
    const amountLabel = typeof i18n === 'function' ? i18n('invoices.amount') : 'Montant:';
    const reservationNumberLabel = typeof i18n === 'function' ? i18n('invoices.reservationNumber') : 'N° Réservation:';
    const serviceLabel = typeof i18n === 'function' ? i18n('invoices.service') : 'Prestation:';
    const providerLabel = typeof i18n === 'function' ? i18n('invoices.provider') : 'Prestataire:';
    const paymentMethodLabel = typeof i18n === 'function' ? i18n('invoices.paymentMethod') : 'Mode de paiement:';
    const downloadPDFText = typeof i18n === 'function' ? i18n('invoices.downloadPDF') : 'Télécharger PDF';

    let html = '';
    for (let i = 0; i < factures.length; i++) {
        const f = factures[i];
        const dateFacture = new Date(f.date_facture).toLocaleDateString(locale);
        const montant = f.montant.toFixed(2);

        let classeStatut = '';
        let texteStatut = '';
        let iconeStatut = '';
        if (f.statut === 'impaye') {
            classeStatut = 'badge-warning';
            texteStatut = typeof i18n === 'function' ? i18n('invoices.status.unpaid') : 'Impayé';
            iconeStatut = 'fa-clock';
        } else if (f.statut === 'paye') {
            classeStatut = 'badge-success';
            texteStatut = typeof i18n === 'function' ? i18n('invoices.status.paid') : 'Payé';
            iconeStatut = 'fa-check-circle';
        } else {
            classeStatut = 'badge-danger';
            texteStatut = typeof i18n === 'function' ? i18n('invoices.status.cancelled') : 'Annulé';
            iconeStatut = 'fa-times-circle';
        }

        html += `
            <div class="carte-reservation">
                <div class="carte-header">
                    <div>
                        <h3>${invoiceText} ${f.numero_facture}</h3>
                        <p class="sous-titre">${dateLabel} ${dateFacture}</p>
                    </div>
                    <span class="badge ${classeStatut}">
                        <i class="fas ${iconeStatut}"></i> ${texteStatut}
                    </span>
                </div>
                <div class="carte-body">
                    <div class="info-ligne">
                        <i class="fas fa-euro-sign"></i>
                        <span><strong>${amountLabel}</strong> ${montant} €</span>
                    </div>
                    <div class="info-ligne">
                        <i class="fas fa-hashtag"></i>
                        <span><strong>${reservationNumberLabel}</strong> ${f.id_reservation || 'N/A'}</span>
                    </div>
                    <div class="info-ligne">
                        <i class="fas fa-hands-helping"></i>
                        <span><strong>${serviceLabel}</strong> ${f.nom_prestation || 'N/A'}</span>
                    </div>
                    ${f.nom_prestataire ? `
                    <div class="info-ligne">
                        <i class="fas fa-user"></i>
                        <span><strong>${providerLabel}</strong> ${f.nom_prestataire}</span>
                    </div>
                    ` : ''}
                    ${f.mode_paiement ? `
                    <div class="info-ligne">
                        <i class="fas fa-credit-card"></i>
                        <span><strong>${paymentMethodLabel}</strong> ${f.mode_paiement}</span>
                    </div>
                    ` : ''}
                </div>
                <div class="carte-actions">
                    <button class="btn-action-petit success" onclick="telechargerPDF(${f.id})">
                        <i class="fas fa-download"></i> ${downloadPDFText}
                    </button>
                </div>
            </div>
        `;
    }

    container.innerHTML = html;
}

function telechargerPDF(factureId) {
    authFetch(window.API_BASE + '/api/adherent/factures/pdf/' + factureId)
        .then(function(res) {
            if (!res.ok) {
                return res.text().then(function(errMsg) {
                    const pdfErrorText = typeof i18n === 'function' ? i18n('invoices.alerts.pdfError') : 'Erreur lors de la génération du PDF';
                    alert(errMsg || pdfErrorText);
                });
            }
            return res.blob();
        })
        .then(function(blob) {
            if (blob) {
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'facture_' + factureId + '.pdf';
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            }
        })
        .catch(function(err) {
            console.error(err);
            const downloadErrorText = typeof i18n === 'function' ? i18n('invoices.alerts.pdfDownloadError') : 'Erreur lors du téléchargement du PDF';
            alert(downloadErrorText);
        });
}

function chargerFacturesAbonnement() {
    authFetch(window.API_BASE + '/api/adherent/factures-abonnement')
        .then(function(res) {
            if (res.status === 401) {
                window.location.href = '../login.html';
                return;
            }
            if (res.status === 403) {
                const accessDeniedText = typeof i18n === 'function' ? i18n('invoices.alerts.accessDenied') : 'Accès refusé';
                alert(accessDeniedText);
                return;
            }
            if (!res.ok) {
                return [];
            }
            return res.json();
        })
        .then(function(data) {
            if (data) {
                facturesAbonnement = data;
                afficherFacturesAbonnement();
            }
        })
        .catch(function(err) {
            console.error('Erreur chargement factures abonnement:', err);
            facturesAbonnement = [];
            afficherFacturesAbonnement();
        });
}

function afficherFacturesAbonnement() {
    const container = document.getElementById('liste-factures-abonnement');

    const lang = typeof getCurrentLanguage === 'function' ? getCurrentLanguage() : 'fr';
    const locale = lang === 'en' ? 'en-US' : 'fr-FR';

    if (!facturesAbonnement || facturesAbonnement.length === 0) {
        const noInvoicesText = typeof i18n === 'function' ? i18n('invoices.noSubscriptionInvoices') : 'Aucune facture d\'abonnement';
        container.innerHTML = `
            <div class="message-vide">
                <i class="fas fa-credit-card" style="font-size: 48px; color: #ccc; margin-bottom: 16px;"></i>
                <p>${noInvoicesText}</p>
            </div>
        `;
        return;
    }

    const invoiceText = typeof i18n === 'function' ? i18n('invoices.invoice') : 'Facture';
    const dateLabel = typeof i18n === 'function' ? i18n('invoices.date') : 'Date:';
    const amountLabel = typeof i18n === 'function' ? i18n('invoices.amount') : 'Montant:';
    const typeLabel = typeof i18n === 'function' ? i18n('invoices.subscriptionType') : 'Type:';
    const downloadPDFText = typeof i18n === 'function' ? i18n('invoices.downloadPDF') : 'Télécharger PDF';

    let html = '';
    for (let i = 0; i < facturesAbonnement.length; i++) {
        const f = facturesAbonnement[i];
        const dateFacture = new Date(f.date_facture).toLocaleDateString(locale);
        const montant = f.montant.toFixed(2);

        let classeStatut = '';
        let texteStatut = '';
        let iconeStatut = '';
        if (f.statut === 'non_payee') {
            classeStatut = 'badge-warning';
            texteStatut = typeof i18n === 'function' ? i18n('invoices.status.unpaid') : 'Impayé';
            iconeStatut = 'fa-clock';
        } else if (f.statut === 'paye') {
            classeStatut = 'badge-success';
            texteStatut = typeof i18n === 'function' ? i18n('invoices.status.paid') : 'Payé';
            iconeStatut = 'fa-check-circle';
        } else {
            classeStatut = 'badge-danger';
            texteStatut = typeof i18n === 'function' ? i18n('invoices.status.cancelled') : 'Annulé';
            iconeStatut = 'fa-times-circle';
        }

        html += `
            <div class="carte-reservation">
                <div class="carte-header">
                    <div>
                        <h3>${invoiceText} ${f.numero_facture}</h3>
                        <p class="sous-titre">${dateLabel} ${dateFacture}</p>
                    </div>
                    <span class="badge ${classeStatut}">
                        <i class="fas ${iconeStatut}"></i> ${texteStatut}
                    </span>
                </div>
                <div class="carte-body">
                    <div class="info-ligne">
                        <i class="fas fa-euro-sign"></i>
                        <span><strong>${amountLabel}</strong> ${montant} €</span>
                    </div>
                    <div class="info-ligne">
                        <i class="fas fa-tag"></i>
                        <span><strong>${typeLabel}</strong> ${f.type_abonnement}</span>
                    </div>
                </div>
                <div class="carte-actions">
                    <button class="btn-action-petit success" onclick="telechargerPDFAbonnement(${f.id})">
                        <i class="fas fa-download"></i> ${downloadPDFText}
                    </button>
                </div>
            </div>
        `;
    }

    container.innerHTML = html;
}

function telechargerPDFAbonnement(factureId) {
    authFetch(window.API_BASE + '/api/adherent/factures-abonnement/pdf/' + factureId)
        .then(function(res) {
            if (!res.ok) {
                return res.text().then(function(errMsg) {
                    const pdfErrorText = typeof i18n === 'function' ? i18n('invoices.alerts.pdfError') : 'Erreur lors de la génération du PDF';
                    alert(errMsg || pdfErrorText);
                });
            }
            return res.blob();
        })
        .then(function(blob) {
            if (blob) {
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'facture_abonnement_' + factureId + '.pdf';
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            }
        })
        .catch(function(err) {
            console.error(err);
            const downloadErrorText = typeof i18n === 'function' ? i18n('invoices.alerts.pdfDownloadError') : 'Erreur lors du téléchargement du PDF';
            alert(downloadErrorText);
        });
}

function initialiserOnglets() {
    const boutons = document.querySelectorAll('.onglet');

    for (let i = 0; i < boutons.length; i++) {
        boutons[i].addEventListener('click', function() {
            const cible = this.getAttribute('data-onglet');

            const tousOnglets = document.querySelectorAll('.onglet');
            for (let j = 0; j < tousOnglets.length; j++) {
                tousOnglets[j].classList.remove('active');
            }

            const tousContenus = document.querySelectorAll('.onglet-contenu');
            for (let k = 0; k < tousContenus.length; k++) {
                tousContenus[k].classList.remove('active');
            }

            this.classList.add('active');

            const contenuCible = document.getElementById(cible);
            if (contenuCible) {
                contenuCible.classList.add('active');
            }
        });
    }
}
