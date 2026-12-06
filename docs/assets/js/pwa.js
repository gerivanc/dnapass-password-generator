/*
 * DNAPass · Progressive Web App support (all pages)
 * -------------------------------------------------
 * 1. Registers the service worker (/sw.js) so the generator can be installed
 *    and keeps working offline.
 * 2. Offers installation with a gerivan.me-style card (EN / PT-BR):
 *      - Chromium browsers that fire `beforeinstallprompt` (Chrome, Edge,
 *        Opera, Samsung Internet, Brave...): one tap opens the native dialog.
 *      - Phones where that event has not fired (yet): Chrome on Android only
 *        fires it after some user engagement and never again once the app was
 *        installed or the prompt was dismissed; Firefox never fires it. In
 *        those cases the card shows the exact menu path for that browser, and
 *        switches to the one-tap button if the native prompt arrives later.
 *      - iPhone / iPad: Share → Add to Home Screen. Safari on macOS: File → Add to Dock.
 *    The card opens by itself on pages with <body data-pwa-auto> (the
 *    generator); the ⤓ button in the top bar opens it on any page.
 * 3. Stays quiet when the app already runs installed (standalone), when the
 *    browser reports it as installed (getInstalledRelatedApps — then ⤓ says
 *    so), and for 3 days after "Not now". Both languages share one app
 *    identity (manifest id "/dnapass.html", the same as the v0.1.x app), so an
 *    app installed from an earlier version is recognised and updated in place.
 * 4. The ⤓ button installs in one tap whenever the browser has offered the
 *    native prompt (it glows when ready), even after the card was closed.
 */
