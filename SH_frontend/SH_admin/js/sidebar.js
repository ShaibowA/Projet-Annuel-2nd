fetch('sidebar.html')
    .then(r => r.text())
    .then(html => {
        document.getElementById('menu').innerHTML = html;
        
        const menuElement = document.querySelector('.menu');
        const savedScroll = sessionStorage.getItem('sidebarScroll');
        if (menuElement && savedScroll) {
            menuElement.scrollTop = parseInt(savedScroll);
        }
        
        window.addEventListener('beforeunload', function() {
            const menuElement = document.querySelector('.menu');
            if (menuElement) {
                sessionStorage.setItem('sidebarScroll', menuElement.scrollTop);
            }
        });
        
        const page = window.location.pathname;
        document.querySelectorAll('.menu-lien').forEach(lien => {
            if (page.includes(lien.getAttribute('href').replace('/index.html', ''))) {
                lien.classList.add('actif');
            }
        });
    });
