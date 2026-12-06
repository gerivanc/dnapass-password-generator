/*
 * DNAPass Password Generator — web generator (dnapass.html)
 * Copyright © 2025-2026 Gerivan Costa dos Santos
 * GitHub: https://github.com/gerivanc/dnapass-password-generator
 * MIT License: https://github.com/gerivanc/dnapass-password-generator/blob/main/LICENSE.md
 *
 * Moved out of the page into this file so dnapass.html can run under a strict
 * Content-Security-Policy (script-src 'self', no inline code). Load order:
 * dnatv.js (helix engine) -> this file.
 */
'use strict';

// Generator page: every generated password is fingerprinted with
// HMAC-SHA-256 under an ephemeral, non-extractable key and the
// 256-bit result is transcribed into the helix (2 bits per base).
// The key lives only in memory for this page load, so the helix and
// the hex shown below cannot be used to test password guesses.
(function () {
    const root = document.getElementById('dnaTV');
    if (!root || !window.DNATV) return;
    const tv = DNATV.mount(root);
    const keyPromise = DNATV.hasSubtle
        ? crypto.subtle.generateKey({ name: 'HMAC', hash: 'SHA-256' }, false, ['sign']).catch(() => null)
        : Promise.resolve(null);
    let token = 0;

    window.transcribePasswordDNA = async function (password) {
        const my = ++token;
        tv.sequencing();
        let bytes = null, prefix = 'hmac256';
        try {
            const key = await keyPromise;
            if (key) {
                const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(password));
                bytes = new Uint8Array(sig);
            }
        } catch (e) { bytes = null; }
        if (!bytes) { bytes = crypto.getRandomValues(new Uint8Array(32)); prefix = 'random'; }
        if (my !== token) return;              // a newer password already won
        tv.setBytes(bytes, prefix);
    };
})();

