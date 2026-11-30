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
const adresseAPI = 'http://localhost:8080/api';

let monIdRaw = localStorage.getItem('userId') || "1";
const monId = String(monIdRaw);

let monNomAppareil = "Prestataire #" + monId;
let identifiantConversationActuelle = null;
let convsAdmin = [];
let convsP2P = [];

document.addEventListener('DOMContentLoaded', function() {
    recupererMonNom();
    chargerConversationsPresta();
    afficherEcranVide();
});

function recupererMonNom() {
    fetch(adresseAPI + "/prestataire")
        .then(function(r) { return r.json(); })
        .then(function(donnees) {
            for (let i = 0; i < donnees.length; i++) {
                if (String(donnees[i].id) === monId) {
                    monNomAppareil = donnees[i].entreprise || (donnees[i].prenom + " " + donnees[i].nom);
                }
            }
        });
}

function afficherEcranVide() {
    const zone = document.getElementById('zone-chat');
    zone.innerHTML = `<div class="h-100 d-flex flex-column align-items-center justify-content-center text-muted" style="height:400px;"><p></p></div>`;
}

function actualiserAffichage() {
    const boite = document.getElementById('liste-conversations');
    if (!boite) return;
    let toutes = convsAdmin.concat(convsP2P);
    toutes.sort(function(a, b) { return b.date - a.date; });

    if (toutes.length === 0) {
        boite.innerHTML = '<p class="text-center text-muted p-4"></p>';
        return;
    }

    boite.innerHTML = '';
    for (let i = 0; i < toutes.length; i++) {
        let c = toutes[i];
        const div = document.createElement('div');
        let actif = (identifiantConversationActuelle === c.cle);

        div.className = 'item-conversation';
        div.style.padding = '15px';
        div.style.cursor = 'pointer';
        div.style.borderBottom = '1px solid #eee';
        div.style.backgroundColor = actif ? '#e3f2fd' : 'transparent';

        div.innerHTML = `
            <div class="d-flex justify-content-between align-items-start mb-1">
                <span class="badge ${c.dest === 'ADMIN' ? 'bg-danger' : 'bg-success'}" style="font-size:9px;">${c.dest}</span>
                <button onclick="event.stopPropagation(); supprimerConversation('${c.cle}', '${c.dest}')" style="background:none; border:none; color:#dc3545; opacity:${actif ? '1' : '0'};"><i class="fas fa-trash"></i></button>
            </div>
            <h4 class="mb-1 text-dark" style="font-size:15px; font-weight:600;">${c.nom}</h4>
            <p class="mb-0 text-truncate text-muted" style="font-size:12px;">${c.sujet}</p>`;

        div.onclick = function() { ouvrirConversation(c.cle, c.sujet, c.dest); };
        boite.appendChild(div);
    }
}

function chargerConversationsPresta() {
    baseDeDonnees.ref('conversations_prestataires').on('value', function(snap) {
        convsAdmin = [];
        snap.forEach(function(s) {
            let c = s.val();
            if (String(c.id_prestataire) === monId && c.supprime_par_prestataire !== true) {
                c.cle = s.key; c.dest = 'ADMIN'; c.nom = "Support Silver Happy"; convsAdmin.push(c);
            }
        });
        actualiserAffichage();
    });

    baseDeDonnees.ref('conversations_p2p').on('value', function(snap) {
        convsP2P = [];
        snap.forEach(function(s) {
            let c = s.val();
            if (String(c.id_prestataire) === monId && c.supprime_par_prestataire !== true) {
                c.cle = s.key; c.dest = 'SENIOR'; c.nom = c.nom_adherent || "Client"; convsP2P.push(c);
            }
        });
        actualiserAffichage();
    });
}

function ouvrirModal() {
    document.getElementById('overlay').style.display = 'block';
    const m = document.createElement('div');
    m.id = 'modal-outlook';
    m.style.cssText = 'display:flex; flex-direction:column; position:fixed; top:50%; left:50%; transform:translate(-50%, -50%); width:700px; max-width:95%; background:white; z-index:1000; border-radius:4px; box-shadow: 0 8px 30px rgba(0,0,0,0.2); overflow:hidden;';
    m.innerHTML = `
        <div style="background-color:#f3f2f1; padding:12px 20px; display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e1dfdd;">
            <button onclick="envoyerNouveauMessage()" style="background:#0f6cbd; color:white; border:none; padding:6px 16px; border-radius:4px; font-weight:600;">Envoyer</button>
            <i class="fas fa-times" style="cursor:pointer;" onclick="fermerModal()"></i>
        </div>
        <div style="padding:20px 30px; display:flex; flex-direction:column; gap:15px;">
            <select id="outlook-type" onchange="chargerListeClients(this.value)"><option value="" disabled selected>À...</option><option value="admin">Support</option><option value="senior">Client</option></select>
            <select id="outlook-liste" class="d-none"></select>
            <input type="text" id="outlook-sujet" placeholder="Objet">
            <textarea id="outlook-message" placeholder="Message..." style="height:200px; resize:none;"></textarea>
        </div>`;
    document.body.appendChild(m);
}

function fermerModal() {
    let m = document.getElementById('modal-outlook'); if (m) m.remove();
    document.getElementById('overlay').style.display = 'none';
}

