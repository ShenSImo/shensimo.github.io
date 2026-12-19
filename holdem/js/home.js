/* home.js — builds what lies on the table, drives the camera, deals the menu. */
(function () {
  const HE = window.HE;
  const $ = (s) => document.querySelector(s);
  const table = $('#table');
  const scaler = $('#scaler');
  const items = $('#items');
  const menu = $('#menu');
  const deal = $('#deal');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- course sections (the menu) ---------- */
  const SECTIONS = [
    { n: 1, suit: '♠', zh: '基础知识', en: 'BASICS', desc: '规则 · 牌型 · 流程 · 位置', href: 'basics.html' },
    { n: 2, suit: '♥', red: true, zh: '起手牌', en: 'STARTING HANDS', desc: '169 种起手牌，该玩哪些' },
    { n: 3, suit: '♦', red: true, zh: '赔率与胜率', en: 'ODDS & EQUITY', desc: 'Outs、底池赔率、2/4 法则', href: 'odds.html' },
    { n: 4, suit: '♣', zh: '算法', en: 'ALGORITHMS', desc: '牌力评估、蒙特卡洛模拟' },
    { n: 5, suit: '★', zh: '实战', en: 'PLAY', desc: '和 AI 对局，实时胜率分析' },
  ];

  /* ---------- what lies on the felt (table is 880 × 470) ---------- */
  function place(el, x, y, z = 1, rot = 0, extra = '') {
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.transform = `translateZ(${z}px) rotate(${rot}deg) ${extra}`;
    return el;
  }
  function shadow(x, y, w, h, rot = 0) {
    const s = document.createElement('div');
    s.className = 'it-shadow fx';
    s.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform:translateZ(0.5px) rotate(${rot}deg)`;
    items.appendChild(s);
  }
  function card(code, x, y, rot, opts = {}) {
    const w = opts.w || 60;
    shadow(x + 4, y + 8, w, w * 1.4, rot);
    const el = HE.cardEl(code ? HE.parse(code) : null, { w, back: !code, cls: 'fx' });
    place(el, x, y, opts.z || 1.5, rot, opts.extra || '');
    if (opts.origin) el.style.transformOrigin = opts.origin;
    items.appendChild(el);
    return el;
  }
  function stack(x, y, colors, n) {
    shadow(x - 24, y - 18, 52, 52);
    const st = document.createElement('div');
    st.className = 'it';
    place(st, x, y, 1);
    for (let i = 0; i < n; i++) {
      const c = document.createElement('div');
      const top = i === n - 1;
      c.className = 'chip fx ' + (top ? 'top' : 'side');
      c.style.setProperty('--c', colors[Math.floor(i / 3) % colors.length]);
      c.style.transform = `translateZ(${i * 3.2}px)`;
      st.appendChild(c);
    }
    items.appendChild(st);
  }
  function deck(x, y, rot) {
    shadow(x + 6, y + 10, 60, 84, rot);
    const st = document.createElement('div');
    st.className = 'it';
    place(st, x, y, 1, rot);
    for (let i = 0; i < 9; i++) {
      const el = HE.cardEl(null, { w: 60, cls: 'fx' });
      el.style.transform = `translateZ(${i * 1.6}px)`;
      if (i < 8) el.style.filter = 'brightness(' + (0.55 + i * 0.04) + ')';
      st.appendChild(el);
    }
    items.appendChild(st);
  }
  function button(x, y) {
    shadow(x - 20, y - 14, 42, 42);
    const st = document.createElement('div');
    st.className = 'it';
    place(st, x, y, 1);
    for (let i = 0; i < 4; i++) {
      const d = document.createElement('div');
      d.className = 'dealer fx' + (i < 3 ? ' side' : '');
      d.textContent = 'D';
      d.style.transform = `translateZ(${i * 2.5}px)`;
      st.appendChild(d);
    }
    items.appendChild(st);
  }

  // the board: a straight on the turn, river still face down
  const boardX = [268, 338, 408, 478, 548];
  ['Ks', 'Qh', 'Js', 'Ts', null].forEach((c, i) => card(c, boardX[i], 178, (i - 2) * 0.8 + (i === 4 ? 4 : 0)));
  // your hole cards, the second one peeked up off the felt
  card('As', 384, 322, -9);
  card('Ks', 430, 318, 7, { z: 2, origin: '50% 100%', extra: 'rotateX(-28deg)' });
  // opponent's cards, face down at the far side
  card(null, 600, 58, 172, { w: 52 });
  card(null, 632, 60, 164, { w: 52 });
  deck(148, 168, 24);
  stack(420, 118, ['#b8322a', '#efe7d4'], 9);
  stack(470, 104, ['#24498a'], 6);
  stack(462, 146, ['#1d1d1f', '#b8322a'], 12);
  stack(262, 352, ['#2c7a4b'], 14);
  stack(302, 378, ['#1d1d1f'], 8);
  stack(726, 150, ['#b8322a'], 10);
  stack(744, 196, ['#24498a', '#efe7d4'], 7);
  button(586, 352);

  // rail thickness
  const edge = table.querySelector('.t-edge');
  for (let i = 1; i <= 14; i++) {
    const s = document.createElement('span');
    s.style.transform = `translateZ(${-i * 2}px)`;
    s.style.filter = `brightness(${1 - i * 0.03})`;
    edge.appendChild(s);
  }

  /* ---------- the menu ---------- */
  SECTIONS.forEach((s, i) => {
    const open = !!s.href;
    const el = document.createElement(open ? 'a' : 'div');
    el.className = 'mcard' + (s.red ? ' red' : '') + (open ? '' : ' locked');
    if (open) el.href = s.href;
    else el.setAttribute('aria-disabled', 'true');
    el.style.setProperty('--i', i);
    el.style.setProperty('--rot', ((i - 2) * 2.2).toFixed(1) + 'deg');
    const corner = `<b>${s.n}</b><i>${s.suit}</i>`;
    el.innerHTML = `
      <span class="mc-corner">${corner}</span>
      <span class="mc-body">
        <span class="mc-suit">${s.suit}</span>
        <span class="mc-zh">${s.zh}</span>
        <span class="mc-en">${s.en}</span>
        <span class="mc-desc">${s.desc}</span>
      </span>
      <span class="mc-foot">${open ? '开始学习 →' : '即将开放'}</span>
      <span class="mc-corner br">${corner}</span>`;
    deal.appendChild(el);
  });

  /* ---------- camera ---------- */
  // cur → tgt each frame (exponential easing), so mouse parallax and the overhead move share one loop.
  const cam = { rx: 58, rz: -15, s: 1, y: 0 };
  const tgt = { ...cam };
  let mx = 0, my = 0;
  let atMenu = false;

  function homeScale() {
    const w = innerWidth, h = innerHeight;
    return Math.min((w - 24) / 960, h / 600, 1.25);
  }
  function menuScale() {
    const w = innerWidth, h = innerHeight;
    return Math.min(w / 900, h / 500, 1.9) * 0.98;
  }
  function setTargets() {
    if (atMenu) {
      tgt.rx = 0; tgt.rz = 0; tgt.s = menuScale(); tgt.y = 0;
    } else {
      tgt.rx = 58 - my * 4; tgt.rz = -15 + mx * 7; tgt.s = homeScale(); tgt.y = 0;
    }
  }
  function apply() {
    scaler.style.transform = `translateY(${cam.y}px) scale(${cam.s})`;
    table.style.transform = `rotateX(${cam.rx}deg) rotateZ(${cam.rz}deg)`;
  }
  function frame() {
    const k = atMenu ? 0.075 : 0.06;
    let moving = false;
    for (const key in cam) {
      const d = tgt[key] - cam[key];
      if (Math.abs(d) > 0.0005) { cam[key] += d * k; moving = true; }
      else cam[key] = tgt[key];
    }
    if (moving) apply();
    requestAnimationFrame(frame);
  }

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mx = (e.clientX / innerWidth) * 2 - 1;
    my = (e.clientY / innerHeight) * 2 - 1;
    setTargets();
  });
  addEventListener('resize', () => { setTargets(); if (reduceMotion) snap(); });

  function snap() { Object.assign(cam, tgt); apply(); }

  function openMenu(instant) {
    if (atMenu) return;
    atMenu = true;
    if (instant) {
      // arriving straight at #menu (e.g. back from a lesson): no fade-outs, just the deal
      document.body.classList.add('instant');
      setTimeout(() => document.body.classList.remove('instant'), 60);
    }
    document.body.classList.add('at-menu');
    menu.hidden = false;
    setTargets();
    if (instant || reduceMotion) snap();
    if (location.hash !== '#menu') history.pushState(null, '', '#menu');
    setTimeout(() => (deal.querySelector('a') || $('#back')).focus({ preventScroll: true }), instant ? 0 : 900);
  }
  function closeMenu() {
    if (!atMenu) return;
    atMenu = false;
    document.body.classList.remove('at-menu');
    menu.hidden = true;
    setTargets();
    if (reduceMotion) snap();
    if (location.hash === '#menu') history.pushState(null, '', location.pathname);
    table.focus({ preventScroll: true });
  }

  table.addEventListener('click', () => openMenu());
  table.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openMenu(); }
  });
  $('#back').addEventListener('click', closeMenu);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  addEventListener('popstate', () => (location.hash === '#menu' ? openMenu() : closeMenu()));

  // tapping the felt between menu cards should not do anything; tapping outside does nothing either
  menu.addEventListener('click', (e) => e.stopPropagation());

  setTargets();
  snap();
  if (location.hash === '#menu') openMenu(true);
  requestAnimationFrame(frame);
})();
