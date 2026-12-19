/* eval.js — hand evaluator.
   Ranks any 5-card hand, then finds the best 5 out of 5–7 cards by trying every
   combination (21 of them for 7 cards). Simple and exact; fast enough for lessons
   and quizzes. A faster lookup-table evaluator belongs in the Algorithms chapter. */
(function () {
  const HE = (window.HE = window.HE || {});

  // Category index 0..9. 9 (royal flush) is only a display name: it scores as a straight flush.
  const CATS = [
    { zh: '高牌', en: 'High Card' },
    { zh: '一对', en: 'One Pair' },
    { zh: '两对', en: 'Two Pair' },
    { zh: '三条', en: 'Three of a Kind' },
    { zh: '顺子', en: 'Straight' },
    { zh: '同花', en: 'Flush' },
    { zh: '葫芦', en: 'Full House' },
    { zh: '四条', en: 'Four of a Kind' },
    { zh: '同花顺', en: 'Straight Flush' },
    { zh: '皇家同花顺', en: 'Royal Flush' },
  ];

  /** Rank exactly 5 cards → { cat, tb (tie-break ranks), score }. Higher score wins. */
  function eval5(cards) {
    const count = new Map();
    for (const c of cards) count.set(c.r, (count.get(c.r) || 0) + 1);
    // groups sorted by size, then rank: e.g. full house KKK77 → [[13,3],[7,2]]
    const groups = [...count.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0]);
    const flush = cards.every((c) => c.s === cards[0].s);

    let straightHigh = 0;
    if (groups.length === 5) {
      const rs = groups.map((g) => g[0]); // already high → low
      if (rs[0] - rs[4] === 4) straightHigh = rs[0];
      else if (rs[0] === 14 && rs[1] === 5) straightHigh = 5; // A-2-3-4-5, the "wheel"
    }

    const ranks = groups.map((g) => g[0]);
    let cat, tb;
    if (straightHigh && flush) { cat = 8; tb = [straightHigh]; }
    else if (groups[0][1] === 4) { cat = 7; tb = ranks; }
    else if (groups[0][1] === 3 && groups[1][1] === 2) { cat = 6; tb = ranks; }
    else if (flush) { cat = 5; tb = ranks; }
    else if (straightHigh) { cat = 4; tb = [straightHigh]; }
    else if (groups[0][1] === 3) { cat = 3; tb = ranks; }
    else if (groups[0][1] === 2 && groups[1][1] === 2) { cat = 2; tb = ranks; }
    else if (groups[0][1] === 2) { cat = 1; tb = ranks; }
    else { cat = 0; tb = ranks; }

    let score = cat;
    for (let i = 0; i < 5; i++) score = score * 15 + (tb[i] || 0);
    return { cat, tb, score, straightHigh };
  }

  /** Order the 5 cards the way a person reads the hand: KKK77, AKQJ10, 5432A. */
  function orderFive(cards, res) {
    const count = new Map();
    for (const c of cards) count.set(c.r, (count.get(c.r) || 0) + 1);
    const wheel = res.straightHigh === 5;
    const v = (c) => (wheel && c.r === 14 ? 1 : c.r);
    return cards.slice().sort((a, b) => count.get(b.r) - count.get(a.r) || v(b) - v(a) || a.s - b.s);
  }

  /** Best 5-card hand out of 5–7 cards. */
  function best(cards) {
    if (cards.length < 5) return null;
    let top = null, topCards = null;
    const n = cards.length;
    const pick = [];
    (function rec(start) {
      if (pick.length === 5) {
        const hand = pick.map((i) => cards[i]);
        const res = eval5(hand);
        if (!top || res.score > top.score) { top = res; topCards = hand; }
        return;
      }
      for (let i = start; i <= n - (5 - pick.length); i++) {
        pick.push(i);
        rec(i + 1);
        pick.pop();
      }
    })(0);
    const display = top.cat === 8 && top.straightHigh === 14 ? 9 : top.cat;
    return {
      cat: top.cat,
      display,                       // 0..9, 9 = royal flush
      name: CATS[display].zh,
      en: CATS[display].en,
      tb: top.tb,
      score: top.score,
      cards: orderFive(topCards, top),
      desc: describe(top, display),
    };
  }

  const L = (r) => HE.rankLabel(r);

  function describe(res, display) {
    const t = res.tb;
    const kick = (arr) => (arr.length ? '，踢脚 ' + arr.map(L).join(' ') : '');
    switch (display) {
      case 9: return '皇家同花顺 A K Q J 10';
      case 8: return `${L(t[0])} 高同花顺`;
      case 7: return `四条 ${L(t[0])}` + kick(t.slice(1));
      case 6: return `葫芦：三条 ${L(t[0])} 带一对 ${L(t[1])}`;
      case 5: return `${L(t[0])} 高同花（${t.map(L).join(' ')}）`;
      case 4: return t[0] === 5 ? '最小的顺子 A 2 3 4 5' : `${L(t[0])} 高顺子`;
      case 3: return `三条 ${L(t[0])}` + kick(t.slice(1));
      case 2: return `两对 ${L(t[0])} 和 ${L(t[1])}` + kick(t.slice(2));
      case 1: return `一对 ${L(t[0])}` + kick(t.slice(1));
      default: return `${L(t[0])} 高牌（${t.map(L).join(' ')}）`;
    }
  }

  /**
   * Explain why a beats b (or that they split), in one Chinese sentence.
   * Both are results of best().
   */
  function explainCompare(a, b, nameA = 'A', nameB = 'B') {
    if (a.score === b.score) return `两手牌的最佳 5 张大小完全一样（${a.desc}），平分底池。`;
    const [w, l, wn, ln] = a.score > b.score ? [a, b, nameA, nameB] : [b, a, nameB, nameA];
    if (w.cat !== l.cat) return `${wn} 的${w.name}大过 ${ln} 的${l.name}。`;
    // same category: find the first tie-break rank that differs
    const i = w.tb.findIndex((r, k) => r !== l.tb[k]);
    const what = tieBreakLabel(w.cat, i);
    return `都是${w.name}，比${what}：${L(w.tb[i])} > ${L(l.tb[i])}，${wn} 赢。`;
  }

  function tieBreakLabel(cat, i) {
    switch (cat) {
      case 8: case 4: return '顺子最高的那张';
      case 7: return i === 0 ? '四条的点数' : '踢脚';
      case 6: return i === 0 ? '三条的点数' : '对子的点数';
      case 5: case 0: return i === 0 ? '最大的一张' : `第 ${i + 1} 大的牌`;
      case 3: return i === 0 ? '三条的点数' : '踢脚';
      case 2: return i === 0 ? '大的那一对' : i === 1 ? '小的那一对' : '踢脚';
      case 1: return i === 0 ? '对子的点数' : '踢脚';
    }
    return '点数';
  }

  /** Exact chance of each final 7-card category (out of C(52,7) = 133,784,560). */
  const SEVEN_CARD_COMBOS = [23294460, 58627800, 31433400, 6461620, 6180020, 4047644, 3473184, 224848, 37260, 4324];
  const SEVEN_TOTAL = 133784560;

  HE.CATS = CATS;
  HE.eval5 = eval5;
  HE.best = best;
  HE.explainCompare = explainCompare;
  HE.SEVEN_CARD_COMBOS = SEVEN_CARD_COMBOS;
  HE.SEVEN_TOTAL = SEVEN_TOTAL;
})();
