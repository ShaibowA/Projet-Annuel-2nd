const API = window.API_BASE + '/api/prestataire';
let listeDesPrestataires = [];
let modalPrestataire;
let modalDetail;
let prestataireDetailActuel = null;

document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    modalPrestataire = new bootstrap.Modal(document.getElementById('modalPrestataire'));
    modalDetail = new bootstrap.Modal(document.getElementById('modalDetail'));

    const champRecherche = document.getElementById('recherche');
    champRecherche.addEventListener('input', function() {
        const texteCherche = champRecherche.value.toLowerCase();
        const resultatsFiltres = [];

        for (let i = 0; i < listeDesPrestataires.length; i++) {
            const prestataire = listeDesPrestataires[i];
            if (prestataire.nom.toLowerCase().includes(texteCherche) ||
                prestataire.prenom.toLowerCase().includes(texteCherche) ||
                prestataire.email.toLowerCase().includes(texteCherche)) {
                resultatsFiltres.push(prestataire);
            }
        }
        afficher(resultatsFiltres);
    });

    charger();
});

function charger() {
    authFetch(window.API_BASE + '/api/admin/prestataires')
        .then(function(reponse) {
            if (!reponse.ok) {
                if (reponse.status === 403) {
                    throw new Error('Accès interdit. Veuillez vous reconnecter.');
                } else if (reponse.status === 401) {
                    throw new Error('Non authentifié. Veuillez vous reconnecter.');
                }
                throw new Error('Erreur lors du chargement');
            }
            return reponse.json();
        })
        .then(function(donnees) {
            listeDesPrestataires = donnees || [];
            afficher(listeDesPrestataires);
            document.getElementById('stat-total').textContent = listeDesPrestataires.length;
        })
        .catch(function(err) {
            console.error(err);
            alert(err.message || 'Erreur lors du chargement des prestataires');
        });
}

function afficher(listeAffichage) {
    const tbody = document.getElementById('tableau');
    const messageVide = document.getElementById('vide');

    document.getElementById('compteur').textContent = listeAffichage.length + ' prestataire(s)';

    if (listeAffichage.length === 0) {
        tbody.innerHTML = '';
        messageVide.style.display = 'block';
        return;
    }

    messageVide.style.display = 'none';
    tbody.innerHTML = '';

    for (let i = 0; i < listeAffichage.length; i++) {
        const prestataire = listeAffichage[i];

        const dateAffichee = (prestataire.date_inscription && prestataire.date_inscription !== '')
            ? new Date(prestataire.date_inscription).toLocaleDateString('fr-FR')
            : '—';

        const estActif = prestataire.actif === undefined || prestataire.actif === true;
        const statutBadge = prestataire.statut_profil === 'valide' ? 'success' :
                           prestataire.statut_profil === 'refuse' ? 'danger' : 'warning';

        tbody.innerHTML += `
            <tr>
                <td>${prestataire.id}</td>
                <td>${prestataire.prenom} ${prestataire.nom}</td>
                <td>${prestataire.email}</td>
                <td>${prestataire.telephone || '—'}</td>
                <td>${dateAffichee}</td>
                <td><span class="badge bg-${statutBadge}">${prestataire.statut_profil || 'en_attente'}</span>
                    ${!estActif ? '<span class="badge bg-dark ms-1">Banni</span>' : ''}</td>
                <td>
                    <div class="d-flex gap-2 flex-wrap">
                        <button class="btn btn-sm btn-primary" onclick="voirDetail(${prestataire.id})">
                            <i class="bi bi-eye"></i> Voir détails</button>
                        ${estActif
                            ? `<button class="btn btn-sm btn-warning" onclick="bannir(${prestataire.id})">
                                <i class="bi bi-ban"></i> Bannir</button>`
                            : `<button class="btn btn-sm btn-info" onclick="debannir(${prestataire.id})">
                                <i class="bi bi-check2"></i> Débannir</button>`}
                        <button class="btn btn-sm btn-danger" onclick="supprimer(${prestataire.id})">
                            <i class="bi bi-trash"></i></button>
                    </div>
                </td>
            </tr>
        `;
    }
}

function ouvrirModal() {
    document.getElementById('modalTitre').textContent = 'Nouveau prestataire';
    document.getElementById('prestataire-id').value = '';
    document.getElementById('prestataire-prenom').value = '';
    document.getElementById('prestataire-nom').value = '';
    document.getElementById('prestataire-email').value = '';
    document.getElementById('prestataire-password').value = '';
    document.getElementById('prestataire-telephone').value = '';
    modalPrestataire.show();
}

