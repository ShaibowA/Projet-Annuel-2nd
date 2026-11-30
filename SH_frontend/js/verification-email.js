const API_URL = 'http://localhost:8080';

const urlParams = new URLSearchParams(window.location.search);
const userId = urlParams.get('user_id');
const email = urlParams.get('email');
const role = urlParams.get('role');

const messageErreur = document.getElementById('message-erreur');
const messageSucces = document.getElementById('message-succes');
const emailAffiche = document.getElementById('email-affiche');

if (!userId || !email || !role) {
    messageErreur.textContent = 'Paramètres manquants. Veuillez vous réinscrire.';
    messageErreur.style.display = 'block';
} else {
    emailAffiche.textContent = email;
    envoyerCodeInitial();
}

const inputs = document.querySelectorAll('.input-code');
inputs.forEach((input, index) => {
    input.addEventListener('input', (e) => {
        const value = e.target.value;
        if (value.match(/[^0-9]/)) {
            e.target.value = '';
            return;
        }
        if (value && index < inputs.length - 1) {
            inputs[index + 1].focus();
        }
    });

    input.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !e.target.value && index > 0) {
            inputs[index - 1].focus();
        }
    });
});

async function envoyerCodeInitial() {
    try {
        const response = await fetch(`${API_URL}/api/email/verification/envoyer`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                user_id: parseInt(userId),
                email: email,
                role: role
            })
        });

        if (!response.ok) {
            const data = await response.json();
            messageErreur.textContent = data.message || 'Erreur lors de l\'envoi du code';
            messageErreur.style.display = 'block';
        }
    } catch (error) {
        messageErreur.textContent = 'Erreur de connexion au serveur';
        messageErreur.style.display = 'block';
    }
}

document.getElementById('renvoyer-code').addEventListener('click', async () => {
    messageErreur.style.display = 'none';
    messageSucces.style.display = 'none';

    try {
        const response = await fetch(`${API_URL}/api/email/verification/envoyer`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                user_id: parseInt(userId),
                email: email,
                role: role
            })
        });

        const data = await response.json();

        if (response.ok) {
            messageSucces.textContent = 'Code renvoyé avec succès. Vérifiez votre email.';
            messageSucces.style.display = 'block';
        } else {
            messageErreur.textContent = data.message || 'Erreur lors du renvoi du code';
            messageErreur.style.display = 'block';
        }
    } catch (error) {
        messageErreur.textContent = 'Erreur de connexion au serveur';
        messageErreur.style.display = 'block';
    }
});

document.getElementById('form-verification').addEventListener('submit', async (e) => {
    e.preventDefault();

    messageErreur.style.display = 'none';
    messageSucces.style.display = 'none';

    let code = '';
    inputs.forEach(input => {
        code += input.value;
    });

    if (code.length !== 6) {
        messageErreur.textContent = 'Veuillez saisir un code à 6 chiffres';
        messageErreur.style.display = 'block';
        return;
    }

    try {
        const response = await fetch(`${API_URL}/api/email/verification/verifier`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                user_id: parseInt(userId),
                role: role,
                code: code
            })
        });

        const data = await response.json();

        if (response.ok) {
            messageSucces.textContent = 'Email vérifié avec succès ! Redirection...';
            messageSucces.style.display = 'block';

            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
        } else {
            messageErreur.textContent = data.message || 'Code invalide ou expiré';
            messageErreur.style.display = 'block';
            inputs.forEach(input => input.value = '');
            inputs[0].focus();
        }
    } catch (error) {
        messageErreur.textContent = 'Erreur de connexion au serveur';
        messageErreur.style.display = 'block';
    }
});
