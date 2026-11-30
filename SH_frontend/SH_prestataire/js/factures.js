let factures = [];
let facturesAbonnement = [];
let ongletActif = 'prestations';

document.addEventListener('DOMContentLoaded', function() {
    checkAuth();

    if (!verifierAbonnement()) {
        chargerStatutAbonnement();
        return;
    }

    chargerStatutAbonnement();
    chargerFactures();
    chargerFacturesAbonnement();
    initialiserOnglets();

    const filtreStatut = document.getElementById('filtre-statut');

    if (filtreStatut) {
        filtreStatut.addEventListener('change', function() {
            afficherFactures();
        });
    }
});

function initialiserOnglets() {
    const boutons = document.querySelectorAll('.onglet');

    for (let i = 0; i < boutons.length; i++) {
        boutons[i].addEventListener('click', function() {
            const cible = this.getAttribute('data-onglet');
            ongletActif = cible;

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

            mettreAJourStats();
        });
    }
}

function chargerFactures() {
    authFetch(window.API_BASE + '/api/prestataire/factures-interventions')
        .then(function(res) {
            if (res.status === 401) {
                window.location.href = '../login.html';
                return;
            }
            if (res.status === 403) {
                alert('Acces refuse');
                return;
            }
            if (!res.ok) {
                alert('Erreur serveur, reessayez');
                return;
            }
            return res.json();
        })
        .then(function(data) {
            if (data) {
                factures = data;
                mettreAJourStats();
                afficherFactures();
            }
        });
}

function chargerFacturesAbonnement() {
    authFetch(window.API_BASE + '/api/prestataire/factures-abonnement')
        .then(function(res) {
            if (res.status === 401) {
                window.location.href = '../login.html';
                return;
            }
            if (res.status === 403) {
                alert('Acces refuse');
                return;
            }
            if (!res.ok) {
                alert('Erreur serveur, reessayez');
                return;
            }
            return res.json();
        })
        .then(function(data) {
            if (data) {
                facturesAbonnement = data;
                if (ongletActif === 'abonnements') {
                    mettreAJourStats();
                }
                afficherFacturesAbonnement();
            }
        });
}

function mettreAJourStats() {
    if (ongletActif === 'prestations') {
        calculerStatsPrestations();
    } else if (ongletActif === 'abonnements') {
        calculerStatsAbonnements();
    }
}

function calculerStatsPrestations() {
    const statCards = document.querySelectorAll('.stat-card h3');
    const statLabels = document.querySelectorAll('.stat-card p');

    if (statLabels.length >= 4) {
        statLabels[0].textContent = 'Total brut';
        statLabels[1].textContent = 'Total net';
        statLabels[2].textContent = 'Factures émises';
        statLabels[3].textContent = 'Impayées';
    }

    if (!factures || factures.length === 0) {
        if (statCards.length >= 4) {
            statCards[0].textContent = '0 €';
            statCards[1].textContent = '0 €';
            statCards[2].textContent = '0';
            statCards[3].textContent = '0';
        }
        return;
    }

    let totalBrut = 0;
    let totalNet = 0;
    let nbFactures = factures.length;
    let nbImpayees = 0;

    for (let i = 0; i < factures.length; i++) {
        const f = factures[i];
        totalBrut += f.montant;
        totalNet += f.montant_final;

        if (f.statut === 'impaye') {
            nbImpayees++;
        }
    }

    if (statCards.length >= 4) {
        statCards[0].textContent = totalBrut.toFixed(2) + ' €';
        statCards[1].textContent = totalNet.toFixed(2) + ' €';
        statCards[2].textContent = nbFactures;
        statCards[3].textContent = nbImpayees;
    }
}

function calculerStatsAbonnements() {
    const statCards = document.querySelectorAll('.stat-card h3');
    const statLabels = document.querySelectorAll('.stat-card p');

    if (statLabels.length >= 4) {
        statLabels[0].textContent = 'Total payé';
        statLabels[1].textContent = 'Total émis';
        statLabels[2].textContent = 'Factures émises';
        statLabels[3].textContent = 'En attente';
    }

    if (!facturesAbonnement || facturesAbonnement.length === 0) {
        if (statCards.length >= 4) {
            statCards[0].textContent = '0 €';
            statCards[1].textContent = '0 €';
            statCards[2].textContent = '0';
            statCards[3].textContent = '0';
        }
        return;
    }

    let totalPaye = 0;
    let totalEmis = 0;
    let nbFactures = facturesAbonnement.length;
    let nbEnAttente = 0;

    for (let i = 0; i < facturesAbonnement.length; i++) {
        const f = facturesAbonnement[i];
        totalEmis += f.montant;

        if (f.statut === 'paye') {
            totalPaye += f.montant;
        } else {
            nbEnAttente++;
        }
    }

    if (statCards.length >= 4) {
        statCards[0].textContent = totalPaye.toFixed(2) + ' €';
        statCards[1].textContent = totalEmis.toFixed(2) + ' €';
        statCards[2].textContent = nbFactures;
        statCards[3].textContent = nbEnAttente;
    }
}

