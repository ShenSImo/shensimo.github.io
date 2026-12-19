// art.js — tiny 1-bit pixel-art toolkit + the banner art for every tooth world.
// Everything is drawn at low resolution and scaled up with nearest-neighbour.

window.PX = (() => {
  const B = '#000';
  const W = '#fff';

  // ---------- dithering (4x4 Bayer) ----------
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ];
  const tiles = new Map();
  // level 0..16 = how many of 16 pixels get `color`; the rest stay transparent
  function dither(ctx, level, color = B) {
    const key = level + color;
    let cv = tiles.get(key);
    if (!cv) {
      cv = document.createElement('canvas');
      cv.width = cv.height = 4;
      const c = cv.getContext('2d');
      c.fillStyle = color;
      for (let y = 0; y < 4; y++)
        for (let x = 0; x < 4; x++) if (BAYER[y][x] < level) c.fillRect(x, y, 1, 1);
      tiles.set(key, cv);
    }
    return ctx.createPattern(cv, 'repeat');
  }

  // ---------- primitives (no anti-aliasing, ever) ----------
  function rect(c, x, y, w, h, fill) {
    c.fillStyle = fill;
    c.fillRect(x, y, w, h);
  }

  // horizontal span [a, b) of an ellipse on row y, or null
  function span(cx, cy, rx, ry, y) {
    const t = (y + 0.5 - cy) / ry;
    if (t <= -1 || t >= 1) return null;
    const d = rx * Math.sqrt(1 - t * t);
    const a = Math.round(cx - d);
    const b = Math.round(cx + d);
    return b > a ? [a, b] : null;
  }

  function ell(c, cx, cy, rx, ry, fill) {
    c.fillStyle = fill;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const s = span(cx, cy, rx, ry, y);
      if (s) c.fillRect(s[0], y, s[1] - s[0], 1);
    }
  }

  function line(c, x0, y0, x1, y1, fill) {
    c.fillStyle = fill;
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      c.fillRect(x0, y0, 1, 1);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  // rows of characters: '#' = ink, '.' = paper, anything else = transparent
  function sprite(c, x, y, rows, ink = B, paper = W) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === '#') rect(c, x + i, y + j, 1, 1, ink);
        else if (ch === '.') rect(c, x + i, y + j, 1, 1, paper);
      }
    });
  }

  // ---------- 3x5 pixel font ----------
  const FONT = {
    A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110',
    E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101',
    I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111',
    M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100',
    Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
    U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101',
    Y: '101101010010010', Z: '111001010100111',
    0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110',
    4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010',
    8: '111101111101111', 9: '111101111001110',
    '!': '010010010000010', '?': '110001010000010', '.': '000000000000010', ',': '000000000010100',
    "'": '010010000000000', '-': '000000111000000', ':': '000010000010000', '>': '100010001010100',
    '<': '001010100010001', '/': '001001010100100', '@': '010101111100011', ' ': '000000000000000',
  };
  // ---------- 5x7 pixel font (the default: much easier to read) ----------
  const FONT57 = Object.fromEntries(Object.entries({
    A: '.###. #...# #...# ##### #...# #...# #...#', B: '####. #...# #...# ####. #...# #...# ####.',
    C: '.###. #...# #.... #.... #.... #...# .###.', D: '####. #...# #...# #...# #...# #...# ####.',
    E: '##### #.... #.... ####. #.... #.... #####', F: '##### #.... #.... ####. #.... #.... #....',
    G: '.###. #...# #.... #.### #...# #...# .####', H: '#...# #...# #...# ##### #...# #...# #...#',
    I: '.###. ..#.. ..#.. ..#.. ..#.. ..#.. .###.', J: '..### ...#. ...#. ...#. ...#. #..#. .##..',
    K: '#...# #..#. #.#.. ##... #.#.. #..#. #...#', L: '#.... #.... #.... #.... #.... #.... #####',
    M: '#...# ##.## #.#.# #.#.# #...# #...# #...#', N: '#...# #...# ##..# #.#.# #..## #...# #...#',
    O: '.###. #...# #...# #...# #...# #...# .###.', P: '####. #...# #...# ####. #.... #.... #....',
    Q: '.###. #...# #...# #...# #.#.# #..#. .##.#', R: '####. #...# #...# ####. #.#.. #..#. #...#',
    S: '.#### #.... #.... .###. ....# ....# ####.', T: '##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..',
    U: '#...# #...# #...# #...# #...# #...# .###.', V: '#...# #...# #...# #...# #...# .#.#. ..#..',
    W: '#...# #...# #...# #.#.# #.#.# #.#.# .#.#.', X: '#...# #...# .#.#. ..#.. .#.#. #...# #...#',
    Y: '#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..', Z: '##### ....# ...#. ..#.. .#... #.... #####',
    0: '.###. #...# #..## #.#.# ##..# #...# .###.', 1: '..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.',
    2: '.###. #...# ....# ...#. ..#.. .#... #####', 3: '####. ....# ....# .###. ....# ....# ####.',
    4: '...#. ..##. .#.#. #..#. ##### ...#. ...#.', 5: '##### #.... ####. ....# ....# #...# .###.',
    6: '.###. #.... #.... ####. #...# #...# .###.', 7: '##### ....# ...#. ..#.. .#... .#... .#...',
    8: '.###. #...# #...# .###. #...# #...# .###.', 9: '.###. #...# #...# .#### ....# ....# .###.',
    '!': '..#.. ..#.. ..#.. ..#.. ..#.. ..... ..#..', '?': '.###. #...# ....# ...#. ..#.. ..... ..#..',
    '.': '..... ..... ..... ..... ..... ..... ..#..', ',': '..... ..... ..... ..... ..... ..#.. .#...',
    "'": '..#.. ..#.. .#... ..... ..... ..... .....', '-': '..... ..... ..... ##### ..... ..... .....',
    ':': '..... ..#.. ..#.. ..... ..#.. ..#.. .....', '>': '.#... ..#.. ...#. ....# ...#. ..#.. .#...',
    '<': '...#. ..#.. .#... #.... .#... ..#.. ...#.', '/': '....# ....# ...#. ..#.. .#... #.... #....',
    '@': '.###. #...# #.### #.#.# #.### #.... .####', ' ': '..... ..... ..... ..... ..... ..... .....',
  }).map(([k, v]) => [k, v.replace(/ /g, '')]));

  // small = true uses the tiny 3x5 font (only where space is very tight)
  function text(c, str, x, y, s = 1, fill = B, small = false) {
    const F = small ? FONT : FONT57, w = small ? 3 : 5, n = small ? 15 : 35;
    c.fillStyle = fill;
    let cx = x;
    for (const ch of str.toUpperCase()) {
      const g = F[ch];
      if (g) for (let i = 0; i < n; i++)
        if (g[i] === '1' || g[i] === '#') c.fillRect(cx + (i % w) * s, y + ((i / w) | 0) * s, s, s);
      cx += (w + 1) * s;
    }
  }
  const textWidth = (str, s = 1, small = false) => (str.length * (small ? 4 : 6) - 1) * s;

  // ---------- banner art: one per world, 160 x 56 ----------
  const BW = 160, BH = 56;
  const clear = (c, fill = W) => rect(c, 0, 0, BW, BH, fill);
  const center = (str, s = 1) => Math.round((BW - textWidth(str, s)) / 2);

  const SPARK = [' # ', '###', ' # '];

  const STARS = Array.from({ length: 34 }, (_, i) => ({
    x: (i * 53 + 7) % BW,
    y: (i * 29 + 3) % 44,
    big: i % 7 === 0,
  }));

  let projectTotal;
  function projectCount() {
    if (projectTotal === undefined) {
      const html = (window.WORLDS || []).find((w) => w.id === 'projects')?.html || '';
      projectTotal = (html.match(/<article/g) || []).length || 1;
    }
    return projectTotal;
  }

  function floppy(c, x, y, n) {
    rect(c, x, y, 16, 16, B);
    rect(c, x + 3, y + 1, 10, 6, W);
    text(c, String(n), x + 6, y + 2, 1, B, true);
    rect(c, x + 4, y + 10, 8, 5, W);
    rect(c, x + 5, y + 11, 2, 3, B);
    rect(c, x + 15, y, 1, 1, W);
  }

  const BANNERS = {
    about(c, t) {
      clear(c);
      rect(c, 0, 47, BW, 1, B);
      rect(c, 0, 48, BW, 8, dither(c, 3));
      // mini me
      const bob = Math.round(Math.sin(t * 2));
      const y = 28 + bob;
      ell(c, 36, 48, 12, 1.5, B);
      ell(c, 36, y, 15, 15, B);
      ell(c, 36, y, 13, 13, W);
      line(c, 36, y - 14, 33, y - 19, B);
      line(c, 37, y - 14, 40, y - 19, B);
      if (t % 4 < 0.13) {
        rect(c, 30, y - 4, 4, 1, B); rect(c, 39, y - 4, 4, 1, B);
      } else {
        rect(c, 31, y - 6, 2, 3, B); rect(c, 40, y - 6, 2, 3, B);
      }
      rect(c, 32, y + 5, 9, 1, B); rect(c, 31, y + 4, 1, 1, B); rect(c, 41, y + 4, 1, 1, B);
      rect(c, 26, y + 1, 4, 2, dither(c, 8)); rect(c, 43, y + 1, 4, 2, dither(c, 8));
      // waving hand
      const wy = Math.round(Math.sin(t * 8) * 2);
      ell(c, 55, 22 + wy, 4, 4, B); ell(c, 55, 22 + wy, 3, 3, W);
      // speech bubble
      rect(c, 64, 7, 90, 24, B); rect(c, 65, 8, 88, 22, W);
      sprite(c, 59, 15, ['    ##', '  ##..', '##....', '  ##..', '    ##']);
      text(c, "HI, I'M SIMON", 65 + Math.round((88 - textWidth("HI, I'M SIMON")) / 2), 10);
      text(c, 'COME ON IN!', 65 + Math.round((88 - textWidth('COME ON IN!')) / 2), 20);
      if (((t * 3) | 0) % 2) sprite(c, 148, 38, SPARK);
      if (((t * 3 + 1) | 0) % 2) sprite(c, 6, 8, SPARK);
    },

    projects(c, t) {
      clear(c);
      // One floppy per project card in content.js, so the count stays right as projects are added.
      const n = projectCount();
      const label = `${n} SAVE FILE${n === 1 ? '' : 'S'}`;
      text(c, label, center(label), 6);
      rect(c, 8, 42, 144, 2, B);
      rect(c, 8, 44, 144, 5, dither(c, 4));
      const shown = Math.min(n, 7);                       // 7 disks fill the 144 px shelf
      const gap = Math.min(11, Math.floor((144 - shown * 16) / (shown + 1)));
      const x0 = 8 + Math.round((144 - shown * 16 - (shown - 1) * gap) / 2);
      const lift = ((t * 1.5) | 0) % shown;
      for (let i = 0; i < shown; i++) floppy(c, x0 + i * (16 + gap), 26 - (i === lift ? 4 : 0), i + 1);
    },

    skills(c, t) {
      clear(c);
      text(c, 'INVENTORY', center('INVENTORY'), 4);
      rect(c, 14, 13, 132, 38, B);
      rect(c, 15, 14, 130, 36, W);
      const pressed = ((((t * 5) | 0) * 7) % 36);
      for (let r = 0; r < 3; r++)
        for (let k = 0; k < 12; k++) {
          const x = 21 + k * 10, y = 18 + r * 10, i = r * 12 + k;
          if (i === pressed) {
            rect(c, x, y + 2, 8, 6, B);
          } else {
            rect(c, x, y, 8, 8, B);
            rect(c, x + 1, y + 1, 6, 4, W);
          }
        }
    },

    school(c, t) {
      clear(c);
      // the beach (UCSB)
      for (let x = 0; x < 62; x++) {
        const y = 44 + Math.round(Math.sin(x * 0.35 - t * 3));
        rect(c, x, y, 1, 1, B);
        rect(c, x, y + 1, 1, BH - y - 1, dither(c, 5));
      }
      line(c, 22, 44, 24, 31, B); line(c, 23, 44, 25, 31, B); line(c, 24, 31, 27, 22, B);
      line(c, 27, 21, 17, 19, B); line(c, 27, 21, 19, 26, B);
      line(c, 27, 21, 37, 18, B); line(c, 27, 21, 36, 26, B); line(c, 27, 21, 27, 14, B);
      text(c, 'UCSB', 6, 4);
      // the road
      rect(c, 62, 44, 98, 1, B);
      rect(c, 62, 45, 98, 11, dither(c, 3));
      for (let x = 36; x < 108; x += 4) rect(c, x, 41, 2, 1, B);
      const p = (t * 12) % 72;
      const wx = Math.round(36 + p), wy = 36 + (((t * 6) | 0) % 2);
      ell(c, wx, wy, 3.5, 3.5, B); ell(c, wx, wy, 2.5, 2.5, W);
      // the building (UCI)
      rect(c, 110, 17, 38, 3, B);
      rect(c, 112, 20, 34, 24, B);
      rect(c, 113, 21, 32, 23, W);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) rect(c, 117 + i * 10, 24 + j * 7, 5, 4, B);
      rect(c, 126, 37, 6, 7, B);
      text(c, 'UCI', 121, 7);
    },

    lab(c, t) {
      clear(c, B);
      STARS.forEach((s, i) => {
        if (((t * 2 + i) | 0) % 5 === 0) return;
        if (s.big) sprite(c, s.x - 1, s.y - 1, SPARK, W);
        else rect(c, s.x, s.y, 1, 1, W);
      });
      // planet + ring
      const px = 118, py = 28;
      ell(c, px, py, 13, 13, W);
      ell(c, px + 5, py + 5, 10, 10, dither(c, 7, B));
      for (let y = py - 7; y <= py + 7; y++) {
        const o = span(px, py, 25, 6, y), inner = span(px, py, 21, 3.5, y), planet = span(px, py, 13, 13, y);
        if (!o) continue;
        const parts = inner ? [[o[0], inner[0]], [inner[1], o[1]]] : [o];
        for (const [a, b] of parts) for (let x = a; x < b; x++) {
          if (y < py && planet && x >= planet[0] && x < planet[1]) continue;
          rect(c, x, y, 1, 1, W);
        }
      }
      // rocket
      const ry = 18 + Math.round(Math.sin(t * 2) * 3);
      sprite(c, 37, ry, [
        '   #   ',
        '  ###  ',
        '  #.#  ',
        '  ###  ',
        '  ###  ',
        ' ##### ',
        ' # # # ',
      ], W, B);
      sprite(c, 38, ry + 7, ((t * 10) | 0) % 2 ? ['  # #', '   # '] : ['   # ', '  # #', '   # '], W, B);
      text(c, 'VIBE LAB', 8, 45, 1, W);
    },

    contact(c, t) {
      clear(c);
      rect(c, 0, 48, BW, 1, B);
      rect(c, 0, 49, BW, 7, dither(c, 3));
      text(c, 'SAY HELLO', 10, 8);
      // mailbox
      rect(c, 98, 30, 4, 18, B);
      ell(c, 100, 21, 14, 6, B);
      rect(c, 86, 21, 28, 11, B);
      rect(c, 89, 24, 10, 2, W);
      const ph = t % 4;
      if (ph > 2.2) { rect(c, 114, 9, 2, 14, B); rect(c, 116, 9, 7, 5, B); }
      else { rect(c, 114, 21, 12, 2, B); rect(c, 123, 23, 3, 4, B); }
      // flying letter
      if (ph < 2) {
        const ex = Math.round(-14 + (ph / 2) * 98);
        const ey = Math.round(24 + Math.sin(ph * 5) * 5);
        sprite(c, ex, ey, [
          '############',
          '##........##',
          '#.#......#.#',
          '#..#....#..#',
          '#...####...#',
          '#..........#',
          '#..........#',
          '############',
        ]);
      } else if (((t * 4) | 0) % 2) {
        sprite(c, 80, 10, SPARK);
      }
    },
  };

  return { B, W, dither, rect, span, ell, line, sprite, text, textWidth, BANNERS, BANNER_SIZE: [BW, BH] };
})();