// DNA sequences for password generation
const primarySequences = [
            "TTATAA", "CACCTGCN", "NGAGGTC", "GACNNGTC", "AGGCCT", "GACGTC", "GCTCGAGG", "GTMKAC", 
            "CGCGG", "TGCGGA", "TGCGCA", "ACCTGCN", "GGTACC", "GGWACC", "CCANNNNTGG", "CCGTCTC", 
            "GAGCGG", "CAGCTCN", "NGAGCTG", "CCGC", "NGAANNTGG", "CACNNNGTG", "GCANNTGCAN", 
            "NGCANNTGC", "GACNNNTCCN", "NGGCAANNTG", "GCAANNGTCTCN", "NGAGACNNTGC", "AGCT", "GGWCC", 
            "CCTAGG", "CCTNAGG", "ACNNNGTAYCN", "NGTACNNGT", "N", "GCNGC", "GCTAGG", "GCTNAGC", "AGTACT", 
            "CCNGG", "CYCCRG", "GAGGTG", "GGNCC", "GGNNCC", "ACTGGGN", "NCCCAGT", "GCATCN", "NGATGC", 
            "GCTAGC", "GACNNNGTC", "GAGCACNN", "NGTCTC", "NGAGNCTC", "CTGGAGN", "NCTGGAG", "GCTNAGG", 
            "TTCGAA", "GAGACNN", "CTTGAGN", "NCTCAAG", "CCSGG", "CGATCG", "GCTCTCN", "NAGAGACC", "ATCGAT", 
            "YACGTR", "GATNNATC", "GRCGYC", "GAATGCN", "GCATTC", "WCCGGW", "ACNNNCTCCN", "NGGAGNNTGT", 
            "GGAGNNTGTN", "CAACACN", "NTGTTGTG", "CCNNNNNNGG", "CTCAGT", "RCCGGY", "TCCGGY", "CCWGG", 
            "NNGG", "CGGCGC", "CCGGC", "GGCGC", "GGGGGG", "GGGACN", "NCTCCAC", "CGCG", "GGRYG", "ACCGGT", 
            "CGRYG", "GATC", "GACNNNTGAN", "NTCANNGTC", "TCAKNGTCN", "GCCGGCC", "CATG", "CATCACN", "NGTGATG", 
            "GCCGAGN", "NNGC", "AAGCTT", "GANTC", "GTTAAC", "CCGG", "GGTGAN", "NNTCC", "GCCGCC", "AATT", 
            "NAGAGAGC", "CCCGN", "NNGGG", "CTCGAG", "WGTACW", "GCSGC", "GAWTC", "CASTGNN", "GCWGC", "TARCCAN", 
            "NTGGTA", "GTSAC", "ATGAAN", "NTTCAT", "ACGGAN", "NTCCGT", "CCCGGG", "CACNNNTCEN", "NGGANNNNGTG", 
            "NNNC", "NNCNCNNTC", "GACNNTCC", "NTGTTTC", "CTTGAC", "GGGC", "ATTAAT", "CCTNNNNAGG", "RAATTY", 
            "TCTAGA", "RCATGY", "RGATCY", "GAAANNTTC", "CTTAG", "ATGCN", "CGTAYR", "GCTNNA", "TCCAGN", "GACNTG", 
            "NNATGC", "CGWATG", "AGCNTT", "TGANNC", "CCRTAG", "GATCYR", "NNTGCA", "ACGWTC", "TCCNNG", "GAGNNT", 
            "CATGNC", "NNCCTA", "GTCAGR", "AGNNTC", "CTAYGN", "GGCNNA", "TTCAGN", "NATGGC", "CCRYGT", "GANNCT", 
            "TGCCNN", "ACTCYR", "NNGTAC", "CGATNN", "GCTCYR", "TGANNT", "NNCCGA", "AGCYGT", "GTCNNA", "CCTAYR", 
            "NNAGCT", "TGACNN", "CCGNNT", "GATNCC", "ACTGNN", "NNTGCC", "CGCYGT", "TTCNNA", "GAGNCC", "NNTCGA", 
            "AGNTGC", "CCTCYR", "GTCNNG", "NNAGGC", "TGANCC", "CGNNTA", "ACTCYG", "NNGTGC", "CCRYGA", "GATNNG", 
            "TGCCYR", "NNTGAC", "CGANNT", "AGCYGN", "TTCNNG", "GGCNNT", "GATATC", "CTGCAG", "GGATCC", "AAGCTN", 
            "NGAGCTC", "TCTAGA", "GAGCTC", "CTCGAG", "GCGGCCGC", "ACCGGT", "CATATG", "GAATTC", "CCCGGG", 
            "GGTCTC", "CACGTG", "GCGCGC", "ATGCAT", "AGGCCT", "GTCGAC", "ACTAGT", "TCTAGA", "CATGCA", "GTACAC", 
            "TCGCGA", "AGATCT", "GCCGGC", "CTTAAG", "AACGTT", "GTATAC", "CACACA", "TGTACA", "ACATGT", "TAGCAT", 
            "GCTAGC", "CATCAT", "GTAGTC", "ACACAC", "TGTGTG", "AGAGAG", "CTCTCT", "GAGAGA", "CTCCTC", "GAGGAG", 
            "ATATAT", "TATATA", "GCGCAT", "ATGCGC", "CGATCG", "GCTAGC"
        ];

const secondaryWords = [
    "gattaca", "cgcg", "atcg", "tagc", "actg", "ccgg", "ttaa", "ggcc"
];

const ambiguousChars = {
    'N': ['A', 'T', 'C', 'G'],
    'R': ['A', 'G'],
    'Y': ['C', 'T'],
    'M': ['A', 'C'],
    'K': ['G', 'T'],
    'S': ['C', 'G'],
    'W': ['A', 'T'],
    'B': ['C', 'G', 'T'],
    'D': ['A', 'G', 'T'],
    'H': ['A', 'C', 'T'],
    'V': ['A', 'C', 'G']
};

const specialChars = "!@#$%^&*()_+-=[]{}|;:,.<>?~\\";

// Cryptographically secure random utilities.
// Math.random() is NOT safe for security-sensitive randomness (it is
// not a CSPRNG and its output can, in principle, be predicted), so
// every random choice that feeds into the generated password uses
// the Web Crypto API instead. Math.random() is still used further
// below for purely cosmetic effects (the falling DNA cascade),
// where predictability has no security impact.
function secureRandomUint32() {
    const buffer = new Uint32Array(1);
    crypto.getRandomValues(buffer);
    return buffer[0];
}

