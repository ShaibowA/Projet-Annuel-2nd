const configurationFirebase = {
    apiKey: "AIzaSyASSPMyfkVKQaJwDutex3KzTbCmGpXJ-L8",
    authDomain: "silverhappy-db02d.firebaseapp.com",
    databaseURL: "https://silver-happy-default-rtdb.europe-west1.firebasedatabase.app",    
    projectId: "silverhappy-db02d",
    storageBucket: "silverhappy-db02d.firebasestorage.app",
    messagingSenderId: "290622441532",
    appId: "1:290622441532:web:88efb2e19f62f98626db39"
};

if (firebase.apps.length === 0) {
    firebase.initializeApp(configurationFirebase);
}

const baseDeDonnees = firebase.database();
const adresseAPI = window.API_BASE + '/api';

let conversationActive = null;
let listeAdherents = [];
let listePrestataires = [];

document.addEventListener('DOMContentLoaded', function () {
    chargerDonnees();
});

function chargerDonnees() {
    baseDeDonnees.ref('conversations_adherents').on('value', function (snap) {
        listeAdherents = []; 
        snap.forEach(function (element) {
            let conversation = element.val();
            if (conversation.supprime_par_admin !== true) {
                conversation.cle = element.key;
                conversation.type = 'ADHERENT';
                listeAdherents.push(conversation);
            }
        });
        afficherListe();
    });

    baseDeDonnees.ref('conversations_prestataires').on('value', function (snap) {
        listePrestataires = [];
        snap.forEach(function (element) {
            let conversation = element.val();
            if (conversation.supprime_par_admin !== true) {
                conversation.cle = element.key;
                conversation.type = 'PRESTATAIRE';
                listePrestataires.push(conversation);
            }
        });
        afficherListe();
    });
}

function afficherListe(listeFiltree) {
    const boite = document.getElementById('bloc-liste');
    if (boite === null) return;
    
    let toutes = [];
    if (listeFiltree !== undefined) {
        toutes = listeFiltree;
    } else {
        toutes = listeAdherents.concat(listePrestataires);
    }
    
    toutes.sort(function (a, b) { return b.date - a.date; });
    document.getElementById('stat-total').textContent = toutes.length;

    if (toutes.length === 0) {
        boite.innerHTML = '<p class="text-center text-muted p-4">Aucun message</p>';
        return;
    }
    
    boite.innerHTML = '';
    for (let i = 0; i < toutes.length; i++) {
        let conv = toutes[i];
        let div = document.createElement('div');
        let estActif = (conversationActive === conv.cle);
        
        div.className = 'item-conversation';
        div.style.padding = '15px';
        div.style.cursor = 'pointer';
        div.style.borderBottom = '1px solid rgba(255,255,255,0.05)';
        if (estActif) div.style.backgroundColor = 'rgba(13, 110, 253, 0.2)';

        let couleurBadge = conv.type === 'ADHERENT' ? 'bg-primary' : 'bg-success';
        let nomAffiche = conv.nom_complet || 'Sans nom';
        let affichagePoubelle = estActif ? 'block' : 'none';

        div.innerHTML = `
            <div class="d-flex justify-content-between align-items-center mb-1">
                <span class="badge ${couleurBadge}" style="font-size:9px;">${conv.type}</span>
                <button onclick="event.stopPropagation(); supprimer('${conv.cle}', '${conv.type}')" style="display:${affichagePoubelle}; border:none; background:none; color:red;"><i class="fas fa-trash"></i></button>
            </div>
            <h4 style="font-size:15px; margin:0; color:white;">${nomAffiche}</h4>
            <p style="font-size:12px; margin:0; color:gray;" class="text-truncate">${conv.sujet}</p>
        `;
        
        div.onclick = function () { ouvrirChat(conv.cle, conv.sujet, conv.type); };
        boite.appendChild(div);
    }
}

function chargerListeDest() {
    let type = document.getElementById('type-dest').value;
    let selectDest = document.getElementById('liste-dest');
    selectDest.innerHTML = '<option value="">Chargement...</option>';
    selectDest.classList.remove('d-none');

    fetch(adresseAPI + "/" + type)
        .then(function (reponse) { return reponse.json(); })
        .then(function (donnees) {
            selectDest.innerHTML = ""; 
            if (donnees && donnees.length > 0) {
                for (let i = 0; i < donnees.length; i++) {
                    let u = donnees[i];
                    let nom = u.entreprise || (u.prenom + ' ' + u.nom);
                    let option = document.createElement('option');
                    option.value = u.id;
                    option.text = nom;
                    option.setAttribute('data-nom', nom);
                    selectDest.appendChild(option);
                }
            } else {
                selectDest.innerHTML = '<option value="">Aucun résultat</option>';
            }
        });
}

