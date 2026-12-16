// main.js — the big round face, its teeth, and the zoom into each tooth's world.

(() => {
  const { B, W: Wh, ell, rect, dither, text, textWidth, sprite, span, line, BANNERS, BANNER_SIZE } = PX;
  const W = 200, H = 200; // logical pixels of the home scene

  // ---------- canvases ----------
  const stage = document.getElementById('stage');
  const sc = stage.getContext('2d');
  const mk = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const off = mk(W, H), g = off.getContext('2d');          // per-frame scene
  const sceneCv = mk(W, H), sg = sceneCv.getContext('2d'); // static: name, table, net, paddle
  const ballCv = mk(W, H), bg = ballCv.getContext('2d');   // static: the ball face (bounces)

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
  // ping-pong table seen from one end: surface is a trapezoid from y=140 to y=176
  const TABLE_TOP = 140, TABLE_BOT = 176;
  const tableX = (y) => {
    const k = (y - TABLE_TOP) / (TABLE_BOT - TABLE_TOP);
    return [Math.round(30 - 24 * k), Math.round(170 + 24 * k)];
  };

  const STAR = ['  #  ', ' ### ', '#####', ' ### ', ' # # '];
  const ICONS = [
    [' ### ', ' ### ', '     ', '#####', '#####'], // about: a person
    ['#### ', '#  ##', '#####', '## ##', '#####'], // projects: a floppy
    ['#### ', '#### ', ' #   ', ' #   ', ' #   '], // skills: a hammer
    ['  #  ', ' ### ', '#####', ' ### ', '    #'], // school: a cap
    ['  #  ', ' ### ', ' ### ', '#####', '# # #'], // lab: a rocket
    ['#####', '## ##', '# # #', '#   #', '#####'], // contact: an envelope
  ];
  const HAND = [
    '   ##    ',
    '  #..#   ',
    '  #..#   ',
    '  #..### ',
    '  #..#..#',
    '###.....#',
    '#.#.....#',
    '#.......#',
    ' #......#',
    '  #.....#',
    '  ###### ',
  ];

  // ---------- static layers ----------
  function drawScenery() {
    rect(sg, 0, 0, W, H, Wh);
    const name = 'SIMON SHEN';
    text(sg, name, Math.round((W - textWidth(name, 2)) / 2), 6, 2);

    // table surface
    const felt = dither(sg, 10);
    for (let y = TABLE_TOP; y < TABLE_BOT; y++) {
      const [a, b] = tableX(y);
      rect(sg, a, y, b - a, 1, Wh);
      rect(sg, a, y, b - a, 1, felt);
      rect(sg, a, y, 1, 1, Wh);
      rect(sg, b - 1, y, 1, 1, Wh);
    }
    rect(sg, tableX(TABLE_TOP)[0], TABLE_TOP, 140, 1, Wh);    // far edge
    rect(sg, 100, TABLE_TOP, 1, TABLE_BOT - TABLE_TOP, Wh);    // centre line
    rect(sg, 5, TABLE_BOT, 190, 1, Wh);                        // near edge
    rect(sg, 5, TABLE_BOT + 1, 190, 3, B);                     // table thickness
    for (const x of [14, 46, 151, 183]) rect(sg, x, TABLE_BOT + 4, 3, x === 46 || x === 151 ? 5 : 8, B);

    // net across the middle
    const [na, nb] = tableX(163);
    rect(sg, na - 1, 157, nb - na + 2, 6, B);
    rect(sg, na - 1, 157, nb - na + 2, 6, dither(sg, 5, Wh));
    rect(sg, na - 2, 156, nb - na + 4, 1, Wh);
    rect(sg, na - 3, 154, 2, 10, B);
    rect(sg, nb + 1, 154, 2, 10, B);

    // a paddle lying on the near-left of the table
    ell(sg, 36, 168, 9, 6, Wh);
    ell(sg, 36, 168, 7, 4, B);
    rect(sg, 44, 167, 8, 3, Wh);
    rect(sg, 45, 168, 7, 1, B);
  }

  function drawBall() {
    const { cx, cy, r } = FACE;
    bg.clearRect(0, 0, W, H);
    ell(bg, cx, cy, r + 1, r + 1, B);                          // outline
    ell(bg, cx, cy, r - 1, r - 1, Wh);
    ell(bg, cx, cy, r - 1, r - 1, dither(bg, 8));             // two-step shading = a sphere
    ell(bg, cx - 2, cy - 2, r - 4, r - 4, Wh);
    ell(bg, cx - 2, cy - 2, r - 4, r - 4, dither(bg, 2));
    ell(bg, cx - 5, cy - 5, r - 7, r - 7, Wh);

    for (let i = 0; i < 3; i++) sprite(bg, 89 + i * 8, 37, STAR); // ★★★ ball stamp

    ell(bg, 61, 95, 6, 3, dither(bg, 8));                      // cheeks
    ell(bg, 139, 95, 6, 3, dither(bg, 8));

    ell(bg, MOUTH.cx, MOUTH.cy, MOUTH.rx + 1, MOUTH.ry + 1, B); // open mouth
    ell(bg, 100, 131, 16, 7, dither(bg, 6, Wh));               // tongue
  }

  // ---------- state ----------
  let mode = 'home';           // home | in | world | out
  let hover = null;            // tooth under the pointer
  let active = null;           // tooth whose world is open
  let mouse = { x: 100, y: 110 };
  let nextBlink = 2, blinkUntil = 0;
  let hop = 0;                 // how high the ball is off the table (logical px)
  let lastMove = -10;          // when the pointer last moved (seconds)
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
      rect(g, e.x - 7, e.y - 19 - raise, 14, 3, B);
      if (blinking) { rect(g, e.x - 9, e.y - 1, 18, 3, B); continue; }
      ell(g, e.x, e.y, 11, 13, B);
      ell(g, e.x, e.y, 9, 11, Wh);
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 40);
      const ox = Math.round((dx / d) * 4 * k), oy = Math.round((dy / d) * 4 * k);
      rect(g, e.x - 3 + ox, e.y - 4 + oy, 7, 9, B);
      rect(g, e.x - 2 + ox, e.y - 3 + oy, 2, 2, Wh);
    }
  }

  const demoOn = (t) => mode === 'home' && !hover && (touch || t - lastMove > 2.5);
  const demoTooth = (t) => TEETH[((t / 1.4) | 0) % TEETH.length];

  function drawHand(tooth, t) {
    const tap = ((t * 4) | 0) % 2;
    const x = Math.round((tooth.x0 + tooth.x1) / 2) - 5;
    if (tooth.top) sprite(g, x, tooth.y1 + 3 + tap, HAND);
    else sprite(g, x, tooth.y0 - 14 - tap, [...HAND].reverse());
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
    const cx = Math.round((t.x0 + t.x1) / 2) - 2;
    sprite(g, cx, t.top ? 95 : 126, ICONS[t.index]);
    if (lit && mode === 'home' && ((time * 4) | 0) % 2) {
      sprite(g, t.x1 - 1, t.top ? t.y1 + 3 : t.y0 - 6, [' # ', '###', ' # '], Wh);
    }
  }

  function drawScene(t) {
    // the ball hops every couple of seconds, and holds still while you aim at a tooth
    const u = (t % 2.2) / 0.55;
    const want = mode === 'home' && !hover && u < 1 ? 28 * u * (1 - u) : 0;
    hop += (want - hop) * 0.35;
    const hy = Math.round(hop);

    g.drawImage(sceneCv, 0, 0);
    ell(g, 100, 150, Math.max(18, 36 - hy * 1.5), 3, dither(g, 14)); // shadow on the table

    const demo = demoOn(t) ? demoTooth(t) : null;
    g.save();
    g.translate(0, -hy);
    g.drawImage(ballCv, 0, 0);
    const look = mode === 'home' ? (demo ? toothCenter(demo) : { x: mouse.x, y: mouse.y + hy })
      : toothCenter(active || TEETH[1]);
    drawEyes(look, t);
    for (const tooth of TEETH) drawTooth(tooth, tooth === hover || tooth === active || tooth === demo, t);
    if (demo) drawHand(demo, t);
    g.restore();

    const msg = hover ? `> ${hover.world.label} <`
      : demo ? `${touch ? 'TAP' : 'CLICK'} A TOOTH: ${demo.world.label}`
      : `${touch ? 'TAP' : 'CLICK'} A TOOTH TO ENTER`;
    text(g, msg, Math.round((W - textWidth(msg)) / 2), 192);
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
    // aim at plain white enamel just right of the tooth's icon, so the dive lands on white
    x: Math.round((t.x0 + t.x1) / 2) - 2 + 6.5,
    y: t.top ? 97.5 : 128.5,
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

  const hitTooth = (p) => {
    const y = p.y + Math.round(hop); // the ball may be mid-hop
    return TEETH.find((t) => p.x >= t.x0 - 1 && p.x < t.x1 + 1 && y >= t.y0 - 2 && y < t.y1 + 2) || null;
  };

  stage.addEventListener('pointermove', (e) => {
    lastMove = performance.now() / 1000;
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
  const hopNav = worldEl.querySelector('.hop');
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
    hopNav.innerHTML = '<span>Other teeth</span>' + TEETH.map((o) =>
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
    hop = 0;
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

  // ---------- a ping-pong paddle cursor for aiming at teeth ----------
  function paddleCursor() {
    const PADDLE = [
      '    ######    ',
      '  ##########  ',
      ' ###..####### ',
      ' ##..######## ',
      '##..##########',
      '##.###########',
      '##############',
      '##############',
      '##############',
      ' ############ ',
      ' ############ ',
      '  ##########  ',
      '   ##....##   ',
      '     #..#     ',
      '     #..#     ',
      '     #..#     ',
      '     #..#     ',
      '     #..#     ',
      '     #..#     ',
      '     ####     ',
    ];
    const w = 16, h = 22, s = mk(w, h), c = s.getContext('2d');
    sprite(c, 1, 1, PADDLE);
    // a 1px white halo so it shows on the black mouth too
    const img = c.getImageData(0, 0, w, h), d = img.data, solid = (x, y) =>
      x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
    const halo = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
      if (!d[(y * w + x) * 4 + 3] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) halo.push([x, y]);
    for (const [x, y] of halo) rect(c, x, y, 1, 1, Wh);
    const big = mk(w * 2, h * 2), bc = big.getContext('2d');
    bc.imageSmoothingEnabled = false;
    bc.drawImage(s, 0, 0, w * 2, h * 2);
    return `url(${big.toDataURL()}) 16 16, pointer`;
  }
  stage.style.setProperty('--paddle', paddleCursor());

  // ---------- go ----------
  drawScenery();
  drawBall();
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
