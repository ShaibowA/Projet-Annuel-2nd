const API = window.API_BASE + '/api/evenement';
let listeDesEvenements = []; 
let modalEvenement;
let modalDescription;

document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    modalEvenement   = new bootstrap.Modal(document.getElementById('modalEvenement'));
    modalDescription = new bootstrap.Modal(document.getElementById('modalDescription'));

    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    const minDate = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
    document.getElementById('evenement-date-debut').min = minDate;
    document.getElementById('evenement-date-fin').min = minDate;
    
    const champRecherche = document.getElementById('recherche');
    const champFiltre    = document.getElementById('filtre'); 

    function appliquerFiltres() {
        const texteCherche = champRecherche.value.toLowerCase();
        const filtreStatut = champFiltre.value; 
        const resultatsFiltres = [];
        const maintenant = new Date();

        for (let i = 0; i < listeDesEvenements.length; i++) {
            const evenement = listeDesEvenements[i];
            
            const correspondTexte = evenement.titre.toLowerCase().includes(texteCherche);
            
            let correspondStatut = true;
            const dateEvenement = new Date(evenement.date_debut);
            
            if (filtreStatut === 'avenir' && dateEvenement <= maintenant) { correspondStatut = false; }
            if (filtreStatut === 'passe'  && dateEvenement > maintenant)  { correspondStatut = false; }

            if (correspondTexte && correspondStatut) {
                resultatsFiltres.push(evenement);
            }
        }
        afficher(resultatsFiltres);
    }

    champRecherche.addEventListener('input', appliquerFiltres);
    champFiltre.addEventListener('change', appliquerFiltres);

    charger();
});

function charger() {
    authFetch(API)
    .then(function(res) { return res.json(); })
    .then(function(data) {
        listeDesEvenements = data || [];
        afficher(listeDesEvenements);

        const maintenant = new Date();
        let avenir = 0;
        let passes = 0;
        let totalPlaces = 0; 

        for (let i = 0; i < listeDesEvenements.length; i++) {
            const evenement = listeDesEvenements[i];
            
            if (new Date(evenement.date_debut) > maintenant) { 
                avenir++; 
            } else { 
                passes++; 
            }
            
            totalPlaces += evenement.nb_places || 0; 
        }

        document.getElementById('stat-total').textContent  = listeDesEvenements.length;
        document.getElementById('stat-avenir').textContent = avenir;
        document.getElementById('stat-passes').textContent = passes;
    });
}

function afficher(listeAffichage) {
    const tbody = document.getElementById('tableau');
    const messageVide = document.getElementById('vide');

    document.getElementById('compteur').textContent = listeAffichage.length + ' événement(s)';

    if (listeAffichage.length === 0) {
        tbody.innerHTML = '';
        messageVide.style.display = 'block';
        return;
    }

    messageVide.style.display = 'none';
    tbody.innerHTML = '';

    const maintenant = new Date();

    for (let i = 0; i < listeAffichage.length; i++) {
        const evenement = listeAffichage[i];
        const estPasse = new Date(evenement.date_debut) <= maintenant;

        const debut = evenement.date_debut ? new Date(evenement.date_debut).toLocaleString('fr-FR', {
            day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
        }) : '—';

        const fin = evenement.date_fin ? new Date(evenement.date_fin).toLocaleString('fr-FR', {
            day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
        }) : '—';

        tbody.innerHTML += `
            <tr>
                <td>${evenement.titre}</td>
                <td>${debut}</td>
                <td>${fin}</td>
                <td>${evenement.prix > 0 ? evenement.prix + ' €' : 'Gratuit'}</td>
                <td>${evenement.nb_places || '—'}</td>
                <td><span class="badge ${estPasse ? 'bg-secondary' : 'bg-success'}">${estPasse ? 'Passé' : 'À venir'}</span></td>
                <td class="d-flex gap-1">
                    <button class="action" onclick="voirDescription('${evenement.id}')"><i class="bi bi-eye"></i></button>
                    <button class="action" onclick="ouvrirModification('${evenement.id}')"><i class="bi bi-pencil"></i></button>
                    <button class="action rouge" onclick="supprimer('${evenement.id}')"><i class="bi bi-trash"></i></button>
                </td>
            </tr>
        `;
    }
}

