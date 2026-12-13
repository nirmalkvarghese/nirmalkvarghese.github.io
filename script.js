/* ✏️ TELEGRAM SETUP (see the instructions in telegram-worker.js)
   TELEGRAM_RELAY    = the address of your Cloudflare Worker, e.g. 'https://say-hello.yourname.workers.dev'
   TELEGRAM_USERNAME = your Telegram username without the @, used for the "chat with me directly" link */
const TELEGRAM_RELAY = '';
const TELEGRAM_USERNAME = '';

/* ✏️ EDIT: your thoughts. They show in the bubble by the door and in the Thoughts section */
const THOUGHTS = [
  'The best photos are rarely planned. They happen while you are busy living.',
  'Every place you visit leaves a little of itself in you.',
  'Write it down. Memory is generous, but it isn’t reliable.',
  'Some doors only open when you stop staring at them.',
  'Winter teaches patience. Summer teaches you it was worth it.',
  'Curiosity is the cheapest ticket to anywhere.',
  'You don’t find yourself. You build yourself, one small choice at a time.',
  'Slow mornings and strong coffee fix more than we admit.'
];
{
  const $ = s => document.querySelector(s),
    root = document.documentElement;
  const DPR = Math.min(devicePixelRatio || 1, 1.5);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, k) => a + (b - a) * k;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const easeIO = k => k < .5 ? 4 * k * k * k : 1 - ((-2 * k + 2) ** 3) / 2;
  const easeSine = k => -(Math.cos(Math.PI * k) - 1) / 2;
  function rng(seed) {
    return () => {
      seed |= 0;
      seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function sprite(size, fn) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    fn(c.getContext('2d'), size);
    return c;
  }
  function radial(g, s, stops) {
    const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    stops.forEach(([o, c]) => gr.addColorStop(o, c));
    g.fillStyle = gr;
    g.fillRect(0, 0, s, s);
  }

  const sprDot = sprite(32, (g, s) => radial(g, s, [[0, 'rgba(255,255,255,1)'], [.35, 'rgba(240,246,255,.85)'], [1, 'rgba(255,255,255,0)']]));
  const sprGlow = sprite(48, (g, s) => radial(g, s, [[0, 'rgba(255,236,180,1)'], [.3, 'rgba(255,200,120,.55)'], [1, 'rgba(255,180,90,0)']]));
  const sprSteam = sprite(64, (g, s) => radial(g, s, [[0, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]));
  const sprMist = sprite(64, (g, s) => radial(g, s, [[0, 'rgba(200,225,255,.9)'], [1, 'rgba(200,225,255,0)']]));
  const sprCrystal = sprite(48, (g, s) => {
    g.translate(s / 2, s / 2);
    g.strokeStyle = 'rgba(255,255,255,.95)';
    g.lineWidth = 1.5;
    g.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      g.rotate(Math.PI / 3);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -s * .42);
      g.moveTo(0, -s * .22);
      g.lineTo(-s * .09, -s * .31);
      g.moveTo(0, -s * .22);
      g.lineTo(s * .09, -s * .31);
      g.stroke();
    }
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(0, 0, 2.2, 0, 7);
    g.fill();
  });

  const sprCloud = sprite(64, (g, s) => radial(g, s, [[0, 'rgba(62,74,78,1)'], [.5, 'rgba(78,90,94,.6)'], [1, 'rgba(90,100,104,0)']]));
  const PETALS = [[255, 214, 224], [255, 243, 245], [255, 194, 209]];
  const LEAVES = [[217, 98, 43], [232, 163, 58], [184, 67, 42], [240, 194, 90]];
  /* ---- seasons, following the UK calendar ---- */
  const ORDER = ['winter', 'spring', 'summer', 'autumn'];
  const nextSeason = k => k === 'monsoon' ? 'autumn' : ORDER[(ORDER.indexOf(k) + 1) % 4];
  const ukNow = () => {
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', month: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    const v = t => +p.find(x => x.type === t).value;
    return { month: v('month'), hour: v('hour'), minute: v('minute') };
  };
  const seasonOf = m => m === 12 || m <= 2 ? 'winter' : m <= 5 ? 'spring' : m <= 8 ? 'summer' : 'autumn';
  const PAL = {
    spring: { sky: ['#4a86c8', '#9cc4e6', '#f6d3c8', '#ffe9d6'], sun: ['#fffdf2', '#ffe9a8'], r1: '#9fb8a6', h1: 'rgba(255,230,220,.5)', r2: '#7aa56a', h2: 'rgba(255,225,215,.3)',
      trees: ['#f7b8d0', '#ffd1e0', '#8cc56b', '#f3a6c4'], ground: ['#b5d77a', '#82b84e', '#4f8a33'], dots: ['#ffffff', '#fff2a8', '#f7b8d0', '#c9b8ff', '#ffd1e0'], grass: [95, 45, 28], fall: .6 },
    summer: { sky: ['#2d5c98', '#7ea4c9', '#f3b48a', '#ffd9a3'], sun: ['#fffbe8', '#ffd27c'], r1: '#86a28f', h1: 'rgba(255,214,170,.55)', r2: '#5e8a58', h2: 'rgba(255,210,160,.35)',
      trees: ['#34603a', '#3a6a36', '#2f5a34', '#40703c'], ground: ['#9dbb5f', '#6c9a3c', '#3a6524'], dots: ['#fff2a8', '#ffffff', '#f7b8d0', '#ffd36e', '#c9b8ff'], grass: [85, 40, 20], fall: 0 },
    autumn: { sky: ['#3b3a6b', '#8a6a8f', '#e39a6a', '#f7c07a'], sun: ['#fff3d6', '#ffb35c'], r1: '#8f7a6a', h1: 'rgba(240,170,120,.5)', r2: '#7a5a3a', h2: 'rgba(235,160,110,.35)',
      trees: ['#d9622b', '#e8a33a', '#b8432a', '#c9852e'], ground: ['#b59a5a', '#8f6f35', '#5a4220'], dots: ['#d9622b', '#e8a33a', '#b8432a', '#f0c25a', '#8a4a22'], grass: [32, 45, 25], fall: .55 }
  };
  const ICE = [226, 242, 255];
  const P = 44; // parallax padding for cached layers
  let W = 0, H = 0, L = {}, archPath = null;

  const startSeason = seasonOf(ukNow().month);
  const worlds = {
    a: { kind: startSeason, canvas: $('#cWinter'), parts: [] },
    b: { kind: nextSeason(startSeason), canvas: $('#cSummer'), parts: [] }
  };
  for (const k in worlds) worlds[k].ctx = worlds[k].canvas.getContext('2d');
  const fg = $('#fg'), fgc = fg.getContext('2d');
  const fx = [];
  const S = { open: 0, target: 0, rv: -90, phase: 'idle', outside: 'a', inside: 'b', side: -1, figX: 0, figY: 0, figO: 1, figS: 1, away: false, t0: 0, r0: 0, revealing: false, steamAcc: 0, breathT: 2 };
  const mouse = { x: 0, y: 0, tx: 0, ty: 0, touched: false };
  const fig = $('#figure'), door = $('#door'), btnT = $('#toggle') || document.createElement('button'), btnS = $('#step') || document.createElement('button'), where = $('#where');

  /* ---------- layout ---------- */
  const stage = $('#stage');

  function layout() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    if (!W || !H) return;
    for (const c of [worlds.a.canvas, worlds.b.canvas, fg]) {
      c.width = W * DPR;
      c.height = H * DPR;
      c.getContext('2d').setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    const horizon = H * .6, gy = H * .81;
    const dh = Math.min(H * .44, W * .72), dw = dh * .5;
    const cx = W < 700 ? W * .62 : W * .58;
    const dx = cx - dw / 2, dy = gy - dh, fh = dh * .8, fw = fh * .375;
    L = { horizon, gy, dh, dw, dx, dy, ft: dw * .1, fh, fw, cx, cy: dy + dh * .55, r: dw / 2 };
    const set = (k, v) => root.style.setProperty(k, v);
    set('--dx', dx + 'px');
    set('--dy', dy + 'px');
    set('--dw', dw + 'px');
    set('--dh', dh + 'px');
    set('--ft', L.ft + 'px');
    set('--cx', cx + 'px');
    set('--cy', L.cy + 'px');
    set('--gy', gy + 'px');
    const r = dw / 2, svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${dw}' height='${dh}' viewBox='0 0 ${dw} ${dh}'><path d='M0 ${dh}L0 ${r}A${r} ${r} 0 0 1 ${dw} ${r}L${dw} ${dh}Z' fill='black'/></svg>`;
    set('--arch', `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
    const by = Math.min(H + 20, gy + dh * .6);
    set('--spillPoly', `polygon(${dx}px ${gy}px, ${dx + dw}px ${gy}px, ${dx + dw * 2.2}px ${by}px, ${dx - dw * 1.2}px ${by}px)`);
    archPath = new Path2D();
    archPath.moveTo(dx, dy + dh);
    archPath.lineTo(dx, dy + r);
    archPath.arc(dx + r, dy + r, r, Math.PI, 0);
    archPath.lineTo(dx + dw, dy + dh);
    archPath.closePath();
    fig.style.width = fw + 'px';
    fig.style.height = fh + 'px';
    if (S.phase === 'idle' || S.phase === 'arriving') placeFigure();
    buildAll();
    for (const k in worlds) {
      const w = worlds[k], n = targetCount(w.kind);
      while (w.parts.filter(p => p.native).length < n) {
        const p = {};
        spawn(w, p, true);
        w.parts.push(p);
      }
    }
  }
  function figHome(side) {
    return { x: side < 0 ? L.dx - L.dw * .55 - L.fw : L.dx + L.dw + L.dw * .55, y: L.gy + L.dh * .035 - L.fh };
  }
  function placeFigure() {
    const h = figHome(S.side);
    S.figX = h.x;
    S.figY = h.y;
  }
  function targetCount(kind) {
    const a = W * H, m = reduce ? .4 : 1;
    if (kind === 'monsoon') return Math.round(clamp(a / 1700, 260, 900) * m);
    return kind === 'winter' ? Math.round(clamp(a / 3200, 160, 560) * m) : Math.round(clamp(a / 14000, 50, 140) * m);
  }
  function inAperture(x, y) {
    const { dx, dy, dw, dh, r } = L;
    if (x < dx || x > dx + dw || y > dy + dh || y < dy) return false;
    if (y >= dy + r) return true;
    return (x - dx - r) ** 2 + (y - dy - r) ** 2 <= r * r;
  }

  /* ---------- scenery caches ---------- */
  function ridge(g, w, h, base, amp, seed, fill, rough) {
    const r = rng(seed), ph = [r() * 6, r() * 6, r() * 6, r() * 6];
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w; x += 5) g.lineTo(x, base - amp * (.5 + .25 * Math.sin(x * .004 + ph[0]) + .18 * Math.sin(x * .011 + ph[1]) + .08 * Math.sin(x * .031 + ph[2]) + rough * .05 * Math.sin(x * .09 + ph[3])));
    g.lineTo(w, h);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  }
  function haze(g, w, top, bottom, color) {
    const gr = g.createLinearGradient(0, top, 0, bottom);
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(1, color);
    g.fillStyle = gr;
    g.fillRect(0, top, w, bottom - top);
  }
  function layer(w, h) {
    const c = document.createElement('canvas');
    c.width = w * DPR;
    c.height = h * DPR;
    const g = c.getContext('2d');
    g.scale(DPR, DPR);
    return [c, g];
  }

  function build(wd) { wd.kind === 'winter' ? buildWinter(wd) : wd.kind === 'monsoon' ? buildMonsoon(wd) : wd.kind === 'summer' ? buildBeach(wd) : buildWarm(wd); }

  /* ---------- SUMMER AT THE BEACH ----------
     turquoise sea, rolling foam on the sand, sun glitter, gulls, palms, a striped umbrella */
  function buildBeach(wd) {
    const w = W + P * 2, h = H + P * 2, hz = L.horizon + P, r = rng(29);
    const [sky, s] = layer(w, h);
    let gr = s.createLinearGradient(0, 0, 0, hz);
    gr.addColorStop(0, '#1d6cc4'); gr.addColorStop(.5, '#4ea6e2'); gr.addColorStop(.9, '#b4e2f4'); gr.addColorStop(1, '#fde6b8');
    s.fillStyle = gr; s.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { // fair-weather clouds
      const cx = r() * w, cy = hz * (.12 + r() * .45), cw = 60 + r() * 150;
      for (let k = 0; k < 4; k++) { s.save(); s.translate(cx + (k - 1.5) * cw * .45, cy + (k % 2) * cw * .08); s.scale(1, .45); s.globalAlpha = .55; s.drawImage(sprSteam, -cw * .6, -cw * .6, cw * 1.2, cw * 1.2); s.restore(); }
    }
    const sx = w * .78, sy = hz * .3, sr = H * .05;
    wd.sun = [sx, sy, sr];
    s.globalCompositeOperation = 'lighter'; s.globalAlpha = .6; s.drawImage(sprGlow, sx - sr * 9, sy - sr * 9, sr * 18, sr * 18); s.globalAlpha = 1; s.globalCompositeOperation = 'source-over';
    gr = s.createRadialGradient(sx - sr * .3, sy - sr * .3, 0, sx, sy, sr); gr.addColorStop(0, '#fffef4'); gr.addColorStop(1, '#ffe48c');
    s.fillStyle = gr; s.beginPath(); s.arc(sx, sy, sr, 0, 7); s.fill();

    const [land, g] = layer(w, h);
    const shore = hz + (L.gy + P - hz) * .42;
    // the sea
    gr = g.createLinearGradient(0, hz, 0, shore);
    gr.addColorStop(0, '#16609c'); gr.addColorStop(.45, '#1f8fb8'); gr.addColorStop(1, '#4fc7c8');
    g.fillStyle = gr; g.fillRect(0, hz, w, shore - hz + 30);
    // distant headland
    g.fillStyle = 'rgba(70,120,110,.55)'; g.beginPath(); g.moveTo(-10, hz); g.quadraticCurveTo(w * .1, hz - H * .045, w * .24, hz); g.fill();
    // sun glitter on the water
    for (let i = 0; i < 220; i++) {
      const y = hz + (r() ** 1.5) * (shore - hz), spread = 20 + (y - hz) * 1.4, x = sx + (r() - .5) * spread * 2;
      g.fillStyle = `rgba(255,250,220,${.25 + r() * .5})`; g.fillRect(x, y, 2 + r() * 8 * (y - hz) / (shore - hz), 1);
    }
    // sand
    gr = g.createLinearGradient(0, shore, 0, h);
    gr.addColorStop(0, '#c9a46c'); gr.addColorStop(.18, '#e7cb98'); gr.addColorStop(.6, '#f2dcae'); gr.addColorStop(1, '#e5c28a');
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, h);
    for (let x = 0; x <= w; x += 8) g.lineTo(x, shore + Math.sin(x * .006) * 6 + Math.sin(x * .017) * 3);
    g.lineTo(w, h); g.fill();
    for (let i = 0; i < 1600; i++) { // grains
      const y = shore + r() * (h - shore); g.fillStyle = r() < .5 ? 'rgba(160,120,70,.25)' : 'rgba(255,248,230,.35)'; g.fillRect(r() * w, y, 1.2, 1.2);
    }
    for (let i = 0; i < 9; i++) { // shells and starfish
      const x = r() * w, y = shore + (.35 + r() * .6) * (h - shore), sz = 3 + r() * 5;
      if (r() < .5) { g.fillStyle = '#f08a5d'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, rr = k % 2 ? sz * .45 : sz; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * .6); } g.fill(); }
      else { g.fillStyle = '#fff4e6'; g.beginPath(); g.ellipse(x, y, sz * .7, sz * .45, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(180,140,110,.6)'; g.lineWidth = .6; g.stroke(); }
    }
    wd.sky = sky; wd.land = land; wd.shore = shore - P;
    wd.palms = [
      { x: W * .97, y: H + 30, tx: W * .86, ty: H * .28, s: H * .19, sun: true },
      { x: W * .79, y: L.gy + H * .02, tx: W * .81, ty: H * .46, s: H * .1, sun: true }
    ];
    wd.umb = { x: Math.min(L.dx + L.dw * 2.3, W * .9), y: L.gy + H * .06, s: H * .1 };
    wd.gulls = Array.from({ length: 5 }, (_, i) => ({ x: Math.random() * W, y: H * (.12 + Math.random() * .3), sp: 18 + Math.random() * 22, ph: Math.random() * 6, s: 5 + Math.random() * 6 }));
  }
  function paintBeach(g, wd, t, ox, oy) {
    const tt = reduce ? 0 : t, [sx, sy, sr] = wd.sun;
    g.drawImage(wd.sky, -P + ox, -P + oy, W + P * 2, H + P * 2);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = .18 + .06 * Math.sin(t * .7);
    g.drawImage(sprGlow, sx - P + ox - sr * 4, sy - P + oy - sr * 4, sr * 8, sr * 8);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.drawImage(wd.land, -P + ox, -P + oy, W + P * 2, H + P * 2);
    const hz = L.horizon + oy, sh = wd.shore + oy;
    // swells rolling in towards the beach
    g.lineWidth = 1.2;
    for (let i = 0; i < 7; i++) {
      const k = ((tt * .06 + i / 7) % 1), y = hz + (sh - hz) * k ** 1.4;
      g.strokeStyle = `rgba(255,255,255,${.08 + k * .22})`; g.beginPath();
      for (let x = -20; x <= W + 20; x += 14) { const yy = y + Math.sin(x * .02 + i * 2 + tt * .5) * (1 + k * 2); x < 0 ? g.moveTo(x + ox, yy) : g.lineTo(x + ox, yy); }
      g.stroke();
    }
    // waves washing up the sand and sliding back
    const reach = (L.gy + oy - sh) * .55;
    for (let i = 0; i < 3; i++) {
      const k = (tt / 6.5 + i / 3) % 1, push = Math.sin(k * Math.PI) ** .8, y0 = sh + push * reach, a = Math.sin(k * Math.PI);
      g.fillStyle = `rgba(120,215,215,${.28 * a})`; g.beginPath(); g.moveTo(0, sh - 4);
      for (let x = 0; x <= W; x += 10) g.lineTo(x, y0 + Math.sin(x * .013 + i * 2.1 + tt * .3) * 6 + Math.sin(x * .04 + i) * 2);
      g.lineTo(W, sh - 4); g.fill();
      g.strokeStyle = `rgba(255,255,255,${.85 * a})`; g.lineWidth = 2 + push * 2; g.beginPath();
      for (let x = 0; x <= W; x += 10) { const y = y0 + Math.sin(x * .013 + i * 2.1 + tt * .3) * 6 + Math.sin(x * .04 + i) * 2; x ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
    }
    // twinkles on the water
    g.fillStyle = '#fffbe6';
    for (let i = 0; i < 40; i++) { const v = Math.sin(tt * 3 + i * 12.9) ; if (v < .7) continue;
      const y = hz + ((i * 37) % 100) / 100 * (sh - hz) * .9, x = sx - P + ox + (((i * 53) % 100) / 100 - .5) * (60 + (y - hz) * 2.4);
      g.globalAlpha = (v - .7) * 3; g.fillRect(x - 2, y, 4, 1); g.fillRect(x, y - 2, 1, 4); }
    g.globalAlpha = 1;
    // gulls
    g.strokeStyle = 'rgba(40,50,60,.75)'; g.lineWidth = 1.4; g.lineCap = 'round';
    for (const b of wd.gulls) {
      const x = ((b.x + tt * b.sp) % (W + 80)) - 40 + ox * .5, y = b.y + Math.sin(tt * .7 + b.ph) * 8 + oy * .5, f = Math.sin(tt * 5 + b.ph) * b.s * .45;
      g.beginPath(); g.moveTo(x - b.s, y - f); g.quadraticCurveTo(x - b.s * .4, y - b.s * .5, x, y); g.quadraticCurveTo(x + b.s * .4, y - b.s * .5, x + b.s, y - f); g.stroke();
    }
    // beach umbrella and towel
    const u = wd.umb;
    if (u.x < W - 10) {
      const x = u.x + ox * 1.3, y = u.y + oy, s = u.s, sway = Math.sin(tt * 1.1) * .03;
      g.save(); g.translate(x, y); g.rotate(-.06);
      g.fillStyle = 'rgba(120,80,40,.18)'; g.beginPath(); g.ellipse(s * .1, s * .06, s * 1.1, s * .2, 0, 0, 7); g.fill();
      for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#ffffff' : '#2f9fd6'; g.fillRect(-s * 1.05 + k * s * .32, -s * .02, s * .32, s * .2); }
      g.strokeStyle = '#7a5a3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(s * .05, -s * 1.15); g.stroke();
      g.translate(s * .05, -s * 1.15); g.rotate(sway);
      for (let k = 0; k < 8; k++) { const a0 = Math.PI + k * Math.PI / 8, a1 = a0 + Math.PI / 8;
        g.fillStyle = k % 2 ? '#ffffff' : '#e8453c'; g.beginPath(); g.moveTo(0, 0); g.ellipse(0, s * .05, s * .85, s * .42, 0, a0, a1); g.closePath(); g.fill(); }
      g.restore();
    }
    for (const p of wd.palms) palm(g, p, tt, ox, oy);
  }

  /* ---------- MONSOON IN WAYANAD, KERALA ----------
     Misty Western Ghats ridges, areca palms on the hills, tea-estate rows,
     silver oaks, a red laterite path, puddles, coconut palms, heavy rain + lightning */
  function buildMonsoon(wd) {
    const w = W + P * 2, h = H + P * 2, hz = L.horizon + P, r = rng(53);
    const [sky, s] = layer(w, h);
    let gr = s.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#2b3638');
    gr.addColorStop(.35, '#52666a');
    gr.addColorStop(hz / h, '#a9bab4');
    gr.addColorStop(1, '#a9bab4');
    s.fillStyle = gr; s.fillRect(0, 0, w, h);
    for (let i = 0; i < 55; i++) { // heavy cloud banks
      const cx = r() * w, cy = hz * (r() ** 1.3) * .78, cw = 110 + r() * 330;
      s.save(); s.translate(cx, cy); s.scale(1, .3 + r() * .25); s.globalAlpha = .22 + r() * .38;
      s.drawImage(sprCloud, -cw, -cw, cw * 2, cw * 2); s.restore();
    }
    s.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) { const cx = r() * w, cy = hz * (.3 + r() * .4), cw = 160 + r() * 200;
      s.save(); s.translate(cx, cy); s.scale(1, .2); s.globalAlpha = .07; s.drawImage(sprSteam, -cw, -cw, cw * 2, cw * 2); s.restore(); }
    s.globalCompositeOperation = 'source-over';

    const [land, g] = layer(w, h);
    const ridges = [[H * .36, '#80968f', .7], [H * .27, '#62806e', 1], [H * .19, '#46684f', 1.3], [H * .11, '#2e4f37', 1.7]];
    ridges.forEach(([amp, col, rough], i) => {
      const base = hz + i * H * .012;
      ridge(g, w, h, base, amp, 61 + i * 7, col, rough);
      if (i >= 1) { // tiny areca palms along the slopes
        for (let k = 0; k < 26; k++) {
          const x = r() * w, y = base - amp * (.2 + r() * .35), th = (5 + r() * 7) * (1 + i * .35);
          g.strokeStyle = col === '#2e4f37' ? '#20382a' : 'rgba(40,62,48,.75)'; g.lineWidth = .8 + i * .2;
          g.beginPath(); g.moveTo(x, y); g.lineTo(x + th * .05, y - th); g.stroke();
          for (let a = 0; a < 5; a++) { const an = -Math.PI / 2 + (a - 2) * .55; g.beginPath(); g.moveTo(x + th * .05, y - th);
            g.quadraticCurveTo(x + Math.cos(an) * th * .3, y - th + Math.sin(an) * th * .3, x + Math.cos(an) * th * .45, y - th + Math.sin(an) * th * .2 + th * .12); g.stroke(); }
        }
      }
      haze(g, w, base - amp * .6, base + 2, `rgba(198,214,208,${.62 - i * .12})`);
    });
    // tea estate ground
    gr = g.createLinearGradient(0, hz, 0, h);
    gr.addColorStop(0, '#5b9145'); gr.addColorStop(.4, '#3d7533'); gr.addColorStop(1, '#214d20');
    g.fillStyle = gr; g.fillRect(0, hz, w, h - hz);
    const N = 30;
    for (let i = 1; i <= N; i++) { // curved hedgerows of tea, following the hill contours
      const k = i / N, y0 = hz + (h - hz) * k ** 1.75, amp = 3 + k * 26, lw = 1.5 + k * 15, ph = r() * 6, f = .004 + r() * .002;
      const row = (dy, col, wdt) => { g.beginPath(); for (let x = -10; x <= w + 10; x += 6) { const y = y0 + dy + Math.sin(x * f + ph) * amp + Math.sin(x * f * 3.1 + ph) * amp * .25; x < 0 ? g.moveTo(x, y) : g.lineTo(x, y); }
        g.strokeStyle = col; g.lineWidth = wdt; g.lineCap = 'round'; g.stroke(); };
      row(lw * .45, 'rgba(20,48,22,.75)', lw * .5);      // shadowed gap
      row(0, '#4f8f3c', lw);                              // bush
      row(-lw * .25, 'rgba(126,186,90,.55)', lw * .35);   // wet leaf highlight
      if (k > .25) for (let x = 0; x < w; x += 3 + (1 - k) * 8) { // individual tea bushes
        const y = y0 + Math.sin(x * f + ph) * amp + Math.sin(x * f * 3.1 + ph) * amp * .25 - lw * .2;
        g.fillStyle = r() < .5 ? 'rgba(98,160,70,.6)' : 'rgba(40,90,40,.5)';
        g.beginPath(); g.arc(x + r() * 3, y + (r() - .5) * lw * .5, lw * (.12 + r() * .14), 0, 7); g.fill();
      }
    }
    // silver oaks standing in the estate
    for (let i = 0; i < 14; i++) {
      const k = .05 + r() * .5, y = hz + (h - hz) * k ** 1.5, x = r() * w, th = H * (.05 + k * .22);
      g.strokeStyle = '#2c3a2c'; g.lineWidth = 1 + k * 3;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + th * .03, y - th); g.stroke();
      for (let b = 0; b < 26; b++) { const u = .3 + r() * .7, by = y - th * u, wdt = th * .16 * Math.sin((u - .3) / .7 * Math.PI) + th * .02, bx = x + th * .03 * u + (r() - .5) * wdt * 2;
        g.fillStyle = `rgba(${36 + r() * 18 | 0},${64 + r() * 26 | 0},${46 + r() * 12 | 0},${.55 + r() * .35})`;
        g.beginPath(); g.ellipse(bx, by, th * (.018 + r() * .03), th * (.01 + r() * .014), r() * .6 - .3, 0, 7); g.fill(); }
    }
    // red laterite path leading to the door
    const px = L.cx + P, py = L.gy + P;
    g.fillStyle = 'rgba(122,70,46,.92)';
    g.beginPath(); g.moveTo(px - L.dw * .55, py); g.lineTo(px + L.dw * .55, py);
    g.quadraticCurveTo(px + L.dw * 1.6, py + (h - py) * .5, px + L.dw * 2.4, h + 10);
    g.lineTo(px - L.dw * 1.4, h + 10); g.quadraticCurveTo(px - L.dw * .9, py + (h - py) * .5, px - L.dw * .55, py); g.fill();
    gr = g.createLinearGradient(0, py, 0, h); gr.addColorStop(0, 'rgba(200,170,150,.25)'); gr.addColorStop(1, 'rgba(60,30,20,.2)');
    g.fillStyle = gr; g.fill();
    // puddles reflecting the grey sky
    wd.puddles = [];
    for (let i = 0; i < 9; i++) {
      const k = r(), y = py + (h - py) * (.15 + k * .8), x = px + (r() - .5) * L.dw * (1.2 + k * 2.2), rx = 12 + k * 46;
      g.fillStyle = 'rgba(170,188,186,.55)'; g.beginPath(); g.ellipse(x, y, rx, rx * .22, 0, 0, 7); g.fill();
      g.strokeStyle = 'rgba(70,40,28,.5)'; g.lineWidth = 1; g.stroke();
      wd.puddles.push([x - P, y - P, rx]);
    }
    wd.sky = sky; wd.land = land;
    // coconut palms in the foreground (drawn live so they sway)
    wd.palms = [
      { x: W * .97, y: H + 30, tx: W * .86, ty: H * .26, s: H * .2 },
      { x: W * .8, y: L.gy + H * .05, tx: W * .77, ty: H * .4, s: H * .12 },
      { x: W * .04, y: H + 30, tx: W * .1, ty: H * .62, s: H * .1 }
    ];
    wd.flash = 0; wd.flashT = 3 + Math.random() * 5; wd.bolt = null; wd.splash = [];
  }
  function palm(g, p, t, ox, oy) {
    const sway = Math.sin(t * .9 + p.x) * p.s * .04, tx = p.tx + sway + ox * 1.6, ty = p.ty + oy;
    const C = p.sun ? { t: ['#8a6a45', '#a5825a', '#6e5235'], rib: '#5d8a3a', lf: ['#3f8f3c', '#5aa847'], nut: '#6b4a1f' }
                    : { t: ['#3a3528', '#4a4433', '#2b271e'], rib: '#3d4a2c', lf: ['#21402a', '#2b5233'], nut: '#5a4a22' };
    g.strokeStyle = C.t[0]; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) { // tapered trunk
      g.lineWidth = p.s * (.09 - i * .025); g.beginPath(); g.moveTo(p.x + ox * 1.6, p.y + oy);
      g.quadraticCurveTo((p.x + tx) / 2 + p.s * .25, (p.y + ty) / 2, tx, ty); g.stroke(); g.strokeStyle = i ? C.t[2] : C.t[1]; }
    for (let f = 0; f < 13; f++) { // arching fronds that droop at the tips, heavy with rain
      const side = f % 2 ? 1 : -1, spread = (f / 12) * Math.PI, dir = Math.cos(spread) * -1;
      const len = p.s * (.9 + ((f * 7) % 5) * .07), wob = Math.sin(t * 1.4 + f * 1.7) * p.s * .02;
      const rise = Math.sin(spread) * .55 + .05;
      const cx = tx + dir * len * .45, cy = ty - len * rise * .55 + wob;
      const ex = tx + dir * len * .95, ey = ty + len * (.55 - rise * .45) + wob * 2;
      const col = f % 3 ? C.lf[0] : C.lf[1];
      g.strokeStyle = C.rib; g.lineWidth = p.s * .01; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(cx, cy, ex, ey); g.stroke();
      g.strokeStyle = col; g.lineWidth = p.s * .007;
      g.beginPath();
      for (let k = 3; k < 22; k++) {
        const u = k / 22, x = (1 - u) ** 2 * tx + 2 * (1 - u) * u * cx + u * u * ex, y = (1 - u) ** 2 * ty + 2 * (1 - u) * u * cy + u * u * ey;
        const l = p.s * .2 * Math.sin(u * Math.PI) * (1 - u * .3) + p.s * .03;
        g.moveTo(x, y); g.quadraticCurveTo(x + dir * l * .25, y + l * .4, x + dir * l * .15 + l * .1, y + l);
        g.moveTo(x, y); g.quadraticCurveTo(x - dir * l * .1, y + l * .45, x - dir * l * .05 - l * .12, y + l * .95);
      }
      g.stroke();
    }
    g.fillStyle = C.nut; for (let c = 0; c < 4; c++) { g.beginPath(); g.arc(tx + (c - 1.5) * p.s * .03, ty + p.s * .04, p.s * .025, 0, 7); g.fill(); }
  }
  function paintMonsoon(g, wd, t, ox, oy) {
    const tt = reduce ? 0 : t;
    g.drawImage(wd.sky, -P + ox, -P + oy, W + P * 2, H + P * 2);
    for (let i = 0; i < 4; i++) { // low clouds drifting over the hills
      const x = ((tt * (8 + i * 4) + i * W * .33) % (W + 800)) - 400 + ox, y = H * (.12 + i * .09) + oy;
      g.save(); g.translate(x, y); g.scale(1, .28); g.globalAlpha = .35; g.drawImage(sprCloud, -400, -400, 800, 800); g.restore();
    }
    g.globalAlpha = 1;
    g.drawImage(wd.land, -P + ox, -P + oy, W + P * 2, H + P * 2);
    for (let i = 0; i < 5; i++) { // mist rolling through the valleys
      const x = ((tt * (5 + i * 3) + i * W * .27) % (W + 700)) - 350 + ox, y = L.horizon + (i - 1.5) * H * .035 + oy;
      g.save(); g.translate(x, y); g.scale(1, .1); g.globalAlpha = .4; g.drawImage(sprMist, -350, -350, 700, 700); g.restore();
    }
    g.globalAlpha = 1;
    for (const [x, y, rx] of wd.puddles) { // rain rings in the puddles
      const k = (tt * 1.6 + x) % 1;
      g.strokeStyle = `rgba(230,240,240,${.45 * (1 - k)})`; g.lineWidth = .8;
      g.beginPath(); g.ellipse(x + ox + rx * .3 * Math.sin(x), y + oy, rx * .5 * k, rx * .11 * k, 0, 0, 7); g.stroke();
    }
    for (const p of wd.palms) palm(g, p, tt, ox, oy);
    // lightning
    if (!reduce) {
      wd.flashT -= 1 / 60;
      if (wd.flashT < 0) {
        wd.flashT = 6 + Math.random() * 9; wd.flash = 1;
        if (wd === worlds[S.outside]) window.sceneSound?.thunder();
        const bx = W * (.15 + Math.random() * .7); let x = bx, y = 0; wd.bolt = [[x, y]];
        while (y < L.horizon - H * .1) { x += (Math.random() - .5) * 40; y += 18 + Math.random() * 26; wd.bolt.push([x, y]); }
      }
      if (wd.flash > .01) {
        if (wd.bolt && wd.flash > .5) { g.strokeStyle = `rgba(235,240,255,${wd.flash})`; g.lineWidth = 2; g.shadowColor = '#cfe0ff'; g.shadowBlur = 14;
          g.beginPath(); wd.bolt.forEach(([x, y], i) => i ? g.lineTo(x + ox, y + oy) : g.moveTo(x + ox, y + oy)); g.stroke(); g.shadowBlur = 0; }
        g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(200,215,235,${wd.flash * .35})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
        wd.flash *= Math.random() < .08 ? 1.6 : .88; if (wd.flash > 1) wd.flash = 1;
      }
    }
  }
  function buildAll() { for (const k in worlds) build(worlds[k]); }
  function buildWinter(wd) {
    const w = W + P * 2, h = H + P * 2, hz = L.horizon + P, r = rng(7);
    const [sky, s] = layer(w, h);
    let gr = s.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#060c1b');
    gr.addColorStop(.42, '#15233e');
    gr.addColorStop(hz / h, '#7e95b7');
    gr.addColorStop(1, '#a3b6cf');
    s.fillStyle = gr;
    s.fillRect(0, 0, w, h);
    for (let i = 0; i < 240; i++) {
      s.globalAlpha = .15 + r() * .75;
      s.fillStyle = '#fff';
      const sz = .4 + r() * 1.1;
      s.fillRect(r() * w, r() * hz * .85, sz, sz);
    }
    s.globalAlpha = 1;
    const mx = W * .2 + P, my = H * .16 + P, mr = H * .03;
    s.drawImage(sprSteam, mx - mr * 7, my - mr * 7, mr * 14, mr * 14);
    s.globalAlpha = .25;
    s.drawImage(sprSteam, mx - mr * 16, my - mr * 16, mr * 32, mr * 32);
    s.globalAlpha = 1;
    s.fillStyle = '#eef3ff';
    s.beginPath();
    s.arc(mx, my, mr, 0, 7);
    s.fill();
    const [land, g] = layer(w, h);
    ridge(g, w, h, hz, H * .22, 11, '#2f4366', 1);
    haze(g, w, hz - H * .22, hz, 'rgba(150,172,205,.55)');
    ridge(g, w, h, hz + 2, H * .11, 23, '#4a6189', 1.6);
    haze(g, w, hz - H * .1, hz + 2, 'rgba(170,190,218,.5)');
    for (let i = 0; i < 46; i++) {
      const x = r() * w, y = hz + r() * H * .025, th = 5 + r() * 16;
      g.fillStyle = `rgba(32,46,72,${.55 + r() * .35})`;
      g.beginPath();
      g.moveTo(x, y - th);
      g.lineTo(x - th * .28, y);
      g.lineTo(x + th * .28, y);
      g.fill();
    }
    gr = g.createLinearGradient(0, hz, 0, h);
    gr.addColorStop(0, '#a8bbd4');
    gr.addColorStop((L.gy + P - hz) / (h - hz), '#dce6f2');
    gr.addColorStop(1, '#f1f5fb');
    g.fillStyle = gr;
    g.fillRect(0, hz, w, h - hz);
    for (let i = 0; i < 16; i++) {
      const x = r() * w, y = hz + (r() ** 1.4) * (h - hz), rx = 80 + r() * 260, ry = rx * (.05 + .05 * (y - hz) / (h - hz));
      g.fillStyle = 'rgba(110,138,182,.16)';
      g.beginPath();
      g.ellipse(x, y + ry * .9, rx, ry, 0, 0, 7);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,.4)';
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, 7);
      g.fill();
    }
    if (wd === worlds[S.outside]) { // footprints leading to the figure
      const h0 = figHome(S.side), sx = h0.x + L.fw / 2 + P, sy = L.gy + L.dh * .035 + P;
      const ex = (S.side < 0 ? W * .06 : W * .96) + P, ey = H + P + 30, c1x = sx + (S.side < 0 ? -L.dw : L.dw), c1y = sy + (ey - sy) * .5;
      for (let i = 1; i < 34; i++) {
        const t = i / 34, it = 1 - t, x = it * it * sx + 2 * it * t * c1x + t * t * ex, y = it * it * sy + 2 * it * t * c1y + t * t * ey;
        const sc = .45 + (y - sy) / (ey - sy) * 1.6, off = (i % 2 ? 1 : -1) * 3.5 * sc;
        g.fillStyle = 'rgba(105,132,175,.35)';
        g.beginPath();
        g.ellipse(x + off, y, 3.2 * sc, 1.4 * sc, 0, 0, 7);
        g.fill();
      }
    }
    wd.sky = sky;
    wd.land = land;
  }

  function buildWarm(wd) {
    const C = PAL[wd.kind], w = W + P * 2, h = H + P * 2, hz = L.horizon + P, r = rng(19);
    const [sky, s] = layer(w, h);
    let gr = s.createLinearGradient(0, 0, 0, hz);
    gr.addColorStop(0, C.sky[0]);
    gr.addColorStop(.38, C.sky[1]);
    gr.addColorStop(.78, C.sky[2]);
    gr.addColorStop(1, C.sky[3]);
    s.fillStyle = gr;
    s.fillRect(0, 0, w, h);
    const sx = L.cx + P + W * .015, sy = hz - H * .05, sr = H * .045;
    wd.sun = [sx, sy, sr];
    s.globalCompositeOperation = 'lighter';
    s.globalAlpha = .55;
    s.drawImage(sprGlow, sx - sr * 9, sy - sr * 9, sr * 18, sr * 18);
    s.globalAlpha = 1;
    s.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 7; i++) {
      const cx = r() * w, cy = hz * (.2 + r() * .45), cw = 120 + r() * 220;
      s.save();
      s.translate(cx, cy);
      s.scale(1, .22);
      s.globalAlpha = .28 + r() * .2;
      s.drawImage(sprSteam, -cw, -cw, cw * 2, cw * 2);
      s.restore();
    }
    gr = s.createRadialGradient(sx - sr * .3, sy - sr * .3, 0, sx, sy, sr);
    gr.addColorStop(0, C.sun[0]);
    gr.addColorStop(1, C.sun[1]);
    s.fillStyle = gr;
    s.beginPath();
    s.arc(sx, sy, sr, 0, 7);
    s.fill();
    const [land, g] = layer(w, h);
    ridge(g, w, h, hz, H * .13, 31, C.r1, 1);
    haze(g, w, hz - H * .13, hz, C.h1);
    ridge(g, w, h, hz + 3, H * .07, 43, C.r2, 1.4);
    haze(g, w, hz - H * .05, hz + 3, C.h2);
    for (let i = 0; i < 22; i++) {
      const x = r() * w, y = hz - H * .01 + r() * H * .02, tr = 5 + r() * 9;
      g.fillStyle = '#4a3a28';
      g.fillRect(x - 1, y - tr * .4, 2, tr * .9);
      g.fillStyle = C.trees[i % 4];
      g.beginPath();
      g.arc(x, y - tr, tr, 0, 7);
      g.fill();
    }
    gr = g.createLinearGradient(0, hz, 0, h);
    gr.addColorStop(0, C.ground[0]);
    gr.addColorStop(.35, C.ground[1]);
    gr.addColorStop(1, C.ground[2]);
    g.fillStyle = gr;
    g.fillRect(0, hz, w, h - hz);
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = .18;
    g.drawImage(sprGlow, sx - W * .5, hz - H * .15, W, H * .45);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    const fl = C.dots;
    for (let i = 0; i < 700; i++) {
      const y = hz + (r() ** 1.6) * (h - hz), d = (y - hz) / (h - hz);
      g.fillStyle = fl[i % 5];
      g.globalAlpha = .55 + d * .4;
      g.beginPath();
      g.arc(r() * w, y, .5 + d * 2.4, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
    wd.sky = sky;
    wd.land = land;
    const n = Math.round(W / (reduce ? 9 : 4));
    wd.grass = [];
    for (let i = 0; i < n; i++) {
      const y = L.gy - L.dh * .08 + (Math.random() ** .7) * (H - L.gy + L.dh * .1 + 12), d = clamp((y - L.horizon) / (H - L.horizon), 0, 1);
      wd.grass.push({ x: Math.random() * (W + 40) - 20, y, h: 8 + 34 * d * Math.random() + 8 * d, d, c: `hsl(${C.grass[0] + Math.random() * 25},${C.grass[1] + Math.random() * 15}%,${C.grass[2] + Math.random() * 18}%)`, ph: Math.random() * 6 });
    }
    wd.grass.sort((a, b) => a.y - b.y);
  }

  /* ---------- particles ---------- */
  function spawn(wd, p, initial) {
    p.native = true;
    p.inAp = false;
    p.ph = rand(0, 6.28);
    p.dvx = 0;
    p.dvy = 0;
    if (wd.kind === 'monsoon') {
      p.type = 'rain';
      p.z = .3 + Math.random() * 1;
      p.len = 8 + 26 * p.z;
      p.vy = 620 + 640 * p.z;
      p.vx = -70 - 40 * p.z;
      p.x = rand(-40, W + 120);
      p.y = initial ? rand(-H, H) : rand(-120, -10);
      p.ground = L.horizon + (H - L.horizon) * clamp(p.z / 1.3 + rand(-.2, .2), .02, 1.05);
    } else if (wd.kind === 'winter') {
      p.type = 'snow';
      p.z = .3 + Math.random() ** 1.6 * 1.3;
      p.size = 1 + 2.6 * p.z;
      p.vy = 20 + 40 * p.z;
      p.x = rand(-30, W + 30);
      p.y = initial ? rand(-20, H) : rand(-60, -10);
      p.a = .5 + .5 * Math.min(1, p.z);
      p.crystal = p.z > 1.15 && Math.random() < .4;
      p.rot = rand(0, 6.28);
    } else if (Math.random() < PAL[wd.kind].fall) {
      p.type = 'petal';
      p.leaf = wd.kind === 'autumn';
      p.size = p.leaf ? rand(4, 8) : rand(3, 6);
      p.vy = p.leaf ? rand(18, 34) : rand(12, 24);
      p.vx = rand(10, 26);
      p.rot = rand(0, 6.28);
      p.vrot = rand(-2, 2);
      p.flip = rand(0, 6.28);
      p.col = p.leaf ? LEAVES[Math.random() * 4 | 0] : PETALS[Math.random() * 3 | 0];
      p.x = initial ? rand(-20, W) : rand(-60, W * .7);
      p.y = initial ? rand(0, H) : rand(-40, -10);
    } else {
      p.type = 'mote';
      p.size = rand(1.2, 3.4);
      p.vx = rand(3, 14);
      p.vy = rand(-8, 1);
      p.x = rand(0, W);
      p.y = initial ? rand(H * .2, H) : H + 10;
    }
  }
  function transfer(p, to) {
    const q = { native: false, x: p.x, y: p.y, vx: (p.vx || 0) * .5 + p.dvx, vy: (p.vy || 20) * .6, ph: p.ph, life: 0, rot: p.rot || 0, inAp: true };
    if (p.type === 'snow' && to.kind !== 'winter') {
      q.type = 'thaw';
      q.size = Math.max(p.size || 2, 2.6);
    } else {
      q.type = 'frost';
      q.from = p.type;
      q.size = p.size;
      q.col = p.col || [255, 240, 200];
      q.vrot = p.vrot || 1;
      q.leaf = p.leaf;
      q.ice = to.kind === 'winter';
      q.flip = p.flip || 0;
    }
    to.parts.push(q);
  }
  function update(wd, p, dt, t, role) {
    if (role === 'outside' && p.native && S.open > .05) { // draft pulls toward the doorway's lower half
      const ax = L.cx - p.x, ay = L.dy + L.dh * .72 - p.y, d = Math.hypot(ax, ay) || 1, R = L.dh * 1.15;
      if (d < R) {
        const f = (1 - d / R) ** 2 * S.open * 110;
        p.dvx += ax / d * f * dt;
        p.dvy += ay / d * f * dt * .5;
      }
    }
    p.dvx *= .985;
    p.dvy *= .985;
    switch (p.type) {
      case 'rain':
        p.x += (p.vx + p.dvx) * dt;
        p.y += p.vy * dt;
        if (p.y > p.ground) {
          if (wd.splash && wd.splash.length < 160 && p.ground < H) wd.splash.push({ x: p.x, y: p.ground, life: 0, s: p.z });
          spawn(wd, p, false);
        }
        break;
      case 'snow': {
        const wind = 12 + Math.sin(t * .13) * 10;
        p.x += (wind * p.z + Math.sin(t * .9 + p.ph) * 9 * p.z + p.dvx) * dt;
        p.y += (p.vy + p.dvy) * dt;
        p.rot += dt * .5;
        if (p.y > H + 12) spawn(wd, p, false);
        if (p.x > W + 40) p.x = -30;
        if (p.x < -40) p.x = W + 30;
        break;
      }
      case 'mote':
        p.x += (p.vx + Math.sin(t * .6 + p.ph) * 6 + p.dvx) * dt;
        p.y += (p.vy + Math.cos(t * .8 + p.ph) * 7 + p.dvy) * dt;
        if (p.x > W + 20) p.x = -20;
        if (p.y < -20) p.y = H + 10;
        if (p.y > H + 20) p.y = -10;
        break;
      case 'petal':
        p.flip += dt * 3;
        p.rot += p.vrot * dt;
        p.x += (p.vx + Math.sin(t * 1.3 + p.ph) * 14 + p.dvx) * dt;
        p.y += (p.vy + Math.cos(p.flip) * 8 + p.dvy) * dt;
        if (p.y > H + 12 || p.x > W + 20) spawn(wd, p, false);
        break;
      case 'thaw':
        p.life += dt / 2.8;
        p.rot += dt * .8;
        if (p.life < .62) {
          p.vy += (13 - p.vy) * dt * 1.5;
          p.vx *= .98;
          p.x += (p.vx + Math.sin(t * 1.5 + p.ph) * 8) * dt;
        } else p.vy += 170 * dt;
        p.y += p.vy * dt;
        if (p.life >= 1) p.dead = true;
        break;
      case 'frost':
        p.life += dt / 5;
        p.vy += (17 - p.vy) * dt;
        p.vx *= .985;
        p.rot += (p.vrot || 1) * (1 - Math.min(1, p.life * 1.6)) * dt;
        p.flip += dt * 3 * (1 - p.life);
        p.x += (p.vx + Math.sin(t + p.ph) * 6) * dt;
        p.y += p.vy * dt;
        if (p.life >= 1 || p.y > H + 10) p.dead = true;
        break;
    }
  }
  const ESC = { in: { snow: .14, petal: .45, mote: .16 }, out: { snow: .1, petal: .35, mote: .12 } };
  function stepWorld(wd, dt, t, role) {
    const other = worlds[role === 'outside' ? S.inside : S.outside];
    const cross = S.open > .3 && !S.revealing;
    for (let i = wd.parts.length - 1; i >= 0; i--) {
      const p = wd.parts[i];
      update(wd, p, dt, t, role);
      if (p.dead) {
        wd.parts.splice(i, 1);
        continue;
      }
      const ins = inAperture(p.x, p.y);
      if (cross && p.native) {
        const dir = role === 'outside' ? (ins && !p.inAp ? 'in' : null) : (!ins && p.inAp ? 'out' : null);
        if (dir && Math.random() < ESC[dir][p.type]) {
          transfer(p, other);
          spawn(wd, p, false);
          continue;
        }
      }
      p.inAp = ins;
    }
  }
  function drawParts(g, wd, t) {
    if (wd.kind === 'monsoon') { // rain in three depth layers, then splashes
      for (const [lo, hi, a, lw] of [[0, .65, .22, .7], [.65, 1, .32, 1], [1, 2, .45, 1.4]]) {
        g.beginPath();
        for (const p of wd.parts) if (p.type === 'rain' && p.z >= lo && p.z < hi) { g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * p.len / p.vy, p.y - p.len); }
        g.strokeStyle = `rgba(214,228,232,${a})`; g.lineWidth = lw; g.stroke();
      }
      for (let i = wd.splash.length - 1; i >= 0; i--) {
        const s = wd.splash[i]; s.life += 1 / 60 * 3.2; if (s.life >= 1) { wd.splash.splice(i, 1); continue; }
        const rx = (1.5 + s.life * 7) * s.s;
        g.strokeStyle = `rgba(225,235,238,${.55 * (1 - s.life)})`; g.lineWidth = .8;
        g.beginPath(); g.ellipse(s.x, s.y, rx, rx * .3, 0, 0, 7); g.stroke();
        if (s.life < .4) { g.fillStyle = `rgba(230,240,242,${.6 * (1 - s.life)})`; g.fillRect(s.x - rx * .6, s.y - s.life * 14 * s.s, 1.2, 1.2); g.fillRect(s.x + rx * .5, s.y - s.life * 11 * s.s, 1.2, 1.2); }
      }
    }
    for (const p of wd.parts) {
      if (p.type === 'rain') continue;
      switch (p.type) {
        case 'snow': {
          g.globalAlpha = p.a;
          if (p.crystal) {
            const s = p.size * 4.2;
            g.save();
            g.translate(p.x, p.y);
            g.rotate(p.rot);
            g.drawImage(sprCrystal, -s / 2, -s / 2, s, s);
            g.restore();
          } else {
            const s = p.size * 2.4;
            g.drawImage(sprDot, p.x - s / 2, p.y - s / 2, s, s);
          }
          break;
        }
        case 'mote': {
          const s = p.size * 6;
          g.globalCompositeOperation = 'lighter';
          g.globalAlpha = .3 + .35 * Math.sin(t * 2 + p.ph * 3) ** 2;
          g.drawImage(sprGlow, p.x - s / 2, p.y - s / 2, s, s);
          g.globalCompositeOperation = 'source-over';
          break;
        }
        case 'petal': petal(g, p, p.col, 1, false); break;
        case 'thaw': {
          const k = p.life;
          if (k < .62) {
            const s = p.size * 4.4 * (1 - k * .85);
            g.globalAlpha = 1 - k * .3;
            g.save();
            g.translate(p.x, p.y);
            g.rotate(p.rot);
            g.drawImage(sprCrystal, -s / 2, -s / 2, s, s);
            g.restore();
            g.globalCompositeOperation = 'lighter';
            g.globalAlpha = .55 * (1 - k);
            g.drawImage(sprGlow, p.x - s, p.y - s, s * 2, s * 2);
            g.globalCompositeOperation = 'source-over';
          } else {
            const q = (k - .62) / .38, r = Math.max(1.3, p.size * .55);
            g.globalAlpha = 1 - q;
            g.fillStyle = 'rgba(205,232,255,.95)';
            g.beginPath();
            g.moveTo(p.x, p.y - r * 2.3);
            g.quadraticCurveTo(p.x + r * 1.1, p.y - r * .2, p.x, p.y + r);
            g.quadraticCurveTo(p.x - r * 1.1, p.y - r * .2, p.x, p.y - r * 2.3);
            g.fill();
            g.fillStyle = '#fff';
            g.fillRect(p.x - r * .4, p.y - r * .5, r * .35, r * .35);
            if (q < .3) {
              g.globalCompositeOperation = 'lighter';
              g.globalAlpha = (.3 - q) * 3;
              g.drawImage(sprGlow, p.x - 12, p.y - 12, 24, 24);
              g.globalCompositeOperation = 'source-over';
            }
          }
          break;
        }
        case 'frost': {
          const k = Math.min(1, p.life * 2.5), fade = 1 - Math.max(0, (p.life - .7) / .3);
          if (p.from === 'petal') {
            petal(g, p, p.ice ? p.col.map((c, i) => lerp(c, ICE[i], k)) : p.col, fade, p.ice);
          } else {
            const s = 9 * fade + 3;
            g.globalAlpha = fade;
            g.save();
            g.translate(p.x, p.y);
            g.rotate(p.rot);
            g.drawImage(sprCrystal, -s / 2, -s / 2, s, s);
            g.restore();
          }
          if (p.ice && Math.sin(t * 5 + p.ph * 4) > .9) {
            g.globalAlpha = fade;
            g.fillStyle = '#fff';
            g.fillRect(p.x - 3, p.y - .5, 6, 1);
            g.fillRect(p.x - .5, p.y - 3, 1, 6);
          }
          break;
        }
      }
    }
    g.globalAlpha = 1;
  }
  function petal(g, p, c, a, frosted) {
    g.save();
    g.translate(p.x, p.y);
    g.rotate(p.rot);
    g.scale(1, Math.abs(Math.cos(p.flip)) * .8 + .2);
    g.globalAlpha = a;
    g.fillStyle = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
    g.beginPath();
    if (p.leaf) { // pointed leaf
      g.moveTo(-p.size, 0);
      g.quadraticCurveTo(0, -p.size * .8, p.size, 0);
      g.quadraticCurveTo(0, p.size * .8, -p.size, 0);
    } else g.ellipse(0, 0, p.size, p.size * .55, 0, 0, 7);
    g.fill();
    if (p.leaf) {
      g.strokeStyle = 'rgba(90,40,10,.5)'; g.lineWidth = .6;
      g.beginPath(); g.moveTo(-p.size, 0); g.lineTo(p.size, 0); g.stroke();
    }
    if (frosted) {
      g.strokeStyle = 'rgba(255,255,255,.85)';
      g.lineWidth = .8;
      g.stroke();
    }
    g.restore();
  }

  /* ---------- world painting ---------- */
  function paintWinter(g, wd, t, ox, oy) {
    g.drawImage(wd.sky, -P + ox, -P + oy, W + P * 2, H + P * 2);
    const tt = reduce ? 0 : t;
    g.globalCompositeOperation = 'lighter';
    const cols = ['110,255,200', '140,170,255', '120,255,215'];
    for (let k = 0; k < 3; k++) for (const [lw, a] of [[70, .022], [28, .035], [8, .05]]) {
      g.beginPath();
      for (let x = -40; x <= W + 40; x += 20) {
        const y = H * (.13 + k * .04) + Math.sin(x * .0035 + tt * .14 + k * 1.7) * H * .035 + Math.sin(x * .009 - tt * .21 + k) * H * .015;
        x < -30 ? g.moveTo(x + ox, y + oy) : g.lineTo(x + ox, y + oy);
      }
      g.strokeStyle = `rgba(${cols[k]},${a})`;
      g.lineWidth = lw;
      g.stroke();
    }
    g.globalCompositeOperation = 'source-over';
    g.drawImage(wd.land, -P + ox, -P + oy, W + P * 2, H + P * 2);
    for (let i = 0; i < 3; i++) {
      const x = ((tt * (6 + i * 3) + i * W * .4) % (W + 600)) - 300 + ox, y = L.horizon + i * H * .02 + oy;
      g.save();
      g.translate(x, y);
      g.scale(1, .12);
      g.globalAlpha = .22;
      g.drawImage(sprMist, -300, -300, 600, 600);
      g.restore();
    }
    g.globalAlpha = 1;
  }
  function paintWarm(g, wd, t, ox, oy) {
    const [sx, sy, sr] = wd.sun;
    g.drawImage(wd.sky, -P + ox, -P + oy, W + P * 2, H + P * 2);
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = .18 + .06 * Math.sin(t * .7);
    g.drawImage(sprGlow, sx - P + ox - sr * 4, sy - P + oy - sr * 4, sr * 8, sr * 8);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    g.drawImage(wd.land, -P + ox, -P + oy, W + P * 2, H + P * 2);
    const gx = ox * 1.4, gyo = oy * 1.2, wind = Math.sin(t * .4) * 4, amp = reduce ? .3 : 1;
    for (const b of wd.grass) {
      const sw = (Math.sin(t * 1.3 + b.x * .02 + b.ph) * b.h * .25 + wind) * amp, x = b.x + gx, y = b.y + gyo;
      g.strokeStyle = b.c;
      g.lineWidth = 1 + b.d * 1.6;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + sw * .4, y - b.h * .6, x + sw, y - b.h);
      g.stroke();
    }
  }
  const paint = (wd, ...a) => (wd.kind === 'winter' ? paintWinter : wd.kind === 'monsoon' ? paintMonsoon : wd.kind === 'summer' ? paintBeach : paintWarm)(wd.ctx, wd, ...a);

  /* ---------- fx: steam + breath ---------- */
  function emitFx(dt, t) {
    if (S.open > .15 && !S.revealing) {
      S.steamAcc += dt * 11 * S.open * (reduce ? .4 : 1);
      while (S.steamAcc > 1) {
        S.steamAcc--;
        if (!['winter', 'monsoon'].includes(worlds[S.inside].kind)) {
          const a = rand(Math.PI * 1.05, Math.PI * 1.95);
          fx.push({ spr: sprSteam, x: L.dx + L.r + Math.cos(a) * L.r, y: L.dy + L.r + Math.sin(a) * L.r, vx: rand(-6, 6), vy: -rand(8, 20), s0: 10, s1: 46, life: 0, dur: rand(2, 3.2), a: .11 });
        } else fx.push({ spr: sprMist, x: L.dx + Math.random() * L.dw, y: L.gy - Math.random() * L.dh * .08, vx: (Math.random() < .5 ? -1 : 1) * rand(6, 22), vy: rand(1, 4), s0: 16, s1: 70, life: 0, dur: rand(2.6, 4), a: .14 });
      }
    }
    if (worlds[S.outside].kind === 'winter' && S.phase === 'idle' && (S.breathT -= dt) < 0) {
      S.breathT = rand(2.8, 3.8);
      const dir = -S.side, hx = S.figX + L.fw * (dir > 0 ? .72 : .28), hy = S.figY + L.fh * .15;
      for (let i = 0; i < 6; i++) fx.push({ spr: sprSteam, x: hx, y: hy, vx: dir * rand(8, 22), vy: rand(-6, -1), s0: 2, s1: rand(10, 18), life: -i * .05, dur: rand(1.4, 2), a: .28 });
    }
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i];
      f.life += dt / f.dur;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.life >= 1) fx.splice(i, 1);
    }
  }
  function drawFx(g) {
    for (const f of fx) {
      if (f.life < 0) continue;
      const s = lerp(f.s0, f.s1, f.life);
      g.globalAlpha = f.a * (1 - f.life) * Math.min(1, f.life * 6);
      g.drawImage(f.spr, f.x - s / 2, f.y - s / 2, s, s);
    }
    g.globalAlpha = 1;
  }

  /* ---------- interaction ---------- */
  function setOpen(v) {
    if (S.phase !== 'idle') return;
    if (v && S.target !== 1) window.sceneSound?.door(); else if (!v && S.target === 1) window.sceneSound?.shut();
    S.target = v ? 1 : 0;
    btnT.textContent = v ? 'Close the door' : 'Open the door';
    door.setAttribute('aria-pressed', v);
    door.setAttribute('aria-label', v ? 'Close the door' : 'Open the door');
  }
  function stepThrough() {
    if (S.phase !== 'idle' || S.open < .85) return;
    S.phase = 'walking';
    S.t0 = performance.now();
    S.walkFrom = S.figX;
    fig.classList.add('walking');
    btnS.disabled = btnT.disabled = true;
  }
  const HERE = { winter: 'Winter, snow endlessly falling.', spring: 'Spring, soft and new, blossom in the air.', summer: 'Summer by the sea, waves rolling in.', autumn: 'Autumn, amber leaves drifting down.', monsoon: 'Monsoon in Wayanad, Kerala. Rain drumming on the tea hills.' };
  const THERE = { winter: 'Behind the door, the first snow is waiting.', spring: 'Behind the door, spring is waking up.', summer: 'Behind the door, the beach is waiting.', autumn: 'Behind the door, the leaves are turning.', monsoon: 'Behind the door, the monsoon is rolling in.' };
  const SPILL = { winter: '175,208,255', spring: '255,205,215', summer: '255,196,128', autumn: '255,160,90', monsoon: '150,222,170' };
  function applyRoles() {
    const out = worlds[S.outside].kind, ins = worlds[S.inside].kind;
    for (const k in worlds) worlds[k].canvas.className = 'world ' + (k === S.outside ? 'outside' : 'inside');
    root.style.setProperty('--spill', SPILL[ins]);
    root.style.setProperty('--cap', out === 'winter' ? 1 : 0);
    root.dataset.season = out;
    where.textContent = HERE[out] + ' ' + THERE[ins];
    document.querySelectorAll('.seasons button').forEach(b => b.classList.toggle('on', b.dataset.season === out));
    const sl = document.getElementById('ukSeason'); if (sl) sl.textContent = out === 'monsoon' ? 'Monsoon · Wayanad' : out[0].toUpperCase() + out.slice(1);
  }
  /* the inside slot always shows the season after the outside one */
  function refill(wd, kind) {
    wd.kind = kind;
    wd.parts.length = 0;
    build(wd);
    const n = targetCount(kind);
    for (let i = 0; i < n; i++) { const p = {}; spawn(wd, p, true); wd.parts.push(p); }
  }
  /* picking a season fades the old scene away instead of cutting */
  const xf = $('#xfade'), snowC = $('#snow');
  function crossfade() {
    if (reduce || !W || !xf) return;
    const src = worlds[S.outside].canvas;
    xf.width = src.width; xf.height = src.height;
    const xg = xf.getContext('2d');
    xg.drawImage(src, 0, 0); xg.drawImage(fg, 0, 0);
    for (const el of [xf, fg, snowC]) { el.style.transition = 'none'; el.style.opacity = el === xf ? 1 : 0; }
    void xf.offsetWidth;
    for (const el of [xf, fg, snowC]) { el.style.transition = 'opacity 1.4s ease'; el.style.opacity = el === xf ? 0 : 1; }
  }
  function setSeason(kind) {
    if (S.phase !== 'idle') return;
    crossfade();
    refill(worlds[S.outside], kind);
    refill(worlds[S.inside], nextSeason(kind));
    fx.length = 0;
    applyRoles();
    build(worlds[S.outside]);
  }
  document.querySelectorAll('.seasons button').forEach(b => b.addEventListener('click', () => setSeason(b.dataset.season)));
  window.setSceneSeason = setSeason;
  window.ukSeason = () => seasonOf(ukNow().month);
  function finishSwap(now) {
    [S.outside, S.inside] = [S.inside, S.outside];
    S.side *= -1;
    S.rv = -90;
    S.revealing = false;
    S.phase = 'arriving';
    S.t0 = now;
    /* he comes back out of the doorway and walks to his spot in the new season */
    S.figX = S.walkFrom = L.cx - L.fw / 2;
    S.figY = figHome(S.side).y;
    S.figO = 0;
    S.figS = .86;
    S.away = true;
    fig.classList.add('walking');
    for (const k in worlds) worlds[k].parts.forEach(p => p.inAp = inAperture(p.x, p.y));
    fx.length = 0;
    refill(worlds[S.inside], nextSeason(worlds[S.outside].kind));
    applyRoles();
    build(worlds[S.outside]);
  }
  /* clicking the door opens it and walks straight through into the next season */
  function enterDoor() {
    if (S.phase !== 'idle') return;
    /* an open door just closes; only a fully closed door takes you through */
    if (S.target === 1) { S.auto = false; setOpen(false); return; }
    if (S.open > .05) return; // still swinging shut
    setOpen(true);
    S.auto = true;
  }
  door.addEventListener('click', enterDoor);
  door.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      enterDoor();
    }
  });
  btnT.addEventListener('click', () => setOpen(S.target < .5));
  btnS.addEventListener('click', stepThrough);
  addEventListener('keydown', e => {
    if (e.target !== document.body) return;
    if (document.getElementById('lightbox')?.classList.contains('open')) return;
    if (scrollY > innerHeight * .5) return; // only while the scene is in view
    if (e.key === 'o' || e.key === 'O') setOpen(S.target < .5);
    if (e.key === 'Enter') stepThrough();
  });
  addEventListener('pointermove', e => {
    const bounds = stage.getBoundingClientRect();
    if (!W || !H) return;
    mouse.tx = (clamp((e.clientX - bounds.left) / W, 0, 1) - .5) * 2;
    mouse.ty = (clamp((e.clientY - bounds.top) / H, 0, 1) - .5) * 2;
    mouse.touched = true;
  });
  let rz;
  const stageObserver = new ResizeObserver(() => {
    if (stage.clientWidth === W && stage.clientHeight === H) return;
    clearTimeout(rz);
    rz = setTimeout(layout, 120);
  });
  stageObserver.observe(stage);

  /* ---------- thought bubble above the figure ---------- */
  const bubble = $('#bubble'), bTxt = $('#bubbleTxt');
  const DOTS = '<i class="dots"><b></b><b></b><b></b></i>';
  let bi = Math.floor(Math.random() * THOUGHTS.length), bTimer;
  function think(next) {
    clearTimeout(bTimer);
    bTxt.innerHTML = DOTS;                       // "thinking…"
    bTimer = setTimeout(() => {
      bi = (bi + 1) % THOUGHTS.length;
      bTxt.textContent = THOUGHTS[bi];
      bTimer = setTimeout(think, 7000);          // ponder again after a while
    }, next ? 600 : 1800);
  }
  bubble.addEventListener('click', () => think(true));
  think();
  function placeBubble() {
    const bw = bubble.offsetWidth, bh = bubble.offsetHeight;
    const headX = S.figX + L.fw * .5, headY = S.figY + L.fh * .04;
    const left = clamp(headX - bw * .3, 10, W - bw - 10);
    bubble.style.transform = `translate(${left}px, ${headY - bh - 26}px)`;
    bubble.style.setProperty('--tx', clamp(headX - left, 18, bw - 18) + 'px');
    const show = S.phase === 'idle' && S.figO > .95 && scrollY < innerHeight * .35;
    bubble.classList.toggle('show', show);
  }

  /* ---------- loop ---------- */
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000), t = now / 1000;
    last = now;
    if (!mouse.touched) {
      mouse.tx = Math.sin(t * .11) * .35;
      mouse.ty = Math.cos(t * .09) * .2;
    }
    mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 2.5);
    mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 2.5);
    S.open += (S.target - S.open) * Math.min(1, dt * (reduce ? 6 : 1.9));
    if (S.auto && S.phase === 'idle' && S.open > .85) { S.auto = false; stepThrough(); }
    /* an open door left alone for 3 seconds swings shut */
    if (S.phase === 'idle' && S.target === 1 && !S.auto) {
      S.idleOpen = (S.idleOpen || 0) + dt;
      if (S.idleOpen > 3) { S.idleOpen = 0; setOpen(false); }
    } else S.idleOpen = 0;
    if (S.phase === 'walking') {
      const k = Math.min(1, (now - S.t0) / (reduce ? 400 : 1800)), tx = L.cx - L.fw / 2;
      S.figX = lerp(S.walkFrom, tx, easeSine(k));
      S.figY = figHome(S.side).y - Math.abs(Math.sin(k * Math.PI * 4)) * L.fh * .012;
      S.figO = k < .6 ? 1 : 1 - easeSine((k - .6) / .4); // mirrors how he fades in when he comes out
      S.figS = k < .4 ? 1 : lerp(1, .86, easeSine((k - .4) / .6)); // shrinks a little as he steps into the doorway
      if (k >= .6 && !S.revealing) {
        S.revealing = true;
        S.r0 = now;
        window.sceneSound?.whoosh();
      }
      if (k >= 1) S.phase = 'crossing';
    }
    if (S.revealing) {
      const maxR = Math.hypot(Math.max(L.cx, W - L.cx), Math.max(L.cy, H - L.cy)) + 120, k = Math.min(1, (now - S.r0) / (reduce ? 700 : 2600));
      S.rv = -90 + easeIO(k) * (maxR + 90);
      if (k >= 1) finishSwap(now);
    }
    if (S.phase === 'arriving') {
      const k = Math.min(1, (now - S.t0) / (reduce ? 400 : 1800)), h = figHome(S.side);
      S.figX = lerp(S.walkFrom, h.x, easeSine(k));
      S.figY = h.y - Math.abs(Math.sin(k * Math.PI * 4)) * L.fh * .012;
      S.figO = easeSine(Math.min(1, k / .4));
      S.figS = lerp(.86, 1, easeSine(Math.min(1, k / .6)));
      if (k >= 1) {
        S.phase = 'idle';
        S.away = false; // turns back to face the door
        S.figS = 1;
        fig.classList.remove('walking');
        btnT.disabled = false;
      }
    }
    const fade = S.revealing ? 1 - clamp(S.rv / (L.dh * 1.5), 0, 1) : 1;
    root.style.setProperty('--open', S.open.toFixed(4));
    root.style.setProperty('--fade', fade.toFixed(3));
    root.style.setProperty('--rv', S.rv.toFixed(1) + 'px');
    btnS.disabled = !(S.phase === 'idle' && S.target === 1 && S.open > .85);
    fig.style.opacity = S.figO;
    const face = (S.side < 0 ? 1 : -1) * (S.away ? -1 : 1);
    fig.style.transform = `translate(${S.figX}px,${S.figY}px) scale(${face * S.figS},${S.figS})`;
    placeBubble();
    /* footsteps while he walks in and out */
    if (S.phase === 'walking' || S.phase === 'arriving') {
      S.stepT = (S.stepT || 0) - dt;
      if (S.stepT <= 0) { S.stepT = .46; window.sceneSound?.step(worlds[S.outside].kind); }
    } else S.stepT = 0;

    const out = worlds[S.outside], ins = worlds[S.inside];
    stepWorld(out, dt, t, 'outside');
    stepWorld(ins, dt, t, 'inside');
    emitFx(dt, t);
    paint(out, t, -mouse.x * 6, -mouse.y * 4);
    const ic = ins.ctx;
    paint(ins, t, -mouse.x * 28, -mouse.y * 12);
    drawParts(ic, ins, t);

    fgc.clearRect(0, 0, W, H);
    drawParts(fgc, out, t);
    fgc.globalCompositeOperation = 'destination-out';
    if (S.open > .02) {
      fgc.globalAlpha = Math.min(1, S.open * 3);
      fgc.fill(archPath);
    }
    if (S.rv > 0) {
      const R = S.rv + 90, gr = fgc.createRadialGradient(L.cx, L.cy, 0, L.cx, L.cy, R);
      gr.addColorStop(0, '#000');
      gr.addColorStop(S.rv / R, '#000');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      fgc.globalAlpha = 1;
      fgc.fillStyle = gr;
      fgc.fillRect(0, 0, W, H);
    }
    fgc.globalCompositeOperation = 'source-over';
    fgc.globalAlpha = 1;
    drawFx(fgc);
    requestAnimationFrame(frame);
  }
  /* ---------- UK clock & night-time tint ---------- */
  const SUNRISE = [8, 7.3, 6.3, 6.3, 5.3, 4.8, 5, 5.7, 6.6, 7.3, 7.3, 8];
  const SUNSET = [16.2, 17.2, 18.1, 19.9, 20.7, 21.3, 21.1, 20.4, 19.3, 18.1, 16.5, 16];
  function clock() {
    const n = ukNow(), h = n.hour + n.minute / 60;
    const tEl = document.getElementById('ukTime');
    if (tEl) tEl.textContent = String(n.hour).padStart(2, '0') + ':' + String(n.minute).padStart(2, '0');
    const rise = SUNRISE[n.month - 1], set = SUNSET[n.month - 1];
    const dark = clamp(Math.max(h - set, rise - h) / 1, 0, 1); // fades over an hour around sunrise/sunset
    root.style.setProperty('--night', dark.toFixed(2));
    const ic = document.getElementById('ukIcon'); if (ic) ic.textContent = dark > .5 ? '🌙' : '☀️';
  }
  clock(); setInterval(clock, 20000);

  applyRoles();
  layout();
  requestAnimationFrame(frame);
}
/* =====================================================================
   PORTFOLIO SITE INTERACTIONS
   ===================================================================== */
{
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  $('#yr').textContent = new Date().getFullYear();

  /* Mobile menu */
  $('#menuBtn').onclick = () => $('#links').classList.toggle('open');
  $$('#links a').forEach(a => a.addEventListener('click', () => $('#links').classList.remove('open')));

  /* Typewriter  ✏️ EDIT the words */
  const words = ['capturing moments.', 'telling stories.', 'exploring places.', 'sharing thoughts.', 'good coffee.'];
  let wi = 0, ci = 0, del = false;
  (function type() {
    const w = words[wi];
    $('#typed').textContent = w.slice(0, ci);
    if (!del && ci < w.length) ci++;
    else if (del && ci > 0) ci--;
    else if (!del) { del = true; return setTimeout(type, 1500); }
    else { del = false; wi = (wi + 1) % words.length; }
    setTimeout(type, del ? 45 : 90);
  })();

  /* Scroll: progress bar, veil over the scene, active nav, back-to-top, timeline fill */
  const veil = $('#veil'), toTop = $('#toTop'), header = $('header'),
        sections = $$('main section[id]'), navLinks = $$('#links a');
  function onScroll() {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    $('#progress').style.width = (h > 0 ? y / h * 100 : 0) + '%';
    veil.style.opacity = Math.min(y / innerHeight, 1) * .5;
    header.classList.toggle('solid', y > 40);
    toTop.classList.toggle('show', y > innerHeight);
    let cur = '';
    sections.forEach(s => { if (s.getBoundingClientRect().top < 160) cur = s.id; });
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  toTop.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });

  /* Reveal on scroll */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); }
  }), { threshold: .12 });
  $$('.reveal').forEach(el => io.observe(el));

  /* Counters */
  const cio = new IntersectionObserver(es => {
    if (!es[0].isIntersecting) return;
    cio.disconnect();
    $$('.count').forEach(el => {
      const to = +el.dataset.to, start = performance.now();
      (function tick(now) {
        const p = Math.min((now - start) / 1400, 1);
        el.textContent = Math.floor(to * (1 - (1 - p) ** 3)).toLocaleString() + (p === 1 ? '+' : '');
        if (p < 1) requestAnimationFrame(tick);
      })(start);
    });
  }, { threshold: .5 });
  cio.observe($('.stats'));

  /* 3D tilt + spotlight */
  $$('.tilt').forEach(el => {
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.transform = `perspective(900px) rotateX(${(.5 - y) * 10}deg) rotateY(${(x - .5) * 12}deg)`;
      el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%');
    });
    el.addEventListener('mouseleave', () => el.style.transform = '');
  });

  /* About tabs */
  $$('.tabs .tab').forEach(btn => btn.onclick = () => {
    $$('.tabs .tab').forEach(b => b.classList.remove('active'));
    $$('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active'); $('#' + btn.dataset.tab).classList.add('active');
  });

  /* Flip cards */
  let rainTimer, preRain = null;
  $$('.flip').forEach(f => f.onclick = e => {
    f.classList.toggle('flipped');
    if (!f.hasAttribute('data-rain')) return;
    // favourite season card: open = the monsoon bursts out and stays; close = the rain switches off
    const root = document.documentElement;
    clearTimeout(rainTimer);
    if (f.classList.contains('flipped')) {
      preRain = root.dataset.season !== 'monsoon' ? root.dataset.season : null;
      const r = f.getBoundingClientRect();
      window.rainBurst?.(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2);
      rainTimer = setTimeout(() => window.setSceneSeason?.('monsoon'), 650);
    } else if (root.dataset.season === 'monsoon') {
      window.setSceneSeason?.(preRain || window.ukSeason?.() || 'winter');
    }
  });

  /* Gallery filter */
  $$('.filters .tab').forEach(btn => btn.onclick = () => {
    $$('.filters .tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    $$('.g-item').forEach(it => it.classList.toggle('hide', f !== 'all' && it.dataset.cat !== f));
  });

  /* Lightbox */
  const lb = $('#lightbox'); let lbIndex = 0;
  const visible = () => $$('.g-item:not(.hide)');
  function showLb(i) {
    const items = visible(); lbIndex = (i + items.length) % items.length;
    const it = items[lbIndex], src = it.querySelector('img, .ph'), media = src.cloneNode(true);
    if (media.classList.contains('ph')) { media.removeAttribute('style'); media.style.background = src.style.background; }
    $('#lbContent').replaceChildren(media);
    $('#lbCap').textContent = it.querySelector('figcaption')?.textContent || '';
    lb.classList.add('open');
  }
  $$('.g-item').forEach(it => it.onclick = () => showLb(visible().indexOf(it)));
  $('#lbClose').onclick = () => lb.classList.remove('open');
  $('#lbPrev').onclick = () => showLb(lbIndex - 1);
  $('#lbNext').onclick = () => showLb(lbIndex + 1);
  lb.onclick = e => { if (e.target === lb) lb.classList.remove('open'); };
  addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') lb.classList.remove('open');
    if (e.key === 'ArrowLeft') showLb(lbIndex - 1);
    if (e.key === 'ArrowRight') showLb(lbIndex + 1);
  });

  /* Timeline accordion */
  $$('.t-head').forEach(h => h.onclick = () => {
    const item = h.parentElement, body = item.querySelector('.t-body');
    const open = item.classList.toggle('open');
    body.style.maxHeight = open ? body.scrollHeight + 'px' : 0;
  });

  /* Thoughts section */
  const thoughts = THOUGHTS;
  let qi = Math.floor(Math.random() * thoughts.length);
  const quote = $('#quote'); quote.textContent = thoughts[qi];
  $('#shuffle').onclick = () => {
    quote.style.opacity = 0;
    setTimeout(() => { qi = (qi + 1) % thoughts.length; quote.textContent = thoughts[qi]; quote.style.opacity = 1; }, 300);
  };
}

/* =====================================================================
   SNOW OVER THE WHOLE PAGE (turns to petals & fireflies in summer)
   Flakes swirl away from your mouse / finger.
   ===================================================================== */
{
  const c = document.getElementById('snow'), g = c.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  let W, H, flakes = [], mx = -999, my = -999;
  const R = (a, b) => a + Math.random() * (b - a);
  function make(top) {
    return { x: R(0, W), y: top ? R(-H, 0) : R(0, H), z: R(.3, 1), ph: R(0, 6.28), vx: 0, vy: 0, rot: R(0, 6.28) };
  }
  function size() {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.round(Math.min(220, W * H / 7000) * (reduce ? .35 : 1));
    while (flakes.length < n) flakes.push(make(false));
    flakes.length = n;
  }
  size(); addEventListener('resize', size);
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; });

  /* ---- a rain cloud that bursts out of wherever you tapped ---- */
  const bursts = [];
  window.rainBurst = (x, y) => {
    const spray = [];
    for (let i = 0; i < 46; i++) { const a = R(0, 6.28), v = R(160, 520); spray.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, r: R(1.2, 3.2) }); }
    bursts.push({ x, y, t: 0, spray, drops: [] });
    window.sceneSound?.thunder(.35);
  };
  function drawBursts(dt) {
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i]; b.t += dt;
      const grow = Math.min(1, b.t / .45), fade = b.t < 1.6 ? 1 : Math.max(0, 1 - (b.t - 1.6) / .8);
      const rad = 40 + grow * Math.max(W, H) * .35;
      // dark cloud swelling out from the tap
      const gr = g.createRadialGradient(b.x, b.y - 20, 0, b.x, b.y - 20, rad);
      gr.addColorStop(0, `rgba(34,42,46,${.92 * fade})`); gr.addColorStop(.45, `rgba(52,62,66,${.6 * fade})`); gr.addColorStop(1, 'rgba(70,80,84,0)');
      g.fillStyle = gr; g.fillRect(b.x - rad, b.y - 20 - rad, rad * 2, rad * 2);
      // water droplets popping out of the tap
      for (const s of b.spray) { s.vy += 900 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
        g.fillStyle = `rgba(200,225,235,${.9 * fade})`; g.beginPath(); g.ellipse(s.x, s.y, s.r * .7, s.r, 0, 0, 7); g.fill(); }
      // sheets of rain pouring from the cloud
      if (b.t < 1.8) for (let k = 0; k < 40; k++) b.drops.push({ x: b.x + R(-1, 1) * rad * .9, y: b.y - 20 + R(-.4, .3) * rad, v: R(900, 1400), l: R(14, 34) });
      g.beginPath();
      for (let k = b.drops.length - 1; k >= 0; k--) { const d = b.drops[k]; d.y += d.v * dt; d.x -= 60 * dt;
        if (d.y > H + 40) { b.drops.splice(k, 1); continue; } g.moveTo(d.x, d.y); g.lineTo(d.x + d.l * .1, d.y - d.l); }
      g.strokeStyle = 'rgba(210,228,236,.6)'; g.lineWidth = 1.3; g.stroke();
      // a crack of lightning
      if (b.t > .5 && b.t < .75) { g.fillStyle = `rgba(230,238,255,${(.75 - b.t) * 2.2})`; g.fillRect(0, 0, W, H); }
      if (b.t > 2.6 && !b.drops.length) bursts.splice(i, 1);
    }
  }
  addEventListener('pointerleave', () => { mx = my = -999; });
  let last = performance.now();
  function tick(now) {
    const dt = Math.min(.05, (now - last) / 1000), t = now / 1000; last = now;
    const season = root.dataset.season || 'winter', summer = season !== 'winter';
    g.clearRect(0, 0, W, H);
    drawBursts(dt);
    if (season === 'monsoon') { // heavy rain over the whole page
      g.beginPath();
      for (const f of flakes) for (let k = 0; k < 2; k++) {
        f.y += (700 + 600 * f.z) * dt * (k ? 0 : 1); f.x -= (90 * f.z) * dt * (k ? 0 : 1);
        if (f.y > H + 30) { f.y = R(-60, -10); f.x = R(0, W + 100); }
        if (f.x < -20) f.x = W + 20;
        const x = (f.x + k * W * .5) % (W + 40), y = (f.y + k * H * .37) % (H + 40), l = 10 + 22 * f.z;
        g.moveTo(x, y); g.lineTo(x + l * .12, y - l);
      }
      g.strokeStyle = 'rgba(215,230,235,.38)'; g.lineWidth = 1; g.stroke();
      requestAnimationFrame(tick);
      return;
    }
    for (const f of flakes) {
      // push away from the pointer
      const dx = f.x - mx, dy = f.y - my, d = Math.hypot(dx, dy);
      if (d < 120 && d > 0) { const k = (1 - d / 120) * 900 * dt; f.vx += dx / d * k; f.vy += dy / d * k; }
      f.vx *= .94; f.vy *= .94;
      const fall = summer ? 14 + 18 * f.z : 28 + 55 * f.z;
      f.x += (Math.sin(t * .8 + f.ph) * 14 * f.z + 10 + f.vx) * dt;
      f.y += (fall + f.vy) * dt;
      f.rot += dt * 1.5;
      if (f.y > H + 10) { Object.assign(f, make(true)); f.y = -10; }
      if (f.x > W + 10) f.x = -10; if (f.x < -10) f.x = W + 10;
      if (summer) {
        if (season === 'autumn' && f.z > .45) { // falling leaf
          g.save(); g.translate(f.x, f.y); g.rotate(f.rot); g.scale(1, Math.abs(Math.cos(f.rot)) * .7 + .3);
          g.globalAlpha = .85; g.fillStyle = ['#d9622b', '#e8a33a', '#b8432a', '#f0c25a'][Math.floor(f.ph * 10) % 4];
          const s = 3 + f.z * 4; g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * .8, s, 0); g.quadraticCurveTo(0, s * .8, -s, 0); g.fill(); g.restore();
        } else if (f.z > (season === 'spring' ? .9 : .75)) { // firefly
          g.globalAlpha = .35 + .45 * Math.sin(t * 3 + f.ph * 5) ** 2;
          g.fillStyle = '#ffd98a'; g.shadowColor = '#ffc46b'; g.shadowBlur = 8;
          g.beginPath(); g.arc(f.x, f.y, 1.6, 0, 7); g.fill(); g.shadowBlur = 0;
        } else if (season !== 'summer') { // petal
          g.save(); g.translate(f.x, f.y); g.rotate(f.rot); g.scale(1, Math.abs(Math.cos(f.rot * 1.3)) * .7 + .3);
          g.globalAlpha = .8; g.fillStyle = '#ffc2d1';
          g.beginPath(); g.ellipse(0, 0, 2.5 + f.z * 3, 1.5 + f.z * 1.6, 0, 0, 7); g.fill(); g.restore();
        }
      } else {
        g.globalAlpha = .35 + .55 * f.z; g.fillStyle = '#fff';
        g.beginPath(); g.arc(f.x, f.y, .6 + f.z * 2.1, 0, 7); g.fill();
      }
    }
    g.globalAlpha = 1;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

/* =====================================================================
   SAY HELLO → TELEGRAM
   ===================================================================== */
{
  const modal = document.getElementById('hello'), form = document.getElementById('helloForm');
  const status = document.getElementById('helloStatus'), direct = document.getElementById('helloDirect');
  const send = form.querySelector('.send');
  let lastFocus = null;
  if (TELEGRAM_USERNAME) { direct.href = 'https://t.me/' + TELEGRAM_USERNAME.replace(/^@/, ''); direct.hidden = false; }

  function open(e) {
    if (e) e.preventDefault();
    lastFocus = document.activeElement;
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('open'));
    form.classList.remove('sent');
    status.textContent = ''; status.className = 'status';
    setTimeout(() => form.elements.name.focus(), 50);
  }
  function close() {
    modal.classList.remove('open');
    setTimeout(() => { modal.hidden = true; }, 250);
    if (lastFocus) lastFocus.focus();
  }
  document.querySelectorAll('[data-hello]').forEach(el => el.addEventListener('click', open));
  document.getElementById('helloClose').addEventListener('click', close);
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) close(); });

  function say(text, kind) { status.textContent = text; status.className = 'status ' + (kind || ''); }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const f = form.elements;
    const data = { name: f.name.value.trim(), contact: f.contact.value.trim(), message: f.message.value.trim(), website: f.website.value };
    if (!data.message) { say('Write a little message first ✍️', 'err'); f.message.focus(); return; }
    if (!TELEGRAM_RELAY) {
      say('Messaging isn’t switched on yet.' + (TELEGRAM_USERNAME ? ' Use the Telegram link below instead.' : ''), 'err');
      return;
    }
    send.disabled = true; say('Sending…');
    try {
      const r = await fetch(TELEGRAM_RELAY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      if (!r.ok) throw new Error(r.status);
      form.classList.add('sent');
      say('Sent! ✈️ Thanks for saying hello.', 'ok');
      form.reset();
      setTimeout(close, 2600);
    } catch (err) {
      say('Hmm, that didn’t send. Please try again' + (TELEGRAM_USERNAME ? ', or use the Telegram link below.' : '.'), 'err');
    } finally { send.disabled = false; }
  });
}

/* =====================================================================
   WEATHER SOUNDS  (made live with the Web Audio API, no audio files)
   Off until the visitor taps the 🔊 button (browsers and phones require a tap).
   Ambient bed follows the season: wind (winter), birds (spring),
   waves + seagulls (summer), gusts + rustling leaves (autumn), heavy rain (monsoon).
   The scene calls door / shut / whoosh / step / thunder for effects.
   ===================================================================== */
{
  const btn = document.getElementById('soundBtn');
  const root = document.documentElement;
  let ctx = null, master = null, bed = null, on = false;
  const bufs = {};
  let silentEl = null;
  /* iPhones mute web sound when the silent switch is on; a silent looping track plus the 'playback' session lets it through */
  function silentWav() {
    const n = 4000, b = new Uint8Array(44 + n), v = new DataView(b.buffer);
    const s = (o, txt) => [...txt].forEach((c, i) => b[o + i] = c.charCodeAt(0));
    s(0, 'RIFF'); v.setUint32(4, 36 + n, true); s(8, 'WAVE'); s(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); s(36, 'data'); v.setUint32(40, n, true); b.fill(128, 44);
    return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
  }
  function unlock() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    try {
      if (!silentEl) { silentEl = new Audio(silentWav()); silentEl.loop = true; silentEl.setAttribute('playsinline', ''); }
      const p = silentEl.play(); if (p && p.catch) p.catch(() => {});
    } catch (e) {}
  }
  const R = (a, b) => a + Math.random() * (b - a);

  function makeNoise(kind) {
    const len = ctx.sampleRate * 2, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
    let last = 0, b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === 'brown') { last = (last + .02 * w) / 1.02; d[i] = last * 3.5; }
      else if (kind === 'pink') { b0 = .99765 * b0 + w * .099; b1 = .963 * b1 + w * .2965; b2 = .57 * b2 + w * 1.0526; d[i] = (b0 + b1 + b2 + w * .1848) * .11; }
      else d[i] = w;
    }
    return b;
  }
  function init() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -20; comp.knee.value = 12; comp.ratio.value = 4; comp.connect(ctx.destination);
    master = ctx.createGain(); master.gain.value = 0; master.connect(comp);
    for (const k of ['white', 'pink', 'brown']) bufs[k] = makeNoise(k);
    return true;
  }
  const noise = (kind, loop = true) => { const s = ctx.createBufferSource(); s.buffer = bufs[kind]; s.loop = loop; return s; };
  const filt = (type, f, q = .7) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; };
  function env(g, t, peak, a, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function burst(kind, ftype, f, peak, dur, q = .8, when = 0) { // short filtered noise hit
    const t = ctx.currentTime + when, s = noise(kind, false), fl = filt(ftype, f, q), g = ctx.createGain();
    s.connect(fl).connect(g).connect(master); env(g, t, peak, .005, dur); s.start(t, Math.random()); s.stop(t + dur + .05);
  }
  function tone(type, f0, f1, peak, dur, when = 0, dest = master) {
    const t = ctx.currentTime + when, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    o.connect(g).connect(dest); env(g, t, peak, Math.min(.02, dur / 4), dur); o.start(t); o.stop(t + dur + .05);
  }

  /* ---------- ambient beds ---------- */
  function makeBed(kind) {
    const out = ctx.createGain(), srcs = [];
    out.gain.value = 0.0001; out.gain.setValueAtTime(0.0001, ctx.currentTime); out.connect(master);
    out.gain.exponentialRampToValueAtTime(1, ctx.currentTime + 2);
    const wind = (level, f, sway = .6, rate = .07) => {
      const s = noise('pink'), bp = filt('bandpass', f, .6), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      g.gain.value = level; lfo.frequency.value = rate + Math.random() * .04; lg.gain.value = level * sway;
      lfo.connect(lg).connect(g.gain); s.connect(bp).connect(g).connect(out);
      s.start(0, Math.random() * 2); lfo.start(); srcs.push(s, lfo);
    };
    const every = (min, max, fn) => { // repeat fn at random intervals; returns a stop function
      let id, live = true;
      const go = () => { if (!live) return; if (on) fn(); id = setTimeout(go, R(min, max) * 1000); };
      id = setTimeout(go, R(min, max) * 1000);
      return () => { live = false; clearTimeout(id); };
    };
    const stops = [];
    if (kind === 'winter') { wind(.5, 450, .7, .05); wind(.18, 1300, .8, .11); }
    if (kind === 'spring') {
      wind(.12, 700);
      stops.push(every(.7, 2.6, () => { // a little bird phrase
        const base = R(2400, 3600), n = 2 + (Math.random() * 4 | 0);
        for (let i = 0; i < n; i++) tone('sine', base * R(.9, 1.1), base * R(1.2, 1.5), .045, .07, i * .11, out);
      }));
    }
    if (kind === 'summer') { // the beach: waves breaking and washing back, seagulls, a light sea breeze
      const swell = ctx.createOscillator(); swell.frequency.value = 1 / 6.5; swell.start(); srcs.push(swell);
      const wave = (kind2, type, f, base, depth, lag) => {
        const s = noise(kind2), fl = filt(type, f, .8), g = ctx.createGain(), d = ctx.createDelay(4), lg = ctx.createGain();
        g.gain.value = base; d.delayTime.value = lag; lg.gain.value = depth;
        swell.connect(d).connect(lg).connect(g.gain); s.connect(fl).connect(g).connect(out); s.start(0, Math.random() * 2); srcs.push(s);
      };
      wave('brown', 'lowpass', 500, .42, .38, 0);      // the wave breaking
      wave('pink', 'lowpass', 1600, .2, .19, .6);       // the rush up the sand
      wave('white', 'bandpass', 3800, .035, .033, 1.4); // the fizz as it slides back
      wind(.06, 900);
      stops.push(every(3.5, 8, () => { // a seagull calling
        const n = 2 + (Math.random() * 3 | 0), base = R(1500, 2100);
        for (let i = 0; i < n; i++) {
          const t = ctx.currentTime + i * R(.32, .45), o = ctx.createOscillator(), v = ctx.createOscillator(), vg = ctx.createGain(), bp = filt('bandpass', base, 1.6), g = ctx.createGain();
          o.type = 'triangle'; o.frequency.setValueAtTime(base * 1.25, t); o.frequency.exponentialRampToValueAtTime(base * .75, t + .28);
          v.frequency.value = 26; vg.gain.value = 40; v.connect(vg).connect(o.frequency);
          o.connect(bp).connect(g).connect(out); env(g, t, .07, .03, .3); o.start(t); v.start(t); o.stop(t + .4); v.stop(t + .4);
        }
      }));
    }
    if (kind === 'autumn') {
      wind(.42, 380, .85, .09); wind(.12, 900, .9, .15);
      stops.push(every(.8, 2.2, () => burst('white', 'highpass', R(2500, 4000), R(.03, .07), R(.18, .4))));
    }
    if (kind === 'monsoon') {
      const layer = (kind2, type, f, level) => { const s = noise(kind2), fl = filt(type, f), g = ctx.createGain(); g.gain.value = level; s.connect(fl).connect(g).connect(out); s.start(0, Math.random() * 2); srcs.push(s); };
      layer('pink', 'lowpass', 1400, .55);   // body of the downpour
      layer('white', 'highpass', 5000, .06); // fine patter
      layer('brown', 'lowpass', 220, .35);   // heavy low roar
      stops.push(every(.15, .5, () => tone('sine', R(1400, 2600), R(700, 1200), .02, .05, 0, out))); // drips on leaves
    }
    return {
      stop() {
        stops.forEach(f => f());
        const t = ctx.currentTime; out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(out.gain.value, t); out.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
        setTimeout(() => { srcs.forEach(s => { try { s.stop(); } catch (e) {} }); out.disconnect(); }, 1800);
      }
    };
  }
  function setBed(kind) {
    if (!ctx) return;
    if (bed) bed.stop();
    bed = makeBed(kind || 'winter');
  }

  /* ---------- effects the scene asks for ---------- */
  window.sceneSound = {
    door() { if (!on) return; // creak
      const t = ctx.currentTime, o = ctx.createOscillator(), bp = filt('bandpass', 900, 9), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(150, t); o.frequency.linearRampToValueAtTime(240, t + .9);
      l.frequency.value = 11; lg.gain.value = 28; l.connect(lg).connect(o.frequency);
      o.connect(bp).connect(g).connect(master); env(g, t, .12, .08, .9); o.start(t); l.start(t); o.stop(t + 1.1); l.stop(t + 1.1);
    },
    shut() { if (!on) return; tone('sine', 95, 45, .45, .35); burst('white', 'bandpass', 1300, .12, .06, 1.5); },
    whoosh() { if (!on) return;
      const t = ctx.currentTime, s = noise('white', false), bp = filt('bandpass', 300, 1.4), g = ctx.createGain();
      bp.frequency.setValueAtTime(300, t); bp.frequency.exponentialRampToValueAtTime(2600, t + .8);
      s.connect(bp).connect(g).connect(master); env(g, t, .22, .3, .7); s.start(t); s.stop(t + 1.1);
    },
    step(kind) { if (!on) return;
      if (kind === 'winter') { burst('white', 'highpass', 1800, .09, .1, .9); burst('white', 'bandpass', 3200, .05, .06, 1, .03); }
      else if (kind === 'monsoon') { burst('white', 'bandpass', 900, .12, .1, 1.2); tone('sine', 620, 280, .05, .07, .02); }
      else if (kind === 'autumn') burst('white', 'highpass', 2600, .07, .15);
      else if (kind === 'summer') { burst('white', 'lowpass', 1700, .1, .13); burst('pink', 'bandpass', 2600, .04, .08, 1, .04); } // soft sand
      else burst('brown', 'lowpass', 500, .18, .09);
    },
    thunder(level = 1) { if (!on) return;
      const t = ctx.currentTime + R(.3, 1.1); // sound arrives after the flash
      for (const [d, f, p] of [[0, 160, .9], [.25, 90, .7], [.9, 60, .5]]) {
        const s = noise('brown', false), lp = filt('lowpass', f), g = ctx.createGain();
        s.connect(lp).connect(g).connect(master);
        g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(p * level, t + d + .08); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 3.2);
        s.start(t + d, Math.random()); s.stop(t + d + 3.4);
      }
    }
  };

  /* ---------- the 🔊 button ---------- */
  function paint() {
    if (!btn) return;
    btn.setAttribute('aria-pressed', on);
    btn.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on');
    btn.innerHTML = on ? '<i class="fa-solid fa-volume-high"></i>' : '<i class="fa-solid fa-volume-xmark"></i>';
  }
  function setOn(v) {
    if (v && !init()) return;
    on = v;
    if (btn) btn.classList.remove('nudge');
    paint();
    if (!ctx) return;
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t);
    if (on) {
      unlock();
      ctx.resume();
      master.gain.linearRampToValueAtTime(1.5, t + .6);
      setBed(root.dataset.season);
    } else {
      master.gain.linearRampToValueAtTime(0, t + .4);
      if (silentEl) silentEl.pause();
      setTimeout(() => { if (!on) { if (bed) { bed.stop(); bed = null; } ctx.suspend(); } }, 600);
    }
  }
  if (btn) btn.addEventListener('click', () => setOn(!on));
  // if the browser held the sound back, the next tap anywhere wakes it up
  addEventListener('pointerdown', () => { if (on && ctx && ctx.state !== 'running') { unlock(); ctx.resume(); } }, true);
  paint();

  // change the ambient sound whenever the season changes
  new MutationObserver(() => { if (on) setBed(root.dataset.season); })
    .observe(root, { attributes: true, attributeFilter: ['data-season'] });
  // stay quiet while the tab is hidden
  document.addEventListener('visibilitychange', () => {
    if (!ctx || !on) return;
    if (document.hidden) { ctx.suspend(); if (silentEl) silentEl.pause(); } else { unlock(); ctx.resume(); }
  });
}