function ouvrirModification(id) {
    const prestataireTrouve = listeDesPrestataires.find(function(element) {
        return String(element.id) === String(id);
    });

    if (!prestataireTrouve) return;

    document.getElementById('modalTitre').textContent = "Modifier le prestataire";
    document.getElementById('prestataire-id').value = prestataireTrouve.id;
    document.getElementById('prestataire-prenom').value = prestataireTrouve.prenom || '';
    document.getElementById('prestataire-nom').value = prestataireTrouve.nom || '';
    document.getElementById('prestataire-email').value = prestataireTrouve.email || '';
    document.getElementById('prestataire-password').value = '';
    document.getElementById('prestataire-telephone').value = prestataireTrouve.telephone || '';
    modalPrestataire.show();
}

function sauvegarder() {
    const id = document.getElementById('prestataire-id').value;

    if (document.getElementById('prestataire-prenom').value === '') { alert('Le prénom est obligatoire !'); return; }
    if (document.getElementById('prestataire-nom').value === '')    { alert('Le nom est obligatoire !'); return; }
    if (document.getElementById('prestataire-email').value === '')  { alert("L'email est obligatoire !"); return; }

    const donneesFormulaire = {
        prenom:    document.getElementById('prestataire-prenom').value,
        nom:       document.getElementById('prestataire-nom').value,
        email:     document.getElementById('prestataire-email').value,
        password:  document.getElementById('prestataire-password').value,
        telephone: document.getElementById('prestataire-telephone').value
    };

    if (id !== '') {
        authFetch(API + '/' + id, {
            method: 'PUT',
            body: JSON.stringify(donneesFormulaire)
        }).then(function(res) {
            if (!res.ok) {
                throw new Error('Erreur lors de la modification');
            }
            modalPrestataire.hide();
            charger();
        }).catch(function(err) {
            console.error(err);
            alert(err.message || 'Erreur lors de la sauvegarde');
        });
    } else {
        authFetch(API, {
            method: 'POST',
            body: JSON.stringify(donneesFormulaire)
        }).then(function(res) {
            if (!res.ok) {
                throw new Error('Erreur lors de la création');
            }
            modalPrestataire.hide();
            charger();
        }).catch(function(err) {
            console.error(err);
            alert(err.message || 'Erreur lors de la sauvegarde');
        });
    }
}

function supprimer(id) {
    if (confirm('Supprimer ce prestataire ?')) {
        authFetch(API + '/' + id, { method: 'DELETE' })
            .then(function(res) {
                if (!res.ok) {
                    return res.json().then(function(data) {
                        const messageErreur = data.error || 'Erreur lors de la suppression';
                        alert(messageErreur);
                        return Promise.reject();
                    }).catch(function(err) {
                        if (err) {
                            alert('Erreur lors de la suppression');
                        }
                        return Promise.reject();
                    });
                }
                return res.json();
            })
            .then(function() {
                charger();
            })
            .catch(function() {
            });
    }
}

function valider(id) {
    authFetch(window.API_BASE + '/api/admin/prestataires/' + id, {
        method: 'PUT',
        body: JSON.stringify({ statut: 'valide' })
    }).then(function(res) {
        if (!res.ok) {
            throw new Error('Erreur lors de la validation');
        }
        charger();
        if (prestataireDetailActuel && prestataireDetailActuel.prestataire.id === id) {
            voirDetail(id);
        }
    }).catch(function(err) {
        console.error(err);
        alert(err.message || 'Erreur lors de la validation');
    });
}

function refuser(id) {
    if (confirm('Refuser ce prestataire ?')) {
        authFetch(window.API_BASE + '/api/admin/prestataires/' + id, {
            method: 'PUT',
            body: JSON.stringify({ statut: 'refuse' })
        }).then(function(res) {
            if (!res.ok) {
                throw new Error('Erreur lors du refus');
            }
            charger();
            if (prestataireDetailActuel && prestataireDetailActuel.prestataire.id === id) {
                voirDetail(id);
            }
        }).catch(function(err) {
            console.error(err);
            alert(err.message || 'Erreur lors du refus');
        });
    }
}

