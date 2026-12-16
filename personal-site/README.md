# 001 · Open Wide — personal site

A black-and-white pixel ping-pong ball with a face, mouth wide open, bouncing on a table. Every tooth is a door:
click one and the camera dives into it, landing in another world.

| Tooth | World |
| --- | --- |
| upper left | About |
| upper middle | Projects |
| upper right | Skills |
| lower left | School |
| lower middle | Vibe lab (dark world) |
| lower right | Contact |

Keys: `1`–`6` open a tooth, `Esc` goes back. Each world has its own URL (`#projects`, …).

## Run it

No build step; plain HTML/CSS/JS.

```bash
python3 -m http.server 8765
```

Then open http://127.0.0.1:8765 (opening `index.html` directly also works).

## Files

- `content.js` — all the words. Edit this to change what the site says.
- `art.js` — 1-bit pixel toolkit (dithering, ellipses, 3x5 font) and each world's banner art.
- `main.js` — the face, the teeth, the zoom, routing.
- `style.css` — the world pages.
