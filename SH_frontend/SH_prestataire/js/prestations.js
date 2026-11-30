let listePrestations = [];
let prestationEnCours = null;

document.addEventListener('DOMContentLoaded', function () {
    checkAuth();
    charger();

    const inputType = document.getElementById('input-type');
    if (inputType) {
        inputType.addEventListener('change', function () {
            const champDuree = document.getElementById('champ-duree');
            if (this.value == 'duree_fixe') {
                champDuree.style.display = 'block';
            } else {
                champDuree.style.display = 'none';
            }
        });
    }
});

function charger() {
    authFetch(window.API_BASE + '/api/prestation')
        .then(function (res) {
            if (!res.ok) {
                throw new Error('Erreur prestations');
            }
            return res.json();
        })
        .then(function (data) {
            listePrestations = data || [];
            console.log('prestations chargees : ' + listePrestations.length);
            afficher();
        })
        .catch(function(err) {
            console.error(err);
        });
}

function afficher() {
    const container = document.getElementById('liste-prestations');
    if (!container) return;

    container.innerHTML = '';

    const token = localStorage.getItem('token');
    const payload = JSON.parse(atob(token.split('.')[1]));
    const monId = payload.id;

    const mesPrestations = [];
    for (let i = 0; i < listePrestations.length; i++) {
        if (String(listePrestations[i].id_prestataire) == monId) {
            mesPrestations.push(listePrestations[i]);
        }
    }

    if (mesPrestations.length == 0) {
        container.innerHTML = '<p style="text-align:center;padding:20px;color:#666;">Aucune prestation pour le moment</p>';
        return;
    }

    for (let i = 0; i < mesPrestations.length; i++) {
        const p = mesPrestations[i];
        const typeTexte = p.type_prestation == 'duree_libre' ? 'Sans durée fixe' : (p.duree + ' min');

        container.innerHTML += '<div class="carte-prestation">'
            + '<div class="prestation-header">'
            + '<h3>' + p.nom + '</h3>'
            + '<div class="prestation-actions">'
            + '<button onclick="ouvrirModification(' + p.id + ')" class="btn-primary-small">'
            + '<i class="fas fa-pencil-alt"></i> Modifier'
            + '</button>'
            + '<button onclick="supprimer(' + p.id + ')" class="btn-danger-small">'
            + '<i class="fas fa-trash"></i> Supprimer'
            + '</button>'
            + '</div>'
            + '</div>'
            + '<div class="prestation-info">'
            + '<p><i class="fas fa-tag"></i> ' + (p.categorie || 'Sans catégorie') + '</p>'
            + '<p><i class="fas fa-clock"></i> ' + typeTexte + '</p>'
            + '<p><i class="fas fa-euro-sign"></i> <strong>' + p.tarif + ' €</strong></p>'
            + (p.description ? '<p class="text-muted" style="margin-top:15px;">' + p.description + '</p>' : '')
            + '</div>'
            + '</div>';
    }
}

function ouvrirModal() {
    prestationEnCours = null;
    document.getElementById('modal-titre').textContent = 'Ajouter une prestation';
    document.getElementById('input-nom').value = '';
    document.getElementById('input-tarif').value = '';
    document.getElementById('input-duree').value = '';
    document.getElementById('input-categorie').value = '';
    document.getElementById('input-description').value = '';
    document.getElementById('input-type').value = 'duree_fixe';
    document.getElementById('champ-duree').style.display = 'block';
    document.getElementById('input-lieu').value = 'domicile';
    document.getElementById('modal').style.display = 'block';
}

function ouvrirModification(id) {
    let p = null;
    for (let i = 0; i < listePrestations.length; i++) {
        if (listePrestations[i].id == id) {
            p = listePrestations[i];
            break;
        }
    }

    if (!p) return;

    prestationEnCours = p;
    document.getElementById('modal-titre').textContent = 'Modifier la prestation';
    document.getElementById('input-nom').value = p.nom;
    document.getElementById('input-tarif').value = p.tarif;
    document.getElementById('input-duree').value = p.duree;
    document.getElementById('input-categorie').value = p.categorie;
    document.getElementById('input-description').value = p.description || '';
    document.getElementById('input-type').value = p.type_prestation || 'duree_fixe';
    document.getElementById('input-lieu').value = p.lieu || 'domicile';

    if (p.type_prestation == 'duree_libre') {
        document.getElementById('champ-duree').style.display = 'none';
    } else {
        document.getElementById('champ-duree').style.display = 'block';
    }

    document.getElementById('modal').style.display = 'block';
}

function fermerModal() {
    document.getElementById('modal').style.display = 'none';
}

function sauvegarder() {
    const type = document.getElementById('input-type').value;
    const nom = document.getElementById('input-nom').value;
    const tarif = parseFloat(document.getElementById('input-tarif').value);

    if (!nom || isNaN(tarif)) {
        alert('Le nom et le tarif sont obligatoires !');
        return;
    }

    let duree = 0;
    if (type == 'duree_fixe') {
        duree = parseInt(document.getElementById('input-duree').value) || 0;
    }

    const data = {
        nom: nom,
        tarif: tarif,
        duree: duree,
        categorie: document.getElementById('input-categorie').value,
        description: document.getElementById('input-description').value,
        type_prestation: type,
        lieu: document.getElementById('input-lieu').value
    };

    console.log('data a envoyer : ');
    console.log(data);

    const methode = prestationEnCours ? 'PUT' : 'POST';
    const url = prestationEnCours ? window.API_BASE + '/api/prestation/' + prestationEnCours.id : window.API_BASE + '/api/prestation';

    authFetch(url, {
        method: methode,
        body: JSON.stringify(data)
    }).then(function (res) {
        if (res.ok) {
            fermerModal();
            charger();
        } else {
            alert('Erreur lors de la sauvegarde');
        }
    });
}

function supprimer(id) {
    if (!confirm('Voulez-vous vraiment supprimer cette prestation ?')) return;

    authFetch(window.API_BASE + '/api/prestation/' + id, { method: 'DELETE' })
        .then(function (res) {
            if (res.ok) {
                charger();
            } else {
                alert('Erreur lors de la suppression');
            }
        });
}
