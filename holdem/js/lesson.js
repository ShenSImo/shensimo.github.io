/* lesson.js — things every lesson page shares: saved state, the reading-progress bar and TOC. */
(function () {
  const HE = (window.HE = window.HE || {});

  HE.store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem('holdem.' + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('holdem.' + k, JSON.stringify(v)); } catch { /* private mode */ } },
  };

  /** Track which .ch sections were read (saved under `key`), fill #progBar/#progTxt, light up #toc. */
  HE.lessonProgress = function (key) {
    const chapters = [...document.querySelectorAll('.ch')];
    const links = [...document.querySelectorAll('#toc a')];
    const seen = new Set(HE.store.get(key, []));
    function paint() {
      document.getElementById('progBar').style.width = (seen.size / chapters.length) * 100 + '%';
      document.getElementById('progTxt').textContent = `${seen.size} / ${chapters.length}`;
      links.forEach((a) => a.parentElement.classList.toggle('seen', seen.has(a.getAttribute('href').slice(1))));
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const id = e.target.id;
        links.forEach((a) => a.parentElement.classList.toggle('on', a.getAttribute('href') === '#' + id));
        if (!seen.has(id)) { seen.add(id); HE.store.set(key, [...seen]); paint(); }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    chapters.forEach((c) => io.observe(c));
    paint();
  };
})();
