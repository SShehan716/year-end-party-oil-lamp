/* ==========================================================================
   CEREMONY DECOR — year-end party atmosphere shared by display.html and
   tablet.html, in the company brand colours (magenta / orange / blue / gold).

   Elements (all generated as SVG / CSS / canvas, no image assets):
     - String lights (twinkling bulbs) across the top with hanging gold stars
       and mirror balls
     - Sweeping stage light beams + soft drifting bokeh lights
     - Rotating light-ray burst behind the lamp (display)
     - Ring of marquee bulbs around an element (tablet scanner)
     - Confetti & glitter, ignition confetti pops, finale fireworks

   API (window.CeremonyDecor):
     init(options)          build the layers (call once after DOMContentLoaded)
     mountHalo(el, size)    ring of marquee bulbs inside an element
     setLevel(ratio 0..1)   brightness / confetti density
     burst({x, y})          ripple + confetti pop (viewport px; default = halo centre)
     finale()               fireworks + confetti cannons
   ========================================================================== */
(function () {
  'use strict';

  const SVGNS = 'http://www.w3.org/2000/svg';
  const BRAND = ['#d63aa8', '#ef7a3a', '#5b5bf0', '#f2c14e', '#a855f7'];
  const BULB_COLORS = ['#fff1c9', '#fff1c9', '#fff1c9', '#ffd27a', '#ff8fd0', '#ffb070', '#9ea8ff'];
  const CONFETTI = ['#d63aa8', '#ef7a3a', '#5b5bf0', '#f2c14e', '#f2c14e', '#ffffff', '#a855f7'];
  const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  let opts = null;
  let backLayer = null;
  let frontLayer = null;
  let halos = [];      // elements whose brightness follows the level
  let haloCenterEl = null;
  let level = 0;

  function svgEl(tag, attrs, parent) {
    const n = document.createElementNS(SVGNS, tag);
    if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // ---------------------------------------------------------------- string lights
  function starPoints(r1, r2, n) {
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 ? r2 : r1;
      const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
      pts.push((Math.cos(a) * r).toFixed(2) + ',' + (Math.sin(a) * r).toFixed(2));
    }
    return pts.join(' ');
  }

  function buildStringLights(width) {
    const h = 170;
    const svg = svgEl('svg', { class: 'cd-lights', width: width, height: h, viewBox: `0 0 ${width} ${h}`, 'aria-hidden': 'true' });
    const defs = svgEl('defs', null, svg);
    BULB_COLORS.forEach((c, i) => {
      const g = svgEl('radialGradient', { id: 'cdGlow' + i }, defs);
      svgEl('stop', { offset: '0%', 'stop-color': c, 'stop-opacity': '0.95' }, g);
      svgEl('stop', { offset: '100%', 'stop-color': c, 'stop-opacity': '0' }, g);
    });
    const ballGrad = svgEl('radialGradient', { id: 'cdBall', cx: '35%', cy: '30%', r: '75%' }, defs);
    svgEl('stop', { offset: '0%', 'stop-color': '#ffffff' }, ballGrad);
    svgEl('stop', { offset: '45%', 'stop-color': '#c9c9d6' }, ballGrad);
    svgEl('stop', { offset: '100%', 'stop-color': '#3a3a52' }, ballGrad);

    // Odd number of swags so no joint (and its hanging ornament) lands at screen centre,
    // where it would overlap the lamp's crown.
    let swags = Math.max(3, Math.round(width / 340));
    if (swags % 2 === 0) swags += 1;
    const step = width / swags;
    const sag = 34;
    for (let s = 0; s < swags; s++) {
      const x0 = s * step, x1 = (s + 1) * step, cx = (x0 + x1) / 2;
      const y0 = 4, cy = y0 + sag * 2;
      svgEl('path', { d: `M${x0} ${y0} Q${cx} ${cy} ${x1} ${y0}`, fill: 'none', stroke: 'rgba(255,225,170,0.35)', 'stroke-width': 1.4 }, svg);

      for (let t = 0.06; t < 0.97; t += 0.085) {
        const px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
        const py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y0;
        const ci = Math.floor(Math.random() * BULB_COLORS.length);
        const g = svgEl('g', { transform: `translate(${px.toFixed(1)} ${py.toFixed(1)})` }, svg);
        const glow = svgEl('circle', { cy: 9, r: 16, fill: `url(#cdGlow${ci})`, class: 'cd-twinkle' }, g);
        glow.style.animationDuration = rand(1.6, 3.4).toFixed(2) + 's';
        glow.style.animationDelay = (-rand(0, 3)).toFixed(2) + 's';
        svgEl('rect', { x: -2.2, y: 0, width: 4.4, height: 4, rx: 1, fill: '#6b5a3a' }, g);
        svgEl('ellipse', { cy: 9, rx: 3.6, ry: 5.4, fill: BULB_COLORS[ci] }, g);
      }
      if (s > 0) addHangingOrnament(svg, x0, y0, s);
    }
    return svg;
  }

  function addHangingOrnament(svg, x, y, seed) {
    const len = 34 + (seed * 23) % 48;
    const g = svgEl('g', { transform: `translate(${x} ${y})` }, svg);
    svgEl('line', { x1: 0, y1: 0, x2: 0, y2: len, stroke: 'rgba(255,225,170,0.55)', 'stroke-width': 1 }, g);
    const o = svgEl('g', { transform: `translate(0 ${len + 14})` }, g);
    if (seed % 2) {
      // Mirror ball with tile grid and a sparkle
      svgEl('circle', { r: 13, fill: 'url(#cdBall)' }, o);
      for (let k = -2; k <= 2; k++) {
        svgEl('line', { x1: -12, y1: k * 5, x2: 12, y2: k * 5, stroke: 'rgba(40,40,60,0.45)', 'stroke-width': 0.6 }, o);
        svgEl('line', { x1: k * 5, y1: -12, x2: k * 5, y2: 12, stroke: 'rgba(40,40,60,0.35)', 'stroke-width': 0.6 }, o);
      }
      const sp = svgEl('polygon', { points: starPoints(7, 1.6, 4), fill: '#ffffff', transform: 'translate(-5 -6)', class: 'cd-twinkle' }, o);
      sp.style.animationDuration = '1.4s';
    } else {
      // Gold star
      svgEl('polygon', { points: starPoints(15, 6.5, 5), fill: '#f2c14e', stroke: '#fff1c9', 'stroke-width': 1 }, o);
      svgEl('polygon', { points: starPoints(7, 3, 5), fill: '#fff6d8', opacity: 0.8 }, o);
    }
    if (!reduceMotion) {
      const amp = 5 + (seed % 3) * 2;
      svgEl('animateTransform', {
        attributeName: 'transform', type: 'rotate', additive: 'sum',
        values: `${-amp} 0 0;${amp} 0 0;${-amp} 0 0`,
        dur: (3 + (seed % 4) * 0.5) + 's', repeatCount: 'indefinite'
      }, g);
      svgEl('animateTransform', {
        attributeName: 'transform', type: 'rotate', additive: 'sum',
        values: '0 0 0;360 0 0', dur: (6 + seed) + 's', repeatCount: 'indefinite'
      }, o).setAttribute('begin', '0s');
    }
  }

  // ---------------------------------------------------------------- stage beams & ray burst
  function buildBeams() {
    const wrap = document.createElement('div');
    wrap.className = 'cd-beams';
    const spots = [
      { left: '6%', color: BRAND[0], dur: 11, from: -22, to: 14 },
      { left: '24%', color: BRAND[2], dur: 14, from: -10, to: 24 },
      { left: '76%', color: BRAND[1], dur: 12, from: -24, to: 10 },
      { left: '94%', color: BRAND[4], dur: 15, from: -14, to: 22 }
    ];
    spots.forEach((b, i) => {
      const beam = document.createElement('div');
      beam.className = 'cd-beam';
      beam.style.left = b.left;
      beam.style.setProperty('--cd-beam-color', b.color);
      beam.style.setProperty('--cd-beam-from', b.from + 'deg');
      beam.style.setProperty('--cd-beam-to', b.to + 'deg');
      beam.style.animationDuration = b.dur + 's';
      beam.style.animationDelay = (-i * 2.7) + 's';
      wrap.appendChild(beam);
    });
    halos.push(wrap);
    return wrap;
  }

  function buildRays(center) {
    const rays = document.createElement('div');
    rays.className = 'cd-rays';
    rays.style.left = center.x;
    rays.style.top = center.y;
    rays.style.width = center.size;
    rays.style.height = center.size;
    halos.push(rays);
    haloCenterEl = rays;
    return rays;
  }

  // ---------------------------------------------------------------- marquee bulb ring (tablet)
  function mountHalo(parent, sizeCss) {
    const svg = svgEl('svg', { viewBox: '-100 -100 200 200', class: 'cd-bulb-ring', 'aria-hidden': 'true' });
    svg.style.width = sizeCss;
    svg.style.height = sizeCss;
    const defs = svgEl('defs', null, svg);
    const g0 = svgEl('radialGradient', { id: 'cdRingGlow' }, defs);
    svgEl('stop', { offset: '0%', 'stop-color': '#fff1c9', 'stop-opacity': '1' }, g0);
    svgEl('stop', { offset: '100%', 'stop-color': '#ffcf70', 'stop-opacity': '0' }, g0);

    svgEl('circle', { r: 92, fill: 'none', stroke: 'rgba(242,193,78,0.35)', 'stroke-width': 0.8 }, svg);
    const count = 28;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const x = Math.cos(a) * 92, y = Math.sin(a) * 92;
      const glow = svgEl('circle', { cx: x, cy: y, r: 7, fill: 'url(#cdRingGlow)', class: 'cd-chase' }, svg);
      glow.style.animationDelay = (-(i / count) * 1.8).toFixed(2) + 's';
      svgEl('circle', { cx: x, cy: y, r: 2.4, fill: '#fff4d6' }, svg);
    }
    // Slowly rotating glint ring
    const glint = svgEl('g', null, svg);
    svgEl('circle', { r: 84, fill: 'none', stroke: 'rgba(255,255,255,0.35)', 'stroke-width': 1.2, 'stroke-dasharray': '2 30' }, glint);
    if (!reduceMotion) {
      svgEl('animateTransform', { attributeName: 'transform', type: 'rotate', from: '0 0 0', to: '360 0 0', dur: '20s', repeatCount: 'indefinite' }, glint);
    }
    parent.appendChild(svg);
    halos.push(svg);
    if (!haloCenterEl) haloCenterEl = svg;
    applyLevel();
    return svg;
  }

  // ---------------------------------------------------------------- canvases: bokeh (back) + confetti/fireworks (front)
  const bokeh = [];
  const particles = [];
  let backCanvas = null, backCtx = null, frontCanvas = null, frontCtx = null;
  let dpr = 1, lastT = 0;

  function resizeCanvases() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    [backCanvas, frontCanvas].forEach((c) => {
      if (!c) return;
      c.width = Math.round(window.innerWidth * dpr);
      c.height = Math.round(window.innerHeight * dpr);
    });
  }

  function seedBokeh() {
    const W = window.innerWidth, H = window.innerHeight;
    for (let i = 0; i < 22; i++) {
      bokeh.push({
        x: Math.random() * W, y: Math.random() * H,
        r: rand(18, 70), a: rand(0.05, 0.16), color: pick(BRAND.concat(['#fff1c9', '#fff1c9'])),
        vy: -rand(4, 14), vx: rand(-4, 4), phase: Math.random() * 6
      });
    }
  }

  function spawnConfetti(x, y, vx, vy, ambient) {
    const kind = Math.random() < 0.18 ? 'glitter' : 'confetti';
    particles.push({
      kind: kind, x: x, y: y, vx: vx, vy: vy,
      w: kind === 'glitter' ? rand(2, 4) : rand(6, 11), h: kind === 'glitter' ? 0 : rand(3, 5),
      color: kind === 'glitter' ? pick(['#fff6d8', '#f2c14e']) : pick(CONFETTI),
      rot: Math.random() * 6, vrot: rand(-6, 6), flip: Math.random() * 6, vflip: rand(4, 9),
      phase: Math.random() * 6, ambient: !!ambient, life: ambient ? Infinity : rand(6, 10)
    });
  }

  // Soft snowflake (snow mode): bigger ones are nearer, so they fall faster
  function spawnFlake(x, y) {
    const near = Math.random();
    particles.push({
      kind: 'flake', x: x, y: y, vx: rand(-6, 6), vy: 18 + near * 45,
      r: 1.2 + near * near * 4.5, a: 0.35 + near * 0.5, phase: Math.random() * 6,
      ambient: true, life: Infinity
    });
  }

  function ambientTarget() {
    if (reduceMotion) return 0;
    const base = opts && opts.confettiBase != null ? opts.confettiBase : 10;
    const extra = opts && opts.confettiExtra != null ? opts.confettiExtra : 40;
    return Math.round(base + level * extra);
  }

  function sparkBurst(x, y, count, power, color) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = power * (0.3 + Math.random() * 0.7);
      const life = rand(0.9, 1.8);
      particles.push({
        kind: 'spark', x: x, y: y, px: x, py: y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        color: color || pick(['#fff1c9', '#f2c14e', '#ffd27a']),
        size: rand(1.4, 2.6), life: life, maxLife: life
      });
    }
  }

  function launchRocket(x, targetY, color) {
    const H = window.innerHeight;
    particles.push({
      kind: 'rocket', x: x, y: H + 10, px: x, py: H + 10,
      vx: rand(-30, 30), vy: -Math.sqrt(2 * 520 * (H + 10 - targetY)),
      color: color, life: 4, maxLife: 4
    });
  }

  function tick(t) {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, (t - (lastT || t)) / 1000);
    lastT = t;
    const W = window.innerWidth, H = window.innerHeight;

    // Bokeh (behind the lamp)
    if (backCtx) {
      backCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      backCtx.clearRect(0, 0, W, H);
      backCtx.globalCompositeOperation = 'lighter';
      const boost = 0.6 + level * 0.8;
      for (const b of bokeh) {
        if (!reduceMotion) {
          b.phase += dt * 0.6;
          b.x += (b.vx + Math.sin(b.phase) * 6) * dt;
          b.y += b.vy * dt;
          if (b.y < -b.r) { b.y = H + b.r; b.x = Math.random() * W; }
        }
        const g = backCtx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        g.addColorStop(0, b.color);
        g.addColorStop(0.7, b.color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        backCtx.globalAlpha = Math.min(1, b.a * boost * (0.8 + 0.2 * Math.sin(b.phase * 2)));
        backCtx.fillStyle = g;
        backCtx.beginPath();
        backCtx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        backCtx.fill();
      }
      backCtx.globalAlpha = 1;
      backCtx.globalCompositeOperation = 'source-over';
    }

    if (!frontCtx) return;
    let ambientCount = 0;
    for (const p of particles) if (p.ambient) ambientCount++;
    if (ambientCount < ambientTarget() && Math.random() < 0.15) {
      if (opts.snow) spawnFlake(Math.random() * W, -10);
      else spawnConfetti(Math.random() * W, -20, rand(-15, 15), rand(30, 60), true);
    }

    frontCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    frontCtx.clearRect(0, 0, W, H);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;

      if (p.kind === 'rocket') {
        p.px = p.x; p.py = p.y;
        p.vy += 520 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (Math.random() < 0.6) sparkBurst(p.x, p.y, 1, 30, '#ffd9a0');
        if (p.vy >= 0 || p.life <= 0) {
          sparkBurst(p.x, p.y, 90, 280, p.color);
          sparkBurst(p.x, p.y, 30, 140, '#fff6e0');
          particles.splice(i, 1);
          continue;
        }
        frontCtx.strokeStyle = '#ffe2b0';
        frontCtx.lineWidth = 2;
        frontCtx.beginPath();
        frontCtx.moveTo(p.px, p.py);
        frontCtx.lineTo(p.x, p.y);
        frontCtx.stroke();
        continue;
      }

      if (p.kind === 'spark') {
        p.px = p.x; p.py = p.y;
        p.vy += 140 * dt;
        p.vx *= 0.975; p.vy *= 0.975;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        const a = Math.max(0, p.life / p.maxLife);
        frontCtx.globalCompositeOperation = 'lighter';
        frontCtx.globalAlpha = a;
        frontCtx.strokeStyle = p.color;
        frontCtx.lineWidth = p.size;
        frontCtx.lineCap = 'round';
        frontCtx.beginPath();
        frontCtx.moveTo(p.px - p.vx * 0.03, p.py - p.vy * 0.03);
        frontCtx.lineTo(p.x, p.y);
        frontCtx.stroke();
        frontCtx.globalAlpha = 1;
        frontCtx.globalCompositeOperation = 'source-over';
        continue;
      }

      if (p.kind === 'flake') {
        p.phase += dt * 0.8;
        p.x += (p.vx + Math.sin(p.phase) * 14) * dt;
        p.y += p.vy * dt;
        if (p.y > H + 10) { particles.splice(i, 1); continue; }
        const g = frontCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, 'rgba(235,242,255,' + p.a + ')');
        g.addColorStop(1, 'rgba(235,242,255,0)');
        frontCtx.fillStyle = g;
        frontCtx.beginPath();
        frontCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        frontCtx.fill();
        continue;
      }

      // confetti & glitter
      p.phase += dt * 2;
      p.flip += p.vflip * dt;
      p.rot += p.vrot * dt;
      if (!p.ambient) {
        p.vx *= 0.96;
        p.vy += (55 - p.vy) * 0.04 + 300 * dt * (p.vy < 0 ? 1 : 0);
      }
      p.x += (p.vx + Math.sin(p.phase) * 22) * dt;
      p.y += p.vy * dt;
      if (p.y > H + 30 || p.life <= 0) { particles.splice(i, 1); continue; }

      frontCtx.save();
      frontCtx.translate(p.x, p.y);
      frontCtx.rotate(p.rot);
      if (p.kind === 'glitter') {
        frontCtx.globalCompositeOperation = 'lighter';
        frontCtx.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(p.flip * 1.5));
        frontCtx.fillStyle = p.color;
        frontCtx.beginPath();
        frontCtx.arc(0, 0, p.w, 0, Math.PI * 2);
        frontCtx.fill();
      } else {
        frontCtx.scale(1, Math.cos(p.flip));
        frontCtx.fillStyle = p.color;
        frontCtx.globalAlpha = 0.95;
        frontCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      frontCtx.restore();
    }
  }

  // ---------------------------------------------------------------- level / burst / finale
  function applyLevel() {
    document.documentElement.style.setProperty('--cd-level', level.toFixed(3));
  }

  function setLevel(ratio) {
    level = Math.max(0, Math.min(1, Number(ratio) || 0));
    applyLevel();
  }

  function defaultOrigin() {
    if (haloCenterEl) {
      const r = haloCenterEl.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  }

  function ripple(x, y, delayMs, scale) {
    if (!frontLayer) return;
    setTimeout(() => {
      const r = document.createElement('div');
      r.className = 'cd-ripple';
      r.style.left = x + 'px';
      r.style.top = y + 'px';
      r.style.setProperty('--cd-ripple-scale', scale);
      frontLayer.appendChild(r);
      setTimeout(() => r.remove(), 2000);
    }, delayMs || 0);
  }

  function pulseHalos() {
    halos.forEach((h) => {
      h.classList.remove('cd-pulse');
      void h.getBoundingClientRect();
      h.classList.add('cd-pulse');
    });
  }

  function burst(origin) {
    const o = origin || defaultOrigin();
    const scale = Math.max(window.innerWidth, window.innerHeight) / 28;
    ripple(o.x, o.y, 0, scale);
    pulseHalos();
    if (reduceMotion) return;
    sparkBurst(o.x, o.y, 40, 300);
    if (!opts.confetti) return;
    for (let i = 0; i < 46; i++) {
      const a = -Math.PI / 2 + rand(-0.9, 0.9);
      const sp = rand(260, 560);
      spawnConfetti(o.x, o.y, Math.cos(a) * sp, Math.sin(a) * sp, false);
    }
  }

  function finale() {
    const o = defaultOrigin();
    const W = window.innerWidth, H = window.innerHeight;
    const scale = Math.max(W, H) / 22;
    [0, 350, 700].forEach((d) => ripple(o.x, o.y, d, scale));
    pulseHalos();
    if (reduceMotion) return;
    // Confetti cannons from both bottom corners (party mode only)
    if (opts.confetti) [0, 500, 1000].forEach((d) => setTimeout(() => {
      for (let i = 0; i < 70; i++) {
        const aL = -Math.PI / 2 + rand(0.15, 0.7);
        const aR = -Math.PI / 2 - rand(0.15, 0.7);
        const sp = rand(700, 1100);
        spawnConfetti(10, H - 10, Math.cos(aL) * sp, Math.sin(aL) * sp, false);
        spawnConfetti(W - 10, H - 10, Math.cos(aR) * sp, Math.sin(aR) * sp, false);
      }
    }, d));
    // Fireworks across the sky
    for (let k = 0; k < 9; k++) {
      setTimeout(() => launchRocket(W * rand(0.12, 0.88), H * rand(0.12, 0.4), pick(BRAND)), 200 + k * 380);
    }
  }

  // ---------------------------------------------------------------- init
  function init(options) {
    if (backLayer) return;
    opts = Object.assign({
      backZ: -1, frontZ: -1,
      rays: null,          // { x: '50%', y: '50%', size: '90vmin' } light-ray burst behind the lamp
      beams: true, bokeh: true, lights: true, confetti: true,
      snow: false,         // soft falling snow instead of ambient confetti
      confettiBase: 10, confettiExtra: 40
    }, options || {});

    backLayer = document.createElement('div');
    backLayer.className = 'cd-layer cd-back';
    backLayer.style.zIndex = opts.backZ;
    backLayer.setAttribute('aria-hidden', 'true');

    frontLayer = document.createElement('div');
    frontLayer.className = 'cd-layer cd-front';
    frontLayer.style.zIndex = opts.frontZ;
    frontLayer.setAttribute('aria-hidden', 'true');

    document.body.appendChild(backLayer);
    document.body.appendChild(frontLayer);

    if (opts.beams && !reduceMotion) backLayer.appendChild(buildBeams());
    if (opts.rays) backLayer.appendChild(buildRays(opts.rays));
    if (opts.bokeh) {
      backCanvas = document.createElement('canvas');
      backCanvas.className = 'cd-canvas';
      backLayer.appendChild(backCanvas);
      backCtx = backCanvas.getContext('2d');
      seedBokeh();
    }

    if (opts.lights) {
      let lights = buildStringLights(window.innerWidth);
      frontLayer.appendChild(lights);
      let resizeTimer = null;
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          const next = buildStringLights(window.innerWidth);
          lights.replaceWith(next);
          lights = next;
        }, 200);
      });
    }

    if (opts.confetti || opts.snow) {
      frontCanvas = document.createElement('canvas');
      frontCanvas.className = 'cd-canvas';
      frontLayer.appendChild(frontCanvas);
      frontCtx = frontCanvas.getContext('2d');
      if (!reduceMotion) {
        for (let i = 0; i < ambientTarget(); i++) {
          if (opts.snow) spawnFlake(Math.random() * window.innerWidth, Math.random() * window.innerHeight);
          else spawnConfetti(Math.random() * window.innerWidth, Math.random() * window.innerHeight, rand(-15, 15), rand(30, 60), true);
        }
      }
    }

    resizeCanvases();
    window.addEventListener('resize', resizeCanvases);
    requestAnimationFrame(tick);
  }

  window.CeremonyDecor = { init, mountHalo, setLevel, burst, finale };
})();
