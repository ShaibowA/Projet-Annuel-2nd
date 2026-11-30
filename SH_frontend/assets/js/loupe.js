function initLoupe() {
    const savedSize = localStorage.getItem('fontSize') || 'normal';
    applyFontSize(savedSize);

    const buttons = document.querySelectorAll('.loupe-btn');
    buttons.forEach(function(btn) {
        btn.addEventListener('click', function() {
            const size = this.getAttribute('data-size');
            applyFontSize(size);
            localStorage.setItem('fontSize', size);
            updateActiveButton(size);
        });
    });

    updateActiveButton(savedSize);
}

function applyFontSize(size) {
    const root = document.documentElement;

    if (size === 'petit') {
        root.style.fontSize = '12px';
    } else if (size === 'normal') {
        root.style.fontSize = '16px';
    } else if (size === 'grand') {
        root.style.fontSize = '22px';
    }
}

function updateActiveButton(size) {
    const buttons = document.querySelectorAll('.loupe-btn');
    buttons.forEach(function(btn) {
        if (btn.getAttribute('data-size') === size) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}
