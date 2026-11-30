const API_URL = 'http://localhost:8080';

document.getElementById('form-reset').addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value.trim();
    const role = document.getElementById('role').value;
    const messageErreur = document.getElementById('message-erreur');
    const messageSucces = document.getElementById('message-succes');

    messageErreur.style.display = 'none';
    messageSucces.style.display = 'none';

    if (!email || !role) {
        messageErreur.textContent = 'Veuillez remplir tous les champs';
        messageErreur.style.display = 'block';
        return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        messageErreur.textContent = 'Veuillez entrer une adresse email valide';
        messageErreur.style.display = 'block';
        return;
    }

    try {
        const response = await fetch(`${API_URL}/api/password/reset/demander`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, role })
        });

        if (response.ok) {
            const data = await response.json();
            messageSucces.textContent = data.message || 'Un email de réinitialisation a été envoyé. Vérifiez votre boîte de réception.';
            messageSucces.style.display = 'block';
            document.getElementById('form-reset').reset();
        } else {
            const data = await response.json();
            messageErreur.textContent = data.message || 'Erreur lors de l\'envoi';
            messageErreur.style.display = 'block';
        }
    } catch (error) {
        messageErreur.textContent = 'Erreur de connexion au serveur';
        messageErreur.style.display = 'block';
    }
});