function envoyer() {
    let type = document.getElementById('type-dest').value;
    let sel = document.getElementById('liste-dest');
    let sujet = document.getElementById('sujet').value;
    let msg = document.getElementById('premier-message').value;

    if (!type || !sujet || !msg || sel.value === "") {
        alert("Veuillez remplir tous les champs !");
        return;
    }

    let id = String(sel.value);
    let nom = sel.options[sel.selectedIndex].getAttribute('data-nom');
    let dossier = (type === 'adherent') ? 'conversations_adherents' : 'conversations_prestataires';
    let dossierMsg = (type === 'adherent') ? 'messages_adherents' : 'messages_prestataires';

    let objetConv = { nom_complet: nom, sujet: sujet, date: Date.now() };
    if (type === 'adherent') objetConv.id_adherent = id; else objetConv.id_prestataire = id;

    let ref = baseDeDonnees.ref(dossier).push(objetConv);
    baseDeDonnees.ref(dossierMsg + '/' + ref.key).push({ contenu: msg, expediteur: 'admin', date: Date.now() });
    
    fermerModal();
    ouvrirChat(ref.key, sujet, type.toUpperCase());
}

function ouvrirChat(cle, sujet, type) {
    conversationActive = cle; 
    afficherListe(); 
    const zone = document.getElementById('zone-chat');
    
    zone.innerHTML = `
        <div class="chat-header-clean"><h5 class="text-white m-0">${sujet}</h5></div>
        <div id="box-messages" class="chat-messages" style="flex: 1; display: flex; flex-direction: column; gap: 10px;"></div>
        <div class="chat-input-container">
            <textarea id="message-input" placeholder="Réponse..."></textarea>
            <button class="btn-send" onclick="repondre('${type}')"><i class="bi bi-send-fill"></i></button>
        </div>`;

    let dossier = (type === 'ADHERENT') ? 'messages_adherents' : 'messages_prestataires';

    baseDeDonnees.ref(dossier + '/' + cle).on('value', function (snap) {
        const box = document.getElementById('box-messages'); 
        if (!box) return; 
        box.innerHTML = '';
        snap.forEach(function (m) {
            let d = m.val();
            let admin = (d.expediteur === 'admin');
            let classeBulle = admin ? 'bulle-droite' : 'bulle-gauche-sombre';
            let align = admin ? 'flex-end' : 'flex-start';

            let dateObj = new Date(d.date);
            let h = dateObj.getHours();
            if (h < 10) h = '0' + h;
            let min = dateObj.getMinutes();
            if (min < 10) min = '0' + min;
            let heureTxt = h + ':' + min;

            box.innerHTML += `
                <div style="align-self:${align}; max-width:75%; display:flex; flex-direction:column; margin-bottom:5px;">
                    <div class="bulle-message ${classeBulle}" style="margin-bottom:2px;">${d.contenu}</div>
                    <div style="font-size:10px; color:gray; align-self:${align};">${heureTxt}</div>
                </div>`;
        });
        box.scrollTop = box.scrollHeight;
    });
}

function repondre(type) {
    let champ = document.getElementById('message-input');
    let texte = champ.value.trim();
    if (texte === "") return;
    
    let dossierMsg = (type === 'ADHERENT') ? 'messages_adherents' : 'messages_prestataires';
    let dossierConv = (type === 'ADHERENT') ? 'conversations_adherents' : 'conversations_prestataires';
    
    baseDeDonnees.ref(dossierMsg + '/' + conversationActive).push({ contenu: texte, expediteur: 'admin', date: Date.now() });
    baseDeDonnees.ref(dossierConv + '/' + conversationActive).update({ date: Date.now(), supprime_par_admin: false });
    champ.value = '';
}

function rechercher(valeur) {
    let texte = valeur.toLowerCase();
    let toutes = listeAdherents.concat(listePrestataires);
    let filtrees = [];
    for (let i = 0; i < toutes.length; i++) {
        let n = toutes[i].nom_complet || "";
        let s = toutes[i].sujet || "";
        if (n.toLowerCase().includes(texte) || s.toLowerCase().includes(texte)) filtrees.push(toutes[i]);
    }
    afficherListe(filtrees);
}

function supprimer(cle, type) {
    if (!confirm("Masquer ?")) return;
    let dossier = (type === 'ADHERENT') ? 'conversations_adherents' : 'conversations_prestataires';
    baseDeDonnees.ref(dossier + '/' + cle).update({ supprime_par_admin: true });
    conversationActive = null;
    document.getElementById('zone-chat').innerHTML = '<p class="text-center p-5 text-muted">Sélectionnez une discussion</p>';
}

function ouvrirCompositeur() {
    document.getElementById('fond-modale').style.display = 'block';
    document.getElementById('fenetre-modale').style.display = 'flex';
}

function fermerModal() {
    document.getElementById('fond-modale').style.display = 'none';
    document.getElementById('fenetre-modale').style.display = 'none';
}