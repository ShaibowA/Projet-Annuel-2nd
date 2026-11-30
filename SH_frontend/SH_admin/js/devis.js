const API = window.API_BASE + '/api/devis';
let listeDesDevis = [];
let modal;

document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    modal = new bootstrap.Modal(document.getElementById('modalDevis'));

    document.getElementById('recherche').addEventListener('input', function() {
        const recherche = this.value.toLowerCase();
        const resultats = [];
        for (let i = 0; i < listeDesDevis.length; i++) {
            const devis = listeDesDevis[i];
            if (devis.numero_devis.toLowerCase().includes(recherche) || (devis.nom_adherent || '').toLowerCase().includes(recherche) || (devis.description || '').toLowerCase().includes(recherche)) {
                resultats.push(devis);
            }
        }
        afficher(resultats);
    });

    charger();
});

function charger() {
    authFetch(API)
    .then(function(res) { return res.json(); })
    .then(function(data) {
        listeDesDevis = data || [];
        afficher(listeDesDevis);
        calculerStats();
    });
}

function calculerStats() {
    const total = listeDesDevis.length;
    let acceptes = 0;
    let attente  = 0;
    let refuses  = 0;

    for (let i = 0; i < listeDesDevis.length; i++) {
        const devis = listeDesDevis[i];
        if (devis.statut === 'accepte')         acceptes++;
        else if (devis.statut === 'en_attente') attente++;
        else if (devis.statut === 'refuse' || devis.statut === 'annule') refuses++;
    }

    document.getElementById('stat-total').textContent    = total;
    document.getElementById('stat-acceptes').textContent = acceptes;
    document.getElementById('stat-attente').textContent  = attente;
    document.getElementById('stat-refuses').textContent  = refuses;
}

function afficher(listeAffichage) {
    const liste = document.getElementById('liste-devis');
    const vide  = document.getElementById('vide');

    document.getElementById('compteur').textContent = listeAffichage.length + ' devis';

    if (listeAffichage.length === 0) {
        liste.innerHTML = '';
        vide.style.display = 'block';
        return;
    }

    vide.style.display = 'none';
    liste.innerHTML = '';

    for (let i = 0; i < listeAffichage.length; i++) {
        const devis = listeAffichage[i];
        const date  = devis.date_creation ? new Date(devis.date_creation).toLocaleDateString('fr-FR') : '—';

        let badgeStatut = '';
        if (devis.statut === 'accepte')        badgeStatut = '<span class="badge bg-success">Accepté</span>';
        else if (devis.statut === 'en_attente') badgeStatut = '<span class="badge bg-warning">En attente</span>';
        else if (devis.statut === 'refuse')     badgeStatut = '<span class="badge bg-danger">Refusé</span>';
        else if (devis.statut === 'annule')     badgeStatut = '<span class="badge bg-secondary">Annulé</span>';
        else                                    badgeStatut = '<span class="badge bg-secondary">' + devis.statut + '</span>';

        liste.innerHTML += `
            <tr>
                <td>${devis.numero_devis}</td>
                <td>${date}</td>
                <td>${devis.nom_adherent || '—'}</td>
                <td>${devis.montant.toFixed(2)} €</td>
                <td>${devis.validite_jours} jours</td>
                <td>${badgeStatut}</td>
                <td>
                    <button class="action" onclick="ouvrirModification('${devis.id}')" title="Modifier"><i class="bi bi-pencil"></i></button>
                    <button class="action rouge" onclick="supprimer('${devis.id}')" title="Supprimer"><i class="bi bi-trash"></i></button>
                </td>
            </tr>
        `;
    }
}

function ouvrirModal() {
    document.getElementById('modalTitre').textContent      = 'Nouveau devis';
    document.getElementById('devis-id').value              = '';
    document.getElementById('devis-montant').value         = '';
    document.getElementById('devis-statut').value          = 'en_attente';
    document.getElementById('devis-validite').value        = '30';
    document.getElementById('devis-description').value     = '';
    modal.show();
}

function ouvrirModification(id) {
    const devis = listeDesDevis.find(function(element) {
        return String(element.id) === String(id);
    });

    if (!devis) return;

    document.getElementById('modalTitre').textContent      = 'Modifier le devis';
    document.getElementById('devis-id').value              = devis.id;
    document.getElementById('devis-montant').value         = devis.montant;
    document.getElementById('devis-statut').value          = devis.statut;
    document.getElementById('devis-validite').value        = devis.validite_jours;
    document.getElementById('devis-description').value     = devis.description || '';
    modal.show();
}

function sauvegarder() {
    const id = document.getElementById('devis-id').value;

    const montant = parseFloat(document.getElementById('devis-montant').value);
    if (!montant || montant <= 0) {
        alert('Le montant doit être strictement supérieur à 0 !');
        return;
    }

    const validite = parseInt(document.getElementById('devis-validite').value);
    if (!validite || validite <= 0) {
        alert('La validité doit être strictement supérieure à 0 jour !');
        return;
    }

    const donnees = {
        montant:        montant,
        statut:         document.getElementById('devis-statut').value,
        validite_jours: validite,
        description:    document.getElementById('devis-description').value
    };

    if (id !== '') {
        authFetch(API + '/' + id, { method: 'PUT', body: JSON.stringify(donnees) })
        .then(function(res) {
            if (!res.ok) {
                return res.text().then(function(err) {
                    alert(err || 'Erreur lors de la mise à jour');
                    throw new Error(err);
                });
            }
            modal.hide();
            charger();
        });
    } else {
        authFetch(API, { method: 'POST', body: JSON.stringify(donnees) })
        .then(function() { modal.hide(); charger(); });
    }
}

function supprimer(id) {
    if (!confirm('Supprimer ce devis ?')) return;
    authFetch(API + '/' + id, { method: 'DELETE' })
    .then(function(res) {
        if (!res.ok) {
            return res.text().then(function(err) {
                alert(err || 'Erreur lors de la suppression');
            });
        }
        return res.json();
    })
    .then(function(data) {
        if (data) {
            alert(data.message || 'Devis supprimé');
            charger();
        }
    });
}