function voirDescription(id) {
    const evenementTrouve = listeDesEvenements.find(function(element) { return String(element.id) === String(id); });
    if (!evenementTrouve) return;
    
    document.getElementById('descTitre').textContent = evenementTrouve.titre;
    document.getElementById('descTexte').textContent = evenementTrouve.description || 'Aucune description.';
    modalDescription.show();
}

function ouvrirModal() {
    document.getElementById('modalTitre').textContent      = 'Nouvel événement';
    document.getElementById('evenement-id').value          = '';
    document.getElementById('evenement-titre').value       = '';
    document.getElementById('evenement-description').value = '';
    document.getElementById('evenement-date-debut').value  = '';
    document.getElementById('evenement-date-fin').value    = '';
    document.getElementById('evenement-places').value      = '';
    document.getElementById('evenement-prix').value        = '0';
    modalEvenement.show();
}

function ouvrirModification(id) {
    const evenementTrouve = listeDesEvenements.find(function(element) { return String(element.id) === String(id); });
    if (!evenementTrouve) return;

    document.getElementById('modalTitre').textContent      = "Modifier l'événement";
    document.getElementById('evenement-id').value          = evenementTrouve.id;
    document.getElementById('evenement-titre').value       = evenementTrouve.titre;
    document.getElementById('evenement-description').value = evenementTrouve.description || '';
    document.getElementById('evenement-places').value      = evenementTrouve.nb_places || '';
    document.getElementById('evenement-prix').value        = evenementTrouve.prix || 0;
    
    document.getElementById('evenement-date-debut').value  = evenementTrouve.date_debut ? evenementTrouve.date_debut.replace(' ', 'T').slice(0, 16) : '';
    document.getElementById('evenement-date-fin').value    = evenementTrouve.date_fin   ? evenementTrouve.date_fin.replace(' ', 'T').slice(0, 16)   : '';
    
    modalEvenement.show();
}

function sauvegarder() {
    const id    = document.getElementById('evenement-id').value;
    const debut = document.getElementById('evenement-date-debut').value;
    const fin   = document.getElementById('evenement-date-fin').value;

    if (document.getElementById('evenement-titre').value === '') { alert('Le titre est obligatoire !'); return; }
    if (debut === '' || fin === '')                              { alert('Les dates sont obligatoires !'); return; }

    if (new Date(debut) < new Date()) {
        alert('La date de début ne peut pas être dans le passé !');
        return;
    }

    const donneesFormulaire = {
        titre:          document.getElementById('evenement-titre').value,
        description:    document.getElementById('evenement-description').value,
        date_debut:     debut + ':00', 
        date_fin:       fin   + ':00',
        nb_places:      parseInt(document.getElementById('evenement-places').value)  || 0,
        prix:           parseFloat(document.getElementById('evenement-prix').value) || 0,
        type_evenement: ''
    };

    if (id !== '') {
        authFetch(API + '/' + id, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(donneesFormulaire) })
        .then(function(res) {
            if (!res.ok) return res.json().then(function(err) { alert(err.message); });
            modalEvenement.hide();
            charger();
        });
    } else {
        authFetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(donneesFormulaire) })
        .then(function(res) {
            if (!res.ok) return res.json().then(function(err) { alert(err.message); });
            modalEvenement.hide();
            charger();
        });
    }
}

function supprimer(id) {
    if (!confirm('Supprimer cet événement ?')) return;
    authFetch(API + '/' + id, { method: 'DELETE' })
    .then(function() { charger(); });
}