/* cards.js — deck, shuffling and the playing-card element shared by every page.
   Plain script (no modules) so the site also works when index.html is opened from disk. */
(function () {
  const HE = (window.HE = window.HE || {});

  const SUITS = [
    { k: 's', sym: '♠', red: false, zh: '黑桃' },
    { k: 'h', sym: '♥', red: true, zh: '红桃' },
    { k: 'd', sym: '♦', red: true, zh: '方块' },
    { k: 'c', sym: '♣', red: false, zh: '梅花' },
  ];
  const RANK_CHARS = '23456789TJQKA';
  const RANK_LABEL = { 10: '10', 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };

  function rankLabel(r) { return RANK_LABEL[r] || String(r); }

  /** 'As' → {r:14, s:0}. Accepts '10h' too. */
  function parse(code) {
    const c = code.trim();
    const sk = c.slice(-1).toLowerCase();
    let rk = c.slice(0, -1).toUpperCase();
    if (rk === '10') rk = 'T';
    const r = RANK_CHARS.indexOf(rk) + 2;
    const s = SUITS.findIndex((x) => x.k === sk);
    if (r < 2 || s < 0) throw new Error('bad card ' + code);
    return { r, s };
  }
  function parseAll(str) { return str.trim().split(/\s+/).map(parse); }
  function code(c) { return RANK_CHARS[c.r - 2] + SUITS[c.s].k; }
  function name(c) { return SUITS[c.s].sym + rankLabel(c.r); }
  function same(a, b) { return a.r === b.r && a.s === b.s; }

  function fullDeck() {
    const d = [];
    for (let s = 0; s < 4; s++) for (let r = 14; r >= 2; r--) d.push({ r, s });
    return d;
  }
  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function shuffledDeck() { return shuffle(fullDeck()); }

  /**
   * A playing card element.
   * opts: { w: width in px, back: true for face-down, cls: extra classes }
   */
  function cardEl(c, opts = {}) {
    const el = document.createElement('div');
    el.className = 'pcard' + (opts.cls ? ' ' + opts.cls : '');
    if (opts.w) el.style.setProperty('--w', opts.w + 'px');
    if (opts.back || !c) {
      el.classList.add('back');
      el.setAttribute('aria-label', '背面朝上的牌');
      return el;
    }
    const suit = SUITS[c.s];
    const label = rankLabel(c.r);
    if (suit.red) el.classList.add('red');
    if (c.r >= 11 && c.r <= 13) el.classList.add('face');
    if (c.r === 10) el.classList.add('ten');
    el.dataset.card = code(c);
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', suit.zh + label);
    const idx = `<b>${label}</b><i>${suit.sym}</i>`;
    const pip = c.r >= 11 && c.r <= 13
      ? `<span class="pc-pip"><span class="pc-face"><b>${label}</b><i>${suit.sym}</i></span></span>`
      : `<span class="pc-pip">${suit.sym}</span>`;
    el.innerHTML = `<span class="pc-idx">${idx}</span>${pip}<span class="pc-idx br">${idx}</span>`;
    return el;
  }

  /** Render a list of cards into a container (clears it first). Returns the elements. */
  function renderCards(container, cards, opts = {}) {
    container.innerHTML = '';
    return cards.map((c, i) => {
      const el = cardEl(c, opts);
      if (opts.deal) {
        el.classList.add('deal-in');
        el.style.animationDelay = (opts.delay || 0) + i * 70 + 'ms';
      }
      container.appendChild(el);
      return el;
    });
  }

  HE.SUITS = SUITS;
  HE.rankLabel = rankLabel;
  HE.parse = parse;
  HE.parseAll = parseAll;
  HE.code = code;
  HE.cardName = name;
  HE.sameCard = same;
  HE.fullDeck = fullDeck;
  HE.shuffle = shuffle;
  HE.shuffledDeck = shuffledDeck;
  HE.cardEl = cardEl;
  HE.renderCards = renderCards;
})();
