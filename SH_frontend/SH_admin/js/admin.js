document.addEventListener('DOMContentLoaded', function() {
    chargerDerniersAdherents();
    chargerDerniersPrestataires();
    chargerProchainsEvenements();
});

function chargerDerniersAdherents() {
    authFetch(window.API_BASE + '/api/adherent')
    .then(function(res) { return res.json(); })
    .then(function(data) {
        let liste = data || [];
        let statTotal = document.getElementById('stat-adherent');
        if (statTotal) { statTotal.textContent = liste.length; }

        liste.sort(function(a, b) {
            let idA = a.id || 0;
            let idB = b.id || 0;
            return idB - idA;
        });

        let tbody = document.getElementById('tableau-adherents');
        let vide = document.getElementById('vide-adherents');
        let compteur = document.getElementById('compteur-adherents');

        let max = 3;
        if (liste.length < 3) { max = liste.length; }

        if (liste.length === 0) {
            if (vide) { vide.style.display = 'block'; }
            if (compteur) { compteur.textContent = '0 adhérent'; }
            if (tbody) { tbody.innerHTML = ''; }
            return;
        }

        if (vide) { vide.style.display = 'none'; }
        if (compteur) { compteur.textContent = '3 derniers sur ' + liste.length + ' adhérents au total'; }
        if (tbody) { tbody.innerHTML = ''; }

        for (let i = 0; i < max; i++) {
            let adh = liste[i];
            let nomComplet = adh.prenom + ' ' + adh.nom;
            let naissance = adh.date_naissance ? new Date(adh.date_naissance).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—';
            let inscription = adh.date_inscription ? new Date(adh.date_inscription).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—';

            tbody.innerHTML += `
                <tr>
                    <td>${adh.id}</td>
                    <td class="fw-bold">${nomComplet}</td>
                    <td>${adh.email}</td>
                    <td>${adh.telephone || '—'}</td>
                    <td>${adh.ville || '—'}</td>
                    <td>${naissance}</td>
                    <td>${inscription}</td>
                    <td><span class="badge bg-success">Actif</span></td>
                </tr>
            `;
        }
    })
    .catch(function() {
        let tbody = document.getElementById('tableau-adherents');
        if (tbody) { tbody.innerHTML = '<tr><td colspan="8" class="text-center text-danger py-3 small">Erreur de chargement</td></tr>'; }
    });
}

function chargerDerniersPrestataires() {
    authFetch(window.API_BASE + '/api/prestataire')
    .then(function(res) { return res.json(); })
    .then(function(data) {
        let liste = data || [];
        let statTotal = document.getElementById('stat-prestataire');
        if (statTotal) { statTotal.textContent = liste.length; }

        let attenteCompte = 0;
        for (let i = 0; i < liste.length; i++) {
            let p = liste[i];
            let sp = String(p.statut_profil || '').toLowerCase();
            let st = String(p.statut || '').toLowerCase();
            if (sp.includes('attente') || st.includes('attente') || sp.includes('inactif') || st.includes('inactif')) {
                attenteCompte++;
            }
        }
        let statAttente = document.getElementById('stat-reservations');
        if (statAttente) { statAttente.textContent = attenteCompte; }

        liste.sort(function(a, b) {
            let idA = a.id || 0;
            let idB = b.id || 0;
            return idB - idA;
        });

        let tbody = document.getElementById('tableau-prestataires');
        let vide = document.getElementById('vide-prestataires');
        let compteur = document.getElementById('compteur-prestataires');

        let max = 3;
        if (liste.length < 3) { max = liste.length; }

        if (liste.length === 0) {
            if (vide) { vide.style.display = 'block'; }
            if (compteur) { compteur.textContent = '0 prestataire'; }
            if (tbody) { tbody.innerHTML = ''; }
            return;
        }

        if (vide) { vide.style.display = 'none'; }
        if (compteur) { compteur.textContent = '3 derniers sur ' + liste.length + ' prestataires au total'; }
        if (tbody) { tbody.innerHTML = ''; }

        for (let i = 0; i < max; i++) {
            let presta = liste[i];
            let nomAffiche = presta.prenom + ' ' + presta.nom;
            let inscription = presta.date_inscription ? new Date(presta.date_inscription).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—';
            
            let sp = String(presta.statut_profil || '').toLowerCase();
            let st = String(presta.statut || '').toLowerCase();
            let estAttente = sp.includes('attente') || st.includes('attente') || sp.includes('inactif') || st.includes('inactif');
            
            let badge = '<span class="badge bg-success">Actif</span>';
            if (estAttente) {
                badge = '<span class="badge bg-warning text-dark">En attente</span>';
            }

            tbody.innerHTML += `
                <tr>
                    <td>${presta.id}</td>
                    <td class="fw-bold">${nomAffiche}</td>
                    <td>${presta.email}</td>
                    <td>${presta.type_service || '—'}</td>
                    <td>${presta.ville || '—'}</td>
                    <td>${inscription}</td>
                    <td>${badge}</td>
                </tr>
            `;
        }
    })
    .catch(function() {
        let tbody = document.getElementById('tableau-prestataires');
        if (tbody) { tbody.innerHTML = '<tr><td colspan="7" class="text-center text-danger py-3 small">Erreur de chargement</td></tr>'; }
    });
}

