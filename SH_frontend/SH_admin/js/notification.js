const API_URL = window.API_BASE;
let token = localStorage.getItem('token');

if (!token) {
    window.location.href = '../login.html';
}

async function chargerStats() {
    try {
        const response = await fetch(`${API_URL}/api/admin/notifications/stats`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Erreur chargement stats');
        }

        const stats = await response.json();

        document.getElementById('stat-total').textContent = stats.total || 0;
        document.getElementById('stat-seniors').textContent = stats.seniors || 0;
        document.getElementById('stat-prestas').textContent = stats.prestataires || 0;
        document.getElementById('stat-erreurs').textContent = stats.erreurs || 0;

    } catch (error) {
        console.error('Erreur:', error);
    }
}

async function chargerSeniors() {
    try {
        const response = await fetch(`${API_URL}/api/admin/notifications/seniors`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Erreur chargement seniors');
        }

        const seniors = await response.json();
        const select = document.getElementById('notif-senior-id');

        select.innerHTML = '<option value="">-- Sélectionnez un senior --</option>';

        seniors.forEach(senior => {
            const option = document.createElement('option');
            option.value = senior.id;
            option.textContent = `${senior.nom} ${senior.prenom} (${senior.email})`;
            select.appendChild(option);
        });

    } catch (error) {
        console.error('Erreur:', error);
        const select = document.getElementById('notif-senior-id');
        select.innerHTML = '<option value="">Erreur de chargement</option>';
    }
}

document.getElementById('notif-cible').addEventListener('change', function() {
    const blocSenior = document.getElementById('bloc-liste-seniors');
    if (this.value === 'UN_SENIOR') {
        blocSenior.style.display = 'block';
        chargerSeniors();
    } else {
        blocSenior.style.display = 'none';
    }
});

document.getElementById('form-notification').addEventListener('submit', async function(e) {
    e.preventDefault();

    const cible = document.getElementById('notif-cible').value;
    const titre = document.getElementById('notif-titre').value.trim();
    const message = document.getElementById('notif-message').value.trim();
    const seniorId = document.getElementById('notif-senior-id').value;

    if (!titre || !message) {
        alert('Veuillez remplir tous les champs');
        return;
    }

    if (cible === 'UN_SENIOR' && !seniorId) {
        alert('Veuillez sélectionner un senior');
        return;
    }

    const btnEnvoyer = document.getElementById('btn-envoyer');
    const textOriginal = btnEnvoyer.innerHTML;
    btnEnvoyer.disabled = true;
    btnEnvoyer.innerHTML = '<i class="bi bi-hourglass-split me-2"></i> Envoi en cours...';

    try {
        const body = {
            cible: cible,
            titre: titre,
            message: message
        };

        if (cible === 'UN_SENIOR') {
            body.senior_id = parseInt(seniorId);
        }

        const response = await fetch(`${API_URL}/api/admin/notifications/send`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(body)
        });

        const data = await response.json();

        if (response.ok) {
            alert(` ${data.message}\n${data.count} notification(s) envoyée(s)`);
            document.getElementById('form-notification').reset();
            document.getElementById('bloc-liste-seniors').style.display = 'none';
            chargerStats();
        } else {
            alert(`Erreur: ${data.message || 'Échec de l\'envoi'}`);
        }

    } catch (error) {
        console.error('Erreur:', error);
        alert('Erreur de connexion au serveur');
    } finally {
        btnEnvoyer.disabled = false;
        btnEnvoyer.innerHTML = textOriginal;
    }
});

chargerStats();
