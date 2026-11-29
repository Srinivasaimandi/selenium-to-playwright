/* Renders the sidebar, topic pages and side-by-side comparisons from window.TOPICS. */
(function () {
  'use strict';

  const TOPICS = window.TOPICS || [];
  const LIVE = TOPICS.filter(t => !t.soon);
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const hl = window.highlight;

  const nav = $('#nav');
  const main = $('#content');
  const meter = $('#meter');
  const filter = $('#filter');
  const copyStore = [];

  const clean = code => (code || '').replace(/^\s*\n/, '').replace(/\s+$/, '');
  const strip = html => (html || '').replace(/<[^>]+>/g, ' ');
  const pad = n => String(n).padStart(2, '0');
  const SITE = 'Selenium → Playwright';
  const Practice = window.Practice;
  const EXERCISES = Practice ? Practice.exercises : [];
  const REPO = 'https://github.com/Srinivasaimandi/selenium-to-playwright';

  const GROUP_NOTES = {
    'Getting Started': 'Install, write a first test, configure browsers.',
    'Core Concepts': 'The daily vocabulary: locators, actions, waits, assertions.',
    'Test Design': 'Structure a suite that stays readable as it grows.',
    'Beyond Selenium': 'Things Playwright does that WebDriver cannot.',
    'Tooling': 'Editor, recorder, UI mode, traces, debugger and the command line.',
    'Configuration': 'playwright.config.ts, projects, timeouts and starting your app.',
    'Visual & Accessibility': 'Screenshot tests, axe scans and ARIA snapshots.',
    'Advanced Browser Control': 'Several users, network control, events and page scripts, faked browser APIs.',
    'Running at Scale': 'Parallelism, reports and CI pipelines.',
    'Strategy & Ecosystem': 'Habits to drop, Java or TypeScript, Selenium Grid, scripts, and AI agents.',
    'Reference': 'Keep these open while you migrate.',
  };

  function groupsOf(list) {
    const groups = [];
    for (const t of list) {
      let g = groups.find(x => x.name === t.group);
      if (!g) groups.push((g = { name: t.group, items: [] }));
      g.items.push(t);
    }
    return groups;
  }

  /* ---------------- Visited topics (saved in this browser) ---------------- */

  const VISITED_KEY = 'stp-visited';
  const visited = new Set(JSON.parse(localStorage.getItem(VISITED_KEY) || '[]'));
  function markVisited(id) {
    if (!id || visited.has(id)) return;
    visited.add(id);
    localStorage.setItem(VISITED_KEY, JSON.stringify([...visited]));
  }

  function renderMeter() {
    const done = LIVE.filter(t => visited.has(t.id)).length;
    const pct = Math.round((done / LIVE.length) * 100);
    meter.innerHTML = `
      <div class="meter-row"><span>Your progress</span><span><b>${done}</b> / ${LIVE.length} topics</span></div>
      <div class="meter-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Topics read"><i style="width:${pct}%"></i></div>`;
  }

  /* ---------------- Sidebar ---------------- */

  function renderNav() {
    nav.innerHTML =
      `<a class="nav-item nav-home" href="#/" data-id="" data-search="overview home start"><span class="nav-num">◇</span><span class="nav-label">Overview</span></a>` +
      (EXERCISES.length
        ? `<a class="nav-item nav-practice" href="#/practice" data-id="practice" data-search="practice exercises editor code write try ${EXERCISES.map(e => e.title).join(' ').toLowerCase().replace(/"/g, '')}"><span class="nav-num">✎</span><span class="nav-label">Practice</span><em class="badge" id="practice-badge"></em></a>`
        : '') +
      groupsOf(TOPICS).map(g => `
        <div class="nav-group">
          <div class="nav-title">${g.name}<span>${g.items.filter(t => !t.soon).length}</span></div>
          ${g.items.map(t => {
            if (t.soon) return `<span class="nav-item soon" data-search="${t.title.toLowerCase()}"><span class="nav-num"></span><span class="nav-label">${t.title}</span><em>soon</em></span>`;
            const search = [t.title, t.keywords, ...t.sections.map(s => s.title)].join(' ').toLowerCase();
            return `<a class="nav-item" href="#/${t.id}" data-id="${t.id}" data-search="${search.replace(/"/g, '&quot;')}">
                <span class="nav-num">${pad(LIVE.indexOf(t) + 1)}</span><span class="nav-label">${t.title}</span></a>`;
          }).join('')}
        </div>`).join('') +
      `<div class="nav-empty" hidden>No topics match. Try “wait”, “iframe” or “mock”.</div>`;
  }

  function syncNav(id) {
    $$('.nav-item', nav).forEach(a => {
      a.classList.toggle('active', a.dataset.id === id);
      a.classList.toggle('visited', !!a.dataset.id && visited.has(a.dataset.id));
      if (a.dataset.id === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    const active = $('.nav-item.active', nav);
    // scroll only the sidebar itself: scrollIntoView would also shift the page towards the off-canvas drawer on mobile
    const side = nav.parentElement;
    if (active && !filter.value) {
      const top = active.offsetTop;
      if (top < side.scrollTop || top + active.offsetHeight > side.scrollTop + side.clientHeight) {
        side.scrollTop = top - side.clientHeight / 2;
      }
    }
    renderMeter();
    const badge = $('#practice-badge');
    if (badge) {
      const done = Practice.solved();
      badge.textContent = `${EXERCISES.filter(e => done.has(e.id)).length}/${EXERCISES.length}`;
    }
  }

  function applyFilter() {
    const q = filter.value.trim().toLowerCase();
    $$('.nav-item', nav).forEach(a => { a.hidden = !!q && !a.dataset.search.includes(q); });
    $$('.nav-group', nav).forEach(g => { g.hidden = !$$('.nav-item', g).some(a => !a.hidden); });
    $('.nav-empty', nav).hidden = !q || $$('.nav-item', nav).some(a => !a.hidden);
  }
  filter.addEventListener('input', applyFilter);
  filter.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const first = $$('a.nav-item', nav).find(a => !a.hidden && a.dataset.id);
      if (first) { location.hash = first.getAttribute('href'); filter.blur(); }
    }
    if (e.key === 'Escape') { filter.value = ''; applyFilter(); filter.blur(); }
  });

  /* ---------------- Building blocks ---------------- */

  const ICON_COPY = '<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" fill="none" stroke="currentColor" stroke-width="2"/></svg>';

  function cell(code, lang, side, placeholder) {
    const c = clean(code);
    if (!c) {
      const text = placeholder || (side === 'pw' ? 'Not needed in Playwright' : 'No direct Selenium equivalent');
      return `<div class="cell ${side} empty"><span>${text}</span></div>`;
    }
    return `<pre class="cell ${side}"><code>${hl(c, lang)}</code></pre>`;
  }

  // opts.label / opts.sub override the pane title, e.g. { label: 'Playwright', sub: 'Java' } for a Java-API example
  function paneHead(side, opts) {
    const [defName, defLang] = side === 'sel' ? ['Selenium', 'Java'] : ['Playwright', 'TypeScript'];
    const name = opts.label || defName;
    const lang = opts.sub || defLang;
    const file = opts.file;
    return `<div class="pane-head ${side}">
      <span class="tool"><i class="dot dot-${side}"></i>${name} <small>${lang}</small></span>
      ${file ? `<span class="file">${file}</span>` : ''}
      ${opts.lang === 'text' ? '' : `<button class="copy" data-side="${side}" title="Copy all ${name} code">${ICON_COPY}<span>Copy</span></button>`}
    </div>`;
  }

  function renderCompare(cmp) {
    const sel = Object.assign({ lang: 'java' }, cmp.sel);
    const pw = Object.assign({ lang: 'ts' }, cmp.pw);
    const id = copyStore.push({
      sel: cmp.segs.map(s => clean(s[0])).filter(Boolean).join('\n'),
      pw: cmp.segs.map(s => clean(s[1])).filter(Boolean).join('\n'),
    }) - 1;
    return `
      <div class="compare" data-copy="${id}">
        <div class="compare-head">
          ${paneHead('sel', sel)}
          ${paneHead('pw', pw)}
        </div>
        ${cmp.segs.map(([s, p, placeholder]) =>
          `<div class="seg">${cell(s, sel.lang, 'sel', placeholder)}${cell(p, pw.lang, 'pw', placeholder)}</div>`
        ).join('')}
      </div>`;
  }

  const CALLOUT = {
    diff: { label: 'Key difference', icon: '⇄' },
    tip: { label: 'Tip', icon: '✦' },
    warn: { label: 'Watch out', icon: '!' },
    pw: { label: 'Playwright-only', icon: '★' },
  };

  function renderCallout(c) {
    const kind = CALLOUT[c.type] || CALLOUT.tip;
    return `<aside class="callout ${c.type || 'tip'}">
      <span class="callout-icon" aria-hidden="true">${kind.icon}</span>
      <div class="callout-title">${c.title || kind.label}</div>
      <div class="callout-body">${c.body}</div>
    </aside>`;
  }

  function renderTable(rows) {
    return `<div class="table-wrap"><table class="cheat">
      <thead><tr><th>Task</th><th class="sel">Selenium · Java</th><th class="pw">Playwright · TypeScript</th></tr></thead>
      <tbody>${rows.map(r => typeof r === 'string'
        ? `<tr class="group"><td colspan="3">${r}</td></tr>`
        : `<tr><td>${r[0]}</td><td class="sel"><code>${hl(r[1], 'java')}</code></td><td class="pw"><code>${hl(r[2], 'ts')}</code></td></tr>`
      ).join('')}</tbody>
    </table></div>`;
  }

  function renderSection(t, s) {
    return `
      <section id="${t.id}--${s.id}">
        <h2><a class="anchor" href="#/${t.id}/${s.id}" aria-label="Link to section">#</a>${s.title}</h2>
        ${s.body ? `<div class="prose">${s.body}</div>` : ''}
        ${s.compare ? renderCompare(s.compare) : ''}
        ${s.table ? renderTable(s.table) : ''}
        ${[].concat(s.callout || []).map(renderCallout).join('')}
      </section>`;
  }

  /* ---------------- Pages ---------------- */

  function readingMinutes(t) {
    let words = strip(t.intro).split(/\s+/).length;
    let lines = 0;
    for (const s of t.sections) {
      words += strip(s.body).split(/\s+/).length;
      [].concat(s.callout || []).forEach(c => { words += strip(c.body).split(/\s+/).length; });
      if (s.compare) s.compare.segs.forEach(seg => { lines += clean(seg[0]).split('\n').length + clean(seg[1]).split('\n').length; });
      if (s.table) lines += s.table.length * 2;
    }
    return Math.max(2, Math.round(words / 200 + lines / 25));
  }

  function renderTopic(t) {
    copyStore.length = 0;
    const i = LIVE.indexOf(t);
    const prev = LIVE[i - 1];
    const next = LIVE[i + 1];
    const examples = t.sections.filter(s => s.compare).length;
    const multi = t.sections.length > 1;
    const toc = multi
      ? `<nav class="toc" aria-label="On this page"><span>On this page</span>${t.sections.map(s => `<a href="#/${t.id}/${s.id}">${s.title}</a>`).join('')}</nav>`
      : '';
    const rail = multi
      ? `<aside class="rail"><div class="rail-inner">
          <div class="rail-title">On this page</div>
          ${t.sections.map(s => `<a href="#/${t.id}/${s.id}" data-sec="${t.id}--${s.id}">${s.title}</a>`).join('')}
          <div class="rail-foot">Use <kbd>←</kbd> <kbd>→</kbd> to move between topics<br><a href="#/cheat-sheet">Open the cheat sheet</a></div>
        </div></aside>`
      : '';
    main.innerHTML = `
      <div class="page${multi ? ' with-rail' : ''}">
        <article class="topic">
          <div class="eyebrow">${t.group}<span class="count">${pad(i + 1)} / ${pad(LIVE.length)}</span></div>
          <h1>${t.title}</h1>
          <p class="lead">${t.intro}</p>
          <div class="meta">
            <span><b>${readingMinutes(t)} min</b> read</span>
            <span><b>${t.sections.length}</b> section${t.sections.length > 1 ? 's' : ''}</span>
            ${examples ? `<span><b>${examples}</b> side-by-side example${examples > 1 ? 's' : ''}</span>` : ''}
          </div>
          ${toc}
          ${t.sections.map(s => renderSection(t, s)).join('')}
          ${renderPracticeLinks(t)}
          <footer class="pager">
            ${prev ? `<a class="prev" href="#/${prev.id}"><small>← Previous</small>${prev.title}</a>` : '<span></span>'}
            ${next ? `<a class="next" href="#/${next.id}"><small>Next →</small>${next.title}</a>` : '<span></span>'}
          </footer>
        </article>
        ${rail}
      </div>`;
    watchSections();
  }

  const escHtml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

  function renderPracticeLinks(t) {
    const list = EXERCISES.filter(e => e.topic === t.id);
    if (!list.length) return '';
    const done = Practice.solved();
    return `<aside class="practice-cta">
      <div><div class="kicker">// try it yourself</div><strong>Practise this in the editor</strong>
        <p>Translate a Selenium snippet into Playwright, with type checking and instant feedback.</p></div>
      <div class="practice-links">${list.map(e =>
        `<a href="#/practice/${e.id}"${done.has(e.id) ? ' class="done"' : ''}>${escHtml(e.title)}<span>${done.has(e.id) ? 'Solved ✓' : 'Start →'}</span></a>`).join('')}</div>
    </aside>`;
  }

  function renderHome() {
    copyStore.length = 0;
    const demo = renderCompare({
      sel: { file: 'LoginTest.java' },
      pw: { file: 'login.spec.ts' },
      segs: [
        [`driver.get("https://example.com/login");`, `await page.goto('https://example.com/login');`],
        [`driver.findElement(By.id("email")).sendKeys("tom@example.com");`, `await page.getByLabel('Email').fill('tom@example.com');`],
        [`driver.findElement(By.id("login")).click();`, `await page.getByRole('button', { name: 'Log in' }).click();`],
        [`new WebDriverWait(driver, Duration.ofSeconds(10))
    .until(ExpectedConditions.urlContains("/dashboard"));`, ''],
        [`WebElement heading = driver.findElement(By.tagName("h1"));
Assert.assertEquals(heading.getText(), "Welcome");`,
         `await expect(page.getByRole('heading', { level: 1 })).toHaveText('Welcome');`],
      ],
    });

    const sections = LIVE.reduce((n, t) => n + t.sections.length, 0);
    const examples = LIVE.reduce((n, t) => n + t.sections.filter(s => s.compare).length, 0);
    const pairs = LIVE.reduce((n, t) => n + t.sections.reduce((m, s) =>
      m + (s.compare ? s.compare.segs.length : 0) + (s.table ? s.table.filter(r => typeof r !== 'string').length : 0), 0), 0);
    const resume = LIVE.find(t => !visited.has(t.id));
    const started = visited.size > 0 && resume;

    main.innerHTML = `
      <div class="page home">
        <header class="hero">
          <span class="pill"><span class="dots"><i class="dot dot-sel"></i><i class="dot dot-pw"></i></span>A field guide for Selenium Java engineers</span>
          <h1>Learn <em class="t-pw">Playwright</em> through the <em class="t-sel">Selenium</em> you already know.</h1>
          <p class="lead">Every topic puts <strong class="t-sel">Selenium</strong> on the left and
            <strong class="t-pw">Playwright</strong> on the right. Lines that do the same job sit on the same
            row, so you can read across instead of translating in your head.</p>
          <div class="cta">
            ${started
              ? `<a class="btn btn-primary" href="#/${resume.id}">Continue: ${resume.title} <span class="arrow">→</span></a>`
              : `<a class="btn btn-primary" href="#/${LIVE[0].id}">Start with ${LIVE[0].title} <span class="arrow">→</span></a>`}
            ${EXERCISES.length ? `<a class="btn" href="#/practice">Practise in the editor</a>` : ''}
            <a class="btn" href="#/cheat-sheet">Open the cheat sheet</a>
          </div>
          <div class="stats">
            <div class="stat"><b>${LIVE.length}</b><span>topics</span></div>
            <div class="stat"><b>${sections}</b><span>sections</span></div>
            <div class="stat"><b>${examples}</b><span>side-by-side examples</span></div>
            <div class="stat"><b>${pairs}</b><span>paired lines &amp; mappings</span></div>
          </div>
        </header>

        <div class="block-head">
          <div><div class="kicker">// the same test, twice</div><h2>Read across, not down</h2></div>
          <p>Hover a row to see the pair. Empty cells mean a step simply isn’t needed.</p>
        </div>
        ${demo}

        <div class="block-head">
          <div><div class="kicker">// before you start</div><h2>Five mindset shifts</h2></div>
          <p>Most migration pain comes from carrying one of these over.</p>
        </div>
        <ol class="shifts">
          <li><strong>Locators, not elements.</strong> A locator is a recipe that is re-resolved every time you use it, so stale elements disappear.</li>
          <li><strong>Auto-waiting.</strong> Every action waits for the element to be visible, stable and enabled. Delete your <code>WebDriverWait</code>s.</li>
          <li><strong>Web-first assertions.</strong> <code>await expect(locator)…</code> retries until it passes, so the wait and the check are one line.</li>
          <li><strong>Contexts, not drivers.</strong> Each test gets a fresh browser context in milliseconds. Isolation and parallelism are the default.</li>
          <li><strong><code>await</code> everything.</strong> Actions and assertions return Promises; a missing <code>await</code> is the classic beginner bug.</li>
        </ol>

        ${EXERCISES.length ? `
        <div class="block-head">
          <div><div class="kicker">// hands on</div><h2>Practise in the editor</h2></div>
          <p>${EXERCISES.length} exercises with instant checks. Nothing to install.</p>
        </div>
        <a class="practice-banner" href="#/practice">
          <span class="pb-text"><strong>Translate it yourself.</strong> Read a Selenium snippet, write the Playwright version
            in an editor that knows the Playwright API, and get instant checks for type errors, missing <code>await</code>s and
            the right idioms.</span>
          <span class="pb-steps">${EXERCISES.slice(0, 4).map((e, k) => `<span><i>${pad(k + 1)}</i>${escHtml(e.title)}</span>`).join('')}<span class="more">+ ${EXERCISES.length - 4} more →</span></span>
        </a>` : ''}

        <div class="block-head">
          <div><div class="kicker">// the curriculum</div><h2>Every topic</h2></div>
          <p>${visited.size ? `You’ve opened ${LIVE.filter(t => visited.has(t.id)).length} of ${LIVE.length}. Ticks show which.` : 'Read in order, or jump to what you need today.'}</p>
        </div>
        <div class="curriculum">
          ${groupsOf(LIVE).map((g, gi) => `
            <div class="cur-group">
              <div class="cur-head">
                <div class="kicker">Part ${pad(gi + 1)}</div>
                <h3>${g.name}</h3>
                <p>${GROUP_NOTES[g.name] || ''}</p>
              </div>
              <div class="cards">
                ${g.items.map(t => `
                  <a class="card${visited.has(t.id) ? ' visited' : ''}" href="#/${t.id}">
                    <strong>${t.title}</strong>
                    <span class="card-sum">${t.summary || ''}</span>
                    <span class="card-foot"><span>${pad(LIVE.indexOf(t) + 1)} · ${t.sections.length} section${t.sections.length > 1 ? 's' : ''}</span><span class="go">Read →</span></span>
                  </a>`).join('')}
              </div>
            </div>`).join('')}
        </div>

        <footer class="site-foot">
          <span>Made by <a href="https://srinivasaimandi.github.io/">~/srinivasaimandi</a></span>
          <span><a href="${REPO}">Source on GitHub</a> · Progress and checklist ticks are saved in this browser only.</span>
        </footer>
      </div>`;
    watchSections();
  }

  /* ---------------- Scroll: reading progress + contents rail ---------------- */

  const progress = $('#progress');
  let sectionEls = [];
  let railLinks = [];

  function watchSections() {
    sectionEls = $$('section', main);
    railLinks = $$('.rail a[data-sec]', main);
    onScroll();
  }

  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.setProperty('--read', max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0);
    if (!railLinks.length) return;
    const line = 140;
    let current = sectionEls[0];
    for (const s of sectionEls) if (s.getBoundingClientRect().top <= line) current = s;
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = sectionEls[sectionEls.length - 1];
    railLinks.forEach(a => a.classList.toggle('on', current && a.dataset.sec === current.id));
  }
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; onScroll(); });
  }, { passive: true });
  addEventListener('resize', onScroll);

  /* ---------------- Router ---------------- */

  function route() {
    const [, id = '', sec] = location.hash.split('/');
    if (Practice) Practice.leave();
    if (id === 'practice' && Practice) {
      const ex = sec && EXERCISES.find(e => e.id === sec);
      if (ex) Practice.renderExercise(main, ex, { onSolved: () => syncNav('practice') });
      else Practice.renderList(main);
      syncNav('practice');
      document.title = ex ? `${ex.title} · Practice · ${SITE}` : `Practice · ${SITE}`;
      document.body.classList.remove('nav-open');
      window.scrollTo(0, 0);
      watchSections();
      return;
    }
    const topic = LIVE.find(t => t.id === id);
    if (topic) markVisited(topic.id);
    if (topic) renderTopic(topic); else renderHome();
    $$('input[data-check]', main).forEach(cb => { cb.checked = localStorage.getItem('check:' + cb.dataset.check) === '1'; });
    syncNav(topic ? topic.id : '');
    document.title = topic ? `${topic.title} · ${SITE}` : SITE;
    document.body.classList.remove('nav-open');
    const target = sec && document.getElementById(`${id}--${sec}`);
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
    onScroll();
  }

  /* ---------------- Interactions ---------------- */

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    return Promise.resolve();
  }

  main.addEventListener('click', e => {
    const btn = e.target.closest('.copy');
    if (!btn) return;
    const entry = copyStore[btn.closest('.compare').dataset.copy];
    copyText(entry[btn.dataset.side]).then(() => {
      const label = $('span', btn);
      btn.classList.add('done');
      label.textContent = 'Copied';
      setTimeout(() => { btn.classList.remove('done'); label.textContent = 'Copy'; }, 1400);
    });
  });

  main.addEventListener('change', e => {
    const cb = e.target.closest('input[data-check]');
    if (cb) localStorage.setItem('check:' + cb.dataset.check, cb.checked ? '1' : '0');
  });

  $('#menu-btn').addEventListener('click', () => document.body.classList.toggle('nav-open'));
  $('#scrim').addEventListener('click', () => document.body.classList.remove('nav-open'));

  $('#theme-btn').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('stp-theme', next);
  });

  function setSide(side) {
    document.body.dataset.side = side;
    $$('.side-toggle button').forEach(x => {
      const on = x.dataset.side === side;
      x.classList.toggle('on', on);
      x.setAttribute('aria-pressed', on);
    });
    localStorage.setItem('stp-side', side);
    onScroll();
  }
  $$('.side-toggle button').forEach(b => b.addEventListener('click', () => setSide(b.dataset.side)));
  setSide(localStorage.getItem('stp-side') || 'both');

  document.addEventListener('keydown', e => {
    if (e.target.matches('input, textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === '/') {
      e.preventDefault();
      if (innerWidth <= 900) document.body.classList.add('nav-open');
      filter.focus();
      filter.select();
    }
    if (e.key === 'ArrowRight') $('.pager .next')?.click();
    if (e.key === 'ArrowLeft') $('.pager .prev')?.click();
  });

  renderNav();
  window.addEventListener('hashchange', route);
  route();
})();
