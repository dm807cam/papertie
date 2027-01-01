class Page {
  start() {
    this.html = document.documentElement;
    this.frame = this.frame.bind(this);
    this.onResize = () => this.setup();
    this.onMove = (e) => {
      this.tx = (e.clientX / (window.innerWidth || 1) - 0.5) * 2;
      this.ty = (e.clientY / (window.innerHeight || 1) - 0.5) * 2;
    };
    this.mx = 0; this.my = 0; this.tx = 0; this.ty = 0;
    this.mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    if (this.mq) {
      if (this.mq.addEventListener) this.mq.addEventListener('change', this.onResize);
      else if (this.mq.addListener) this.mq.addListener(this.onResize);
    }
    window.addEventListener('resize', this.onResize);
    window.addEventListener('pointermove', this.onMove, { passive: true });
    this.buildGalaxy();
    this.bind();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (this.root) this.setup(); });
  }

  bind() {
    const el = document.querySelector('.pt');
    this.root = el;
    if (!el) return;
    this.sceneMap = new Map();
    if (this.ro) this.ro.disconnect();
    if (window.ResizeObserver) {
      this.ro = new ResizeObserver(() => {
        this.needMeasure = true;
        if (!this.live && !this.pending) {
          this.pending = requestAnimationFrame(() => { this.pending = 0; if (!this.live && this.needMeasure) { this.needMeasure = false; this.measure(); } });
        }
      });
      this.ro.observe(el);
    }
    this.setup();
  }

  // Scroll motion runs only in a window-sized view with Reduce Motion off. Anywhere else
  // (a very tall view, or Reduce Motion on) every scene rests in its finished state.
  setup() {
    const root = this.root;
    if (!root) return;
    const h = window.innerHeight || 900;
    const tallest = Math.max(1400, ((window.screen && (window.screen.availHeight || window.screen.height)) || 0) + 120);
    const live = !(this.mq && this.mq.matches) && h <= tallest;
    this.live = live;
    this.vh = live ? h : 900;
    this.html.classList.toggle('pt-live', live);
    root.style.setProperty('--vh', this.vh + 'px');
    this.measure();
    if (live) {
      if (!this.raf) { this.last = 0; this.raf = requestAnimationFrame(this.frame); }
    } else {
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.settle();
    }
  }

  settle() {
    (this.scenes || []).forEach((s) => { s.el.style.removeProperty('--p'); s.el.style.removeProperty('--hs'); s.cur = -1; s.shown = -1; });
    this.root.style.removeProperty('--page-p');
    this.pg = -1;
    if (this.hero) { this.hero.style.removeProperty('--mx'); this.hero.style.removeProperty('--my'); }
    this.scaleP = 1;
    this.drawGalaxy(1);
  }

  measure() {
    const root = this.root;
    if (!root) return;
    const rr = root.getBoundingClientRect();
    this.rootH = rr.height;
    const list = [];
    root.querySelectorAll('.track, .view, .exit').forEach((el) => {
      let s = this.sceneMap.get(el);
      if (!s) { s = { el, cur: -1, shown: -1 }; this.sceneMap.set(el, s); }
      const r = el.getBoundingClientRect();
      s.top = r.top - rr.top; s.h = r.height;
      s.kind = el.classList.contains('track') ? 0 : el.classList.contains('exit') ? 2 : 1;
      s.scale = el.id === 'scale';
      list.push(s);
    });
    this.scenes = list;
    this.hero = root.querySelector('.hero');

    // the board fits itself beside its caption, or crops like the endless board it is
    const bs = root.querySelector('.boardstage');
    if (bs) {
      const w = bs.clientWidth, h = bs.clientHeight, wide = w >= 1180;
      const world = bs.querySelector('.world');
      let ws, wy = '';
      if (wide) {
        ws = Math.max(0.5, Math.min(1, (w - 364) / 1120, (h - 170) / 650));
      } else {
        // the caption lies across the top: the board starts below it and ends above the tools
        const from = bs.querySelector('.cap').getBoundingClientRect().bottom - bs.getBoundingClientRect().top + 16;
        const room = h - 90 - from;
        ws = Math.max(0.62, Math.min(1, w / 1120, room / 680));
        wy = (from + Math.max(0, room - 680 * ws) / 2 + 360 * ws).toFixed(1) + 'px';
      }
      world.style.setProperty('--ws', ws.toFixed(3));
      world.style.setProperty('--wy', wy);
      bs.style.setProperty('--shift', (wide ? 166 : 0) + 'px');
    }
    const pv = root.querySelector('.pv');
    if (pv) pv.style.setProperty('--pvs', Math.min(1, (pv.clientWidth - 12) / 520).toFixed(3));

    // the book: where the note lifts from, where it lands, and the tie back to its source
    const win = root.querySelector('.win');
    if (win) {
      const wr = win.getBoundingClientRect();
      const card = win.querySelector('.srccard'), ins = win.querySelector('.ins');
      const inner = win.querySelector('.slotin'), cd = win.querySelector('.chipdot');
      if (card && ins && wr.width) {
        const sr = card.getBoundingClientRect(), ir = ins.getBoundingClientRect();
        const set = (k, v) => win.style.setProperty(k, String(Math.round(v * 10) / 10));
        set('--x0', sr.left - wr.left); set('--y0', sr.top - wr.top); set('--gw', sr.width);
        set('--x1', ir.left - wr.left + Math.max(0, Math.min(44, (ir.width - sr.width) / 2)));
        set('--y1', ir.top - wr.top + 12);
        if (inner) set('--hp', inner.offsetHeight);
        const path = win.querySelector('.rpath'), end = win.querySelector('.rend');
        if (path && end && cd) {
          const cr = cd.getBoundingClientRect();
          const sx = cr.left + cr.width / 2 - wr.left, sy = cr.top + cr.height / 2 - wr.top;
          const ex = sr.left - wr.left, ey = sr.top + sr.height / 2 - wr.top;
          if (ex - sx > 18) {
            const k = (ex - sx) / 2;
            path.setAttribute('d', 'M' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ' C' + (sx + k).toFixed(1) + ' ' + sy.toFixed(1) + ' ' + (ex - k).toFixed(1) + ' ' + ey.toFixed(1) + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1));
            end.setAttribute('cx', ex.toFixed(1)); end.setAttribute('cy', ey.toFixed(1));
          }
        }
      }
    }

    const cv = root.querySelector('.galaxy');
    if (cv) {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = Math.round(r.width), H = Math.round(r.height);
      if (W && H) {
        if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
        this.cv = cv; this.cw = W; this.ch = H; this.dpr = dpr;
        this.countEl = root.querySelector('.count');
        this.textEnd = root.querySelector('.scaletext').getBoundingClientRect().bottom - r.top;
        this.drawGalaxy(this.live ? (this.scaleP || 0) : 1);
      }
    }
  }

  frame(ts) {
    this.raf = requestAnimationFrame(this.frame);
    if (!this.root || !this.root.isConnected) { this.bind(); return; }
    if (this.needMeasure) { this.needMeasure = false; this.measure(); }
    const root = this.root, vh = this.vh;
    const top = root.getBoundingClientRect().top;
    const dt = this.last ? Math.min(64, ts - this.last) : 16;
    this.last = ts;
    const k = 1 - Math.exp(-dt / 105);
    const scenes = this.scenes || [];
    for (let i = 0; i < scenes.length; i++) {
      const s = scenes[i], y = s.top + top;
      let t = s.kind === 0 ? -y / Math.max(1, s.h - vh) : s.kind === 2 ? -y / Math.max(1, s.h) : (vh * 0.92 - y) / (vh * 0.47 + s.h * 0.5);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      if (s.cur < 0) s.cur = t; else s.cur += (t - s.cur) * k;
      if (Math.abs(t - s.cur) < 0.0004) s.cur = t;
      if (Math.abs(s.cur - s.shown) > 0.0003) {
        s.shown = s.cur;
        s.el.style.setProperty(s.kind === 2 ? '--hs' : '--p', s.cur.toFixed(4));
        if (s.scale) { this.scaleP = s.cur; this.drawGalaxy(s.cur); }
      }
    }
    const pg = Math.max(0, Math.min(1, -top / Math.max(1, this.rootH - vh)));
    if (Math.abs(pg - (this.pg || 0)) > 0.0005) { this.pg = pg; root.style.setProperty('--page-p', pg.toFixed(4)); }
    if (this.hero && top > -this.vh * 1.2) {
      const nx = this.mx + (this.tx - this.mx) * k * 0.6, ny = this.my + (this.ty - this.my) * k * 0.6;
      if (Math.abs(nx - this.mx) > 0.0008 || Math.abs(ny - this.my) > 0.0008) {
        this.mx = nx; this.my = ny;
        this.hero.style.setProperty('--mx', nx.toFixed(3)); this.hero.style.setProperty('--my', ny.toFixed(3));
      }
    }
  }

  // A board of some thousands of notes, in clusters, laid out once from a fixed seed.
  buildGalaxy() {
    let seed = 20261223;
    const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const cols = ['#E0566C', '#E29A45', '#86B25E', '#5CA2E0', '#A08AE0', '#F08FB3', '#B3AC9E'];
    const R = 24000, clusters = [{ x: 0, y: 0, r: 1300, col: cols[0] }], notes = [], ties = [];
    const home = [[290, 150, 220, 114], [560, 330, 240, 170], [850, 150, 220, 114], [1130, 300, 200, 165], [880, 560, 220, 118], [570, 128, 210, 96], [1220, 96, 190, 96], [290, 390, 210, 60], [290, 600, 210, 136], [560, 628, 200, 78], [1210, 560, 200, 96]];
    home.forEach((n, i) => notes.push({ x: n[0] - 850, y: n[1] - 416, w: n[2], h: n[3], c: 0, k: 0.8, tied: i < 5 ? 1 : i === 8 || i === 9 ? 3 : 0 }));
    ties.push([0, 1, 0], [1, 2, 0], [2, 3, 0], [3, 4, 0], [8, 9, 2]);
    let tries = 0;
    while (clusters.length < 48 && tries++ < 6000) {
      const ring = clusters.length < 7, a = ring ? clusters.length * 1.0472 + 0.35 : rnd() * 6.2832;
      const d = ring ? 3600 + rnd() * 700 : 5200 + Math.sqrt(rnd()) * (R - 7400), cells = ring ? 5 + Math.floor(rnd() * 2) : 5 + Math.floor(rnd() * 6);
      const c = { x: Math.cos(a) * d, y: Math.sin(a) * d, r: cells * 250, cells, col: cols[clusters.length % cols.length] };
      if (!ring && clusters.some((o) => Math.hypot(o.x - c.x, o.y - c.y) < o.r + c.r + 500)) continue;
      const ci = clusters.length;
      clusters.push(c);
      const first = notes.length;
      for (let gy = -cells; gy <= cells; gy++) {
        for (let gx = -cells; gx <= cells; gx++) {
          const q = Math.hypot(gx, gy * 0.8) / cells;
          if (q > 1.15 || rnd() > Math.exp(-q * q * 1.8)) continue;
          notes.push({ x: c.x + gx * 250 + (rnd() - 0.5) * 70 - 100, y: c.y + gy * 176 + (rnd() - 0.5) * 50 - 60, w: 150 + rnd() * 70, h: 70 + rnd() * 84, c: ci, k: rnd(), tied: 0 });
        }
      }
      for (let i = first; i < notes.length - 2; i++) {
        if (rnd() > 0.15) continue;
        const j = i + 1 + Math.floor(rnd() * 2), A = notes[i], B = notes[j];
        if (Math.abs(B.x - A.x) < 720 && Math.abs(B.y - A.y) < 420) { ties.push([i, j, ci]); A.tied = B.tied = ci % cols.length + 1; }
      }
    }
    const links = [], seen = {};
    clusters.forEach((c, i) => {
      let best = -1, bd = 1e12;
      clusters.forEach((o, j) => { if (i === j) return; const d = Math.hypot(o.x - c.x, o.y - c.y); if (d < bd) { bd = d; best = j; } });
      const key = Math.min(i, best) + '-' + Math.max(i, best);
      if (best >= 0 && !seen[key]) { seen[key] = 1; links.push([i, best]); }
    });
    this.gx = { R, clusters, notes, ties, links, cols };
  }

  drawGalaxy(p) {
    const cv = this.cv, g = this.gx;
    if (!cv || !g || !this.cw) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const W = this.cw, H = this.ch, narrow = window.innerWidth < 900;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const cx = narrow ? W * 0.5 : W * 0.7, cy = narrow ? (this.textEnd + H) / 2 : H * 0.53;
    const span = narrow ? Math.max(120, Math.min(W, (H - this.textEnd - 40) / 0.82)) : Math.min(W * 0.56, H);
    const z0 = narrow ? 0.3 : 0.44, z1 = span * 0.41 / g.R;
    const e = p * p * (3 - 2 * p);
    const z = Math.exp(Math.log(z0) + (Math.log(z1) - Math.log(z0)) * e);
    const far = Math.max(0, Math.min(1, (0.07 - z) / 0.04));
    if (far > 0) {
      ctx.lineWidth = 1;
      g.links.forEach(([a, b]) => {
        const A = g.clusters[a], B = g.clusters[b], mx = cx + (A.x + B.x) / 2 * z;
        ctx.globalAlpha = far * 0.42; ctx.strokeStyle = A.col;
        ctx.beginPath(); ctx.moveTo(cx + A.x * z, cy + A.y * z);
        ctx.bezierCurveTo(mx, cy + A.y * z, mx, cy + B.y * z, cx + B.x * z, cy + B.y * z); ctx.stroke();
      });
    }
    const near = Math.max(0, Math.min(1, (z - 0.03) / 0.05));
    if (near > 0) {
      ctx.lineWidth = Math.max(0.7, Math.min(1.6, z * 4));
      g.ties.forEach(([a, b, c]) => {
        const A = g.notes[a], B = g.notes[b];
        const ax = cx + (A.x + A.w) * z, ay = cy + (A.y + A.h / 2) * z, bx = cx + B.x * z, by = cy + (B.y + B.h / 2) * z;
        if (Math.max(ax, bx) < 0 || Math.min(ax, bx) > W || Math.max(ay, by) < 0 || Math.min(ay, by) > H) return;
        const k = (bx - ax) / 2;
        ctx.globalAlpha = near * 0.95; ctx.strokeStyle = g.clusters[c].col;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.bezierCurveTo(ax + k, ay, bx - k, by, bx, by); ctx.stroke();
      });
    }
    const notes = g.notes;
    for (let i = 0; i < notes.length; i++) {
      const n = notes[i], x = cx + n.x * z, y = cy + n.y * z, w = n.w * z, h = n.h * z;
      if (x > W + 2 || y > H + 2 || x + w < -2 || y + h < -2) continue;
      if (w < 5) {
        const s = Math.max(1.1, w * 0.6);
        ctx.globalAlpha = n.tied ? 0.95 : 0.4 + 0.5 * n.k;
        ctx.fillStyle = n.tied ? g.cols[n.tied - 1] : '#F2EFE8';
        ctx.fillRect(x, y, s, Math.max(1.1, s * 0.7));
        continue;
      }
      const r = Math.min(12 * z, h / 3);
      ctx.globalAlpha = 1;
      ctx.fillStyle = w < 26 ? '#383733' : '#2C2B28';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
      ctx.fill();
      if (w >= 9 && w < 26) {
        ctx.globalAlpha = 0.5; ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 0.5; ctx.stroke();
        ctx.globalAlpha = 0.34; ctx.fillStyle = n.tied ? g.cols[n.tied - 1] : '#F2EFE8';
        ctx.fillRect(x + w * 0.14, y + h * 0.2, w * 0.42, Math.max(1, h * 0.09));
      }
      if (w >= 26) {
        ctx.globalAlpha = 0.6; ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 0.5; ctx.stroke();
        const ink = Math.max(0, Math.min(1, (w - 26) / 34)), pad = 17 * z, bar = Math.max(1.5, 7 * z);
        ctx.fillStyle = '#F2EFE8';
        ctx.globalAlpha = 0.62 * ink; ctx.fillRect(x + pad, y + pad, w * 0.46, bar);
        ctx.globalAlpha = 0.24 * ink;
        if (h > 56 * z) ctx.fillRect(x + pad, y + pad + bar * 2.6, w * 0.7, bar * 0.8);
        if (h > 90 * z) ctx.fillRect(x + pad, y + pad + bar * 4.6, w * 0.56, bar * 0.8);
        if (n.tied) { ctx.globalAlpha = ink; ctx.fillStyle = g.cols[n.tied - 1]; ctx.beginPath(); ctx.arc(x + w - 16 * z, y + 17 * z, Math.max(1.2, 4 * z), 0, 6.2832); ctx.fill(); }
      }
    }
    ctx.globalAlpha = 1;
    if (this.countEl) {
      const v = p > 0.985 ? '1,000,000' : Math.round(Math.exp(Math.log(2418) + (Math.log(1000000) - Math.log(2418)) * e)).toLocaleString('en-GB');
      if (this.countEl.textContent !== v) this.countEl.textContent = v;
    }
  }
}

new Page().start();

// The Native picture tries on an accent colour and an appearance.
const picture = document.querySelector('.pv');
const press = (group, pressed) => group.forEach((b) => b.setAttribute('aria-pressed', String(b === pressed)));
const accents = document.querySelectorAll('[data-accent]');
accents.forEach((b) => b.addEventListener('click', () => {
  picture.style.setProperty('--accent', b.dataset.accent);
  press(accents, b);
}));
const looks = document.querySelectorAll('[data-look]');
looks.forEach((b) => b.addEventListener('click', () => {
  picture.classList.toggle('dark', b.dataset.look === 'dark');
  press(looks, b);
}));
