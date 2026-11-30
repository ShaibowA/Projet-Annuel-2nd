let panier = [];

document.addEventListener('DOMContentLoaded', function () {
    checkAuth();

    const panierStock = localStorage.getItem('panier');
    if (panierStock) {
        panier = JSON.parse(panierStock);
    }

    console.log(panier);
    afficherPanier();
});

document.addEventListener('languageChanged', function() {
    afficherPanier();
});

function afficherPanier() {
    const liste = document.getElementById('liste-panier');
    const panierVide = document.getElementById('panier-vide');
    const panierContenu = document.getElementById('panier-contenu');

    if (panier.length == 0) {
        panierVide.style.display = 'block';
        panierContenu.style.display = 'none';
        return;
    }

    panierVide.style.display = 'none';
    panierContenu.style.display = 'block';
    liste.innerHTML = '';

    let total = 0;

    for (let i = 0; i < panier.length; i++) {
        const item = panier[i];
        const sousTotal = item.prix * item.quantite;
        total += sousTotal;

        liste.innerHTML += '<tr>'
            + '<td><strong>' + item.nom + '</strong></td>'
            + '<td>' + item.prix.toFixed(2) + ' €</td>'
            + '<td>'
            + '<div style="display:flex;align-items:center;gap:10px;">'
            + '<button onclick="modifierQuantite(' + i + ', -1)" class="bouton-quantite">−</button>'
            + '<span style="font-weight:bold;min-width:30px;text-align:center;">' + item.quantite + '</span>'
            + '<button onclick="modifierQuantite(' + i + ', 1)" class="bouton-quantite">+</button>'
            + '</div>'
            + '</td>'
            + '<td><strong>' + sousTotal.toFixed(2) + ' €</strong></td>'
            + '<td>'
            + '<button onclick="retirerDuPanier(' + i + ')" class="bouton-supprimer"><i class="fas fa-trash"></i></button>'
            + '</td>'
            + '</tr>';
    }

    document.getElementById('total-panier').textContent = total.toFixed(2);
}

function modifierQuantite(index, delta) {
    panier[index].quantite += delta;

    if (panier[index].quantite <= 0) {
        panier.splice(index, 1);
    }

    sauvegarderPanier();
    afficherPanier();
}

function retirerDuPanier(index) {
    const confirmText = typeof i18n === 'function' ? i18n('cart.confirm.removeItem') : 'Retirer cet article du panier ?';
    if (!confirm(confirmText)) return;

    panier.splice(index, 1);
    sauvegarderPanier();
    afficherPanier();
}

function sauvegarderPanier() {
    localStorage.setItem('panier', JSON.stringify(panier));
}

function procederPaiement() {
    if (panier.length == 0) {
        const emptyCartText = typeof i18n === 'function' ? i18n('cart.alerts.emptyCart') : 'Votre panier est vide !';
        alert(emptyCartText);
        return;
    }

    const itemsAEnvoyer = [];
    for (let i = 0; i < panier.length; i++) {
        itemsAEnvoyer.push({
            name: panier[i].nom,
            price: panier[i].prix,
            quantity: panier[i].quantite
        });
    }

    console.log('items envoyes : ');
    console.log(itemsAEnvoyer);

    authFetch(window.API_BASE + '/api/create-checkout-session', {
        method: 'POST',
        body: JSON.stringify({ items: itemsAEnvoyer })
    })
        .then(function (res) {
            if (!res.ok) {
                throw new Error('Erreur paiement');
            }
            return res.json();
        })
        .then(function (data) {
            if (data.url) {
                window.location.href = data.url;
            } else {
                const paymentErrorText = typeof i18n === 'function' ? i18n('cart.alerts.paymentError') : 'Erreur lors du paiement';
                alert(paymentErrorText);
            }
        })
        .catch(function (err) {
            console.log('erreur paiement : ' + err);
            const serviceUnavailableText = typeof i18n === 'function' ? i18n('cart.alerts.serviceUnavailable') : 'Impossible de joindre le service de paiement.';
            alert(serviceUnavailableText);
        });
}
