/* odds.js — every interactive part of Lesson 03 (odds & equity). */
(function () {
  const HE = window.HE;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const P = HE.parseAll;
  const inList = (list, c) => list.some((x) => HE.sameCard(x, c));
  const pct = (x, d = 1) => (x * 100).toFixed(d) + '%';
  const unseenOf = (used) => HE.fullDeck().filter((c) => !inList(used, c));

  /** Cards that, as the next card, put hero strictly ahead of villain. */
  function outsOf(hero, vil, board) {
    return unseenOf([...hero, ...vil, ...board]).filter(
      (c) => HE.score7([...hero, ...board, c]) > HE.score7([...vil, ...board, c]),
    );
  }
  /** Exact heads-up equity to the river (synchronous; for 1–2 missing cards). */
  function exactEquity(hero, vil, board) {
    const pool = unseenOf([...hero, ...vil, ...board]);
    let win = 0, tie = 0, n = 0;
    HE.eachCombo(pool, 5 - board.length, (run) => {
      const a = HE.score7([...hero, ...board, ...run]), b = HE.score7([...vil, ...board, ...run]);
      if (a > b) win++; else if (a === b) tie++;
      n++;
    });
    return (win + tie / 2) / n;
  }

  function presetBar(el, items, onPick) {
    const btns = items.map((it, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chipbtn';
      b.textContent = it.name;
      b.addEventListener('click', () => { btns.forEach((x) => x.classList.toggle('on', x === b)); onPick(it, i); });
      el.appendChild(b);
      return b;
    });
    return btns;
  }

  /* =====================================================================
     1 · counting outs
     ===================================================================== */
  const OUTS = [
    { name: '同花听牌', h: '7h 6h', b: 'Kh 9h 2c', v: 'Ks Qd', note: '你有四张红桃，剩下的 9 张红桃任何一张都给你同花。' },
    { name: '两头顺听牌', h: '9c 8d', b: '7s 6h 2c', v: 'Qs Qd', note: '9-8-7-6 两头都能接：任何 10 或 5 都成顺子，4 + 4 = 8 张。配对 9 或 8 没用，对手有一对 Q。' },
    { name: '卡顺听牌', h: '9c 8d', b: 'Js 7h 2c', v: 'Qs Qd', note: '只差中间那张 10，只有 4 张。卡顺很少值得花大钱去追。' },
    { name: '两张高牌', h: 'Ac Kd', b: '8s 5h 2c', v: 'Ts 8d', note: '对手有一对 8。任何 A 或 K 都让你配成更大的对子：3 + 3 = 6 张。' },
    { name: '同花 + 两头顺', h: 'Jh Th', b: '9h 8h 2c', v: 'Ks Kd', note: '9 张红桃，加上不是红桃的 Q 和 7 各 3 张，一共 15 张。这么多 outs，打到河牌你其实是赢面更大的一方。' },
    { name: '等暗三', h: '7s 7d', b: 'Ks 9h 2c', v: 'Kd Qc', note: '对手中了顶对 K。只有剩下的两张 7 能救你——这就是口袋小对子“中三条才跑得掉”的原因。' },
  ];

  (function outs() {
    const grid = $('#outsGrid');
    const cells = [];
    for (let s = 0; s < 4; s++) {
      for (let r = 14; r >= 2; r--) {
        const suit = HE.SUITS[s];
        const el = document.createElement('span');
        el.className = 'lc' + (suit.red ? ' red' : '');
        el.innerHTML = `<b>${HE.rankLabel(r)}</b><i>${suit.sym}</i>`;
        el._card = { r, s };
        grid.appendChild(el);
        cells.push(el);
      }
    }
    function show(p) {
      const hero = P(p.h), vil = P(p.v), board = P(p.b);
      HE.renderCards($('#outsHero'), hero, { deal: true });
      HE.renderCards($('#outsVil'), vil, { deal: true, delay: 120 });
      HE.renderCards($('#outsBoard'), board, { deal: true, delay: 240 });
      $('#outsHeroRes').textContent = HE.best([...hero, ...board]).desc;
      $('#outsVilRes').textContent = HE.best([...vil, ...board]).desc;
      const o = outsOf(hero, vil, board);
      const known = [...hero, ...vil, ...board];
      cells.forEach((el) => {
        el.classList.toggle('known', inList(known, el._card));
        el.classList.toggle('out', inList(o, el._card));
      });
      const n = o.length;
      const corr = n > 8 ? `，修正后 ${4 * n - (n - 8)}%` : '';
      $('#outsResult').innerHTML =
        `<b>${n} 个 outs。</b>${p.note}<br><span class="muted">下一张就中：${n}/47 ≈ ${pct(HE.hitChance(n, 1, 47))}；` +
        `转牌、河牌两张里至少中一张：${pct(HE.hitChance(n, 2))}（口诀 ${n}×4 = ${4 * n}%${corr}）。</span>`;
    }
    presetBar($('#outsPresets'), OUTS, show)[0].click();
  })();

  /* =====================================================================
     2 · rule of 2 and 4 (chart + slider)
     ===================================================================== */
  (function rule() {
    const svg = $('#ruleChart'), slider = $('#ruleOuts');
    const W = 640, H = 300, L = 46, R = 92, T = 16, B = 38;
    const X = (o) => L + ((o - 1) / 19) * (W - L - R);
    const Y = (p) => T + (1 - p / 0.8) * (H - T - B);
    const NS = 'http://www.w3.org/2000/svg';
    const mk = (tag, attrs, parent = svg) => {
      const el = document.createElementNS(NS, tag);
      for (const k in attrs) el.setAttribute(k, attrs[k]);
      parent.appendChild(el);
      return el;
    };
    const SERIES = [
      { f: (o) => HE.hitChance(o, 2), cls: 'exact', label: '精确 · 两张' },
      { f: (o) => Math.min(0.8, (4 * o) / 100), cls: 'rule', label: '×4' },
      { f: (o) => HE.hitChance(o, 1), cls: 'exact2', label: '精确 · 一张' },
      { f: (o) => (2 * o) / 100, cls: 'rule2', label: '×2' },
    ];
    // grid + axes
    for (let p = 0; p <= 0.8; p += 0.2) {
      mk('line', { x1: L, x2: W - R, y1: Y(p), y2: Y(p), class: 'grid' });
      mk('text', { x: L - 8, y: Y(p) + 4, class: 'tick', 'text-anchor': 'end' }).textContent = Math.round(p * 100) + '%';
    }
    for (const o of [1, 4, 8, 12, 16, 20]) {
      mk('text', { x: X(o), y: H - B + 18, class: 'tick', 'text-anchor': 'middle' }).textContent = o;
    }
    mk('text', { x: W - R, y: H - 4, class: 'tick', 'text-anchor': 'end' }).textContent = 'outs';
    const cross = mk('line', { y1: T, y2: H - B, class: 'cross' });
    SERIES.forEach((s) => {
      const d = Array.from({ length: 20 }, (_, i) => `${i ? 'L' : 'M'}${X(i + 1).toFixed(1)},${Y(s.f(i + 1)).toFixed(1)}`).join('');
      mk('path', { d, class: 'line ' + s.cls });
      s.dot = mk('circle', { r: 5, class: 'dot ' + s.cls });
    });
    // direct labels at the right end, nudged apart
    const ends = SERIES.map((s) => ({ s, y: Y(s.f(20)) })).sort((a, b) => a.y - b.y);
    for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 14) ends[i].y = ends[i - 1].y + 14;
    ends.forEach(({ s, y }) => { mk('text', { x: X(20) + 8, y: y + 4, class: 'end ' + s.cls }).textContent = s.label; });
    // a wide hit area: hovering or dragging across the chart moves the slider
    const hit = mk('rect', { x: L, y: T, width: W - L - R, height: H - T - B, class: 'hit' });
    const fromEvent = (e) => {
      const r = svg.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * W;
      return Math.max(1, Math.min(20, Math.round(1 + ((x - L) / (W - L - R)) * 19)));
    };
    hit.addEventListener('pointermove', (e) => { slider.value = fromEvent(e); update(); });

    function update() {
      const o = +slider.value;
      $('#ruleOutsV').textContent = o;
      cross.setAttribute('x1', X(o));
      cross.setAttribute('x2', X(o));
      SERIES.forEach((s) => { s.dot.setAttribute('cx', X(o)); s.dot.setAttribute('cy', Y(s.f(o))); });
      const f = HE.hitChance(o, 2), t = HE.hitChance(o, 1);
      const corr = o > 8 ? `<span class="muted">修正 ${4 * o - (o - 8)}%</span>` : '';
      $('#ruleNums').innerHTML = `
        <div><p class="rn-t"><i class="l-exact"></i>翻牌 → 河牌（两张）</p><p class="rn-v">${pct(f)}</p><p class="rn-s">口诀 ${o}×4 = <b>${4 * o}%</b> ${corr}</p></div>
        <div><p class="rn-t"><i class="l-exact2"></i>转牌 → 河牌（一张）</p><p class="rn-v">${pct(t)}</p><p class="rn-s">口诀 ${o}×2 = <b>${2 * o}%</b></p></div>`;
    }
    slider.addEventListener('input', update);
    update();
  })();

  /* =====================================================================
     3 · pot odds
     ===================================================================== */
  (function potOdds() {
    const BETS = [
      { name: '1/4 池', f: 0.25 }, { name: '1/3 池', f: 1 / 3 }, { name: '1/2 池', f: 0.5 },
      { name: '2/3 池', f: 2 / 3 }, { name: '满池', f: 1 }, { name: '1.5 倍', f: 1.5 }, { name: '2 倍', f: 2 },
    ];
    const DRAWS = [
      { name: '卡顺 · 4', o: 4 }, { name: '两高张 · 6', o: 6 }, { name: '两头顺 · 8', o: 8 },
      { name: '同花 · 9', o: 9 }, { name: '同花+高张 · 12', o: 12 }, { name: '同花+两头 · 15', o: 15 },
    ];
    const st = { bet: BETS[2], draw: DRAWS[3], cards: 2 };
    presetBar($('#poBet'), BETS, (b) => { st.bet = b; update(); })[2].classList.add('on');
    presetBar($('#poDraw'), DRAWS, (d) => { st.draw = d; update(); })[3].classList.add('on');
    $$('#poStreet .chipbtn').forEach((b) => b.addEventListener('click', () => {
      $$('#poStreet .chipbtn').forEach((x) => x.classList.toggle('on', x === b));
      st.cards = +b.dataset.v;
      update();
    }));
    $('#poPot').addEventListener('input', update);

    function update() {
      const pot = +$('#poPot').value;
      $('#poPotV').textContent = pot;
      const bet = Math.round(pot * st.bet.f);
      const final = pot + 2 * bet;
      const need = bet / final;
      const eq = HE.hitChance(st.draw.o, st.cards);
      const ev = eq * (pot + bet) - (1 - eq) * bet;
      $('#poStack').innerHTML = `
        <div class="ps-bar">
          <i class="ps-pot" style="flex:${pot}"><span>底池 ${pot}</span></i>
          <i class="ps-bet" style="flex:${bet}"><span>对手 ${bet}</span></i>
          <i class="ps-call" style="flex:${bet}"><span>你跟 ${bet}</span></i>
        </div>
        <p class="ps-cap">你出 <b>${bet}</b>，争夺 <b>${final}</b> 的底池 → 赔率 ${((pot + bet) / bet).toFixed(1)} : 1</p>`;
      $('#poEq').style.width = eq * 100 + '%';
      $('#poEq').classList.toggle('good', eq > need);
      $('#poNeed').style.left = need * 100 + '%';
      $('#poEqL').innerHTML = `你的胜率 <b>${pct(eq)}</b>`;
      $('#poNeedL').innerHTML = `需要 <b>${pct(need)}</b>`;
      const evTxt = `${ev >= 0 ? '+' : '−'}${Math.abs(ev).toFixed(1)}`;
      $('#poVerdict').innerHTML = eq > need
        ? `<span class="ok">✓ 跟注</span> 胜率高过需要的门槛。每这样跟一次，平均赚 <b>${evTxt}</b>。`
        : `<span class="bad">✗ 弃牌</span> 胜率不够。硬跟的话，每次平均亏 <b>${evTxt.slice(1)}</b>。`;
    }
    update();
  })();

  /* =====================================================================
     4 · equity calculator
     ===================================================================== */
  (function equityCalc() {
    const PRESETS = [
      { name: 'AA vs KK', h: 'As Ah', v: 'Kc Kd', b: '' },
      { name: '抛硬币：AK vs QQ', h: 'Ac Kc', v: 'Qh Qd', b: '' },
      { name: '被压制：AK vs AQ', h: 'As Kd', v: 'Ah Qc', b: '' },
      { name: '小对子 vs 两高张', h: '2c 2d', v: 'Ah Ks', b: '' },
      { name: '同花连张 vs AA', h: '9h 8h', v: 'As Ad', b: '' },
      { name: '翻牌后：15 outs vs KK', h: 'Jh Th', v: 'Ks Kd', b: '9h 8h 2c' },
    ];
    const S = { hero: [null, null], vil: [null, null], board: [null, null, null, null, null] };
    const ORDER = [['hero', 0], ['hero', 1], ['vil', 0], ['vil', 1], ['board', 0], ['board', 1], ['board', 2], ['board', 3], ['board', 4]];
    let active = ['hero', 0];
    let cancel = () => {};

    // slots
    const slotEls = {};
    $$('.slots').forEach((wrap) => {
      const g = wrap.dataset.group;
      slotEls[g] = S[g].map((_, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'slot';
        b.setAttribute('aria-label', `${g === 'hero' ? '你的' : g === 'vil' ? '对手的' : '公共牌'}第 ${i + 1} 张`);
        b.addEventListener('click', () => {
          if (S[g][i]) S[g][i] = null;
          active = [g, i];
          render();
        });
        wrap.appendChild(b);
        return b;
      });
    });
    // picker grid
    const grid = $('#eqGrid'), picks = [];
    for (let s = 0; s < 4; s++) {
      for (let r = 14; r >= 2; r--) {
        const suit = HE.SUITS[s];
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'lc' + (suit.red ? ' red' : '');
        b.innerHTML = `<b>${HE.rankLabel(r)}</b><i>${suit.sym}</i>`;
        b.setAttribute('aria-label', suit.zh + HE.rankLabel(r));
        b._card = { r, s };
        b.addEventListener('click', () => place(b._card));
        grid.appendChild(b);
        picks.push(b);
      }
    }
    const allUsed = () => [...S.hero, ...S.vil, ...S.board].filter(Boolean);
    function nextEmpty() {
      const at = ORDER.findIndex(([g, i]) => g === active?.[0] && i === active?.[1]);
      for (let k = 1; k <= ORDER.length; k++) {
        const [g, i] = ORDER[(at + k) % ORDER.length];
        if (!S[g][i]) return [g, i];
      }
      return null;
    }
    function place(c) {
      if (!active || inList(allUsed(), c)) return;
      S[active[0]][active[1]] = c;
      active = nextEmpty();
      render();
    }
    function load(p) {
      S.hero = P(p.h); S.vil = P(p.v);
      const b = p.b ? P(p.b) : [];
      S.board = [0, 1, 2, 3, 4].map((i) => b[i] || null);
      active = nextEmpty() || null;
      render();
    }

    function render() {
      for (const g in slotEls) {
        slotEls[g].forEach((el, i) => {
          el.innerHTML = '';
          el.classList.toggle('filled', !!S[g][i]);
          el.classList.toggle('active', !!active && active[0] === g && active[1] === i);
          if (S[g][i]) el.appendChild(HE.cardEl(S[g][i]));
        });
      }
      const used = allUsed();
      picks.forEach((b) => b.classList.toggle('used', inList(used, b._card)));
      $('#eqTip').classList.toggle('dim', !active);
      compute();
    }

    function compute() {
      cancel();
      const hero = S.hero.filter(Boolean), vil = S.vil.filter(Boolean), board = S.board.filter(Boolean);
      const made = (h) => (board.length >= 3 && h.length === 2 ? HE.best([...h, ...board]).desc : '');
      $('#eqHeroMade').textContent = made(hero);
      $('#eqVilMade').textContent = made(vil);
      if (hero.length < 2 || vil.length < 2) {
        paint(null);
        $('#eqMethod').textContent = '两边各选满两张牌，就会自动计算。';
        return;
      }
      cancel = HE.equity(hero, vil, board, (r) => {
        paint(r);
        const n = r.n.toLocaleString('en-US'), total = r.total.toLocaleString('en-US');
        if (r.exact) {
          $('#eqMethod').innerHTML = r.total === 1
            ? '公共牌已发完，结果是确定的。'
            : `<b>精确枚举</b>：剩下的公共牌一共 ${total} 种发法，${r.done ? '全部算完' : `已算 ${n} 种…`}。`;
        } else {
          const p = r.win + r.tie / 2;
          const err = 1.96 * Math.sqrt((p * (1 - p)) / r.n) * 100;
          $('#eqMethod').innerHTML = `<b>蒙特卡洛模拟</b>：随机发了 ${n} / ${total} 手牌，误差约 ±${err.toFixed(2)}%${r.done ? '' : '…'}`;
        }
      }, { samples: 60000 });
    }
    function paint(r) {
      const hw = r ? r.win : 0, tw = r ? r.tie : 0, vw = r ? r.lose : 0;
      $('#eqHeroBar').style.flexGrow = r ? hw : 1;
      $('#eqTieBar').style.flexGrow = r ? tw : 0;
      $('#eqVilBar').style.flexGrow = r ? vw : 1;
      $('#eqHeroN').innerHTML = r ? `你 <b>${pct(hw)}</b>` : '你 —';
      $('#eqTieN').innerHTML = r && tw > 0.0005 ? `平分 ${pct(tw)}` : '';
      $('#eqVilN').innerHTML = r ? `对手 <b>${pct(vw)}</b>` : '对手 —';
    }

    presetBar($('#eqPresets'), PRESETS, load)[0].click();
    $('#eqRandom').addEventListener('click', () => {
      const d = HE.shuffledDeck();
      S.hero = d.slice(0, 2); S.vil = d.slice(2, 4); S.board = [null, null, null, null, null];
      $$('#eqPresets .chipbtn').forEach((x) => x.classList.remove('on'));
      active = ['board', 0];
      render();
    });
    $('#eqClearBoard').addEventListener('click', () => { S.board = [null, null, null, null, null]; active = ['board', 0]; render(); });
    $('#eqClear').addEventListener('click', () => {
      S.hero = [null, null]; S.vil = [null, null]; S.board = [null, null, null, null, null];
      $$('#eqPresets .chipbtn').forEach((x) => x.classList.remove('on'));
      active = ['hero', 0];
      render();
    });
  })();

  /* =====================================================================
     5 · call or fold?
     ===================================================================== */
  (function callOrFold() {
    const SIZES = [1 / 3, 1 / 2, 2 / 3, 3 / 4, 1, 1.5, 2];
    const score = { right: 0, total: 0, streak: 0, best: HE.store.get('oddsBestStreak', 0) };
    const ans = $('#cq .answers'), out = $('#cqResult'), next = $('#cqNext');
    let q = null;

    function renderScore() {
      $('#score').innerHTML = `答对 <b>${score.right}</b>/${score.total}<span>连对 <b>${score.streak}</b></span><span>最佳 <b>${score.best}</b></span>`;
    }
    function gen() {
      // most draws are behind most bets, so pick the right answer first, half and half
      const wantCall = Math.random() < 0.5;
      for (let t = 0; t < 400; t++) {
        const p = OUTS[Math.floor(Math.random() * OUTS.length)];
        const hero = P(p.h), vil = P(p.v);
        let board = P(p.b);
        const turn = Math.random() < 0.45;
        if (turn) {
          // a turn card that misses: hero still behind
          const blanks = unseenOf([...hero, ...vil, ...board]).filter((c) => HE.score7([...hero, ...board, c]) < HE.score7([...vil, ...board, c]));
          board = [...board, blanks[Math.floor(Math.random() * blanks.length)]];
        }
        const outs = outsOf(hero, vil, board).length;
        const pot = 10 * (4 + Math.floor(Math.random() * 17));
        const bet = Math.round(pot * SIZES[Math.floor(Math.random() * SIZES.length)]);
        const need = bet / (pot + 2 * bet);
        const eq = exactEquity(hero, vil, board);
        if (Math.abs(eq - need) >= 0.04 && (eq > need) === wantCall || t === 399) return { p, hero, vil, board, turn, outs, pot, bet, need, eq };
      }
    }
    function newQ() {
      q = gen();
      HE.renderCards($('#cqBoard'), q.board, { deal: true });
      HE.renderCards($('#cqHole'), q.hero, { deal: true, delay: 300 });
      $('#cqFacts').innerHTML = `
        <div><dt>街</dt><dd>${q.turn ? '转牌圈（还剩一张）' : '翻牌圈（还剩两张）'}</dd></div>
        <div><dt>你的牌</dt><dd>${q.p.name}</dd></div>
        <div><dt>对手</dt><dd>${HE.best([...q.vil, ...q.board]).name}（没亮牌）</dd></div>
        <div><dt>底池</dt><dd><b>${q.pot}</b></dd></div>
        <div><dt>对手全下</dt><dd><b>${q.bet}</b></dd></div>`;
      $$('button', ans).forEach((b) => { b.disabled = false; b.classList.remove('right', 'wrong'); });
      out.innerHTML = '';
      next.hidden = true;
    }
    ans.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled || !q) return;
      const truth = q.eq > q.need ? 'call' : 'fold';
      const ok = b.dataset.a === truth;
      score.total++;
      if (ok) { score.right++; score.streak++; } else score.streak = 0;
      if (score.streak > score.best) { score.best = score.streak; HE.store.set('oddsBestStreak', score.best); }
      renderScore();
      $$('button', ans).forEach((x) => {
        x.disabled = true;
        if (x.dataset.a === truth) x.classList.add('right');
        else if (x === b) x.classList.add('wrong');
      });
      const k = q.turn ? 2 : 4;
      out.innerHTML =
        `${ok ? '<span class="ok">✓ 答对了</span>' : '<span class="bad">✗ 不对</span>'} ` +
        `你有 <b>${q.outs}</b> 个 outs，口诀 ${q.outs}×${k} ≈ <b>${q.outs * k}%</b>；对手实际的牌是 ${HE.cardName(q.vil[0])} ${HE.cardName(q.vil[1])}，精确胜率 <b>${pct(q.eq)}</b>。` +
        `<br>需要的胜率 = ${q.bet} ÷ (${q.pot} + ${q.bet} + ${q.bet}) = <b>${pct(q.need)}</b>。` +
        `${truth === 'call' ? '胜率更高，应该<b>跟注</b>。' : '胜率不够，应该<b>弃牌</b>。'}`;
      next.hidden = false;
      next.focus({ preventScroll: true });
    });
    next.addEventListener('click', newQ);
    renderScore();
    newQ();
  })();

  HE.lessonProgress('odds.seen');
})();