// Cryptographically secure replacement for Math.random() (range [0, 1)).
function secureRandomFloat() {
    return secureRandomUint32() / 0x100000000; // 2^32
}

// Cryptographically secure random integer in [min, max] (inclusive).
// Uses rejection sampling so the result is not biased toward the
// low end of the range, which a plain modulo reduction would cause.
// Only values in [0, limit) are accepted, where `limit` is the
// largest multiple of `range` that fits in 32 bits, so every
// residue appears exactly the same number of times. (The previous
// check, `value > limit`, accepted `limit` itself as well, which
// left a residual 1-in-2^32 bias toward `min`.)
function getRandomInt(min, max) {
    const range = max - min + 1;
    if (range <= 0) return min;
    const limit = 0x100000000 - (0x100000000 % range); // 2^32 - (2^32 mod range)
    let value;
    do {
        value = secureRandomUint32();
    } while (value >= limit);
    return min + (value % range);
}

// Resolve ambiguous sequences
function resolveAmbiguousSequence(sequence) {
    let resolved = '';
    for (let char of sequence) {
        if (ambiguousChars[char]) {
            const options = ambiguousChars[char];
            resolved += options[getRandomInt(0, options.length - 1)];
        } else {
            resolved += char;
        }
    }
    return resolved;
}

