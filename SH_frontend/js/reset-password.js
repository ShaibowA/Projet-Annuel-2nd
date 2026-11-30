const API_URL = 'http://localhost:8080';

const urlParams = new URLSearchParams(window.location.search);
const token = urlParams.get('token');
const role = urlParams.get('role');

const messageVerification = document.getElementById('message-verification');
const messageErreurToken = document.getElementById('message-erreur-token');
const form = document.getElementById('form-nouveau-password');

if (!token || !role) {
    messageErreurToken.textContent = 'Lien invalide. Veuillez demander un nouveau lien de réinitialisation.';
    messageErreurToken.style.display = 'block';
} else {
    verifierToken();
}

async function verifierToken() {
    messageVerification.style.display = 'block';

    try {
        const response = await fetch(`${API_URL}/api/password/reset/verifier-token?token=${token}&role=${role}`);

        if (response.ok) {
            messageVerification.style.display = 'none';
            form.style.display = 'block';
        } else {
            const data = await response.json();
            messageVerification.style.display = 'none';
            messageErreurToken.textContent = data.message || 'Ce lien est invalide ou a expiré.';
            messageErreurToken.style.display = 'block';
        }
    } catch (error) {
        messageVerification.style.display = 'none';
        messageErreurToken.textContent = 'Erreur de connexion au serveur';
        messageErreurToken.style.display = 'block';
    }
}

document.getElementById('form-nouveau-password').addEventListener('submit', async (e) => {
    e.preventDefault();

    const nouveauPassword = document.getElementById('nouveau-password').value;
    const confirmationPassword = document.getElementById('confirmation-password').value;
    const messageErreur = document.getElementById('message-erreur');
    const messageSucces = document.getElementById('message-succes');

    messageErreur.style.display = 'none';
    messageSucces.style.display = 'none';

    if (nouveauPassword !== confirmationPassword) {
        messageErreur.textContent = 'Les mots de passe ne correspondent pas';
        messageErreur.style.display = 'block';
        return;
    }

    if (nouveauPassword.length < 6) {
        messageErreur.textContent = 'Le mot de passe doit contenir au moins 6 caractères';
        messageErreur.style.display = 'block';
        return;
    }

    try {
        const response = await fetch(`${API_URL}/api/password/reset/valider`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                token: token,
                role: role,
                nouveau_password: nouveauPassword
            })
        });

        const data = await response.json();

        if (response.ok) {
            messageSucces.textContent = 'Mot de passe réinitialisé avec succès. Redirection...';
            messageSucces.style.display = 'block';
            form.style.display = 'none';

            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
        } else {
            messageErreur.textContent = data.message || 'Erreur lors de la réinitialisation';
            messageErreur.style.display = 'block';
        }
    } catch (error) {
        messageErreur.textContent = 'Erreur de connexion au serveur';
        messageErreur.style.display = 'block';
    }
});