function chargerProchainsEvenements() {
    authFetch(window.API_BASE + '/api/evenement')
    .then(function(res) { return res.json(); })
    .then(function(data) {
        let liste = data || [];
        let maintenant = new Date();
        let evenementsAvenir = [];

        for (let i = 0; i < liste.length; i++) {
            let evt = liste[i];
            if (evt.date_debut) {
                let dateEvt = new Date(evt.date_debut);
                if (dateEvt > maintenant) {
                    evenementsAvenir.push(evt);
                }
            }
        }

        let statAvenir = document.getElementById('stat-evenements-avenir');
        if (statAvenir) { statAvenir.textContent = evenementsAvenir.length; }

        evenementsAvenir.sort(function(a, b) {
            return new Date(a.date_debut) - new Date(b.date_debut);
        });

        let tbody = document.getElementById('tableau-evenements');
        let vide = document.getElementById('vide-evenements');
        let compteur = document.getElementById('compteur-evenements');

        let max = 3;
        if (evenementsAvenir.length < 3) { max = evenementsAvenir.length; }

        if (evenementsAvenir.length === 0) {
            if (vide) { vide.style.display = 'block'; }
            if (compteur) { compteur.textContent = '0 événement à venir'; }
            if (tbody) { tbody.innerHTML = ''; }
            return;
        }

        if (vide) { vide.style.display = 'none'; }
        if (compteur) { compteur.textContent = '3 prochains sur ' + evenementsAvenir.length + ' événements à venir'; }
        if (tbody) { tbody.innerHTML = ''; }

        for (let i = 0; i < max; i++) {
            let evt = evenementsAvenir[i];
            
            let debut = evt.date_debut ? new Date(evt.date_debut).toLocaleString('fr-FR', {
                day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
            }) : '—';

            let fin = evt.date_fin ? new Date(evt.date_fin).toLocaleString('fr-FR', {
                day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
            }) : '—';

            let prix = 'Gratuit';
            if (evt.prix > 0) { prix = evt.prix + ' €'; }

            tbody.innerHTML += `
                <tr>
                    <td class="fw-bold">${evt.titre}</td>
                    <td>${debut}</td>
                    <td>${fin}</td>
                    <td>${prix}</td>
                    <td>${evt.nb_places || '—'}</td>
                    <td><span class="badge bg-success">À venir</span></td>
                </tr>
            `;
        }
    })
    .catch(function() {
        let statAvenir = document.getElementById('stat-evenements-avenir');
        if (statAvenir && statAvenir.textContent === '—') { statAvenir.textContent = '0'; }
        let tbody = document.getElementById('tableau-evenements');
        if (tbody) { tbody.innerHTML = '<tr><td colspan="6" class="text-center text-danger py-3 small">Erreur de chargement</td></tr>'; }
    });
}