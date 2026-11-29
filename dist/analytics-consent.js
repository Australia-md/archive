"use strict";
(() => {
    const preferenceKey = 'australia-md:analytics-consent';
    const panel = document.getElementById('analytics-consent');
    const accept = document.getElementById('analytics-accept');
    const reject = document.getElementById('analytics-reject');
    const settings = document.getElementById('analytics-settings');
    if (!panel || !accept || !reject || !settings)
        return;
    const tagWindow = window;
    const dataLayer = tagWindow.dataLayer ?? (tagWindow.dataLayer = []);
    function gtag(..._args) {
        dataLayer.push(arguments);
    }
    const defaultConsent = {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: 'denied',
    };
    gtag('consent', 'default', defaultConsent);
    let tagLoaded = false;
    function loadTag() {
        if (tagLoaded)
            return;
        tagLoaded = true;
        gtag('consent', 'update', { analytics_storage: 'granted' });
        dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
        const script = document.createElement('script');
        script.async = true;
        script.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-TZG4JWBX';
        document.head.append(script);
    }
    function removeAnalyticsCookies() {
        for (const cookie of document.cookie.split(';')) {
            const name = cookie.trim().split('=', 1)[0];
            if (!/^_ga(?:_[A-Z0-9]+)?$/i.test(name))
                continue;
            const expired = `${name}=; Max-Age=0; Path=/`;
            document.cookie = expired;
            document.cookie = `${expired}; Domain=${window.location.hostname}`;
        }
    }
    const applyChoice = (choice) => {
        if (choice === 'accepted')
            loadTag();
        if (choice !== 'accepted' && tagLoaded) {
            gtag('consent', 'update', defaultConsent);
            removeAnalyticsCookies();
            window.location.reload();
            return;
        }
        const hasChoice = choice === 'accepted' || choice === 'rejected';
        const restoreFocus = hasChoice && panel.contains(document.activeElement);
        panel.hidden = hasChoice;
        settings.hidden = !hasChoice;
        if (restoreFocus)
            settings.focus();
    };
    function saveChoice(choice) {
        try {
            window.localStorage.setItem(preferenceKey, choice);
        }
        catch {
            // If storage is unavailable, apply the choice to this page only.
        }
        applyChoice(choice);
    }
    let savedChoice = null;
    try {
        savedChoice = window.localStorage.getItem(preferenceKey);
    }
    catch {
        // Leave analytics disabled until an explicit choice.
    }
    applyChoice(savedChoice);
    accept.addEventListener('click', () => saveChoice('accepted'));
    reject.addEventListener('click', () => saveChoice('rejected'));
    settings.addEventListener('click', () => {
        panel.hidden = false;
        settings.hidden = true;
        reject.focus();
    });
    window.addEventListener('storage', (event) => {
        if (event.storageArea === window.localStorage && (event.key === preferenceKey || event.key === null)) {
            applyChoice(event.newValue);
        }
    });
})();
