/* DNAPass · DNA TV engine — the ORIGINAL helix animation, extracted verbatim
   from the previous inline <script> of index.html / dnapass.html (identical in
   both). Only moved to an external file so the pages can run under a strict
   Content-Security-Policy (no inline scripts). Exposes window.DNATV. */
/* =================================================================
   DNA helix — port of the "Domain DNA" animator, full width.
   -----------------------------------------------------------------
   * SVG: two <circle> bases per pair + all rungs in a single <path>.
   * Pair i sits at x = x0 + i*9.4 with angle phase + i*0.4 rad;
     y = 55 ± 38·sin, and depth (cos) drives radius 2.2–3.8 and
     opacity 0.4–1.0, which reads as 3D without any shading.
   * Colours: A #39ff14 · T #ff2e63 · C #00f0ff · G #ffcc00,
     complementary strand by Watson-Crick pairing.
   * The number of pairs is recomputed from the card width, so the
     helix always runs edge to edge inside the page margins.
   * While a new digest is being computed the helix "sequences":
     it spins 5x faster and the bases flicker (cosmetic
     Math.random only), then settles on the real sequence.
   * Digest -> bases: 2 bits per base (00 A · 01 C · 10 G · 11 T),
     so a 32-byte SHA-256/HMAC gives 128 bases.
   Honours prefers-reduced-motion, has a pause button and stops
   when the card is off-screen or the tab is hidden.
   ================================================================= */