(function () {
    'use strict';

    // v2 key: the previous banner (v0.1.x) used another key with a 7-day snooze;
    // a fresh key makes sure an old dismissal does not hide the new card.
    const DISMISS_KEY = 'dnapass-install-dismissed-v2';
    const SNOOZE_MS = 3 * 24 * 60 * 60 * 1000; // 3 days
    const AUTO_DELAY_MS = 3500;

    const T = {
        en: {
            title: 'Install DNAPass 🧬',
            text: 'Install DNAPass as an app on this device: it opens in its own window, from your home screen, and works offline.',
            perks: ['⚡ One tap from your home screen — fast and distraction-free', '📴 Works offline after the first visit', '🔒 Passwords are generated locally and never leave your device'],
            yes: '⤓ Install the app', ok: 'Got it', no: 'Not now', close: 'Close',
            ios: 'To install: tap the Share button (□↑) at the bottom of Safari, then “Add to Home Screen”.',
            macSafari: 'To install: in the Safari menu bar choose File → “Add to Dock”.',
            androidChrome: 'To install: tap the ⋮ menu (top right), choose “Add to Home screen” and then “Install”.',
            androidFirefox: 'To install: tap the ⋮ menu and choose “Install” (or “Add to Home screen”).',
            androidSamsung: 'To install: tap the ≡ menu, then “Add page to” → “Home screen”.',
            androidEdge: 'To install: tap the ⋯ menu and choose “Add to phone”.',
            manual: 'To install: open your browser menu and choose “Install app” or “Add to Home screen”.',
            installed: 'Installed! Look for DNAPass among your apps. 🎉',
            already: 'Installed before? Open DNAPass from its icon on your home screen — it updates itself.',
            ready: 'DNAPass can be installed now — tap ⤓ at the top.',
            instTitle: 'DNAPass is already installed ✓',
            instText: 'The app is already on this device. Open it from the DNAPass icon on your home screen or app drawer — it updates itself automatically.'
        },
        pt: {
            title: 'Instalar o DNAPass 🧬',
            text: 'Instale o DNAPass como aplicativo neste dispositivo: ele abre em janela própria, direto da tela inicial, e funciona offline.',
            perks: ['⚡ A um toque na tela inicial — rápido e sem distrações', '📴 Funciona offline depois da primeira visita', '🔒 As senhas são geradas localmente e nunca saem do seu dispositivo'],
            yes: '⤓ Instalar o aplicativo', ok: 'Entendi', no: 'Agora não', close: 'Fechar',
            ios: 'Para instalar: toque no botão Compartilhar (□↑) na parte de baixo do Safari e depois em “Adicionar à Tela de Início”.',
            macSafari: 'Para instalar: na barra de menus do Safari escolha Arquivo → “Adicionar ao Dock”.',
            androidChrome: 'Para instalar: toque no menu ⋮ (canto superior direito), escolha “Adicionar à tela inicial” e depois “Instalar”.',
            androidFirefox: 'Para instalar: toque no menu ⋮ e escolha “Instalar” (ou “Adicionar à tela inicial”).',
            androidSamsung: 'Para instalar: toque no menu ≡, depois em “Adicionar página a” → “Tela inicial”.',
            androidEdge: 'Para instalar: toque no menu ⋯ e escolha “Adicionar ao telefone”.',
            manual: 'Para instalar: abra o menu do navegador e escolha “Instalar app” ou “Adicionar à tela inicial”.',
            installed: 'Instalado! Procure o DNAPass entre os seus aplicativos. 🎉',
            already: 'Já instalou antes? Abra o DNAPass pelo ícone na tela inicial — ele se atualiza sozinho.',
            ready: 'O DNAPass já pode ser instalado — toque em ⤓ no topo.',
            instTitle: 'O DNAPass já está instalado ✓',
            instText: 'O aplicativo já está neste aparelho. Abra pelo ícone DNAPass na tela inicial ou na gaveta de apps — ele se atualiza sozinho.'
        }
    };

    function storageGet(key) { try { return window.localStorage.getItem(key); } catch (e) { return null; } }
    function storageSet(key, value) { try { window.localStorage.setItem(key, value); } catch (e) { /* ignore */ } }

    // 1. Service worker registration (HTTPS or localhost only).
    if ('serviceWorker' in navigator && window.isSecureContext) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js', { scope: '/' })
                .catch((err) => console.warn('DNAPass: service worker registration failed:', err));
        });
    }

    const card = document.getElementById('pwa');
    const topBtn = document.getElementById('installBtn');
    if (!card) return;
    const el = (id) => document.getElementById(id);
    const titleEl = el('pwaT'), textEl = el('pwaP'), perksEl = el('pwaPerks'), howEl = el('pwaHow');
    const yesBtn = el('pwaYes'), noBtn = el('pwaNo'), xBtn = el('pwaX');
    const langBtns = Array.prototype.slice.call(card.querySelectorAll('[data-pl]'));
    const auto = document.body.hasAttribute('data-pwa-auto');
    const ua = navigator.userAgent || '';

    let deferredPrompt = null; // saved `beforeinstallprompt` event
    let mode = null;           // 'prompt' or one of the instruction keys in T
    let installed = false;     // reported by getInstalledRelatedApps (Chrome on Android / Windows)
    // The card follows the page language (EN / PT-BR pages); the EN/PT switch can still flip it.
    let lang = /^pt/i.test(document.documentElement.lang) ? 'pt' : 'en';

    function isStandalone() {
        return window.matchMedia('(display-mode: standalone)').matches ||
               window.matchMedia('(display-mode: minimal-ui)').matches ||
               window.navigator.standalone === true; // iOS Safari
    }
    function recentlyDismissed() {
        const at = Number(storageGet(DISMISS_KEY));
        return Number.isFinite(at) && at > 0 && (Date.now() - at) < SNOOZE_MS;
    }
    function rememberDismissal() { storageSet(DISMISS_KEY, String(Date.now())); }
    // iPadOS 13+ reports itself as "Macintosh" but has touch support.
    const isIOS = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);
    const isMobile = isIOS || isAndroid || /Mobi/i.test(ua) || window.matchMedia('(pointer: coarse)').matches;
    const isMacSafari = /Macintosh/.test(ua) && /Safari\//.test(ua) &&
        !/Chrome|Chromium|CriOS|Edg|OPR|Firefox|FxiOS/.test(ua) && navigator.maxTouchPoints <= 1;
    // Chromium browsers support `beforeinstallprompt`; Firefox and Safari do not.
    const hasNativePrompt = 'onbeforeinstallprompt' in window;

    function instructionMode() {
        if (isIOS) return 'ios';
        if (isMacSafari) return 'macSafari';
        if (isAndroid) {
            if (/SamsungBrowser/i.test(ua)) return 'androidSamsung';
            if (/Firefox|FxiOS/i.test(ua)) return 'androidFirefox';
            if (/EdgA|Edg\//i.test(ua)) return 'androidEdge';
            if (/Chrome/i.test(ua)) return 'androidChrome';
        }
        return 'manual';
    }
    function detectMode() { return deferredPrompt ? 'prompt' : instructionMode(); }

    function render() {
        const t = T[lang];
        card.setAttribute('lang', lang === 'pt' ? 'pt-BR' : 'en');
        const isInstalled = mode === 'installed';
        titleEl.textContent = isInstalled ? t.instTitle : t.title;
        textEl.textContent = isInstalled ? t.instText : t.text;
        perksEl.textContent = '';
        perksEl.hidden = isInstalled;
        if (!isInstalled) t.perks.forEach((p) => { const li = document.createElement('li'); li.textContent = p; perksEl.appendChild(li); });
        howEl.hidden = mode === 'prompt' || isInstalled;
        // Instructions + a reminder for people who installed an earlier version (it stays installed and updates itself).
        howEl.textContent = mode && mode !== 'prompt' && !isInstalled ? (t[mode] || t.manual) + ' ' + t.already : '';
        yesBtn.textContent = mode === 'prompt' ? t.yes : t.ok;
        noBtn.hidden = isInstalled;
        noBtn.textContent = t.no;
        xBtn.setAttribute('aria-label', t.close);
        langBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pl === lang)));
    }

    function show(m, force) {
        if (isStandalone() || (installed && !force)) return;
        if (!force && recentlyDismissed()) return;
        mode = m || (installed && !deferredPrompt ? 'installed' : detectMode());
        render();
        card.hidden = false;
    }
    function hide() { card.hidden = true; mode = null; }

    langBtns.forEach((b) => b.addEventListener('click', () => { lang = b.dataset.pl; render(); }));

    // Opens the browser's native install dialog (only possible after `beforeinstallprompt`).
    async function runNativePrompt() {
        const promptEvent = deferredPrompt;
        if (!promptEvent) return false;
        deferredPrompt = null; // the prompt can only be used once
        hide();
        if (topBtn) topBtn.classList.remove('ready');
        try {
            await promptEvent.prompt();
            const choice = await promptEvent.userChoice;
            if (choice && choice.outcome === 'dismissed') rememberDismissal();
        } catch (err) {
            console.warn('DNAPass: install prompt failed:', err);
        }
        return true;
    }

    // Top-bar ⤓ button: installs in one tap when the browser allows it;
    // otherwise opens the card (menu path, or "already installed").
    // On phones and in browsers without the native API it is always offered;
    // in desktop Chromium it appears once the native prompt is available.
    function offerTopButton() { if (topBtn && !isStandalone()) topBtn.hidden = false; }
    if (topBtn) topBtn.addEventListener('click', () => {
        if (deferredPrompt) { runNativePrompt(); return; }
        if (card.hidden) show(null, true); else hide();
    });
    if (isMobile || !hasNativePrompt) offerTopButton();

    // 2a. Chromium-based browsers: capture the native install prompt.
    window.addEventListener('beforeinstallprompt', (event) => {
        event.preventDefault(); // show our card instead of the mini-infobar
        deferredPrompt = event;
        installed = false;
        offerTopButton();
        if (topBtn) topBtn.classList.add('ready');          // the ⤓ button now installs in one tap
        if (!card.hidden) { mode = 'prompt'; render(); }   // upgrade an open instructions card
        else if (auto && !recentlyDismissed()) show('prompt');
        else if (isMobile && window.DP) window.DP.toast(T[lang].ready);
    });

    yesBtn.addEventListener('click', async () => {
        if (mode === 'prompt' && deferredPrompt) {
            await runNativePrompt();
        } else if (mode === 'installed') {
            hide();
        } else {
            // Instruction-only modes: the user has read how to install.
            rememberDismissal();
            hide();
        }
    });
    noBtn.addEventListener('click', () => { rememberDismissal(); hide(); });
    xBtn.addEventListener('click', () => { rememberDismissal(); hide(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !card.hidden) hide(); });

    window.addEventListener('appinstalled', () => {
        deferredPrompt = null;
        installed = true;
        hide();
        if (topBtn) { topBtn.hidden = true; topBtn.classList.remove('ready'); }
        if (window.DP) window.DP.toast(T[lang].installed);
    });

    // 3. Ask the browser whether this web app is already installed
    //    (needs "related_applications" in the manifest; Chrome on Android / Windows).
    const installedCheck = (navigator.getInstalledRelatedApps
        ? navigator.getInstalledRelatedApps().then((apps) => {
            if (apps && apps.length) installed = true; // ⤓ stays visible and explains that the app is installed
        }).catch(() => { /* not supported here */ })
        : Promise.resolve());

    // 2b. No native prompt yet: on phones (any browser) and in browsers without
    //     the API, show the card with the menu path for this browser.
    if (auto && !isStandalone() && (isMobile || !hasNativePrompt)) {
        setTimeout(() => {
            installedCheck.then(() => {
                if (!deferredPrompt && card.hidden && !installed && !recentlyDismissed()) show(instructionMode());
            });
        }, AUTO_DELAY_MS);
    }
})();
