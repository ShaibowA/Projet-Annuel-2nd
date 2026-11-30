let currentLanguage = localStorage.getItem('language') || 'fr';
let translations = {};

async function loadTranslations(lang) {
    try {
        const response = await fetch(`../assets/lang/${lang}.json`);
        if (!response.ok) {
            throw new Error(`Impossible de charger les traductions pour ${lang}`);
        }
        translations = await response.json();
        currentLanguage = lang;
        localStorage.setItem('language', lang);
        return translations;
    } catch (error) {
        console.error('Erreur lors du chargement des traductions:', error);
        if (lang !== 'fr') {
            return loadTranslations('fr');
        }
        return {};
    }
}

function i18n(key, params = {}) {
    const keys = key.split('.');
    let value = translations;

    for (const k of keys) {
        if (value && typeof value === 'object' && k in value) {
            value = value[k];
        } else {
            console.warn(`Traduction manquante pour la clé: ${key}`);
            return key;
        }
    }

    if (typeof value === 'string' && Object.keys(params).length > 0) {
        return value.replace(/\{(\w+)\}/g, (match, paramKey) => {
            return params[paramKey] !== undefined ? params[paramKey] : match;
        });
    }

    return value;
}

function applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(element => {
        const key = element.getAttribute('data-i18n');
        const translation = i18n(key);

        if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
            if (element.placeholder) {
                element.placeholder = translation;
            }
        } else {
            element.textContent = translation;
        }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
        const key = element.getAttribute('data-i18n-placeholder');
        element.placeholder = i18n(key);
    });

    document.querySelectorAll('[data-i18n-title]').forEach(element => {
        const key = element.getAttribute('data-i18n-title');
        element.title = i18n(key);
    });
}

async function changeLanguage(lang) {
    if (lang !== currentLanguage) {
        await loadTranslations(lang);
        applyTranslations();
        updateLanguageButtons(lang);
        document.dispatchEvent(new CustomEvent('languageChanged', {
            detail: { language: lang }
        }));
    }
}

function updateLanguageButtons(lang) {
    document.querySelectorAll('.lang-btn').forEach(btn => {
        if (btn.getAttribute('data-lang') === lang) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

async function initI18n() {
    await loadTranslations(currentLanguage);
    applyTranslations();
    updateLanguageButtons(currentLanguage);
}

function initLanguageButtons() {
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const lang = this.getAttribute('data-lang');
            changeLanguage(lang);
        });
    });
    updateLanguageButtons(currentLanguage);
}

function getCurrentLanguage() {
    return currentLanguage;
}
