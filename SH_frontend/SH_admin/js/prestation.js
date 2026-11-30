const API_URL = window.API_BASE;
const token = localStorage.getItem('token');

if (!token) {
    window.location.href = '../login.html';
}

function chargerPrestations() {
    fetch(API_URL + '/api/admin/prestations/status', {
        method: 'GET',
        headers: {
            'Authorization': 'Bearer ' + token
        }
    })
    .then(function(reponse) {
        return reponse.json();
    })
    .then(function(data) {
        const tbody = document.getElementById('tableau');
        tbody.innerHTML = '';
        
        let nbTotal = 0;

        if (data.en_cours && data.en_cours.length > 0) {
            data.en_cours.forEach(function(item) {
                creerLigneTableau(item, tbody);
                nbTotal++;
            });
        }

        if (data.a_venir && data.a_venir.length > 0) {
            data.a_venir.forEach(function(item) {
                creerLigneTableau(item, tbody);
                nbTotal++;
            });
        }

        if (data.passes && data.passes.length > 0) {
            data.passes.forEach(function(item) {
                creerLigneTableau(item, tbody);
                nbTotal++;
            });
        }

        document.getElementById('stat-total').textContent = nbTotal;
        document.getElementById('compteur').textContent = nbTotal + " prestation(s) affichée(s)";
    })
    .catch(function(erreur) {
        console.log(erreur);
    });
}

function creerLigneTableau(p, tbody) {
    const tr = document.createElement('tr');
    tr.style.borderBottom = "1px solid rgba(255,255,255,0.05)";
    
    const dDebut = new Date(p.date);
    const dFin = new Date(dDebut.getTime() + (p.duree * 60000));

    const jour = dDebut.getDate() < 10 ? '0' + dDebut.getDate() : dDebut.getDate();
    const mois = (dDebut.getMonth() + 1) < 10 ? '0' + (dDebut.getMonth() + 1) : (dDebut.getMonth() + 1);
    const annee = dDebut.getFullYear();

    const hDebut = dDebut.getHours() < 10 ? '0' + dDebut.getHours() : dDebut.getHours();
    const mDebut = dDebut.getMinutes() < 10 ? '0' + dDebut.getMinutes() : dDebut.getMinutes();

    const hFin = dFin.getHours() < 10 ? '0' + dFin.getHours() : dFin.getHours();
    const mFin = dFin.getMinutes() < 10 ? '0' + dFin.getMinutes() : dFin.getMinutes();

    const intervalleDate = jour + "/" + mois + "/" + annee + " de " + hDebut + ":" + mDebut + " à " + hFin + ":" + mFin;

    tr.innerHTML = 
        '<td style="padding: 15px 20px;">' +
            '<div style="color: #fff; font-weight: 600; font-size: 14px;">' + p.prestation + '</div>' +
            '<div style="font-size: 12px; color: #8a8d93;">S: ' + p.senior + ' | E: ' + p.expert + '</div>' +
        '</td>' +
        '<td style="color: #fff; font-size: 14px;">' + p.tarif + ' €</td>' +
        '<td style="color: #fff; font-size: 14px;">' +
            '<div>' + intervalleDate + '</div>' +
            '<div style="font-size: 10px; color: #8a8d93; text-transform: uppercase; font-weight: 700;">' + p.statut + '</div>' +
        '</td>' +
        '<td style="color: #8a8d93; font-size: 13px;"><i class="bi bi-geo-alt me-1"></i>' + p.lieu + '</td>' +
        '<td style="text-align: right; padding-right: 20px;">' +
            '<button class="btn btn-dark btn-sm" onclick="supprimerReservation(' + p.id + ')" style="background: rgba(255,255,255,0.05); border: none; color: #8a8d93; padding: 8px 12px;">' +
                '<i class="bi bi-trash"></i>' +
            '</button>' +
        '</td>';

    tbody.appendChild(tr);
}

function supprimerReservation(id) {
    if (confirm("Supprimer cette réservation ?")) {
        fetch(API_URL + '/api/reservation/' + id, {
            method: 'DELETE',
            headers: {
                'Authorization': 'Bearer ' + token
            }
        })
        .then(function(res) {
            if (res.ok) {
                chargerPrestations();
            } else {
                alert("Erreur lors de la suppression");
            }
        })
        .catch(function(err) {
            console.log(err);
        });
    }
}

chargerPrestations();