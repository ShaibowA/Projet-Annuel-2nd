const API = window.API_BASE + '/api/adherent';
let listeDesAdherents = [];
let modalAdherent;

document.addEventListener('DOMContentLoaded', function () {
    checkAuth();
    modalAdherent = new bootstrap.Modal(document.getElementById('modalAdherent'));

    const champRecherche = document.getElementById('recherche');
    champRecherche.addEventListener('input', function () {
        const texteCherche = champRecherche.value.toLowerCase();
        const resultatsFiltres = [];

        for (let i = 0; i < listeDesAdherents.length; i++) {
            const adherent = listeDesAdherents[i];
            if (adherent.nom.toLowerCase().includes(texteCherche) ||
                adherent.prenom.toLowerCase().includes(texteCherche) ||
                adherent.email.toLowerCase().includes(texteCherche)) {
                resultatsFiltres.push(adherent);
            }
        }
        afficher(resultatsFiltres);
    });

    charger();
});

function charger() {
    authFetch(API)
        .then(function (reponse) {
            return reponse.json();
        })
        .then(function (donnees) {
            listeDesAdherents = donnees || [];
            afficher(listeDesAdherents);
            document.getElementById('stat-total').textContent = listeDesAdherents.length;
        });
}

function afficher(listeAffichage) {
    const tbody = document.getElementById('tableau');
    const messageVide = document.getElementById('vide');

    document.getElementById('compteur').textContent = listeAffichage.length + ' adhérent(s)';

    if (listeAffichage.length === 0) {
        tbody.innerHTML = '';
        messageVide.style.display = 'block';
        return;
    }

    messageVide.style.display = 'none';
    tbody.innerHTML = '';

    for (let i = 0; i < listeAffichage.length; i++) {
        const adherent = listeAffichage[i];
        const tr = document.createElement('tr');

        tr.innerHTML = `
    <td>${adherent.id}</td>
    <td>${adherent.prenom} ${adherent.nom}</td>
    <td>${adherent.email}</td>
    <td>${adherent.telephone || '—'}</td>
    <td>${adherent.ville || '—'}</td>
    <td>${adherent.date_naissance ? new Date(adherent.date_naissance).toLocaleDateString('fr-FR') : '—'}</td>
    <td>${adherent.date_inscription ? new Date(adherent.date_inscription).toLocaleDateString('fr-FR') : '—'}</td>
    <td>
        <span class="badge ${adherent.statut === 'banni' ? 'bg-danger' : 'bg-success'}">
            ${adherent.statut === 'banni' ? 'Banni' : 'Actif'}
        </span>
    </td>
    <td class="d-flex gap-1">
        <button class="action" onclick="ouvrirModification('${adherent.id}')"><i class="bi bi-pencil"></i></button>
        <button class="action rouge" onclick="supprimer('${adherent.id}')"><i class="bi bi-trash"></i></button>
        <button class="action ${adherent.statut === 'banni' ? 'rouge' : ''}" onclick="bannir('${adherent.id}')" title="${adherent.statut === 'banni' ? 'Débannir' : 'Bannir'}">
            <i class="bi bi-slash-circle"></i>
        </button>
    </td>
`;
        tbody.appendChild(tr);
    }
}

function ouvrirModal() {
    document.getElementById('modalTitre').textContent = 'Nouvel adhérent';
    document.getElementById('adherent-id').value = '';
    document.getElementById('adherent-prenom').value = '';
    document.getElementById('adherent-nom').value = '';
    document.getElementById('adherent-email').value = '';
    document.getElementById('adherent-password').value = '';
    document.getElementById('adherent-telephone').value = '';
    document.getElementById('adherent-date-naissance').value = '';
    document.getElementById('adherent-adresse').value = '';
    document.getElementById('adherent-ville').value = '';
    document.getElementById('adherent-code-postal').value = '';
    modalAdherent.show();
}

function ouvrirModification(id) {
    const adherentTrouve = listeDesAdherents.find(function (element) {
        return String(element.id) === String(id);
    });

    if (!adherentTrouve) return;

    document.getElementById('modalTitre').textContent = "Modifier l'adhérent";
    document.getElementById('adherent-id').value = adherentTrouve.id;
    document.getElementById('adherent-prenom').value = adherentTrouve.prenom || '';
    document.getElementById('adherent-nom').value = adherentTrouve.nom || '';
    document.getElementById('adherent-email').value = adherentTrouve.email || '';
    document.getElementById('adherent-password').value = '';
    document.getElementById('adherent-telephone').value = adherentTrouve.telephone || '';
    document.getElementById('adherent-date-naissance').value = adherentTrouve.date_naissance || '';
    document.getElementById('adherent-adresse').value = adherentTrouve.adresse || '';
    document.getElementById('adherent-ville').value = adherentTrouve.ville || '';
    document.getElementById('adherent-code-postal').value = adherentTrouve.code_postal || '';
    modalAdherent.show();
}

function sauvegarder() {
    const id = document.getElementById('adherent-id').value;

    if (document.getElementById('adherent-prenom').value === '') { alert('Le prénom est obligatoire !'); return; }
    if (document.getElementById('adherent-nom').value === '') { alert('Le nom est obligatoire !'); return; }
    if (document.getElementById('adherent-email').value === '') { alert("L'email est obligatoire !"); return; }

    const donneesFormulaire = {
        prenom: document.getElementById('adherent-prenom').value,
        nom: document.getElementById('adherent-nom').value,
        email: document.getElementById('adherent-email').value,
        mot_de_passe: document.getElementById('adherent-password').value,
        telephone: document.getElementById('adherent-telephone').value,
        date_naissance: document.getElementById('adherent-date-naissance').value,
        adresse: document.getElementById('adherent-adresse').value,
        ville: document.getElementById('adherent-ville').value,
        code_postal: document.getElementById('adherent-code-postal').value
    };

    if (id !== '') {
        authFetch(API + '/' + id, {
            method: 'PUT',
            body: JSON.stringify(donneesFormulaire)
        }).then(function () {
            modalAdherent.hide();
            charger();
        });
    } else {
        authFetch(API, {
            method: 'POST',
            body: JSON.stringify(donneesFormulaire)
        }).then(function () {
            modalAdherent.hide();
            charger();
        });
    }
}

function supprimer(id) {
    if (confirm('Supprimer cet adhérent ?')) {
        authFetch(API + '/' + id, { method: 'DELETE' })
            .then(function () {
                charger();
            });
    }
}

function bannir(id) {
    const adherent = listeDesAdherents.find(a => String(a.id) === String(id));
    const action = adherent && adherent.statut === 'banni' ? 'débannir' : 'bannir';

    if (!confirm('Voulez-vous ' + action + ' cet adhérent ?')) return;

    authFetch(window.API_BASE + '/api/adherent/bannir/' + id, {
        method: 'PUT'
    }).then(function (res) {
        return res.json();
    });
}