function afficherFactures() {
    const container = document.querySelector('.liste-factures');

    let facturesFiltrees = factures;

    const filtreStatut = document.getElementById('filtre-statut');
    if (filtreStatut && filtreStatut.value !== 'tous') {
        facturesFiltrees = facturesFiltrees.filter(function(f) {
            return f.statut === filtreStatut.value;
        });
    }

    if (!facturesFiltrees || facturesFiltrees.length === 0) {
        container.innerHTML = `
            <div class="message-vide">
                <i class="fas fa-file-invoice" style="font-size: 48px; color: #ccc; margin-bottom: 16px;"></i>
                <p>Aucune facture trouvee</p>
            </div>
        `;
        return;
    }

    let html = '';
    for (let i = 0; i < facturesFiltrees.length; i++) {
        const f = facturesFiltrees[i];
        const dateFacture = new Date(f.date_facture).toLocaleDateString('fr-FR');

        let badgeStatut = '';
        if (f.statut === 'impaye') {
            badgeStatut = '<span style="background: #F39C12; color: white; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600;">Impayé</span>';
        } else if (f.statut === 'paye') {
            badgeStatut = '<span style="background: #52B788; color: white; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600;">Payé</span>';
        }

        html += `
            <div class="carte-facture">
                <div class="facture-header">
                    <div>
                        <h3>Facture ${f.numero_facture}</h3>
                        <span class="facture-date"><i class="fas fa-calendar-alt"></i> ${dateFacture}</span>
                    </div>
                    ${badgeStatut}
                </div>
                <div class="facture-details">
                    <div class="detail-row">
                        <span>Montant brut:</span>
                        <strong>${f.montant.toFixed(2)} €</strong>
                    </div>
                    <div class="detail-row">
                        <span>Commission SH (1%):</span>
                        <strong class="commission">-${f.commission.toFixed(2)} €</strong>
                    </div>
                    <div class="detail-row total">
                        <span>Montant net:</span>
                        <strong>${f.montant_final.toFixed(2)} €</strong>
                    </div>
                    <div class="detail-row">
                        <span>Mode de paiement:</span>
                        <strong>${f.mode_paiement}</strong>
                    </div>
                </div>
                <div class="facture-actions">
                    <button class="btn-primary-small" onclick="telechargerFacturePrestation(${f.id})">
                        <i class="fas fa-download"></i> Télécharger PDF
                    </button>
                    ${f.statut === 'impaye' ? `
                        <button class="btn-success-small" onclick="marquerPayee(${f.id})" style="background: #52B788; margin-left: 8px;">
                            <i class="fas fa-check"></i> Marquer comme payée
                        </button>
                    ` : ''}
                </div>
            </div>
        `;
    }

    container.innerHTML = html;
}

function afficherFacturesAbonnement() {
    const container = document.querySelector('.liste-factures-abonnement');

    if (!facturesAbonnement || facturesAbonnement.length === 0) {
        container.innerHTML = `
            <div class="message-vide">
                <i class="fas fa-credit-card" style="font-size: 48px; color: #ccc; margin-bottom: 16px;"></i>
                <p>Aucune facture d'abonnement pour le moment</p>
            </div>
        `;
        return;
    }

    let html = '';
    for (let i = 0; i < facturesAbonnement.length; i++) {
        const f = facturesAbonnement[i];
        const dateFacture = new Date(f.date_facture).toLocaleDateString('fr-FR');

        let badgeStatut = '';
        if (f.statut === 'paye') {
            badgeStatut = '<span style="background: #52B788; color: white; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600;">Paye</span>';
        } else {
            badgeStatut = '<span style="background: #F39C12; color: white; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600;">En attente</span>';
        }

        html += `
            <div class="carte-facture">
                <div class="facture-header">
                    <div>
                        <h3>Facture ${f.numero_facture}</h3>
                        <span class="facture-date"><i class="fas fa-calendar-alt"></i> ${dateFacture}</span>
                    </div>
                    ${badgeStatut}
                </div>
                <div class="facture-details">
                    <div class="detail-row">
                        <span>Type abonnement</span>
                        <strong>${f.type_abonnement}</strong>
                    </div>
                    <div class="detail-row">
                        <span>Montant</span>
                        <strong>${f.montant.toFixed(2)} €</strong>
                    </div>
                </div>
                <div class="facture-actions">
                    <button class="btn-primary-small" onclick="telechargerFactureAbonnement(${f.id})">
                        <i class="fas fa-download"></i> Telecharger PDF
                    </button>
                </div>
            </div>
        `;
    }

    container.innerHTML = html;
}

