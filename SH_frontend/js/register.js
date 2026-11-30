const API = window.API_BASE + '/api';



const boutonsToggle = document.querySelectorAll('.option-toggle');
  const formulaireSenior = document.getElementById('form-senior');
  const formulairePrestataire = document.getElementById('form-prestataire');

  boutonsToggle.forEach(function(bouton) {
      bouton.addEventListener('click', function() {
          const type = this.getAttribute('data-type');

          boutonsToggle.forEach(b => b.classList.remove('active'));

          this.classList.add('active');

          if (type === 'senior') {
              formulaireSenior.classList.add('active');
              formulairePrestataire.classList.remove('active');
          } else {
              formulairePrestataire.classList.add('active');
              formulaireSenior.classList.remove('active');
          }
      });
  });



document.getElementById('form-senior').addEventListener('submit', async function(e) {
    e.preventDefault();

    const password = document.getElementById('senior-password').value;
    const confirm = document.getElementById('senior-password-confirm').value;

    if (password !== confirm) {
        alert('Les mots de passe ne correspondent pas !');
        return;
    }

    const data = {
        nom:              document.getElementById('senior-nom').value,
        prenom:           document.getElementById('senior-prenom').value,
        email:            document.getElementById('senior-email').value,
        password:         password,
        password_confirm: confirm,
        telephone:        document.getElementById('senior-telephone').value,
        date_naissance:   document.getElementById('senior-date-naissance').value,
        adresse:          document.getElementById('senior-adresse').value,
        ville:            document.getElementById('senior-ville').value,
        code_postal:      document.getElementById('senior-code-postal').value
    };

    const res = await fetch(API + '/adherentr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    if (res.ok) {
        const responseData = await res.json();
        window.location.href = `verification-email.html?user_id=${responseData.user_id}&email=${encodeURIComponent(responseData.email)}&role=${responseData.role}`;
    } else {
        const errorData = await res.json();

        if (errorData.email_verifie === false && errorData.user_id && errorData.role) {
            alert(errorData.error || 'Votre compte existe déjà. Redirection vers la vérification...');
            setTimeout(() => {
                window.location.href = `verification-email.html?user_id=${errorData.user_id}&email=${encodeURIComponent(errorData.email)}&role=${errorData.role}`;
            }, 2000);
        } else {
            alert(errorData.error || 'Erreur lors de l\'inscription');
        }
    }
});

document.getElementById('form-prestataire').addEventListener('submit', async function(e) {
    e.preventDefault();

    const password = document.getElementById('presta-password').value;
    const confirm = document.getElementById('presta-password-confirm').value;

    if (password !== confirm) {
        alert('Les mots de passe ne correspondent pas !');
        return;
    }

    const servicesCheckboxes = document.querySelectorAll('input[name="type_service"]:checked');
    const servicesSelectionnes = [];
    for (let i = 0; i < servicesCheckboxes.length; i++) {
        servicesSelectionnes.push(servicesCheckboxes[i].value);
    }

    if (servicesSelectionnes.length === 0) {
        alert('Veuillez sélectionner au moins un type de service');
        return;
    }

    const data = {
      nom:              document.getElementById('presta-nom').value,
      prenom:           document.getElementById('presta-prenom').value,
      email:            document.getElementById('presta-email').value,
      telephone:        document.getElementById('presta-telephone').value,
      entreprise:       document.getElementById('presta-entreprise').value,
      siret:            document.getElementById('presta-siret').value,
      type_service:     servicesSelectionnes.join(','),
      adresse:          document.getElementById('presta-adresse').value,
      ville:            document.getElementById('presta-ville').value,
      code_postal:      document.getElementById('presta-code-postal').value,
      description:      document.getElementById('presta-description').value,
      password:         password,
      password_confirm: confirm
    };

    const res = await fetch(API + '/prestatairereg', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    if (res.ok) {
        const responseData = await res.json();
        window.location.href = `verification-email.html?user_id=${responseData.user_id}&email=${encodeURIComponent(responseData.email)}&role=${responseData.role}`;
    } else {
        const errorData = await res.json();

        if (errorData.email_verifie === false && errorData.user_id && errorData.role) {
            alert(errorData.error || 'Votre compte existe déjà. Redirection vers la vérification...');
            setTimeout(() => {
                window.location.href = `verification-email.html?user_id=${errorData.user_id}&email=${encodeURIComponent(errorData.email)}&role=${errorData.role}`;
            }, 2000);
        } else {
            alert(errorData.error || 'Erreur lors de l\'inscription');
        }
    }
});