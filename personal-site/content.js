// content.js — everything the site says. Edit text here; no build step needed.
// Order matters: worlds 1-3 are the upper teeth (left → right), 4-6 the lower teeth.

(() => {
  // A project can have one link (link + linkText) or several (links: [{ href, text }]).
  const links = (p) => p.links ?? (p.link ? [{ href: p.link, text: p.linkText }] : []);
  const project = (p) => `
    <article class="card">
      <h3>${p.title}</h3>
      <p class="meta">${p.sub} · ${p.date}</p>
      <ul>${p.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>
      ${links(p).length ? `<p class="more">${links(p).map((l) => `<a href="${l.href}" target="_blank" rel="noopener">${l.text} ↗</a>`).join(' · ')}</p>` : ''}
    </article>`;

  const slots = (label, items) => `
    <h3 class="slot-label">${label}</h3>
    <ul class="slots">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;

  window.WORLDS = [
    {
      id: 'about',
      label: 'ABOUT',
      title: 'Hello, world.',
      html: `
        <p class="lead">I'm <b>Simon Shen</b> — a Master of Software Engineering student at
        <b>UC Irvine</b> (expected Dec 2027), after a degree in Psychology and Brain Sciences
        at <b>UC Santa Barbara</b>.</p>
        <p>I like the parts of software you don't see: network servers, parsers, and AI agents
        that do real work. Right now I'm looking for a <b>Summer 2027 backend software
        engineering internship</b>.</p>
        <p>I speak English and Mandarin.</p>
        <p class="aside">This mouth is my vibe-coding playground. Every tooth is a door —
        go poke the others.</p>`,
    },
    {
      id: 'projects',
      label: 'PROJECTS',
      title: 'Save files',
      html: [
        {
          title: 'StoryVerse — Explore a Fictional Universe',
          sub: 'Personal project · React, TypeScript, Claude Code',
          date: 'Dec 2026',
          bullets: [
            'Built an interactive explorer for <i>JoJo’s Bizarre Adventure</i> Part 3: a pan-and-zoom 2.5D world map, character profiles, a Stand explorer and a timeline, all cross-linked.',
            'Drew the relationship graph with my own force-directed layout (no graph library); every record is labelled canon, derived or illustrative.',
            'Added an English / 中文 switch that translates the interface and all story data.',
            '52 automated tests (Vitest); each push tests, builds and deploys to GitHub Pages with GitHub Actions.',
          ],
          links: [
            { href: 'https://shensimo.github.io/storyverse/', text: 'Live demo' },
            { href: 'https://github.com/ShenSImo/storyverse', text: 'Code on GitHub' },
          ],
        },
        {
          title: 'AI Agent for Internship Applications',
          sub: 'Personal project · Claude Code, Node.js',
          date: 'Nov 2026',
          bullets: [
            'Built a Claude Code agent that fetches postings via Lever/Greenhouse APIs and scores my fit for each job.',
            'Split content (JSON) from layout (Node.js); the build rejects unverified claims and enforces one page.',
          ],
        },
        {
          title: 'Network File Server in Java',
          sub: 'UCI SWE 242P Network Programming',
          date: 'Nov 2026',
          bullets: [
            'Built a TCP client-server file server where clients list files (index) or download a file (get).',
            'Rebuilt it over UDP with 1 KB chunks, ACKs, retransmission and a 10-thread pool; 2 MB files arrived byte-identical to 10 concurrent clients.',
          ],
        },
        {
          title: 'API Extension of the BeautifulSoup Library',
          sub: 'UCI SWE 262P Programming Styles',
          date: 'Sep – Dec 2026',
          bullets: [
            'Extended the open-source BeautifulSoup parser after writing eight Python programs with it, tested on 10+ files.',
            'Rewrote parsing tasks with SoupStrainer; on a 52 MB HTML file, up to 43% faster with 41% less memory.',
            'Built SoupReplacer to rename tags during parsing, later adding transformers for names, attributes and whole tags.',
            'Made soup iterable over all nodes with a generator; added 13 unit tests, no new failures in 600+ existing tests.',
          ],
          link: 'https://github.com/ShenSImo/beautifulsoup',
          linkText: 'Code on GitHub',
        },
        {
          title: 'Front-End Web Development with React',
          sub: 'UCI SWE 245P GUI Programming',
          date: 'Nov – Dec 2026',
          bullets: [
            'Built a multi-view React app with React Router that shows live weather from the OpenWeatherMap REST API.',
          ],
        },
        {
          title: 'Data Structures and Algorithms',
          sub: 'UCI SWE 240P / 241P',
          date: 'Sep – Nov 2026',
          bullets: [
            'Implemented linked lists, stacks, queues, hash tables, trees and heaps; searching, sorting, graphs, backtracking.',
          ],
        },
      ].map(project).join(''),
    },
    {
      id: 'skills',
      label: 'SKILLS',
      title: 'Inventory',
      html:
        slots('Languages', ['Python', 'Java', 'JavaScript', 'R']) +
        slots('Web & libraries', ['HTML', 'CSS (Flexbox)', 'React', 'React Router', 'Node.js', 'REST APIs', 'BeautifulSoup']) +
        slots('Tools', ['Git / GitHub', 'npm', 'Claude Code', 'Unit testing', 'Debugging']) +
        slots('Concepts', ['OOP', 'Data structures', 'Algorithm analysis', 'Functional programming', 'API design']) +
        slots('Spoken', ['English', 'Mandarin']),
    },
    {
      id: 'school',
      label: 'SCHOOL',
      title: 'The road so far',
      html: `
        <article class="card">
          <h3>University of California, Irvine</h3>
          <p class="meta">Master of Software Engineering · expected Dec 2027</p>
          <p>Distributed Software Architecture, Database Programming, Software Testing &amp; Debugging,
          Network &amp; Web Programming, Data Structures, Applied DS &amp; Algorithms,
          Programming Styles, GUI Programming.</p>
        </article>
        <article class="card">
          <h3>University of California, Santa Barbara</h3>
          <p class="meta">Psychology and Brain Sciences · graduated Mar 2026</p>
          <p>Introduction to Computer Science, Intermediate Python, Literary Text Mining, Complex Systems.</p>
        </article>`,
    },
    {
      id: 'lab',
      label: 'VIBE LAB',
      title: 'Vibe lab',
      dark: true,
      html: `
        <p class="lead">A shelf of small things built by vibe coding — me and an AI, making
        stuff for fun. Each one lives in its own folder of this repo.</p>
        <ol class="log">
          <li><span>001</span> <b>Open Wide</b> — this site. A black-and-white pixel ping-pong ball with a face; every tooth is a door to another world. <em>You are inside it.</em></li>
          <li><span>002</span> <b><a href="../holdem/" target="_blank" rel="noopener">Hold'em Academy</a></b> — an interactive Texas Hold'em school on a 2.5D poker table: the basics, then odds and equity with a live win-rate calculator.</li>
          <li><span>003</span> <b><a href="https://shensimo.github.io/storyverse/" target="_blank" rel="noopener">StoryVerse</a></b> — step inside a fictional universe: a 2.5D world map, character profiles, a relationship graph and a timeline, in English or 中文.</li>
          <li class="soon"><span>004</span> ??? — coming soon.</li>
        </ol>`,
    },
    {
      id: 'contact',
      label: 'CONTACT',
      title: 'Say hello',
      html: `
        <p class="lead">Hiring for a backend internship, or just want to talk shop? I'd love to hear from you.</p>
        <p class="links">
          <a class="btn" href="mailto:Simonqiyu@gmail.com">Email</a>
          <a class="btn" href="https://github.com/ShenSImo" target="_blank" rel="noopener">GitHub</a>
          <a class="btn" href="https://www.linkedin.com/in/bingqi-shen-9656502b5" target="_blank" rel="noopener">LinkedIn</a>
        </p>`,
    },
  ];
})();