function bannir(id) {
    if (confirm('Bannir ce prestataire ?')) {
        authFetch(window.API_BASE + '/api/admin/users/bannir', {
            method: 'PUT',
            body: JSON.stringify({ id: id, type: 'prestataire', action: 'bannir' })
        }).then(function(res) {
            if (!res.ok) {
                throw new Error('Erreur lors du bannissement');
            }
            charger();
        }).catch(function(err) {
            console.error(err);
            alert(err.message || 'Erreur lors du bannissement');
        });
    }
}

function debannir(id) {
    authFetch(window.API_BASE + '/api/admin/users/bannir', {
        method: 'PUT',
        body: JSON.stringify({ id: id, type: 'prestataire', action: 'debannir' })
    }).then(function(res) {
        if (!res.ok) {
            throw new Error('Erreur lors du débannissement');
        }
        charger();
    }).catch(function(err) {
        console.error(err);
        alert(err.message || 'Erreur lors du débannissement');
    });
}

function voirDetail(id) {
    authFetch(window.API_BASE + '/api/admin/prestataire/detail/' + id)
        .then(function(res) {
            if (!res.ok) {
                if (res.status === 403) {
                    throw new Error('Accès interdit. Veuillez vous reconnecter.');
                } else if (res.status === 401) {
                    throw new Error('Non authentifié. Veuillez vous reconnecter.');
                } else if (res.status === 404) {
                    throw new Error('Prestataire non trouvé');
                }
                throw new Error('Erreur lors du chargement');
            }
            return res.json();
        })
        .then(function(detail) {
            prestataireDetailActuel = detail;
            afficherDetail(detail);
            modalDetail.show();
        })
        .catch(function(err) {
            console.error(err);
            alert(err.message || 'Erreur lors du chargement des détails');
        });
}

function afficherDetail(detail) {
    const presta = detail.prestataire;
    const prestations = detail.prestations || [];
    const demandes = detail.demandes || [];
    const documents = detail.documents || [];

    document.getElementById('detail-nom').textContent = presta.prenom + ' ' + presta.nom;
    document.getElementById('detail-email').textContent = presta.email;
    document.getElementById('detail-telephone').textContent = presta.telephone || '—';
    document.getElementById('detail-siret').textContent = presta.siret || '—';

    let htmlTypesServices = '';
    if (presta.type_service) {
        const services = presta.type_service.split(',');
        const labelServices = {
            'aide-domicile': 'Aide à domicile',
            'soins': 'Soins médicaux',
            'bricolage': 'Bricolage',
            'jardinage': 'Jardinage',
            'transport': 'Transport',
            'autre': 'Autre'
        };
        for (let i = 0; i < services.length; i++) {
            const service = services[i].trim();
            const label = labelServices[service] || service;
            htmlTypesServices += `<span class="badge bg-info me-1">${label}</span>`;
        }
    }
    document.getElementById('detail-types-services').innerHTML = htmlTypesServices || '—';

    document.getElementById('detail-statut').innerHTML =
        `<span class="badge bg-${presta.statut_profil === 'valide' ? 'success' : presta.statut_profil === 'refuse' ? 'danger' : 'warning'}">
            ${presta.statut_profil || 'en_attente'}
        </span>`;

    let htmlPrestations = '';
    if (prestations.length === 0) {
        htmlPrestations = '<p class="text-muted">Aucune prestation proposée</p>';
    } else {
        for (let i = 0; i < prestations.length; i++) {
            const p = prestations[i];
            htmlPrestations += `
                <div class="border rounded p-2 mb-2">
                    <strong>${p.nom}</strong> - ${p.tarif}€ (${p.duree} min)
                    <br><span class="document-info-text">${p.description || ''}</span>
                    <br><span class="badge bg-secondary">${p.categorie}</span>
                </div>
            `;
        }
    }
    document.getElementById('liste-prestations').innerHTML = htmlPrestations;

    let htmlDemandes = '';
    for (let i = 0; i < demandes.length; i++) {
        const d = demandes[i];
        const doc = documents.find(function(doc) { return doc.id_demande_document === d.id; });

        const badgeStatut = d.statut === 'valide' ? 'success' : d.statut === 'recu' ? 'info' : 'warning';

        let previewHtml = '';
        if (doc && doc.chemin_fichier) {
            let cheminNormalise = doc.chemin_fichier.replace('./', '');
            if (!cheminNormalise.startsWith('/')) {
                cheminNormalise = '/' + cheminNormalise;
            }
            const urlDocument = window.API_BASE + cheminNormalise;
            const extension = doc.nom_fichier.split('.').pop().toLowerCase();

            if (extension === 'jpg' || extension === 'jpeg' || extension === 'png' || extension === 'gif') {
                previewHtml = `<img src="${urlDocument}" class="document-preview-image" alt="Document">`;
            } else if (extension === 'pdf') {
                previewHtml = `<iframe src="${urlDocument}" class="document-preview-pdf"></iframe>`;
            } else {
                previewHtml = `<a href="${urlDocument}" target="_blank" class="btn-open-document"><i class="bi bi-download"></i> Télécharger le document</a>`;
            }
        }

        htmlDemandes += `
            <div class="border rounded p-3 mb-3">
                <div class="d-flex justify-content-between align-items-start">
                    <div style="flex: 1;">
                        <strong style="font-size: 15px;">${d.type_document}</strong>
                        <span class="badge bg-${badgeStatut} ms-2">${d.statut}</span>
                        ${d.description ? `<br><span class="document-info-text">${d.description}</span>` : ''}
                        ${doc ? `<br><span class="document-info-text"><i class="bi bi-file-earmark"></i> ${doc.nom_fichier}</span>` : ''}
                        ${previewHtml}
                    </div>
                    <div>
                        ${doc && doc.statut_validation === 'en_attente' ? `
                            <button class="btn btn-sm btn-success me-1" onclick="validerDocument(${doc.id})">
                                <i class="bi bi-check"></i></button>
                            <button class="btn btn-sm btn-danger" onclick="refuserDocument(${doc.id})">
                                <i class="bi bi-x"></i></button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }
    document.getElementById('liste-demandes').innerHTML = htmlDemandes || '<p class="text-muted">Aucune demande de document</p>';

    document.getElementById('detail-presta-id').value = presta.id;
}

