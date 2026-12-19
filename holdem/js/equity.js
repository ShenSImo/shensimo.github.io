/* equity.js — a fast 7-card scorer and the equity engine (exact enumeration or Monte Carlo).
   score7 gives the same number as HE.best(cards).score, without trying all 21 five-card subsets:
   it reads rank counts and suit bitmasks directly. */
(function () {
  const HE = (window.HE = window.HE || {});

  const WHEEL = (1 << 14) | (1 << 2) | (1 << 3) | (1 << 4) | (1 << 5);
  function straightHigh(mask) {
    for (let h = 14; h >= 6; h--) {
      const need = 0b11111 << (h - 4);
      if ((mask & need) === need) return h;
    }
    return (mask & WHEEL) === WHEEL ? 5 : 0;
  }
  function enc(cat, tb) {
    let s = cat;
    for (let i = 0; i < 5; i++) s = s * 15 + (tb[i] || 0);
    return s;
  }
  function topRanks(mask, n, skip = 0) {
    const out = [];
    for (let r = 14; r >= 2 && out.length < n; r--) if (mask & (1 << r) && !(skip & (1 << r))) out.push(r);
    return out;
  }

  const rc = new Array(15);
  /** Score 5–7 cards; higher wins. Same scale as HE.best().score. */
  function score7(cards) {
    rc.fill(0);
    const sc = [0, 0, 0, 0], sm = [0, 0, 0, 0];
    let mask = 0;
    for (const c of cards) { rc[c.r]++; sc[c.s]++; sm[c.s] |= 1 << c.r; mask |= 1 << c.r; }

    let fs = -1;
    for (let s = 0; s < 4; s++) if (sc[s] >= 5) fs = s;
    if (fs >= 0) {
      const sh = straightHigh(sm[fs]);
      if (sh) return enc(8, [sh]);
    }
    const quads = [], trips = [], pairs = [];
    for (let r = 14; r >= 2; r--) {
      if (rc[r] === 4) quads.push(r);
      else if (rc[r] === 3) trips.push(r);
      else if (rc[r] === 2) pairs.push(r);
    }
    if (quads.length) return enc(7, [quads[0], topRanks(mask, 1, 1 << quads[0])[0]]);
    if (trips.length && (trips.length > 1 || pairs.length)) {
      return enc(6, [trips[0], Math.max(trips[1] || 0, pairs[0] || 0)]);
    }
    if (fs >= 0) return enc(5, topRanks(sm[fs], 5));
    const sh = straightHigh(mask);
    if (sh) return enc(4, [sh]);
    if (trips.length) return enc(3, [trips[0], ...topRanks(mask, 2, 1 << trips[0])]);
    if (pairs.length >= 2) {
      const skip = (1 << pairs[0]) | (1 << pairs[1]);
      return enc(2, [pairs[0], pairs[1], topRanks(mask, 1, skip)[0]]);
    }
    if (pairs.length) return enc(1, [pairs[0], ...topRanks(mask, 3, 1 << pairs[0])]);
    return enc(0, topRanks(mask, 5));
  }

  /** Visit every k-card combination of `pool`, calling fn(array). */
  function eachCombo(pool, k, fn) {
    const pick = new Array(k);
    (function rec(start, d) {
      if (d === k) { fn(pick); return; }
      for (let i = start; i <= pool.length - (k - d); i++) { pick[d] = pool[i]; rec(i + 1, d + 1); }
    })(0, 0);
  }
  function choose(n, k) {
    let r = 1;
    for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1);
    return Math.round(r);
  }

  /**
   * Heads-up equity of `hero` vs `villain` with a partial `board`.
   * Up to ~200k run-outs are enumerated exactly; preflop it runs Monte Carlo.
   * Work is split into slices so the page stays responsive; onUpdate gets running totals.
   * Returns a cancel function.
   */
  function equity(hero, villain, board, onUpdate, opts = {}) {
    const used = [...hero, ...villain, ...board];
    const pool = HE.fullDeck().filter((c) => !used.some((u) => HE.sameCard(u, c)));
    const need = 5 - board.length;
    const total = choose(pool.length, need);
    const exact = total <= (opts.exactLimit || 200000);
    const target = exact ? total : opts.samples || 60000;
    let win = 0, tie = 0, n = 0, cancelled = false;
    const h = [...hero, ...board], v = [...villain, ...board];
    const hn = h.length, vn = v.length;

    function play(run) {
      for (let i = 0; i < need; i++) { h[hn + i] = run[i]; v[vn + i] = run[i]; }
      const a = score7(h), b = score7(v);
      if (a > b) win++; else if (a === b) tie++;
      n++;
    }
    const report = (done) => onUpdate({ win: win / n, tie: tie / n, lose: (n - win - tie) / n, n, total: target, exact, done });

    if (exact) {
      // enumerate in slices: one value of the first card per pass, ~14 ms per slice
      if (need === 0) { play([]); report(true); return () => {}; }
      let first = 0;
      const sub = new Array(need);
      const step = () => {
        if (cancelled) return;
        const t0 = performance.now();
        while (first <= pool.length - need && performance.now() - t0 < 14) {
          sub[0] = pool[first];
          if (need === 1) play(sub);
          else eachCombo(pool.slice(first + 1), need - 1, (rest) => { for (let i = 0; i < rest.length; i++) sub[i + 1] = rest[i]; play(sub); });
          first++;
        }
        const done = first > pool.length - need;
        report(done);
        if (!done) setTimeout(step, 0);
      };
      step();
    } else {
      const deck = pool.slice();
      const run = new Array(need);
      const step = () => {
        if (cancelled) return;
        const t0 = performance.now();
        while (n < target && performance.now() - t0 < 14) {
          // partial Fisher–Yates: only the cards we need
          for (let i = 0; i < need; i++) {
            const j = i + Math.floor(Math.random() * (deck.length - i));
            const tmp = deck[i]; deck[i] = deck[j]; deck[j] = tmp;
            run[i] = deck[i];
          }
          play(run);
        }
        report(n >= target);
        if (n < target) setTimeout(step, 30);
      };
      step();
    }
    return () => { cancelled = true; };
  }

  /** Chance that at least one of `outs` arrives in the next `cards` (1 or 2) cards, from `unseen` unknown cards. */
  function hitChance(outs, cards, unseen = cards === 2 ? 47 : 46) {
    if (cards === 1) return outs / unseen;
    return 1 - choose(unseen - outs, 2) / choose(unseen, 2);
  }

  HE.score7 = score7;
  HE.equity = equity;
  HE.eachCombo = eachCombo;
  HE.choose = choose;
  HE.hitChance = hitChance;
})();
