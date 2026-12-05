/* DNAPass · index page — wires the ORIGINAL DNA TV helix: it shows the
   "Project DNA" (SHA-256 of the repository URL) and re-transcribes anything the
   visitor types. Logic unchanged from the previous inline script; only moved
   to a file for the strict Content-Security-Policy. Requires dnatv.js. */
(function () {
    const root = document.getElementById('dnaTV');
    if (!root || !window.DNATV) return;
    const tv = DNATV.mount(root);
    const PROJECT = 'https://github.com/gerivanc/dnapass-password-generator';
    const title = root.querySelector('[data-dnatv-title]');
    const input = document.getElementById('dnatv-text');
    const PT = /^pt/i.test(document.documentElement.lang);
    const L_PROJECT = PT ? 'DNA do projeto' : 'Project DNA';
    const L_TEXT = PT ? 'DNA do seu texto' : 'Your text DNA';
    let token = 0, timer;

    async function transcribe(text, label) {
        const my = ++token;
        let bytes, prefix = 'sha256';
        try {
            if (DNATV.hasSubtle) bytes = await DNATV.sha256(text);
        } catch (e) { bytes = null; }
        if (!bytes) { bytes = crypto.getRandomValues(new Uint8Array(32)); prefix = 'random'; }
        if (my !== token) return;              // a newer request already won
        tv.setBytes(bytes, prefix);
        title.textContent = label;
    }

    transcribe(PROJECT, L_PROJECT);
    input.addEventListener('input', () => {
        tv.sequencing();
        clearTimeout(timer);
        timer = setTimeout(() => {
            const v = input.value;
            if (v.trim()) transcribe(v, L_TEXT);
            else transcribe(PROJECT, L_PROJECT);
        }, 220);
    });
})();