// Generate password
function generatePassword(length) {
    let password = '';
    const includeUppercase = document.getElementById('include-uppercase').checked;
    const includeLowercase = document.getElementById('include-lowercase').checked;
    const includeDigits = document.getElementById('include-digits').checked;
    const includeSpecial = document.getElementById('include-special').checked;
    
    // Choose sequences randomly (90% from primary set, 10% from secondary)
    while (password.length < length) {
        let word;
        if (secureRandomFloat() < 0.9) { // 90% chance to use primary set
            const randomIndex = getRandomInt(0, primarySequences.length - 1);
            word = resolveAmbiguousSequence(primarySequences[randomIndex]);
        } else { // 10% chance to use secondary set
            const randomIndex = getRandomInt(0, secondaryWords.length - 1);
            word = secondaryWords[randomIndex];
        }
        password += word;
    }

    // Adjust password length
    password = password.substring(0, length);

    // Remove spaces
    password = password.replace(/\s+/g, '');

    // Convert ~85% of alphabetic characters to lowercase
    let tempPassword = '';
    for (let char of password) {
        if (/[a-zA-Z]/.test(char) && secureRandomFloat() < 0.85) {
            tempPassword += char.toLowerCase();
        } else {
            tempPassword += char;
        }
    }
    password = tempPassword;

    // Enforce case exclusivity requested by the user. Without this,
    // "INCLUDE UPPERCASE: NO" (or LOWERCASE: NO) only skipped the
    // *minimum-count* enforcement further below, but the ~85%
    // lowercase pass above still left a mix of both cases in the
    // output, so the option had no visible effect. Normalizing case
    // here makes each toggle behave as documented in both directions.
    if (!includeUppercase && includeLowercase) {
        password = password.toLowerCase();
    } else if (includeUppercase && !includeLowercase) {
        password = password.toUpperCase();
    } else if (!includeUppercase && !includeLowercase) {
        // Both disabled: fall back to lowercase so the sequence-derived
        // letters stay valid characters instead of being stripped.
        password = password.toLowerCase();
    }

    // Ensure character diversity based on user preferences.
    //
    // Digits and special characters are placed by *reserving* a set of
    // unique array indices up front (drawn from a shared pool with no
    // replacement) instead of repeatedly poking random indices and
    // hoping for the best. This closes two real bugs that existed
    // here previously:
    //   1. The old counters incremented on every write, even when a
    //      write landed on an index already counted (or already
    //      written by an earlier iteration), so "at least N digits/
    //      specials" was not actually guaranteed.
    //   2. Digits were inserted first and specials afterwards with no
    //      knowledge of each other, so the special-character pass
    //      could silently overwrite an already-placed digit (or vice
    //      versa), again breaking the guarantee. Reserving indices
    //      from one shared pool means digits and specials can never
    //      land on the same position.
    let passwordArray = password.split('');
    let availableIndices = passwordArray.map((_, idx) => idx);

    // Picks up to `count` unique indices from `pool` (without
    // replacement) using the CSPRNG, removing them from the pool.
    function reserveIndices(pool, count) {
        const picked = [];
        for (let k = 0; k < count && pool.length > 0; k++) {
            const r = getRandomInt(0, pool.length - 1);
            picked.push(pool[r]);
            pool.splice(r, 1);
        }
        return picked;
    }

    // Add digits if requested. Per the methodology described on this
    // page: at least 2 digits below 50 characters, 3 at 50+.
    if (includeDigits) {
        const digits = "0123456789";
        const minDigits = Math.min(length >= 50 ? 3 : 2, passwordArray.length);
        const existingDigits = passwordArray.filter(c => /\d/.test(c)).length;
        const needed = Math.max(0, minDigits - existingDigits);
        for (const idx of reserveIndices(availableIndices, needed)) {
            passwordArray[idx] = digits[getRandomInt(0, digits.length - 1)];
        }
    }

    // Add special characters if requested. Reserved separately from
    // the digit indices above, so this can never overwrite a digit
    // that was just placed to satisfy the minimum.
    if (includeSpecial) {
        const minSpecial = Math.min(4, passwordArray.length);
        const existingSpecial = passwordArray.filter(c => specialChars.includes(c)).length;
        const needed = Math.max(0, minSpecial - existingSpecial);
        for (const idx of reserveIndices(availableIndices, needed)) {
            passwordArray[idx] = specialChars[getRandomInt(0, specialChars.length - 1)];
        }
    }

    // Ensure uppercase if requested. Only touches positions that are
    // still letters (digits/specials placed above are left alone),
    // and reserves unique positions so the minimum is never
    // over-reported the way the previous counter could.
    if (includeUppercase) {
        const minUpper = Math.max(1, Math.floor(length / 10));
        const upperCount = passwordArray.filter(c => /[A-Z]/.test(c)).length;
        const needed = Math.max(0, minUpper - upperCount);
        const lowerLetterIndices = [];
        passwordArray.forEach((c, idx) => { if (/[a-z]/.test(c)) lowerLetterIndices.push(idx); });
        for (const idx of reserveIndices(lowerLetterIndices, needed)) {
            passwordArray[idx] = passwordArray[idx].toUpperCase();
        }
    }

    // Ensure lowercase if requested
    if (includeLowercase) {
        const hasLower = passwordArray.some(c => /[a-z]/.test(c));
        if (!hasLower) {
            const upperLetterIndices = [];
            passwordArray.forEach((c, idx) => { if (/[A-Z]/.test(c)) upperLetterIndices.push(idx); });
            const chosen = reserveIndices(upperLetterIndices, 1);
            if (chosen.length > 0) {
                passwordArray[chosen[0]] = passwordArray[chosen[0]].toLowerCase();
            }
        }
    }

    // Shuffle randomly to avoid patterns (cryptographically secure Fisher-Yates)
    for (let i = passwordArray.length - 1; i > 0; i--) {
        const j = getRandomInt(0, i);
        [passwordArray[i], passwordArray[j]] = [passwordArray[j], passwordArray[i]];
    }

    return passwordArray.join('');
}

// Analyze password
function analyzePassword(password) {
    const length = password.length;
    const uppercase = (password.match(/[A-Z]/g) || []).length;
    const lowercase = (password.match(/[a-z]/g) || []).length;
    const digits = (password.match(/\d/g) || []).length;
    const special = (password.match(new RegExp(`[${specialChars.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}]`, 'g')) || []).length;
    
    // Calculate entropy (simplified)
    let charsetSize = 0;
    if (uppercase > 0) charsetSize += 26;
    if (lowercase > 0) charsetSize += 26;
    if (digits > 0) charsetSize += 10;
    if (special > 0) charsetSize += specialChars.length;
    
    // length * log2(charset) is mathematically identical to
    // log2(charset^length) but never builds a huge intermediate number.
    const entropy = charsetSize > 0 ? length * Math.log2(charsetSize) : 0;
    
    return {
        length,
        uppercase,
        lowercase,
        digits,
        special,
        entropy: entropy.toFixed(2)
    };
}

