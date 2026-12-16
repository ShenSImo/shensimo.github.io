// main.js — the big round face, its teeth, and the zoom into each tooth's world.

(() => {
  const { B, W: Wh, ell, rect, dither, text, textWidth, sprite, span, line, BANNERS, BANNER_SIZE } = PX;
  const W = 200, H = 170; // logical pixels of the home scene

  // ---------- canvases ----------
  const stage = document.getElementById('stage');
  const sc = stage.getContext('2d');
  const mk = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const off = mk(W, H), g = off.getContext('2d');        // per-frame scene
  const baseCv = mk(W, H), bg = baseCv.getContext('2d'); // static parts

  // ---------- geometry ----------
  const FACE = { cx: 100, cy: 90, r: 58 };
  const MOUTH = { cx: 100, cy: 113, rx: 34, ry: 24 };
  const EYES = [{ x: 78, y: 68 }, { x: 122, y: 68 }];
  const TEETH = [
    { x0: 74, x1: 90, y0: 89, y1: 104, top: true },
    { x0: 92, x1: 108, y0: 89, y1: 104, top: true },
    { x0: 110, x1: 126, y0: 89, y1: 104, top: true },
    { x0: 77, x1: 91, y0: 124, y1: 137, top: false },
    { x0: 93, x1: 107, y0: 124, y1: 137, top: false },
    { x0: 109, x1: 123, y0: 124, y1: 137, top: false },
  ].map((t, i) => Object.assign(t, { world: WORLDS[i], index: i }));

  const mouthSpan = (y) => span(MOUTH.cx, MOUTH.cy, MOUTH.rx, MOUTH.ry, y);

  // ---------- static layer ----------
  function drawBase() {
    rect(bg, 0, 0, W, H, Wh);
    const name = 'SIMON SHEN';
    text(bg, name, Math.round((W - textWidth(name, 2)) / 2), 6, 2);

    ell(bg, 100, 156, 44, 3, dither(bg, 6));                     // floor shadow
    ell(bg, FACE.cx, FACE.cy, FACE.r + 1, FACE.r + 1, B);         // outline
    ell(bg, FACE.cx, FACE.cy, FACE.r - 1, FACE.r - 1, Wh);
    ell(bg, FACE.cx, FACE.cy, FACE.r - 1, FACE.r - 1, dither(bg, 4)); // shading crescent
    ell(bg, FACE.cx - 4, FACE.cy - 4, FACE.r - 5, FACE.r - 5, Wh);

    line(bg, 100, 30, 96, 23, B);                                  // hair tuft
    line(bg, 100, 30, 100, 21, B);
    line(bg, 101, 30, 105, 24, B);

    ell(bg, 61, 95, 6, 3, dither(bg, 8));                         // cheeks
    ell(bg, 139, 95, 6, 3, dither(bg, 8));

    ell(bg, MOUTH.cx, MOUTH.cy, MOUTH.rx + 1, MOUTH.ry + 1, B);   // open mouth
    ell(bg, 100, 131, 16, 7, dither(bg, 6, Wh));                  // tongue
  }

  // ---------- state ----------
  let mode = 'home';           // home | in | world | out
  let hover = null;            // tooth under the pointer
  let active = null;           // tooth whose world is open
  let mouse = { x: 100, y: 110 };
  let nextBlink = 2, blinkUntil = 0;
  const cam = { z: 1, fx: W / 2, fy: H / 2 };
  let anim = null;
  let dpr = 1, scale = 1;
  const touch = matchMedia('(hover: none)').matches;

  // ---------- per-frame drawing ----------
  function drawEyes(p, t) {
    if (t > nextBlink) { blinkUntil = t + 0.13; nextBlink = t + 2.5 + Math.random() * 3; }
    const blinking = t < blinkUntil;
    const raise = hover || mode === 'in' ? 2 : 0;
    for (const e of EYES) {
      rect(g, e.x - 6, e.y - 17 - raise, 12, 2, B);
      if (blinking) { rect(g, e.x - 7, e.y, 14, 2, B); continue; }
      ell(g, e.x, e.y, 10, 12, B);
      ell(g, e.x, e.y, 9, 11, Wh);
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 40);
      const ox = Math.round((dx / d) * 5 * k), oy = Math.round((dy / d) * 5 * k);
      rect(g, e.x - 2 + ox, e.y - 3 + oy, 5, 7, B);
      rect(g, e.x - 1 + ox, e.y - 2 + oy, 1, 1, Wh);
    }
  }

  function drawTooth(t, lit, time) {
    const ext = lit ? 2 : 0;
    const y0 = t.top ? t.y0 : t.y0 - ext;
    const y1 = t.top ? t.y1 + ext : t.y1;
    const shade = dither(g, 8);
    for (let y = y0; y < y1; y++) {
      const s = mouthSpan(y);
      if (!s) continue;
      let a = Math.max(t.x0, s[0] + 1), b = Math.min(t.x1, s[1] - 1);
      if (t.top ? y === y1 - 1 : y === y0) { a++; b--; } // rounded free edge
      if (b <= a) continue;
      rect(g, a, y, b - a, 1, Wh);
      const root = t.top ? y - y0 : y1 - 1 - y; // rows away from the gum
      if (!lit && root < 3) rect(g, a, y, b - a, 1, shade);
    }
    if (lit && mode === 'home' && ((time * 4) | 0) % 2) {
      sprite(g, t.x1 - 2, t.top ? t.y1 + 3 : t.y0 - 6, [' # ', '###', ' # '], Wh);
    }
  }

  function drawScene(t) {
    g.drawImage(baseCv, 0, 0);
    const look = mode === 'home' ? mouse : toothCenter(active || hover || TEETH[1]);
    drawEyes(look, t);
    for (const tooth of TEETH) drawTooth(tooth, tooth === hover || tooth === active, t);

    const msg = hover ? `> ${hover.world.label} <` : touch ? 'TAP A TOOTH' : 'CLICK A TOOTH';
    if (hover || ((t * 1.4) | 0) % 3) text(g, msg, Math.round((W - textWidth(msg)) / 2), 161);
  }

  function blit() {
    const cw = stage.width, ch = stage.height, s = scale * cam.z;
    sc.fillStyle = Wh;
    sc.fillRect(0, 0, cw, ch);
    sc.imageSmoothingEnabled = false;
    sc.drawImage(off, Math.round(cw / 2 - cam.fx * s), Math.round(ch / 2 - cam.fy * s), W * s, H * s);
  }

  // ---------- camera ----------
  const lerp = (a, b, k) => a + (b - a) * k;
  const easeInOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

  function animateCam(to, dur, done) {
    anim = { from: { ...cam }, to, start: performance.now(), dur, done };
  }
  function stepCam(now) {
    if (!anim) return;
    const p = Math.min(1, (now - anim.start) / anim.dur), e = easeInOut(p);
    cam.z = Math.exp(lerp(Math.log(anim.from.z), Math.log(anim.to.z), e));
    cam.fx = lerp(anim.from.fx, anim.to.fx, e);
    cam.fy = lerp(anim.from.fy, anim.to.fy, e);
    if (p >= 1) { const d = anim.done; anim = null; d && d(); }
  }

  const toothCenter = (t) => ({
    x: (t.x0 + t.x1) / 2 - 1,
    y: t.top ? t.y0 + (t.y1 - t.y0) * 0.62 : t.y0 + (t.y1 - t.y0) * 0.45,
  });
  function toothCam(t) {
    const c = toothCenter(t);
    return { z: Math.max(stage.width, stage.height) / (scale * 1.5), fx: c.x, fy: c.y };
  }
  const homeCam = () => ({ z: 1, fx: W / 2, fy: H / 2 });

  // ---------- layout & input ----------
  function layout() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    stage.width = Math.round(innerWidth * dpr);
    stage.height = Math.round(innerHeight * dpr);
    const fit = Math.min(stage.width / W, stage.height / H) * 0.94;
    scale = fit >= 2 ? Math.floor(fit) : fit;
    if (mode === 'world' && active) Object.assign(cam, toothCam(active));
  }

  function toLogical(clientX, clientY) {
    const s = scale * cam.z;
    return {
      x: (clientX * dpr - (stage.width / 2 - cam.fx * s)) / s,
      y: (clientY * dpr - (stage.height / 2 - cam.fy * s)) / s,
    };
  }

  const hitTooth = (p) =>
    TEETH.find((t) => p.x >= t.x0 - 1 && p.x < t.x1 + 1 && p.y >= t.y0 - 2 && p.y < t.y1 + 2) || null;

  stage.addEventListener('pointermove', (e) => {
    mouse = toLogical(e.clientX, e.clientY);
    hover = mode === 'home' ? hitTooth(mouse) : null;
    stage.classList.toggle('pointer', !!hover);
  });
  stage.addEventListener('pointerleave', () => { hover = null; stage.classList.remove('pointer'); });
  stage.addEventListener('click', (e) => {
    if (mode !== 'home') return;
    const t = hitTooth(toLogical(e.clientX, e.clientY));
    if (t) { hover = t; location.hash = t.world.id; }
  });

  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && (mode === 'world' || mode === 'in')) goHome();
    else if (mode === 'home' && /^[1-6]$/.test(e.key)) location.hash = WORLDS[+e.key - 1].id;
  });
  addEventListener('resize', layout);

  // ---------- the world overlay ----------
  const worldEl = document.getElementById('world');
  const kicker = worldEl.querySelector('.kicker');
  const heading = worldEl.querySelector('h2');
  const body = worldEl.querySelector('.body');
  const hop = worldEl.querySelector('.hop');
  const bannerCv = worldEl.querySelector('.banner');
  [bannerCv.width, bannerCv.height] = BANNER_SIZE;
  const bctx = bannerCv.getContext('2d');

  function renderWorld(t) {
    const w = t.world;
    active = t;
    worldEl.classList.toggle('dark', !!w.dark);
    kicker.textContent = `TOOTH ${String(t.index + 1).padStart(2, '0')} · ${t.top ? 'UPPER' : 'LOWER'} ROW`;
    heading.textContent = w.title;
    body.innerHTML = w.html;
    hop.innerHTML = '<span>Other teeth</span>' + TEETH.map((o) =>
      `<a class="tooth-link" href="#${o.world.id}"${o === t ? ' aria-current="page"' : ''}>${o.world.label}</a>`).join('');
    worldEl.scrollTop = 0;
    document.title = `${w.title} — Simon Shen`;
  }

  function showWorld(t) {
    renderWorld(t);
    mode = 'world';
    worldEl.hidden = false;
    requestAnimationFrame(() => {
      worldEl.classList.add('open');
      heading.focus({ preventScroll: true });
    });
  }

  function open(t, animate) {
    if (mode === 'world') { renderWorld(t); Object.assign(cam, toothCam(t)); return; }
    active = t;
    hover = null;
    stage.classList.remove('pointer');
    if (!animate) { Object.assign(cam, toothCam(t)); showWorld(t); return; }
    mode = 'in';
    animateCam(toothCam(t), 1100, () => showWorld(t));
  }

  function close() {
    const wasOpen = mode === 'world';
    worldEl.classList.remove('open');
    mode = 'out';
    anim = null;
    document.title = 'Simon Shen — open wide';
    setTimeout(() => {
      worldEl.hidden = true;
      animateCam(homeCam(), 900, () => { mode = 'home'; active = null; });
    }, wasOpen ? 280 : 0);
  }

  function goHome() {
    history.pushState(null, '', location.pathname + location.search);
    route();
  }

  let first = true;
  function route() {
    const id = location.hash.slice(1);
    const t = TEETH.find((x) => x.world.id === id);
    if (t) {
      if (t === active && (mode === 'world' || mode === 'in')) return;
      open(t, !first);
    } else if (mode === 'world' || mode === 'in') {
      close();
    }
    first = false;
  }

  document.getElementById('back').addEventListener('click', goHome);
  addEventListener('hashchange', route);
  addEventListener('popstate', route);

  // keyboard / screen-reader links to every tooth
  document.getElementById('toothnav').innerHTML = TEETH.map((t) =>
    `<a href="#${t.world.id}">${t.index + 1}. ${t.world.label}</a>`).join('');

  // ---------- go ----------
  drawBase();
  layout();
  route();

  function frame(now) {
    const t = now / 1000;
    stepCam(now);
    if (mode === 'world') {
      BANNERS[active.world.id](bctx, t);
    } else {
      drawScene(t);
      blit();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