function chargerListeClients(v) {
    let l = document.getElementById('outlook-liste');
    if (v === 'senior') {
        fetch(adresseAPI + "/adherent").then(function(r) { return r.json(); }).then(function(d) {
            let h = '';
            for (let i = 0; i < d.length; i++) h += `<option value="${d[i].id}" data-nom="${d[i].prenom} ${d[i].nom}">${d[i].prenom} ${d[i].nom}</option>`;
            l.innerHTML = h; l.classList.remove('d-none');
        });
    } else l.classList.add('d-none');
}

function envoyerNouveauMessage() {
    let type = document.getElementById('outlook-type').value;
    let sujet = document.getElementById('outlook-sujet').value.trim();
    let msg = document.getElementById('outlook-message').value.trim();
    let sel = document.getElementById('outlook-liste');
    if (!type || !sujet || !msg) return alert("Remplissez tout !");

    let key = null;
    if (type === 'admin') {
        let ref = baseDeDonnees.ref('conversations_prestataires').push({ id_prestataire: monId, nom_complet: monNomAppareil, sujet: sujet, date: Date.now() });
        baseDeDonnees.ref('messages_prestataires/' + ref.key).push({ contenu: msg, expediteur: 'user', date: Date.now() });
        key = ref.key;
    } else {
        let ref = baseDeDonnees.ref('conversations_p2p').push({ id_prestataire: monId, id_adherent: String(sel.value), nom_adherent: sel.options[sel.selectedIndex].dataset.nom, nom_prestataire: monNomAppareil, sujet: sujet, date: Date.now() });
        baseDeDonnees.ref('messages_p2p/' + ref.key).push({ contenu: msg, expediteur: 'prestataire', date: Date.now() });
        key = ref.key;
    }
    fermerModal(); ouvrirConversation(key, sujet, type === 'admin' ? 'ADMIN' : 'SENIOR');
}

function supprimerConversation(cle, type) {
    if (!confirm("Supprimer ?")) return;
    let dossier = (type === 'ADMIN') ? 'conversations_prestataires' : 'conversations_p2p';
    baseDeDonnees.ref(dossier + '/' + cle).update({ supprime_par_prestataire: true }).then(function() {
        identifiantConversationActuelle = null; afficherEcranVide();
    });
}

function ouvrirConversation(cle, sujet, type) {
    identifiantConversationActuelle = cle; actualiserAffichage();
    const zone = document.getElementById('zone-chat');
    zone.style.display = "flex"; zone.style.flexDirection = "column"; zone.style.height = "600px"; zone.style.background = "white";

    zone.innerHTML = `
        <div style="padding:15px; border-bottom:1px solid #eee; flex-shrink:0;"><h3 style="margin:0; font-size:18px;">${sujet}</h3></div>
        <div id="messages-box" style="flex:1; overflow-y:auto; padding:20px; display:flex; flex-direction:column; gap:10px; background:#f9f9f9;"></div>
        <div style="padding:15px; border-top:1px solid #eee; display:flex; gap:10px; background:white; flex-shrink:0;">
            <textarea id="reply-text" style="flex:1; height:50px; padding:10px; border:1px solid #ccc; border-radius:5px; resize:none;" placeholder="Réponse..."></textarea>
            <button onclick="repondreDirectPresta('${type}')" style="background:#0d6efd; color:white; border:none; border-radius:5px; padding:0 20px; font-weight:bold;">Envoyer</button>
        </div>`;

    let dossier = (type === 'ADMIN') ? 'messages_prestataires' : 'messages_p2p';
    baseDeDonnees.ref(dossier + '/' + cle).on('value', function(snap) {
        const box = document.getElementById('messages-box'); if (!box) return; box.innerHTML = '';
        snap.forEach(function(m) {
            let v = m.val();
            let moi = (v.expediteur === 'user' || v.expediteur === 'prestataire');
            let align = moi ? "flex-end" : "flex-start";
            let bg = moi ? "#0d6efd" : "#e9e9e9";
            let txt = moi ? "white" : "black";

            let d = new Date(v.date);
            let h = d.getHours(); if (h < 10) h = '0' + h;
            let min = d.getMinutes(); if (min < 10) min = '0' + min;
            let heure = h + ':' + min;

            box.innerHTML += `
                <div style="align-self:${align}; max-width:70%; display:flex; flex-direction:column; margin-bottom:5px;">
                    <div style="background:${bg}; color:${txt}; padding:10px 15px; border-radius:${moi ? '15px 15px 0 15px' : '15px 15px 15px 0'};">
                        ${v.contenu}
                    </div>
                    <div style="font-size:10px; color:#999; margin-top:3px; align-self:${align};">${heure}</div>
                </div>`;
        });
        box.scrollTop = box.scrollHeight;
    });
}

function repondreDirectPresta(type) {
    let txt = document.getElementById('reply-text').value.trim(); if (!txt) return;
    let dossierMsg = (type === 'ADMIN') ? 'messages_prestataires' : 'messages_p2p';
    let dossierConv = (type === 'ADMIN') ? 'conversations_prestataires' : 'conversations_p2p';
    let exp = (type === 'ADMIN') ? 'user' : 'prestataire';
    baseDeDonnees.ref(dossierMsg + '/' + identifiantConversationActuelle).push({ contenu: txt, expediteur: exp, date: Date.now() });
    baseDeDonnees.ref(dossierConv + '/' + identifiantConversationActuelle).update({ date: Date.now(), supprime_par_prestataire: false, supprime_par_adherent: false });
    document.getElementById('reply-text').value = '';
}