// ---------------------------------------------------------------------------
// User interface (redesigned in the gerivan.me "Neon Chamfer" style).
// Only the presentation changed: the generation algorithm above is the same
// one the page used before (CSPRNG via crypto.getRandomValues, 90/10 sequence
// split, IUPAC resolution, guaranteed character diversity, Fisher–Yates).
// ---------------------------------------------------------------------------
(function () {
    'use strict';
    const $ = (id) => document.getElementById(id);
    const lengthInput = $('length');
    const lengthRange = $('length-range');
    const generateBtn = $('generate-btn');
    const copyBtn = $('copy-btn');
    const copyIcon = $('copy-icon');
    const copyLabel = $('copy-label');
    const passwordDisplay = $('password-display');
    const lengthError = $('length-error');
    const badge = $('strength-badge');
    const meterFill = $('meter-fill');
    const meterBits = $('meter-bits');
    const toggles = ['include-uppercase', 'include-lowercase', 'include-digits', 'include-special'].map($);
    const out = {
        length: $('analysis-length'), uppercase: $('analysis-uppercase'), lowercase: $('analysis-lowercase'),
        digits: $('analysis-digits'), special: $('analysis-special'), entropy: $('analysis-entropy')
    };
    let current = '';
    const dock = $('dock');
    const dockPw = $('dock-pw');
    const PT = /^pt/i.test(document.documentElement.lang);
    const TX = PT ? {
        aria: (n) => 'Senha gerada, ' + n + ' caracteres', weak: 'Fraca', fair: 'Razoável', strong: 'Forte', vstrong: 'Muito forte',
        bits: ' bits (estimados)', first: 'Gere uma senha primeiro', copied: 'Senha copiada!', copiedBtn: 'Copiada!', copy: 'Copiar senha'
    } : {
        aria: (n) => 'Generated password, ' + n + ' characters', weak: 'Weak', fair: 'Fair', strong: 'Strong', vstrong: 'Very strong',
        bits: ' bits (estimated)', first: 'Generate a password first', copied: 'Password copied!', copiedBtn: 'Copied!', copy: 'Copy password'
    };

    const toast = (m) => (window.DP ? window.DP.toast(m) : null);

    function syncRange(v) {
        const n = Math.min(128, Math.max(8, v));
        lengthRange.value = String(n);
        lengthRange.style.setProperty('--p', ((n - 8) / 120 * 100).toFixed(1) + '%');
        document.querySelectorAll('[data-len]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.len) === v)));
    }

    function readLength() {
        // Number() + Number.isInteger() rejects empty, fractional and non-numeric input.
        const length = Number(lengthInput.value);
        const ok = Number.isInteger(length) && length >= 8 && length <= 128;
        lengthInput.setAttribute('aria-invalid', String(!ok));
        lengthError.hidden = ok;
        return ok ? length : null;
    }

    // Colour each character by class (uppercase / lowercase / digit / special).
    // Built with text nodes only — the password is never parsed as HTML.
    function paintPassword(pw) {
        passwordDisplay.textContent = '';
        passwordDisplay.classList.remove('empty');
        const frag = document.createDocumentFragment();
        for (const ch of pw) {
            const sp = document.createElement('span');
            sp.className = /[A-Z]/.test(ch) ? 'u' : /[a-z]/.test(ch) ? 'l' : /\d/.test(ch) ? 'd' : 's';
            sp.textContent = ch;
            frag.appendChild(sp);
        }
        passwordDisplay.appendChild(frag);
        passwordDisplay.setAttribute('aria-label', TX.aria(pw.length));
    }

    function strength(bits) {
        if (bits < 60) return ['s1', TX.weak];
        if (bits < 80) return ['s2', TX.fair];
        if (bits < 100) return ['s3', TX.strong];
        return ['s4', TX.vstrong];
    }

    function updateAnalysis(password) {
        const a = analyzePassword(password);
        out.length.textContent = a.length;
        out.uppercase.textContent = a.uppercase;
        out.lowercase.textContent = a.lowercase;
        out.digits.textContent = a.digits;
        out.special.textContent = a.special;
        out.entropy.textContent = a.entropy;
        const bits = Number(a.entropy);
        const [cls, label] = strength(bits);
        badge.className = 'pw-badge ' + cls;
        badge.textContent = label;
        const pct = Math.min(100, bits / 128 * 100);
        meterFill.style.width = pct.toFixed(1) + '%';
        meterFill.style.setProperty('--bw', pct > 0 ? (100 / pct * 100).toFixed(1) + '%' : '100%');
        meterBits.textContent = a.entropy + TX.bits;
    }

    function run() {
        const length = readLength();
        if (length === null) { lengthInput.focus(); return; }
        current = generatePassword(length);
        paintPassword(current);
        updateAnalysis(current);
        if (window.transcribePasswordDNA) window.transcribePasswordDNA(current);
        if (dockPw) {
            dockPw.textContent = current;
            dockPw.classList.remove('flash'); void dockPw.offsetWidth; dockPw.classList.add('flash');
        }
    }

    function copyPassword() {
        if (!current) { toast(TX.first); return; }
        if (!window.DP) return;
        window.DP.copy(current, TX.copied).then(() => {
            if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) { /* ignore */ } } // subtle haptic confirmation on phones
            copyBtn.classList.add('ok');
            copyLabel.textContent = TX.copiedBtn;
            if (copyIcon) copyIcon.textContent = '✓';
            setTimeout(() => {
                copyBtn.classList.remove('ok');
                copyLabel.textContent = TX.copy;
                if (copyIcon) copyIcon.textContent = '⧉';
            }, 1800);
        });
    }

    lengthRange.addEventListener('input', () => { lengthInput.value = lengthRange.value; readLength(); syncRange(Number(lengthRange.value)); });
    lengthRange.addEventListener('change', run);
    lengthInput.addEventListener('input', () => { const v = Number(lengthInput.value); if (readLength() !== null) syncRange(v); });
    lengthInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); run(); } });
    document.querySelectorAll('[data-len]').forEach((b) => b.addEventListener('click', () => {
        lengthInput.value = b.dataset.len; readLength(); syncRange(Number(b.dataset.len)); run();
    }));
    toggles.forEach((t) => t.addEventListener('change', run));
    generateBtn.addEventListener('click', run);
    copyBtn.addEventListener('click', copyPassword);
    const quick = $('pw-copy'); if (quick) quick.addEventListener('click', copyPassword);

    // Keyboard: G generates, C copies (ignored while typing in a field).
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
        const k = (e.key || '').toLowerCase();
        if (k === 'g') { e.preventDefault(); run(); }
        else if (k === 'c') { e.preventDefault(); copyPassword(); }
    });

    // Quick-action dock (phones / single-column layout): once the main
    // Generate | Copy buttons scroll above the screen, a slim bar with the
    // current password, Copy and Generate stays at the bottom.
    if (dock) {
        $('dock-copy').addEventListener('click', copyPassword);
        $('dock-gen').addEventListener('click', run);
        const btnRow = generateBtn.closest('.gen-btns');
        const setDock = (on) => {
            dock.classList.toggle('show', on);
            document.body.classList.toggle('dock-on', on);
        };
        if ('IntersectionObserver' in window && btnRow) {
            new IntersectionObserver((entries) => {
                const e = entries[0];
                // Show only when the buttons are out of view *above* the screen (user scrolled down).
                setDock(!e.isIntersecting && e.boundingClientRect.top < 0 && window.matchMedia('(max-width: 1080px)').matches);
            }, { threshold: 0 }).observe(btnRow);
        }
    }

    syncRange(Number(lengthInput.value) || 32);
    // Initialize with a default password (generated locally, never sent anywhere).
    run();
})();
