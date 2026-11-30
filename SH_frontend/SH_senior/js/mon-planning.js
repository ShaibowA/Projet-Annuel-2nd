let calendar = null;

document.addEventListener('DOMContentLoaded', function () {
    checkAuth();
    chargerPlanning();
});

document.addEventListener('languageChanged', function () {
    if (calendar) {
        calendar.destroy();
    }
    chargerPlanning();
});

function chargerPlanning() {
    const adherentId = localStorage.getItem('id');

    authFetch(window.API_BASE + '/api/reservation')
        .then(function (res) { return res.json(); })
        .then(function (data) {

            const tabEvents = [];
            const reservationText = typeof i18n === 'function' ? i18n('myPlanning.reservation') : 'Réservation';

            for (let i = 0; i < data.length; i++) {
                const resa = data[i];

                if (String(resa.id_adherent) == adherentId && (resa.statut == 'confirme' || resa.statut == 'en_attente')) {

                    const dateDebut = new Date(resa.date_prevu);
                    let dateFin = null;

                    if (resa.duree > 0) {
                        const ms = resa.duree * 60 * 1000;
                        dateFin = new Date(dateDebut.getTime() + ms).toISOString();
                    }

                    let couleur = '#28a745';
                    if (resa.statut == 'en_attente') {
                        couleur = '#ff9800';
                    }

                    tabEvents.push({
                        title: resa.nom_prestation || reservationText,
                        start: resa.date_prevu,
                        end: dateFin,
                        backgroundColor: couleur,
                        borderColor: couleur,
                        extendedProps: {
                            nom_prestation: resa.nom_prestation,
                            nom_prestataire: resa.nom_prestataire,
                            lieu: resa.lieu
                        }
                    });
                }
            }

            const lang = typeof getCurrentLanguage === 'function' ? getCurrentLanguage() : 'fr';
            const calendarLocale = lang === 'en' ? 'en-gb' : 'fr';

            calendar = new FullCalendar.Calendar(document.getElementById('calendrier'), {
                initialView: 'timeGridWeek',
                locale: calendarLocale,
                headerToolbar: {
                    left: 'prev,next today',
                    center: 'title',
                    right: 'dayGridMonth,timeGridWeek,timeGridDay'
                },
                nowIndicator: true,
                slotMinTime: '08:00',
                slotMaxTime: '21:00',
                height: 'auto',
                events: tabEvents,

                eventClick: function (info) {
                    const props = info.event.extendedProps;
                    const lang = typeof getCurrentLanguage === 'function' ? getCurrentLanguage() : 'fr';
                    const locale = lang === 'en' ? 'en-US' : 'fr-FR';
                    const heureDebut = info.event.start.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
                    let heureFin = '—';

                    if (info.event.end != null) {
                        heureFin = info.event.end.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
                    }

                    let lieuTexte = props.lieu;
                    const locationKey = 'myPlanning.locations.' + props.lieu;
                    if (typeof i18n === 'function') {
                        const translated = i18n(locationKey);
                        if (translated !== locationKey) {
                            lieuTexte = translated;
                        }
                    }

                    const reservationText = typeof i18n === 'function' ? i18n('myPlanning.reservation') : 'Réservation';
                    document.getElementById('popup-titre').textContent = props.nom_prestation || reservationText;
                    document.getElementById('popup-heure').textContent = heureDebut + ' - ' + heureFin;
                    document.getElementById('popup-lieu').textContent = lieuTexte;
                    document.getElementById('popup-prestataire').textContent = props.nom_prestataire || '—';
                    document.getElementById('popup').style.display = 'flex';

                    info.jsEvent.preventDefault();
                }
            });

            calendar.render();
        });
}