(function (global) {
    'use strict';

    const NS = 'http://www.w3.org/2000/svg';
    const PAIR = { A: 'T', T: 'A', C: 'G', G: 'C' };
    const SPACING = 9.4, STEP = 0.4, AMP = 38, MID = 55, VB_H = 110, MARGIN = 14;
    const SPIN = 0.022, SPIN_FAST = 0.11;           // rad per 60 Hz frame
    const SCRAMBLE_MS = 550;

    function bytesToBases(bytes) {
        let s = '';
        for (const b of bytes) s += 'ACGT'[(b >> 6) & 3] + 'ACGT'[(b >> 4) & 3] + 'ACGT'[(b >> 2) & 3] + 'ACGT'[b & 3];
        return s;
    }

    function svgEl(tag, attrs) {
        const e = document.createElementNS(NS, tag);
        for (const k in attrs) e.setAttribute(k, attrs[k]);
        return e;
    }

    class DNATV {
        constructor(root) {
            this.root = root;
            this.svg = root.querySelector('svg');
            this.g = this.svg.querySelector('g');
            this.seqEl = root.querySelector('[data-dnatv-seq]');
            this.fpEl = root.querySelector('[data-dnatv-fp]');
            this.pauseBtn = root.querySelector('[data-dnatv-pause]');

            this.bases = '';
            this.phase = 0;
            this.els = [];
            this.n = 0;
            this.x0 = MARGIN;
            this.scramble = true;                     // flicker until the first digest lands
            this.frame = 0;
            this.colorsDirty = true;
            this.visible = true;
            this.paused = false;
            this.reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

            this.layout();
            if ('ResizeObserver' in window) new ResizeObserver(() => this.layout()).observe(this.svg.parentElement);
            else window.addEventListener('resize', () => this.layout());
            if ('IntersectionObserver' in window) {
                new IntersectionObserver(es => { this.visible = es[0].isIntersecting; }).observe(root);
            }
            if (this.pauseBtn) this.pauseBtn.addEventListener('click', () => this.togglePause());

            this.last = performance.now();
            const tick = t => {
                const dt = Math.min(50, t - this.last);
                this.last = t;
                if (!document.hidden && this.visible && !this.reduce.matches && !this.paused) {
                    this.phase += (this.scramble ? SPIN_FAST : SPIN) * dt / 16.667;
                    if (this.scramble && ++this.frame % 3 === 0) {
                        let r = '';
                        for (let i = 0; i < this.n; i++) r += 'ACGT'[Math.random() * 4 | 0];
                        this.bases = r;
                        this.colorsDirty = true;
                    }
                    this.paint();
                }
                requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
        }

        // Fit as many pairs as the card width allows, keeping the
        // original proportions (scale 1x on phones up to 1.9x on desktop).
        layout() {
            const w = this.svg.parentElement.clientWidth || 320;
            const scale = Math.min(1.9, Math.max(1, w / 320));
            const vbW = w / scale;
            const n = Math.max(8, Math.floor((vbW - 2 * MARGIN) / SPACING) + 1);
            this.x0 = (vbW - (n - 1) * SPACING) / 2;
            this.svg.setAttribute('viewBox', '0 0 ' + vbW.toFixed(1) + ' ' + VB_H);
            if (n !== this.n || this.layoutW !== vbW) {
                this.n = n;
                this.layoutW = vbW;
                this.g.textContent = '';
                this.els = [];
                // All rungs live in ONE <path>: a single attribute write per frame.
                this.rungs = svgEl('path', { class: 'rung' });
                this.g.append(this.rungs);
                this.xs = [];
                for (let i = 0; i < n; i++) {
                    const x = (this.x0 + i * SPACING).toFixed(1);
                    this.xs.push(x);
                    // cx is fixed per pair, so it is written once here, not every frame.
                    const a = svgEl('circle', { cx: x, r: '3' }), b = svgEl('circle', { cx: x, r: '3' });
                    this.g.append(a, b);
                    this.els.push([a, b]);
                }
                this.colorsDirty = true;
            }
            this.paint();
        }

        paint() {
            const len = this.bases.length;
            let d = '';
            for (let i = 0; i < this.els.length; i++) {
                const [a, b] = this.els[i];
                const x = this.xs[i];
                const s = Math.sin(this.phase + i * STEP), c = Math.cos(this.phase + i * STEP);
                const y1 = (MID + AMP * s).toFixed(1), y2 = (MID - AMP * s).toFixed(1);
                d += 'M' + x + ' ' + y1 + 'V' + y2;
                a.setAttribute('cy', y1);
                a.setAttribute('r', (2.2 + 1.6 * (c + 1) / 2).toFixed(2));
                a.setAttribute('opacity', (0.4 + 0.6 * (c + 1) / 2).toFixed(2));
                b.setAttribute('cy', y2);
                b.setAttribute('r', (2.2 + 1.6 * (1 - c) / 2).toFixed(2));
                b.setAttribute('opacity', (0.4 + 0.6 * (1 - c) / 2).toFixed(2));
                if (this.colorsDirty) {
                    const base = len ? this.bases[i % len] : '';
                    a.setAttribute('class', base);
                    b.setAttribute('class', PAIR[base] || '');
                }
            }
            this.rungs.setAttribute('d', d);
            this.colorsDirty = false;
        }

        togglePause() {
            this.paused = !this.paused;
            this.pauseBtn.setAttribute('aria-pressed', String(this.paused));
            this.pauseBtn.textContent = this.paused ? '▶ play' : '❚❚ pause';
        }

        /** Start the "sequencing" flicker (e.g. while a digest is computed). */
        sequencing() {
            if (!this.reduce.matches) this.scramble = true;
        }

        /** Show a 32-byte digest: flicker briefly, then settle on its bases. */
        setBytes(bytes, prefix) {
            const bases = bytesToBases(bytes);
            const hex = Array.from(bytes, x => x.toString(16).padStart(2, '0')).join('');
            const apply = () => {
                this.scramble = false;
                this.bases = bases;
                this.colorsDirty = true;
                this.paint();
                if (this.seqEl) {
                    this.seqEl.textContent = '';
                    const frag = document.createDocumentFragment();
                    for (const ch of bases) {
                        const sp = document.createElement('span');
                        sp.className = ch;
                        sp.textContent = ch;
                        frag.appendChild(sp);
                    }
                    this.seqEl.appendChild(frag);
                }
                if (this.fpEl) this.fpEl.textContent = (prefix || 'sha256') + ':' + hex.match(/.{8}/g).join(' ');
            };
            clearTimeout(this.settleTimer);
            if (this.reduce.matches) { apply(); return; }
            this.scramble = true;
            this.settleTimer = setTimeout(apply, SCRAMBLE_MS);
        }
    }

    global.DNATV = {
        mount: root => new DNATV(root),
        bytesToBases,
        async sha256(text) {
            return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
        },
        hasSubtle: !!(global.crypto && global.crypto.subtle)
    };
})(window);
