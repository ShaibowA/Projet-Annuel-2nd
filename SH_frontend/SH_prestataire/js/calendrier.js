document.addEventListener('DOMContentLoaded', function () {
    checkAuth();

    const token = localStorage.getItem('token');
    const tokenDecode = JSON.parse(atob(token.split('.')[1]));
    const monId = tokenDecode.id;

    authFetch(window.API_BASE + '/api/reservation')
        .then(function (res) {
            if (!res.ok) {
                throw new Error('Erreur reservations');
            }
            return res.json();
        })
        .then(function (data) {

            const tabEvents = [];

            for (let i = 0; i < data.length; i++) {
                const resa = data[i];

                if (String(resa.id_prestataire) == monId && resa.statut == 'confirme') {

                    const dateDebut = resa.date_prevu;
                    let dateFin = null;

                    if (resa.duree > 0) {
                        const ms = resa.duree * 60 * 1000;
                        dateFin = new Date(new Date(dateDebut).getTime() + ms).toISOString();
                    }

                    tabEvents.push({
                        title: resa.nom_prestation,
                        start: dateDebut,
                        end: dateFin,
                        backgroundColor: '#28a745',
                        borderColor: '#28a745',
                        extendedProps: {
                            nom_prestation: resa.nom_prestation,
                            nom_adherent: resa.nom_adherent,
                            lieu: resa.lieu
                        }
                    });
                }
            }

            console.log(tabEvents);

            const monCalendrier = new FullCalendar.Calendar(document.getElementById('calendrier'), {
                initialView: 'timeGridWeek',
                locale: 'fr',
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
                    const heureDebut = info.event.start.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
                    let heureFin = '—';

                    if (info.event.end != null) {
                        heureFin = info.event.end.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
                    }

                    let lieuTexte = props.lieu;
                    if (lieuTexte == 'domicile') lieuTexte = 'À domicile';
                    else if (lieuTexte == 'paris_11') lieuTexte = 'Paris 11ème';
                    else if (lieuTexte == 'paris_13') lieuTexte = 'Paris 13ème';
                    else if (lieuTexte == 'paris_17') lieuTexte = 'Paris 17ème';
                    else if (lieuTexte == 'paris_18') lieuTexte = 'Paris 18ème';
                    else if (lieuTexte == 'montreuil') lieuTexte = 'Montreuil';
                    else if (lieuTexte == 'creteil') lieuTexte = 'Créteil';
                    else if (lieuTexte == 'fontainebleau') lieuTexte = 'Fontainebleau';
                    else if (lieuTexte == 'creil') lieuTexte = 'Creil';
                    else if (lieuTexte == 'rouen') lieuTexte = 'Rouen';

                    document.getElementById('popup-titre').textContent = props.nom_prestation;
                    document.getElementById('popup-heure').textContent = heureDebut + ' - ' + heureFin;
                    document.getElementById('popup-lieu').textContent = lieuTexte;
                    document.getElementById('popup-adherent').textContent = props.nom_adherent;
                    document.getElementById('popup').style.display = 'flex';

                    info.jsEvent.preventDefault();
                }
            });

            monCalendrier.render();
        })
        .catch(function(err) {
            console.error(err);
        });
});
