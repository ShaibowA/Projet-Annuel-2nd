const params = new URLSearchParams(window.location.search);
const idPrestation = parseInt(params.get('id_prestation'));
const idPrestataire = parseInt(params.get('id_prestataire'));
let prestation = null;
let calendar = null;

document.addEventListener('DOMContentLoaded', function () {
    checkAuth();

    if (!idPrestation || !idPrestataire) {
        window.location.href = 'reserver.html';
        return;
    }

    chargerPrestation();
});

document.addEventListener('languageChanged', function () {
    if (calendar) {
        calendar.destroy();
    }
    chargerPrestation();
});

function chargerPrestation() {
    authFetch(window.API_BASE + '/api/prestation')
        .then(function (res) { return res.json(); })
        .then(function (data) {
            for (let i = 0; i < data.length; i++) {
                if (data[i].id == idPrestation) {
                    prestation = data[i];
                    break;
                }
            }

            console.log(prestation);

            if (prestation) {
                let typeTexte = '';
                if (prestation.type_prestation == 'duree_libre') {
                    typeTexte = typeof i18n === 'function' ? i18n('planning.noDuration') : 'Sans durée fixe';
                } else if (prestation.duree) {
                    const minText = typeof i18n === 'function' ? i18n('planning.minutes') : 'min';
                    typeTexte = prestation.duree + ' ' + minText;
                }

                const infoEl = document.getElementById('info-prestation');
                if (infoEl) {
                    infoEl.textContent = prestation.nom + ' — ' + prestation.tarif + ' €'
                        + (typeTexte ? ' — ' + typeTexte : '');
                }
            }

            chargerReservations();
        });
}

function chargerReservations() {
    authFetch(window.API_BASE + '/api/reservation')
        .then(function (res) { return res.json(); })
        .then(function (data) {
            const tabEvents = [];
            const adherentId = localStorage.getItem('id');
            const myReservationText = typeof i18n === 'function' ? i18n('planning.myReservation') : 'Ma réservation';
            const unavailableText = typeof i18n === 'function' ? i18n('planning.unavailable') : 'Indisponible';

            for (let i = 0; i < data.length; i++) {
                const resa = data[i];
                if (String(resa.id_prestataire) == idPrestataire && (resa.statut == 'confirme' || resa.statut == 'en_attente')) {
                    let dateFin = null;
                    if (resa.duree > 0) {
                        const ms = resa.duree * 60 * 1000;
                        dateFin = new Date(new Date(resa.date_prevu).getTime() + ms).toISOString();
                    }

                    const estMaReservation = String(resa.id_adherent) == adherentId;

                    if (estMaReservation) {
                        let couleur = '#28a745';
                        if (resa.statut == 'en_attente') {
                            couleur = '#ff9800';
                        }
                        tabEvents.push({
                            title: resa.nom_prestation || myReservationText,
                            start: resa.date_prevu,
                            end: dateFin,
                            backgroundColor: couleur,
                            borderColor: couleur,
                            textColor: '#ffffff'
                        });
                    } else {
                        tabEvents.push({
                            title: unavailableText,
                            start: resa.date_prevu,
                            end: dateFin,
                            backgroundColor: '#dddddd',
                            borderColor: '#cccccc',
                            textColor: '#999999'
                        });
                    }
                }
            }

            initialiserCalendrier(tabEvents);
        });
}

function initialiserCalendrier(tabEvents) {
    const lang = typeof getCurrentLanguage === 'function' ? getCurrentLanguage() : 'fr';
    const calendarLocale = lang === 'en' ? 'en-gb' : 'fr';

    calendar = new FullCalendar.Calendar(document.getElementById('calendrier'), {
        initialView: 'timeGridWeek',
        locale: calendarLocale,
        headerToolbar: {
            left: 'prev,next today',
            center: 'title',
            right: 'timeGridWeek,timeGridDay'
        },
        nowIndicator: true,
        slotMinTime: '08:00',
        slotMaxTime: '21:00',
        slotDuration: '00:30:00',
        height: 'auto',
        events: tabEvents,

        dateClick: function (info) {
            const dateChoisie = info.date;
            const maintenant = new Date();
            const lang = typeof getCurrentLanguage === 'function' ? getCurrentLanguage() : 'fr';
            const locale = lang === 'en' ? 'en-US' : 'fr-FR';

            if (dateChoisie < maintenant) {
                const alertPastDate = typeof i18n === 'function' ? i18n('planning.alerts.pastDate') : 'Impossible de réserver une date passée';
                alert(alertPastDate);
                return;
            }

            let dateFinDemandee = dateChoisie;
            if (prestation && prestation.duree > 0) {
                const ms = prestation.duree * 60 * 1000;
                dateFinDemandee = new Date(dateChoisie.getTime() + ms);
            }

            for (let i = 0; i < tabEvents.length; i++) {
                const evt = tabEvents[i];
                const debutExistant = new Date(evt.start);
                const finExistant = evt.end ? new Date(evt.end) : debutExistant;

                if (dateChoisie < finExistant && dateFinDemandee > debutExistant) {
                    const alertSlotTaken = typeof i18n === 'function' ? i18n('planning.alerts.slotTaken') : 'Ce créneau est déjà occupé';
                    alert(alertSlotTaken);
                    return;
                }
            }

            const heure = dateChoisie.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
            const jour = dateChoisie.toLocaleDateString(locale);

            let message = '';
            const onText = typeof i18n === 'function' ? i18n('common.on') : 'Le';

            if (prestation && prestation.type_prestation == 'duree_fixe' && prestation.duree) {
                const ms = prestation.duree * 60 * 1000;
                const dateFin = new Date(dateChoisie.getTime() + ms);
                const heureFin = dateFin.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
                if (typeof i18n === 'function') {
                    const confirmBookText = i18n('planning.confirm.bookSlot');
                    message = confirmBookText.replace('{date}', jour).replace('{start}', heure).replace('{end}', heureFin);
                } else {
                    message = 'Réserver le ' + jour + ' de ' + heure + ' à ' + heureFin + ' ?';
                }
            } else {
                if (typeof i18n === 'function') {
                    const confirmRequestText = i18n('planning.confirm.requestSlot');
                    message = confirmRequestText.replace('{date}', jour).replace('{time}', heure);
                } else {
                    message = 'Demander une réservation le ' + jour + ' à ' + heure + ' ?';
                }
            }

            if (!confirm(message)) return;

            const reservation = {
                date_reservation: new Date(maintenant.getTime() - maintenant.getTimezoneOffset() * 60000).toISOString(),
                date_prevu: new Date(dateChoisie.getTime() - dateChoisie.getTimezoneOffset() * 60000).toISOString(),
                id_adherent: parseInt(localStorage.getItem('id')),
                id_prestation: idPrestation,
                id_prestataire: idPrestataire
            };

            console.log('reservation a envoyer :');
            console.log(reservation);

            authFetch(window.API_BASE + '/api/reservation', {
                method: 'POST',
                body: JSON.stringify(reservation)
            }).then(function (res) {
                if (res.ok) {
                    const successText = typeof i18n === 'function' ? i18n('planning.alerts.requestSent') : 'Votre demande a été envoyée au prestataire !';
                    alert(successText);
                    window.location.href = 'reservations.html';
                } else {
                    return res.text();
                }
            }).then(function (texte) {
                if (texte) {
                    alert(texte);
                }
            });
        }
    });

    calendar.render();
}