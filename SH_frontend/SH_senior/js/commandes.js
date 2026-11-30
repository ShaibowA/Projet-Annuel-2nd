const API = window.API_BASE + '/api/mes-commandes';
let listeCommandes = [];
let filtreActif = 'toutes';

document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    charger();

    const boutonsFiltres = document.querySelectorAll('.filtre');
    for (let i = 0; i < boutonsFiltres.length; i++) {
        boutonsFiltres[i].addEventListener('click', function() {
            for (let j = 0; j < boutonsFiltres.length; j++) {
                boutonsFiltres[j].classList.remove('actif');
            }
            this.classList.add('actif');
            filtreActif = this.getAttribute('data-filter');
            afficherCommandes();
        });
    }
});

document.addEventListener('languageChanged', function() {
    afficherStats();
    afficherCommandes();
});

function charger() {
    authFetch(API)
        .then(function(res) { return res.json(); })
        .then(function(data) {
            listeCommandes = data || [];
            console.log('commandes chargees : ' + listeCommandes.length);
            afficherStats();
            afficherCommandes();
        });
}

function afficherStats() {
    const total = listeCommandes.length;
    let enCours = 0;
    let livrees = 0;
    let montantTotal = 0;

    for (let i = 0; i < listeCommandes.length; i++) {
        const c = listeCommandes[i];
        if (c.statut == 'en_attente' || c.statut == 'payee') enCours++;
        if (c.statut == 'livree') livrees++;
        montantTotal += c.montant_total;
    }

    const stats = document.querySelectorAll('.stat-mini .chiffre');
    if (stats.length >= 4) {
        stats[0].textContent = total;
        stats[1].textContent = enCours;
        stats[2].textContent = livrees;
        stats[3].textContent = montantTotal.toFixed(2) + ' €';
    }
}

function afficherCommandes() {
    const tbody = document.querySelector('.table-commandes tbody');
    if (!tbody) return;

    let commandesFiltrees = listeCommandes;
    if (filtreActif === 'en_cours') {
        commandesFiltrees = listeCommandes.filter(function(c) {
            return c.statut === 'en_attente' || c.statut === 'payee';
        });
    } else if (filtreActif === 'livrees') {
        commandesFiltrees = listeCommandes.filter(function(c) {
            return c.statut === 'livree';
        });
    }

    if (commandesFiltrees.length == 0) {
        const noOrdersText = typeof i18n === 'function' ? i18n('orders.noOrders') : 'Aucune commande pour le moment';
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:40px;">' + noOrdersText + '</td></tr>';
        return;
    }

    const lang = typeof getCurrentLanguage === 'function' ? getCurrentLanguage() : 'fr';
    const locale = lang === 'en' ? 'en-US' : 'fr-FR';

    tbody.innerHTML = '';

    for (let i = 0; i < commandesFiltrees.length; i++) {
        const c = commandesFiltrees[i];
        const dateObj = new Date(c.date_commande);
        const dateStr = dateObj.toLocaleDateString(locale);

        let badgeClass = 'attente';
        let badgeTexte = c.statut;

        if (c.statut == 'en_attente') {
            badgeClass = 'attente';
            badgeTexte = typeof i18n === 'function' ? i18n('orders.status.pending') : 'En attente';
        } else if (c.statut == 'payee') {
            badgeClass = 'succes';
            badgeTexte = typeof i18n === 'function' ? i18n('orders.status.paid') : 'Payée';
        } else if (c.statut == 'livree') {
            badgeClass = 'succes';
            badgeTexte = typeof i18n === 'function' ? i18n('orders.status.delivered') : 'Livrée';
        } else if (c.statut == 'annulee') {
            badgeClass = 'erreur';
            badgeTexte = typeof i18n === 'function' ? i18n('orders.status.cancelled') : 'Annulée';
        }

        const detailsText = typeof i18n === 'function' ? i18n('orders.actions.details') : 'Détails';
        const trackText = typeof i18n === 'function' ? i18n('orders.actions.track') : 'Suivre';
        const reviewText = typeof i18n === 'function' ? i18n('orders.actions.review') : 'Avis';

        let actionsHTML = '';
        if (c.statut == 'livree') {
            actionsHTML = '<div class="actions-table">'
                + '<button class="btn-icone" title="' + detailsText + '"><i class="fas fa-eye"></i></button>'
                + '<button class="btn-icone success" title="' + reviewText + '"><i class="fas fa-star"></i></button>'
                + '</div>';
        } else {
            actionsHTML = '<div class="actions-table">'
                + '<button class="btn-icone" title="' + detailsText + '"><i class="fas fa-eye"></i></button>'
                + '<button class="btn-icone" title="' + trackText + '"><i class="fas fa-truck"></i></button>'
                + '</div>';
        }

        tbody.innerHTML += '<tr>'
            + '<td class="commande-numero">#' + c.id + '</td>'
            + '<td><div class="commande-produits-cell"></div></td>'
            + '<td>' + dateStr + '</td>'
            + '<td class="montant">' + c.montant_total.toFixed(2) + ' €</td>'
            + '<td><span class="badge ' + badgeClass + '">' + badgeTexte + '</span></td>'
            + '<td>' + actionsHTML + '</td>'
            + '</tr>';
    }
}