function obtenirNomMois(numMois) {
    const mois = ['Janvier', 'Fevrier', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Aout', 'Septembre', 'Octobre', 'Novembre', 'Decembre'];
    return mois[numMois - 1];
}

function voirDetailFacture(factureId) {
    authFetch(window.API_BASE + '/api/prestataire/factures/' + factureId)
        .then(function(res) {
            if (res.status === 401) {
                window.location.href = '../login.html';
                return;
            }
            if (res.status === 403) {
                alert('Acces refuse');
                return;
            }
            if (!res.ok) {
                alert('Erreur serveur, reessayez');
                return;
            }
            return res.json();
        })
        .then(function(detail) {
            if (detail) {
                afficherModalDetail(detail);
            }
        });
}

function afficherModalDetail(detail) {
    let html = `
        <div style="background: white; padding: 20px; border-radius: 8px; max-width: 800px; margin: 50px auto;">
            <h2>Detail de la facture ${obtenirNomMois(detail.facture.mois)} ${detail.facture.annee}</h2>
            <p><strong>Montant total:</strong> ${detail.facture.montant_net.toFixed(2)} €</p>
            <p><strong>Nombre d'interventions:</strong> ${detail.facture.nb_interventions}</p>
            <hr>
            <h3>Liste des interventions</h3>
    `;

    if (detail.interventions && detail.interventions.length > 0) {
        html += '<ul style="list-style: none; padding: 0;">';
        for (let i = 0; i < detail.interventions.length; i++) {
            const inter = detail.interventions[i];
            const dateInter = new Date(inter.date_intervention).toLocaleDateString('fr-FR');
            html += `
                <li style="border: 1px solid #ddd; padding: 10px; margin-bottom: 10px; border-radius: 4px;">
                    <strong>${inter.nom_prestation}</strong><br>
                    Date: ${dateInter}<br>
                    Client: ${inter.nom_adherent}<br>
                    Statut: ${inter.statut}
                </li>
            `;
        }
        html += '</ul>';
    } else {
        html += '<p>Aucune intervention</p>';
    }

    html += `
            <button onclick="fermerModalDetail()" style="margin-top: 20px; padding: 10px 20px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">
                Fermer
            </button>
        </div>
    `;

    const modal = document.createElement('div');
    modal.id = 'modal-detail-facture';
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100%';
    modal.style.height = '100%';
    modal.style.background = 'rgba(0,0,0,0.5)';
    modal.style.zIndex = '9999';
    modal.style.overflow = 'auto';
    modal.innerHTML = html;

    document.body.appendChild(modal);
}

function fermerModalDetail() {
    const modal = document.getElementById('modal-detail-facture');
    if (modal) {
        modal.remove();
    }
}

function telechargerFacture(factureId) {
    const facture = factures.find(function(f) {
        return f.id === factureId;
    });

    if (facture && facture.pdf_url) {
        window.open(facture.pdf_url, '_blank');
    } else {
        alert('Le PDF de cette facture n\'est pas encore disponible');
    }
}

function telechargerFactureAbonnement(factureId) {
    authFetch(window.API_BASE + '/api/prestataire/factures-abonnement/pdf/' + factureId)
        .then(function(res) {
            if (res.status === 401) {
                window.location.href = '../login.html';
                return;
            }
            if (res.status === 403) {
                alert('Acces refuse');
                return;
            }
            if (res.status === 404) {
                alert('Facture introuvable');
                return;
            }
            if (!res.ok) {
                alert('Erreur lors de la generation du PDF');
                return;
            }
            return res.blob();
        })
        .then(function(blob) {
            if (blob) {
                const url = window.URL.createObjectURL(blob);
                window.open(url, '_blank');
            }
        })
        .catch(function(err) {
            alert('Erreur lors du telechargement du PDF');
        });
}

function telechargerFacturePrestation(factureId) {
    authFetch(window.API_BASE + '/api/prestataire/factures-interventions/pdf/' + factureId)
        .then(function(res) {
            if (res.status === 401) {
                window.location.href = '../login.html';
                return;
            }
            if (res.status === 403) {
                alert('Acces refuse');
                return;
            }
            if (res.status === 404) {
                alert('Facture introuvable');
                return;
            }
            if (!res.ok) {
                alert('Erreur lors de la generation du PDF');
                return;
            }
            return res.blob();
        })
        .then(function(blob) {
            if (blob) {
                const url = window.URL.createObjectURL(blob);
                window.open(url, '_blank');
            }
        })
        .catch(function(err) {
            alert('Erreur lors du telechargement du PDF');
        });
}

function marquerPayee(factureId) {
    if (!confirm('Confirmer que cette facture a été payée ?')) {
        return;
    }

    authFetch(window.API_BASE + '/api/prestataire/factures-interventions/marquer-payee/' + factureId, {
        method: 'PUT'
    })
    .then(function(res) {
        if (res.status === 401) {
            window.location.href = '../login.html';
            return;
        }
        if (res.status === 403) {
            alert('Acces refuse');
            return;
        }
        if (res.status === 404) {
            alert('Facture introuvable');
            return;
        }
        if (res.status === 400) {
            return res.json().then(function(data) {
                alert(data.error || 'Impossible de marquer cette facture comme payee');
            });
        }
        if (!res.ok) {
            alert('Erreur lors de la mise a jour');
            return;
        }
        return res.json();
    })
    .then(function(data) {
        if (data) {
            alert('Facture marquee comme payee');
            chargerFactures();
        }
    })
    .catch(function(err) {
        alert('Erreur lors de la mise a jour');
    });
}
