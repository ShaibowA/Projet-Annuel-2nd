let configurations = [];

document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    chargerConfiguration();
});

function chargerConfiguration() {
    authFetch(window.API_BASE + '/api/admin/configuration')
        .then(function(res) {
            if (res.status === 401) {
                window.location.href = '../login.html';
                return;
            }
            if (res.status === 403) {
                alert('Accès refusé');
                return;
            }
            if (!res.ok) {
                alert('Erreur serveur, réessayez');
                return;
            }
            return res.json();
        })
        .then(function(data) {
            if (data) {
                configurations = data;
                afficherConfiguration();
            }
        });
}

function afficherConfiguration() {
    const container = document.getElementById('config-container');

    if (!configurations || configurations.length === 0) {
        container.innerHTML = '<p>Aucune configuration disponible</p>';
        return;
    }

    let html = '';

    for (let i = 0; i < configurations.length; i++) {
        const config = configurations[i];

        if (config.cle === 'taux_commission') {
            const tauxPourcentage = (parseFloat(config.valeur) * 100).toFixed(2);

            html += `
                <div class="config-item" style="margin-bottom: 24px; padding: 20px; background: #f8f9fa; border-radius: 8px;">
                    <h3 style="margin-bottom: 8px; color: #2C3E50;">Taux de commission</h3>
                    <p style="margin-bottom: 16px; color: #7f8c8d; font-size: 14px;">${config.description || ''}</p>

                    <div style="display: flex; align-items: center; gap: 16px;">
                        <div style="flex: 1; max-width: 200px;">
                            <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #2C3E50;">Taux (%)</label>
                            <input
                                type="number"
                                id="input-${config.cle}"
                                value="${tauxPourcentage}"
                                min="0"
                                max="100"
                                step="0.01"
                                style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; font-size: 16px;"
                            >
                        </div>
                        <div style="padding-top: 28px;">
                            <button
                                onclick="modifierConfiguration('${config.cle}')"
                                class="btn-primary"
                                style="padding: 10px 20px;"
                            >
                                <i class="fas fa-save"></i> Enregistrer
                            </button>
                        </div>
                    </div>

                    <div style="margin-top: 12px; padding: 12px; background: white; border-left: 4px solid #3498db; border-radius: 4px;">
                        <p style="margin: 0; font-size: 13px; color: #555;">
                            <i class="fas fa-info-circle" style="color: #3498db;"></i>
                            <strong>Valeur actuelle:</strong> ${tauxPourcentage}% (${config.valeur} en décimal)
                        </p>
                    </div>
                </div>
            `;
        }
    }

    container.innerHTML = html;
}

function modifierConfiguration(cle) {
    const input = document.getElementById('input-' + cle);
    const tauxPourcentage = parseFloat(input.value);

    if (isNaN(tauxPourcentage) || tauxPourcentage < 0 || tauxPourcentage > 100) {
        alert('Veuillez entrer un taux valide entre 0 et 100');
        return;
    }

    const tauxDecimal = (tauxPourcentage / 100).toFixed(4);

    if (!confirm('Modifier le taux de commission à ' + tauxPourcentage + '% ?')) {
        return;
    }

    authFetch(window.API_BASE + '/api/admin/configuration', {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            cle: cle,
            valeur: tauxDecimal
        })
    })
    .then(function(res) {
        if (res.status === 401) {
            window.location.href = '../login.html';
            return;
        }
        if (res.status === 403) {
            alert('Accès refusé');
            return;
        }
        if (!res.ok) {
            return res.json().then(function(err) {
                alert(err.error || 'Erreur lors de la mise à jour');
            });
        }
        return res.json();
    })
    .then(function(data) {
        if (data) {
            alert('Configuration mise à jour avec succès');
            chargerConfiguration();
        }
    })
    .catch(function(err) {
        alert('Erreur lors de la mise à jour');
    });
}
