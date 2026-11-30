document.addEventListener('DOMContentLoaded', function () {
    checkAuth();

    const panier = JSON.parse(localStorage.getItem('panier') || '[]');
    const urlParams = new URLSearchParams(window.location.search);
    const sessionId = urlParams.get('session_id');

    console.log('session stripe : ' + sessionId);
    console.log(panier);

    if (panier.length > 0 && sessionId) {

        const itemsPourAPI = [];
        for (let i = 0; i < panier.length; i++) {
            itemsPourAPI.push({
                id: panier[i].id,
                nom: panier[i].nom,
                prix: panier[i].prix,
                quantite: panier[i].quantite
            });
        }

        authFetch(window.API_BASE + '/api/mes-commandes', {
            method: 'POST',
            body: JSON.stringify({
                items: itemsPourAPI,
                stripe_session_id: sessionId
            })
        }).then(function (res) {
            if (res.ok) {
                localStorage.removeItem('panier');
                console.log('commande enregistree !');
            } else {
                console.log('erreur enregistrement commande');
            }
        });

    } else {
        localStorage.removeItem('panier');
    }
});