function demanderDocument() {
    const idPresta = parseInt(document.getElementById('detail-presta-id').value);
    const typeDoc = document.getElementById('type-document').value.trim();
    const descDoc = document.getElementById('desc-document').value.trim();

    if (typeDoc === '') {
        alert('Le type de document est obligatoire');
        return;
    }

    const adminId = parseInt(localStorage.getItem('id')) || 0;

    authFetch(window.API_BASE + '/api/admin/document/demander', {
        method: 'POST',
        body: JSON.stringify({
            id_prestataire: idPresta,
            type_document: typeDoc,
            description: descDoc,
            id_admin: adminId
        })
    })
    .then(function(res) {
        if (!res.ok) {
            if (res.status === 403) {
                throw new Error('Accès interdit. Veuillez vous reconnecter.');
            } else if (res.status === 401) {
                throw new Error('Non authentifié. Veuillez vous reconnecter.');
            }
            throw new Error('Erreur lors de la demande');
        }
        return res.json();
    })
    .then(function() {
        document.getElementById('type-document').value = '';
        document.getElementById('desc-document').value = '';
        voirDetail(idPresta);
        alert('Demande de document envoyée');
    })
    .catch(function(err) {
        console.error(err);
        alert(err.message || 'Erreur lors de la demande');
    });
}

function validerDocument(idDoc) {
    authFetch(window.API_BASE + '/api/admin/document/valider/' + idDoc, {
        method: 'PUT',
        body: JSON.stringify({
            statut: 'valide',
            commentaire: ''
        })
    })
    .then(function(res) {
        if (!res.ok) {
            throw new Error('Erreur lors de la validation');
        }
        const idPresta = parseInt(document.getElementById('detail-presta-id').value);
        voirDetail(idPresta);
        alert('Document validé');
    })
    .catch(function(err) {
        console.error(err);
        alert(err.message || 'Erreur lors de la validation');
    });
}

function refuserDocument(idDoc) {
    const commentaire = prompt('Raison du refus (optionnel):') || '';

    authFetch(window.API_BASE + '/api/admin/document/valider/' + idDoc, {
        method: 'PUT',
        body: JSON.stringify({
            statut: 'refuse',
            commentaire: commentaire
        })
    })
    .then(function(res) {
        if (!res.ok) {
            throw new Error('Erreur lors du refus');
        }
        const idPresta = parseInt(document.getElementById('detail-presta-id').value);
        voirDetail(idPresta);
        alert('Document refusé');
    })
    .catch(function(err) {
        console.error(err);
        alert(err.message || 'Erreur lors du refus');
    });
}

function validerProfilPrestataire() {
    const idPresta = parseInt(document.getElementById('detail-presta-id').value);
    valider(idPresta);
}

function refuserProfilPrestataire() {
    const idPresta = parseInt(document.getElementById('detail-presta-id').value);
    refuser(idPresta);
}
