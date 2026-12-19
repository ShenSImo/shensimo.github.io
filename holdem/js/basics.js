/* basics.js — every interactive part of Lesson 01. */
(function () {
  const HE = window.HE;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const P = HE.parseAll;
  const store = HE.store;
  const inList = (list, c) => list.some((x) => HE.sameCard(x, c));

  /** Mark the best five among rendered card elements: hl on them, dim on the rest. */
  function markBest(els, cards, best, on = true) {
    els.forEach((el, i) => {
      const used = inList(best.cards, cards[i]);
      el.classList.toggle('hl', on && used);
      el.classList.toggle('dim', on && !used);
    });
  }

  /* =====================================================================
     1 · goal demo
     ===================================================================== */
  (function goal() {
    let hole = P('As Ks'), board = P('Kh 7s 2d Qs Js');
    let shown = false, holeEls = [], boardEls = [];
    const res = $('#goalResult'), btn = $('#goalShow');

    function render(deal) {
      boardEls = HE.renderCards($('#goalBoard'), board, { deal });
      holeEls = HE.renderCards($('#goalHole'), hole, { deal, delay: 380 });
      shown = false;
      btn.textContent = '高亮最佳 5 张';
      res.innerHTML = '先自己找找：这 7 张里最好的 5 张是哪几张？';
    }
    function toggle() {
      shown = !shown;
      const b = HE.best([...hole, ...board]);
      markBest(holeEls, hole, b, shown);
      markBest(boardEls, board, b, shown);
      btn.textContent = shown ? '取消高亮' : '高亮最佳 5 张';
      if (!shown) return;
      const used = hole.filter((c) => inList(b.cards, c)).length;
      const pair = hole[0].r === hole[1].r || board.some((c) => hole.some((h) => h.r === c.r));
      let extra = '';
      if (used === 0) extra = '这次两张底牌都没用上——你的最好牌就是公共牌本身，这叫“打公共牌”（play the board）。';
      else if (b.display >= 5 && pair) extra = '注意：你也配成了对子，但更大的牌型永远优先。';
      res.innerHTML = `最佳牌：<b>${b.desc}</b>。用了 <b>${used}</b> 张底牌 + <b>${5 - used}</b> 张公共牌。${extra}`;
    }
    btn.addEventListener('click', toggle);
    $('#goalDeal').addEventListener('click', () => {
      const d = HE.shuffledDeck();
      hole = d.slice(0, 2);
      board = d.slice(2, 7);
      render(true);
    });
    render(false);
  })();

  /* =====================================================================
     2 · hand rankings + lab
     ===================================================================== */
  const RANK_ROWS = [
    { d: 9, ex: 'As Ks Qs Js Ts', tip: '同一花色的 A K Q J 10，最大的牌。概率大约是三万手一次，很多人打了几年也没见过。' },
    { d: 8, ex: '9h 8h 7h 6h 5h', tip: '同一花色的五张连续牌。两手同花顺相遇时，比最高的那张。' },
    { d: 7, ex: 'Qc Qd Qh Qs 7d', tip: '四张点数相同的牌。第五张是踢脚——公共牌上就有四条时，大家只能比踢脚。' },
    { d: 6, ex: 'Kh Kd Ks 4c 4s', tip: '三条加一对，英文 Full House。先比三条的点数，三条一样再比对子。' },
    { d: 5, ex: 'Ad Jd 9d 6d 3d', tip: '五张同花色，不需要连续。两个同花比较时，从最大的一张开始逐张比。' },
    { d: 4, ex: 'Tc 9d 8h 7s 6c', tip: '五张连续点数，花色不限。A 既可以在最上面（10-J-Q-K-A），也可以在最下面（A-2-3-4-5），但不能绕一圈（Q-K-A-2-3 不是顺子）。' },
    { d: 3, ex: '7s 7h 7d Kc 2s', tip: '三张点数相同。用一对口袋对子配上一张公共牌叫“暗三”（set），比用一张底牌配公共牌对子的“明三”（trips）更隐蔽。' },
    { d: 2, ex: 'Jh Js 5c 5d As', tip: '两个不同的对子。先比大的那对，再比小的那对，最后比踢脚。' },
    { d: 1, ex: '8c 8s Ad Th 4c', tip: '一个对子，最常见的成牌。同样一对时依次比三张踢脚，很多底池就输在踢脚上。' },
    { d: 0, ex: 'Ah Jc 9s 6d 3h', tip: '什么都没组成。从最大的一张开始比，一张一样就比下一张。' },
  ];

  (function ranks() {
    const ol = $('#ranks');
    const maxPct = Math.max(...HE.SEVEN_CARD_COMBOS) / HE.SEVEN_TOTAL;
    RANK_ROWS.forEach((row, i) => {
      const cat = HE.CATS[row.d];
      const combos = HE.SEVEN_CARD_COMBOS[row.d];
      const p = combos / HE.SEVEN_TOTAL;
      const pct = p * 100 >= 1 ? (p * 100).toFixed(1) : (p * 100).toPrecision(2);
      const n = 1 / p;
      const one = n < 10 ? n.toFixed(1) : Math.round(n).toLocaleString('en-US');
      const li = document.createElement('li');
      li.className = 'rank';
      li.innerHTML = `
        <button class="rank-btn" type="button" aria-expanded="false">
          <span class="rk-no">${i + 1}</span>
          <span class="rk-name"><b>${cat.zh}</b><em>${cat.en}</em></span>
          <span class="cards rk-cards"></span>
          <span class="rk-freq">
            <span class="bar"><i style="width:${Math.max(1.5, (p / maxPct) * 100)}%"></i></span>
            <span class="pct">${pct}%</span>
            <span class="one">约每 ${one} 手一次</span>
          </span>
          <span class="rk-caret" aria-hidden="true">+</span>
        </button>
        <div class="rk-tip" hidden><p>${row.tip}</p></div>`;
      HE.renderCards($('.rk-cards', li), P(row.ex));
      const b = $('.rank-btn', li), tip = $('.rk-tip', li);
      b.addEventListener('click', () => {
        const open = b.getAttribute('aria-expanded') !== 'true';
        b.setAttribute('aria-expanded', open);
        tip.hidden = !open;
        li.classList.toggle('open', open);
      });
      ol.appendChild(li);
    });
  })();

  (function lab() {
    const grid = $('#labGrid'), out = $('#labPicked'), res = $('#labResult');
    let picked = [];
    const btns = [];
    for (let s = 0; s < 4; s++) {
      for (let r = 14; r >= 2; r--) {
        const c = { r, s };
        const suit = HE.SUITS[s];
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'lc' + (suit.red ? ' red' : '');
        b.innerHTML = `<b>${HE.rankLabel(r)}</b><i>${suit.sym}</i>`;
        b.setAttribute('aria-label', suit.zh + HE.rankLabel(r));
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => toggle(c));
        b._card = c;
        btns.push(b);
        grid.appendChild(b);
      }
    }
    function toggle(c) {
      const i = picked.findIndex((x) => HE.sameCard(x, c));
      if (i >= 0) picked.splice(i, 1);
      else if (picked.length < 7) picked.push(c);
      else { grid.classList.remove('full'); void grid.offsetWidth; grid.classList.add('full'); return; }
      render();
    }
    function render() {
      btns.forEach((b) => {
        const on = inList(picked, b._card);
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on);
      });
      grid.classList.toggle('picking', picked.length > 0);
      const els = HE.renderCards(out, picked);
      if (picked.length < 5) {
        res.innerHTML = picked.length
          ? `已选 ${picked.length} 张，再选 <b>${5 - picked.length}</b> 张就能组成一手牌。`
          : '从上面选牌，或者点“随机 7 张”。';
        btns.forEach((b) => b.classList.remove('best'));
        return;
      }
      const b = HE.best(picked);
      markBest(els, picked, b);
      btns.forEach((x) => x.classList.toggle('best', inList(b.cards, x._card)));
      res.innerHTML = `<b>${b.name}</b> <span class="en">${b.en}</span> — ${b.desc}` +
        (picked.length > 5 ? `<br><span class="muted">金框是被选中的最佳 5 张，暗掉的 ${picked.length - 5} 张不参与比较。</span>` : '');
    }
    $('#labRandom').addEventListener('click', () => { picked = HE.shuffledDeck().slice(0, 7); render(); });
    $('#labClear').addEventListener('click', () => { picked = []; render(); });
    render();
  })();

  /* =====================================================================
     shared: a top-down 6-max mini table
     ===================================================================== */
  const SEATS6 = ['BTN', 'SB', 'BB', 'UTG', 'HJ', 'CO']; // clockwise from the button
  const POS = {
    BTN: { zh: '庄位', en: 'Button', d: '翻牌后永远最后一个行动，能看到所有人的选择再做决定，是全桌最好的位置，可以玩最多的手牌。' },
    SB: { zh: '小盲', en: 'Small Blind', d: '庄位左手边，发牌前被迫放入小盲注。翻牌后第一个行动，没有信息优势，是最难打的位置。' },
    BB: { zh: '大盲', en: 'Big Blind', d: '被迫放入大盲注。翻牌前最后一个行动；因为已经投了钱，跟注别人的加注比较便宜。' },
    UTG: { zh: '枪口位', en: 'Under the Gun', d: '大盲左手边，翻牌前第一个说话，后面还有 5 个人。像站在枪口下，应该只玩最强的牌。' },
    HJ: { zh: '劫持位', en: 'Hijack', d: '中间位置。比枪口位好一些，可以适当多玩一些牌。' },
    CO: { zh: '关煞位', en: 'Cutoff', d: '庄位右手边，第二好的位置。后面只剩庄位和两个盲注，经常用来加注“偷盲”。' },
  };
  const PRE_ORDER = ['UTG', 'HJ', 'CO', 'BTN', 'SB', 'BB'];
  const POST_ORDER = ['SB', 'BB', 'UTG', 'HJ', 'CO', 'BTN'];

  function seatXY(k, r = 1) {
    const a = ((90 + k * 60) * Math.PI) / 180; // seat 0 at the bottom, then clockwise
    return { x: 50 + 45 * r * Math.cos(a), y: 50 + 43 * r * Math.sin(a) };
  }

  function buildMini(root, { you } = {}) {
    root.innerHTML = '<div class="m-line"></div><div class="m-center"><div class="cards m-board"></div><p class="m-pot"></p></div>';
    const seats = [];
    for (let k = 0; k < 6; k++) {
      const { x, y } = seatXY(k);
      const s = document.createElement('button');
      s.type = 'button';
      s.className = 'mseat';
      s.style.left = x + '%';
      s.style.top = y + '%';
      s.innerHTML = `<span class="ms-cards cards"></span><span class="ms-av"><b></b></span>${k === you ? '<span class="ms-you">你</span>' : ''}<span class="ms-act"></span><span class="ms-ord"></span>`;
      root.appendChild(s);
      const bet = document.createElement('span');
      const bp = seatXY(k, 0.56);
      bet.className = 'mbet';
      bet.style.left = bp.x + '%';
      bet.style.top = bp.y + '%';
      root.appendChild(bet);
      seats.push({ el: s, bet });
    }
    const dealer = document.createElement('span');
    dealer.className = 'mdealer';
    dealer.textContent = 'D';
    root.appendChild(dealer);
    return { seats, dealer, board: $('.m-board', root), pot: $('.m-pot', root) };
  }
  function moveDealer(mini, k) {
    // just inside the seat, nudged sideways so it never covers the seat itself
    const p = seatXY(k, 0.64);
    const off = ((90 + k * 60 + 80) * Math.PI) / 180;
    mini.dealer.style.left = p.x + 9 * Math.cos(off) + '%';
    mini.dealer.style.top = p.y + 8 * Math.sin(off) + '%';
  }

  /* =====================================================================
     3 · how a hand plays
     ===================================================================== */
  (function flow() {
    const HOLE = { CO: P('Ah Qh'), BB: P('Kc Jc') };
    const BOARD = P('Qc 8d 4c 2h Jd');
    const co = HE.best([...HOLE.CO, ...BOARD]);
    const bb = HE.best([...HOLE.BB, ...BOARD]);
    const STEPS = [
      {
        name: '盲注', en: 'BLINDS', board: 0, pot: 3, dealt: false, bets: { SB: 1, BB: 2 },
        acts: {}, folded: [],
        body: '发牌前，庄位（D）左手边的两个人必须先放筹码：<b>小盲 1</b>、<b>大盲 2</b>。这是强制下注，保证每一手都有钱可争。',
        log: ['SB 放入小盲 1', 'BB 放入大盲 2'],
      },
      {
        name: '翻牌前', en: 'PREFLOP', board: 0, pot: 13, dealt: true,
        acts: { UTG: '弃牌', HJ: '弃牌', CO: '加注到 6', BTN: '弃牌', SB: '弃牌', BB: '跟注' },
        folded: ['UTG', 'HJ', 'BTN', 'SB'],
        body: '每人发 2 张底牌。从<b>大盲左边的 UTG</b> 开始顺时针行动，<b>大盲最后说话</b>。CO 拿着 A♥Q♥ 加注，BB 用 K♣J♣ 跟注。<span class="muted">（上帝视角：我们能看到他们的底牌。）</span>',
        log: ['UTG 弃牌', 'HJ 弃牌', 'CO 加注到 6', 'BTN 弃牌', 'SB 弃牌（已放的 1 留在底池里）', 'BB 跟注 6 → 底池 13'],
      },
      {
        name: '翻牌', en: 'FLOP', board: 3, pot: 27, dealt: true,
        acts: { BB: '过牌 · 跟注', CO: '下注 7' }, folded: ['UTG', 'HJ', 'BTN', 'SB'],
        body: '一次翻开 3 张公共牌。<b>从这一轮开始，由庄位左边第一个还在牌局里的人先行动</b>——这里是 BB。CO 中了顶对 Q；BB 有四张梅花，再来一张梅花就是同花，这叫<b>听牌</b>。',
        log: ['BB 过牌', 'CO 下注 7', 'BB 跟注 7 → 底池 27'],
      },
      {
        name: '转牌', en: 'TURN', board: 4, pot: 27, dealt: true,
        acts: { BB: '过牌', CO: '过牌' }, folded: ['UTG', 'HJ', 'BTN', 'SB'],
        body: '第 4 张公共牌 2♥，对谁都没帮助。两人都<b>过牌</b>：不下注，把行动交给下一个人。',
        log: ['BB 过牌', 'CO 过牌'],
      },
      {
        name: '河牌', en: 'RIVER', board: 5, pot: 55, dealt: true,
        acts: { BB: '下注 14', CO: '跟注' }, folded: ['UTG', 'HJ', 'BTN', 'SB'],
        body: '最后一张 J♦。BB 的同花没中，但配成了一对 J，于是下注 14；CO 认为自己的一对 Q 更大，跟注。',
        log: ['BB 下注 14', 'CO 跟注 14 → 底池 55'],
      },
      {
        name: '摊牌', en: 'SHOWDOWN', board: 5, pot: 55, dealt: true, showdown: true,
        acts: {}, folded: ['UTG', 'HJ', 'BTN', 'SB'],
        body: `下注结束，还剩两人，亮牌比大小。CO：<b>${co.desc}</b>；BB：<b>${bb.desc}</b>。${HE.explainCompare(co, bb, 'CO', 'BB')}`,
        log: ['CO 赢下底池 55'],
      },
    ];

    const mini = buildMini($('#flowTable'));
    moveDealer(mini, 0);
    const stepsEl = $('#flowSteps');
    STEPS.forEach((s, i) => {
      const li = document.createElement('li');
      li.innerHTML = `<button type="button"><b>${s.name}</b><em>${s.en}</em></button>`;
      li.firstChild.addEventListener('click', () => go(i));
      stepsEl.appendChild(li);
    });
    let cur = 0;

    function go(i) {
      const prev = cur;
      cur = Math.max(0, Math.min(STEPS.length - 1, i));
      const s = STEPS[cur];
      $$('li', stepsEl).forEach((li, k) => {
        li.classList.toggle('on', k === cur);
        li.classList.toggle('done', k < cur);
      });
      mini.seats.forEach((seat, k) => {
        const pos = SEATS6[k];
        const folded = s.folded.includes(pos);
        seat.el.classList.toggle('folded', folded);
        seat.el.classList.toggle('winner', !!s.showdown && pos === 'CO');
        $('.ms-av b', seat.el).textContent = pos;
        const act = s.acts[pos] || (s.bets && s.bets[pos] ? (pos === 'SB' ? '小盲' : '大盲') : '');
        const actEl = $('.ms-act', seat.el);
        actEl.textContent = act;
        actEl.classList.toggle('show', !!act);
        actEl.classList.toggle('fold', act === '弃牌');
        const cardsEl = $('.ms-cards', seat.el);
        if (!s.dealt || folded) cardsEl.innerHTML = '';
        else if (HOLE[pos]) {
          const els = HE.renderCards(cardsEl, HOLE[pos]);
          if (s.showdown) markBest(els, HOLE[pos], pos === 'CO' ? co : bb);
        } else HE.renderCards(cardsEl, [null, null]);
        const b = s.bets && s.bets[pos];
        seat.bet.textContent = b ? b : '';
        seat.bet.classList.toggle('show', !!b);
      });
      const boardEls = HE.renderCards(mini.board, BOARD.slice(0, s.board), {
        deal: cur > prev,
        delay: 0,
      });
      // only the newly turned cards animate
      boardEls.forEach((el, k) => { if (k < STEPS[prev].board || cur <= prev) el.classList.remove('deal-in'); });
      if (s.showdown) markBest(boardEls, BOARD, co);
      for (let k = s.board; k < 5; k++) {
        const slot = document.createElement('span');
        slot.className = 'slot';
        mini.board.appendChild(slot);
      }
      mini.pot.innerHTML = `底池 <b>${s.pot}</b>`;
      $('#flowStreet').innerHTML = `<span>${cur + 1} / ${STEPS.length}</span>${s.name} <em>${s.en}</em>`;
      $('#flowBody').innerHTML = s.body;
      $('#flowLog').innerHTML = s.log.map((l) => `<li>${l}</li>`).join('');
      $('#flowPrev').disabled = cur === 0;
      $('#flowNext').textContent = cur === STEPS.length - 1 ? '再看一遍 ↻' : '下一步 →';
    }
    $('#flowPrev').addEventListener('click', () => go(cur - 1));
    $('#flowNext').addEventListener('click', () => go(cur === STEPS.length - 1 ? 0 : cur + 1));
    go(0);
  })();

  /* =====================================================================
     4 · position
     ===================================================================== */
  (function position() {
    const YOU = 0;
    const mini = buildMini($('#posTable'), { you: YOU });
    mini.pot.textContent = '6 人桌';
    let btnSeat = 0, selected = YOU, timer = null;
    const labelAt = (k) => SEATS6[(k - btnSeat + 6) % 6];

    function render() {
      moveDealer(mini, btnSeat);
      mini.seats.forEach((seat, k) => {
        const pos = labelAt(k);
        $('.ms-av b', seat.el).textContent = pos;
        seat.el.classList.toggle('sel', k === selected);
        seat.el.setAttribute('aria-label', `${POS[pos].zh} ${pos}${k === YOU ? '（你）' : ''}`);
      });
      const pos = labelAt(selected);
      const p = POS[pos];
      const pre = PRE_ORDER.indexOf(pos) + 1, post = POST_ORDER.indexOf(pos) + 1;
      $('#posCard').innerHTML = `
        <p class="pc-who">${selected === YOU ? '你现在坐在' : '这个座位是'}</p>
        <p class="pc-name">${p.zh} <b>${pos}</b> <em>${p.en}</em></p>
        <p>${p.d}</p>
        <p class="pc-order"><span>翻牌前第 <b>${pre}</b> 个行动</span><span>翻牌后第 <b>${post}</b> 个行动</span></p>`;
    }
    function clearOrder() {
      clearInterval(timer);
      mini.seats.forEach((s) => { s.el.classList.remove('lit'); $('.ms-ord', s.el).textContent = ''; });
    }
    function play(order) {
      clearOrder();
      let i = 0;
      const step = () => {
        if (i >= order.length) { clearInterval(timer); return; }
        const k = mini.seats.findIndex((_, kk) => labelAt(kk) === order[i]);
        mini.seats[k].el.classList.add('lit');
        $('.ms-ord', mini.seats[k].el).textContent = i + 1;
        i++;
      };
      step();
      timer = setInterval(step, 420);
    }
    mini.seats.forEach((s, k) => s.el.addEventListener('click', () => { selected = k; render(); }));
    $('#posMove').addEventListener('click', () => { clearOrder(); btnSeat = (btnSeat + 1) % 6; render(); });
    $('#posPre').addEventListener('click', () => play(PRE_ORDER));
    $('#posPost').addEventListener('click', () => play(POST_ORDER));
    render();
  })();

  /* =====================================================================
     5 · actions
     ===================================================================== */
  (function actions() {
    const ACTS = [
      { zh: '过牌', en: 'Check', d: '不下注，把行动交给下一个人。', ok: ['none'] },
      { zh: '下注', en: 'Bet', d: '这一轮第一个把筹码放进底池。', ok: ['none'] },
      { zh: '跟注', en: 'Call', d: '补到和当前最高下注一样多，继续留在牌局里。', ok: ['bet'] },
      { zh: '加注', en: 'Raise', d: '在别人的下注上再加，逼对手做决定。', ok: ['bet'] },
      { zh: '弃牌', en: 'Fold', d: '放弃这手牌，已经投入的筹码拿不回来。', ok: ['none', 'bet'] },
      { zh: '全下', en: 'All-in', d: '把面前所有筹码推进去，之后不再需要行动。', ok: ['none', 'bet'] },
    ];
    const NOTES = {
      none: '前面没人下注时，你可以<b>过牌</b>或<b>下注</b>。弃牌规则上允许，但白白放弃了免费看下一张牌的机会，几乎没人这么做。',
      bet: '有人下注之后就<b>不能再过牌</b>了：要么跟注，要么加注，要么弃牌。',
    };
    const wrap = $('#acts');
    const els = ACTS.map((a) => {
      const el = document.createElement('div');
      el.className = 'act';
      el.innerHTML = `<p class="act-n">${a.zh}<em>${a.en}</em></p><p class="act-d">${a.d}</p><span class="act-tag"></span>`;
      wrap.appendChild(el);
      return el;
    });
    function set(sc) {
      $$('.seg').forEach((b) => {
        const on = b.dataset.sc === sc;
        b.classList.toggle('on', on);
        b.setAttribute('aria-checked', on);
      });
      ACTS.forEach((a, i) => {
        const ok = a.ok.includes(sc);
        els[i].classList.toggle('ok', ok);
        els[i].classList.toggle('no', !ok);
        $('.act-tag', els[i]).textContent = ok ? '可以' : '不行';
      });
      $('#scNote').innerHTML = NOTES[sc];
    }
    $$('.seg').forEach((b) => b.addEventListener('click', () => set(b.dataset.sc)));
    set('none');
  })();

  /* =====================================================================
     6 · quizzes
     ===================================================================== */
  const score = { right: 0, total: 0, streak: 0, best: store.get('bestStreak', 0) };
  function renderScore() {
    $('#score').innerHTML = `答对 <b>${score.right}</b>/${score.total}<span>连对 <b>${score.streak}</b></span><span>最佳 <b>${score.best}</b></span>`;
  }
  function record(ok) {
    score.total++;
    if (ok) { score.right++; score.streak++; } else score.streak = 0;
    if (score.streak > score.best) { score.best = score.streak; store.set('bestStreak', score.best); }
    renderScore();
  }
  renderScore();

  // tabs
  $$('.tab').forEach((t) => t.addEventListener('click', () => {
    $$('.tab').forEach((x) => { x.classList.toggle('on', x === t); x.setAttribute('aria-selected', x === t); });
    $('#quizWin').hidden = t.dataset.tab !== 'win';
    $('#quizName').hidden = t.dataset.tab !== 'name';
  }));

  // --- who wins?
  (function whoWins() {
    let q = null;
    const ans = $('#qwAns'), out = $('#qwResult'), next = $('#qwNext');
    function gen() {
      const wantClose = Math.random() < 0.55; // half the time, same hand type: kicker battles
      for (let t = 0; t < 400; t++) {
        const d = HE.shuffledDeck();
        const A = d.slice(0, 2), B = d.slice(2, 4), board = d.slice(4, 9);
        const ra = HE.best([...A, ...board]), rb = HE.best([...B, ...board]);
        if (!wantClose || ra.cat === rb.cat || t === 399) return { A, B, board, ra, rb };
      }
    }
    function newQ() {
      q = gen();
      q.boardEls = HE.renderCards($('#qwBoard'), q.board, { deal: true });
      q.aEls = HE.renderCards($('#qwAc'), q.A, { deal: true, delay: 350 });
      q.bEls = HE.renderCards($('#qwBc'), q.B, { deal: true, delay: 450 });
      $$('.player', $('#quizWin')).forEach((p) => { p.classList.remove('win', 'lose'); $('.p-res', p).innerHTML = ''; });
      $$('button', ans).forEach((b) => { b.disabled = false; b.classList.remove('right', 'wrong'); });
      out.innerHTML = '';
      next.hidden = true;
    }
    function bestRow(r) {
      const wrap = document.createElement('div');
      wrap.className = 'cards tiny';
      HE.renderCards(wrap, r.cards);
      return wrap;
    }
    ans.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled || !q) return;
      const truth = q.ra.score > q.rb.score ? 'A' : q.rb.score > q.ra.score ? 'B' : 'split';
      const ok = b.dataset.a === truth;
      record(ok);
      $$('button', ans).forEach((x) => {
        x.disabled = true;
        if (x.dataset.a === truth) x.classList.add('right');
        else if (x === b) x.classList.add('wrong');
      });
      [['#qwA', q.ra, 'A'], ['#qwB', q.rb, 'B']].forEach(([sel, r, who]) => {
        const p = $(sel);
        p.classList.toggle('win', truth === who || truth === 'split');
        p.classList.toggle('lose', truth !== who && truth !== 'split');
        const res = $('.p-res', p);
        res.innerHTML = `<b>${r.desc}</b>`;
        res.appendChild(bestRow(r));
      });
      out.innerHTML = `${ok ? '<span class="ok">✓ 答对了</span>' : '<span class="bad">✗ 不对</span>'} ${HE.explainCompare(q.ra, q.rb, '玩家 A', '玩家 B')}`;
      next.hidden = false;
      next.focus({ preventScroll: true });
    });
    next.addEventListener('click', newQ);
    newQ();
  })();

  // --- name the hand
  (function nameIt() {
    const ans = $('#qnAns'), out = $('#qnResult'), next = $('#qnNext');
    const W = [1, 1.1, 1.1, 1, 1, 1, 1, 0.7, 0.45, 0.2]; // how often each answer comes up
    let q = null;

    for (let d = 0; d <= 9; d++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn';
      b.dataset.d = d;
      b.innerHTML = `${HE.CATS[d].zh}<em>${HE.CATS[d].en}</em>`;
      ans.appendChild(b);
    }

    function pickTarget() {
      let x = Math.random() * W.reduce((a, b) => a + b, 0);
      for (let d = 0; d < W.length; d++) { x -= W[d]; if (x < 0) return d; }
      return 0;
    }
    function build(target) {
      if (target >= 8) {
        // straight flushes are too rare to find by chance: build one
        const s = Math.floor(Math.random() * 4);
        const high = target === 9 ? 14 : 5 + Math.floor(Math.random() * 9); // 5..13
        const ranks = [0, 1, 2, 3, 4].map((i) => high - i).map((r) => (r === 1 ? 14 : r));
        const made = ranks.map((r) => ({ r, s }));
        const rest = HE.shuffle(HE.fullDeck().filter((c) => !inList(made, c))).slice(0, 2);
        return HE.shuffle([...made, ...rest]);
      }
      for (let t = 0; t < 40000; t++) {
        const seven = HE.shuffledDeck().slice(0, 7);
        if (HE.best(seven).display === target) return seven;
      }
      return HE.shuffledDeck().slice(0, 7);
    }
    function newQ() {
      const seven = build(pickTarget());
      q = { hole: seven.slice(0, 2), board: seven.slice(2), r: HE.best(seven) };
      q.bEls = HE.renderCards($('#qnBoard'), q.board, { deal: true });
      q.hEls = HE.renderCards($('#qnHole'), q.hole, { deal: true, delay: 350 });
      $$('button', ans).forEach((b) => { b.disabled = false; b.classList.remove('right', 'wrong'); });
      out.innerHTML = '';
      next.hidden = true;
    }
    ans.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled || !q) return;
      const ok = +b.dataset.d === q.r.display;
      record(ok);
      $$('button', ans).forEach((x) => {
        x.disabled = true;
        if (+x.dataset.d === q.r.display) x.classList.add('right');
        else if (x === b) x.classList.add('wrong');
      });
      markBest(q.bEls, q.board, q.r);
      markBest(q.hEls, q.hole, q.r);
      out.innerHTML = `${ok ? '<span class="ok">✓ 答对了</span>' : '<span class="bad">✗ 不对</span>'} 最大是 <b>${q.r.name}</b>：${q.r.desc}。金框是用到的 5 张。`;
      next.hidden = false;
      next.focus({ preventScroll: true });
    });
    next.addEventListener('click', newQ);
    newQ();
  })();

  HE.lessonProgress('basics.seen');
})();
