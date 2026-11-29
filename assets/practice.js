/* Practice mode: a type-checked TypeScript editor (Monaco + Playwright's own type definitions) and
 * exercises graded by static checks. Nothing is executed: the grading is
 *   1. TypeScript diagnostics from the real Playwright types,
 *   2. a small linter that flags un-awaited actions and web-first assertions,
 *   3. the exercise's own pattern checks (content/exercises.js).
 * Monaco and the type files load from jsDelivr, pinned, and only when a practice page is opened.
 * If they cannot load, the page falls back to a plain textarea and skips the type check.
 */
(function () {
  'use strict';

  const MONACO = 'https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min';
  const PW_VERSION = '1.65.1';
  const AXE_VERSION = '4.14.1';
  const CDN = 'https://cdn.jsdelivr.net/npm';
  // Fetched type files, mapped to where TypeScript's node module resolution expects them.
  // playwright-core's protocol.d.ts (800 KB of CDP types) is skipped: its imports just resolve to `any`.
  const TYPE_FILES = [
    [`${CDN}/playwright-core@${PW_VERSION}/types/types.d.ts`, 'file:///node_modules/playwright-core/types/types.d.ts'],
    [`${CDN}/playwright-core@${PW_VERSION}/types/structs.d.ts`, 'file:///node_modules/playwright-core/types/structs.d.ts'],
    [`${CDN}/playwright@${PW_VERSION}/types/test.d.ts`, 'file:///node_modules/playwright/types/test.d.ts'],
    // for the accessibility exercise: @axe-core/playwright and the axe-core types it imports (about 21 KB)
    [`${CDN}/@axe-core/playwright@${AXE_VERSION}/dist/index.d.ts`, 'file:///node_modules/@axe-core/playwright/index.d.ts'],
    [`${CDN}/axe-core@${AXE_VERSION}/axe.d.ts`, 'file:///node_modules/axe-core/index.d.ts'],
  ];
  const TYPE_STUBS = {
    'file:///node_modules/playwright-core/index.d.ts': `export * from './types/types';`,
    'file:///node_modules/playwright/test.d.ts': `export * from './types/test';\nexport { default } from './types/test';`,
    'file:///node_modules/@playwright/test/index.d.ts': `export * from 'playwright/test';\nexport { default } from 'playwright/test';`,
    'file:///node_modules/playwright/index.d.ts': `export * from 'playwright-core';`,   // the library, for script exercises
    // the one Node global that config files commonly use (there are no @types/node here)
    'file:///globals.d.ts': `declare var process: { env: Record<string, string | undefined> };`,
  };

  /* ================================================================== */
  /* Static analysis (pure functions, no DOM)                           */
  /* ================================================================== */

  const isWord = ch => !!ch && /[\w$]/.test(ch);

  /* One pass over the source. Produces:
   *   compact: comments gone, strings in single quotes, whitespace only between two word characters
   *   masked:  same length as the input, comments blanked and string/regex contents replaced by "x",
   *            so brackets and dots inside them can't confuse the linter */
  function scan(code) {
    let compact = '';
    let masked = '';
    let pendingSpace = false;
    let lastSig = '';      // last significant character, to tell a regex literal from a division
    let i = 0;
    const n = code.length;

    const emit = text => {
      if (pendingSpace && isWord(compact[compact.length - 1]) && isWord(text[0])) compact += ' ';
      pendingSpace = false;
      compact += text;
    };
    const regexAllowed = () => !lastSig || /[(,=:[!&|?{};+\-*%<>~^]/.test(lastSig) ||
      /\b(return|typeof|case|do|else|in|of|await|yield)$/.test(compact.trimEnd());

    while (i < n) {
      const ch = code[i];
      const next = code[i + 1];

      if (ch === '/' && next === '/') {                       // line comment
        const end = code.indexOf('\n', i);
        const stop = end === -1 ? n : end;
        masked += ' '.repeat(stop - i);
        i = stop;
        pendingSpace = true;
        continue;
      }
      if (ch === '/' && next === '*') {                       // block comment
        const end = code.indexOf('*/', i + 2);
        const stop = end === -1 ? n : end + 2;
        masked += code.slice(i, stop).replace(/[^\n]/g, ' ');
        i = stop;
        pendingSpace = true;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === '`') {           // string
        let j = i + 1;
        while (j < n && code[j] !== ch) {
          if (code[j] === '\\') j++;
          else if (ch !== '`' && code[j] === '\n') break;
          j++;
        }
        const body = code.slice(i + 1, j);
        emit(`'${body}'`);
        masked += ch + body.replace(/[^\n]/g, 'x') + (j < n ? ch : '');
        i = Math.min(j + 1, n);
        lastSig = "'";
        continue;
      }
      if (ch === '/' && regexAllowed()) {                      // regex literal
        let j = i + 1;
        let inClass = false;
        while (j < n && code[j] !== '\n') {
          if (code[j] === '\\') { j += 2; continue; }
          if (code[j] === '[') inClass = true;
          else if (code[j] === ']') inClass = false;
          else if (code[j] === '/' && !inClass) break;
          j++;
        }
        if (code[j] === '/') {
          j++;
          while (j < n && /[a-z]/i.test(code[j])) j++;
          const lit = code.slice(i, j);
          emit(lit);
          masked += '/' + 'x'.repeat(lit.length - 1);
          i = j;
          lastSig = '/';
          continue;
        }
      }
      if (/\s/.test(ch)) {
        masked += ch;
        pendingSpace = true;
        i++;
        continue;
      }
      emit(ch);
      masked += ch;
      lastSig = ch;
      i++;
    }
    compact = compact.replace(/,(?=[)\]}])/g, '');            // trailing commas
    return { compact, masked };
  }

  const normalize = code => scan(code).compact;

  // Methods that return a Promise and must be awaited (Page, Locator, Frame, Route, Dialog, BrowserContext…)
  const ASYNC = new Set(`
    click dblclick tap fill clear press pressSequentially type check uncheck setChecked selectOption selectText
    hover focus blur dragTo setInputFiles scrollIntoViewIfNeeded dispatchEvent highlight
    goto reload goBack goForward waitForURL waitForLoadState waitForTimeout waitForEvent waitForResponse
    waitForRequest waitForSelector waitForFunction waitFor
    textContent innerText innerHTML inputValue getAttribute isVisible isHidden isChecked isEnabled isDisabled
    isEditable count allTextContents allInnerTexts all boundingBox screenshot evaluate evaluateAll evaluateHandle
    title content setContent setViewportSize bringToFront close newPage newContext addCookies clearCookies cookies
    storageState addInitScript exposeFunction route unroute fulfill abort fallback accept dismiss
    analyze routeWebSocket routeFromHAR step attach addLocatorHandler
    `.trim().split(/\s+/));
  const MATCHER = /^(toHave[A-Z]\w*|toContainText|toBe(Visible|Hidden|Checked|Enabled|Disabled|Editable|Empty|Focused|Attached|InViewport|OK)|toPass|toMatchAriaSnapshot)$/;
  const OK_KEYWORDS = new Set(['await', 'return', 'yield', 'void']);

  // Find chains like `page.getByRole('button').click()` that are used as bare statements without `await`.
  function findMissingAwaits(code) {
    const m = scan(code).masked;
    const issues = [];
    const re = /\.\s*([A-Za-z_$][\w$]*)\s*\(/g;
    let hit;
    while ((hit = re.exec(m))) {
      const name = hit[1];
      if (!ASYNC.has(name) && !MATCHER.test(name)) continue;
      // `.continue()` / `.close()` etc. on a route or dialog inside a callback arrow are still promises,
      // so they are treated like any other call.
      let left = hit.index;          // leftmost character of the chain so far
      let j = left - 1;
      for (;;) {
        let k = j;
        while (k >= 0 && /\s/.test(m[k])) k--;
        if (k < j && m[left] !== '.') break;                  // whitespace ends the chain unless the next line starts with "."
        j = k;
        if (j < 0) break;
        const c = m[j];
        if (c === ')' || c === ']') {
          const open = c === ')' ? '(' : '[';
          let depth = 0;
          let p = j;
          for (; p >= 0; p--) {
            if (m[p] === c) depth++;
            else if (m[p] === open && --depth === 0) break;
          }
          if (p < 0) break;
          left = p;
          j = p - 1;
        } else if (isWord(c)) {
          let p = j;
          while (p >= 0 && isWord(m[p])) p--;
          const word = m.slice(p + 1, j + 1);
          if (OK_KEYWORDS.has(word)) break;           // `new` stays part of the chain: await new X().analyze()
          left = p + 1;
          j = p;
        } else if (c === '.' || (c === '?' && m[j + 1] === '.') || c === '!') {
          left = j;
          j--;
        } else break;
      }
      // what comes before the chain?
      let p = left - 1;
      while (p >= 0 && /\s/.test(m[p])) p--;
      if (p >= 0 && m.slice(p - 2, p + 1) === 'new' && !isWord(m[p - 3])) {   // new X(…).call(): look past the "new"
        left = p - 2;
        p -= 3;
        while (p >= 0 && /\s/.test(m[p])) p--;
      }
      let floating;
      if (p < 0) floating = true;
      else if (isWord(m[p])) {
        let q = p;
        while (q >= 0 && isWord(m[q])) q--;
        floating = !OK_KEYWORDS.has(m.slice(q + 1, p + 1));
      } else floating = /[;{})]/.test(m[p]);
      if (floating) issues.push({ index: left, end: hit.index + hit[0].length - 1, name });
    }
    // one report per statement: drop calls nested inside an already-reported chain
    return issues.filter((x, i) => !issues.some((y, j) => j !== i && y.index === x.index && y.end > x.end));
  }

  function lineCol(code, index) {
    const before = code.slice(0, index).split('\n');
    return { line: before.length, col: before[before.length - 1].length + 1 };
  }

  function runChecks(ex, code) {
    const compact = normalize(code);
    return ex.checks.map(c => {
      let ok;
      try {
        ok = c.test ? !!c.test(compact) : c.re.test(compact);
      } catch (e) {
        ok = false;
      }
      if (c.re) c.re.lastIndex = 0;
      return { label: c.label, pass: c.absent ? !ok : ok };
    });
  }

  /* ================================================================== */
  /* Editor: Monaco with Playwright types, or a textarea fallback       */
  /* ================================================================== */

  let monacoPromise = null;
  let typesPromise = null;

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = () => reject(new Error('Could not load ' + src));
      document.head.appendChild(s);
    });
  }

  function withTimeout(promise, ms) {
    return Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))]);
  }

  function loadMonaco() {
    if (monacoPromise) return monacoPromise;
    monacoPromise = withTimeout((async () => {
      // Workers can't be loaded cross-origin directly; a data: URL bootstraps them from the CDN.
      window.MonacoEnvironment = {
        getWorkerUrl: () => 'data:text/javascript;charset=utf-8,' + encodeURIComponent(
          `self.MonacoEnvironment = { baseUrl: '${MONACO}/' };importScripts('${MONACO}/vs/base/worker/workerMain.js');`),
      };
      await loadScript(`${MONACO}/vs/loader.js`);
      window.require.config({ paths: { vs: `${MONACO}/vs` } });
      const monaco = await new Promise((resolve, reject) => window.require(['vs/editor/editor.main'], () => resolve(window.monaco), reject));
      setupMonaco(monaco);
      return monaco;
    })(), 20000);
    monacoPromise.catch(() => { monacoPromise = null; });
    return monacoPromise;
  }

  function setupMonaco(monaco) {
    const ts = monaco.languages.typescript;
    ts.typescriptDefaults.setCompilerOptions({
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.NodeJs,
      strict: true,
      noEmit: true,
      esModuleInterop: true,
      skipLibCheck: true,
      allowNonTsExtensions: true,
      types: [],
    });
    ts.typescriptDefaults.setEagerModelSync(true);
    Object.entries(TYPE_STUBS).forEach(([path, src]) => ts.typescriptDefaults.addExtraLib(src, path));

    const rules = [
      { token: 'keyword', foreground: 'ff8f8f' },
      { token: 'string', foreground: 'a6e3a1' },
      { token: 'string.escape', foreground: '94e2d5' },
      { token: 'regexp', foreground: '94e2d5' },
      { token: 'comment', foreground: '7d776c', fontStyle: 'italic' },
      { token: 'number', foreground: 'f9c97a' },
      { token: 'type.identifier', foreground: 'f5a97f' },
      { token: 'identifier', foreground: 'ebe6dc' },
      { token: 'delimiter', foreground: 'b8b1a4' },
    ];
    const colors = bg => ({
      'editor.background': bg,
      'focusBorder': '#4ade8040',
      'editor.foreground': '#ebe6dc',
      'editorGutter.background': bg,
      'editor.lineHighlightBackground': '#ffffff08',
      'editor.lineHighlightBorder': '#00000000',
      'editorLineNumber.foreground': '#57524a',
      'editorLineNumber.activeForeground': '#a8a195',
      'editorCursor.foreground': '#4ade80',
      'editor.selectionBackground': '#4ade8030',
      'editor.inactiveSelectionBackground': '#4ade8018',
      'editorIndentGuide.background1': '#2c2a25',
      'editorIndentGuide.activeBackground1': '#3c3932',
      'editorWidget.background': '#24221e',
      'editorWidget.border': '#3c3932',
      'editorSuggestWidget.background': '#24221e',
      'editorSuggestWidget.border': '#3c3932',
      'editorSuggestWidget.selectedBackground': '#34312b',
      'editorHoverWidget.background': '#24221e',
      'editorHoverWidget.border': '#3c3932',
      'editorWarning.foreground': '#f9c97a',
      'editorError.foreground': '#ff8f8f',
      'editorBracketHighlight.foreground1': '#b8b1a4',
      'editorBracketHighlight.foreground2': '#b8b1a4',
      'editorBracketHighlight.foreground3': '#b8b1a4',
      'editorBracketHighlight.foreground4': '#b8b1a4',
      'editorBracketHighlight.foreground5': '#b8b1a4',
      'editorBracketHighlight.foreground6': '#b8b1a4',
      'editorBracketMatch.background': '#4ade8022',
      'editorBracketMatch.border': '#4ade8055',
      'scrollbarSlider.background': '#ffffff14',
      'scrollbarSlider.hoverBackground': '#ffffff22',
    });
    monaco.editor.defineTheme('stp-light', { base: 'vs-dark', inherit: true, rules, colors: colors('#1c1a17') });
    monaco.editor.defineTheme('stp-dark', { base: 'vs-dark', inherit: true, rules, colors: colors('#0e0d0c') });
  }

  function loadTypes(monaco) {
    if (typesPromise) return typesPromise;
    typesPromise = Promise.all(TYPE_FILES.map(async ([url, path]) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`${res.status} for ${url}`);
      monaco.languages.typescript.typescriptDefaults.addExtraLib(await res.text(), path);
    }));
    typesPromise.catch(() => { typesPromise = null; });
    return typesPromise;
  }

  const monacoTheme = () => document.documentElement.dataset.theme === 'dark' ? 'stp-dark' : 'stp-light';

  async function createMonacoEditor(host, { id, file, value, onChange, onRun }) {
    const monaco = await loadMonaco();
    const types = loadTypes(monaco);
    if (document.fonts) await withTimeout(document.fonts.load('13px "JetBrains Mono"'), 3000).catch(() => {});

    const uri = monaco.Uri.parse(`file:///exercises/${id}/${file}`);
    monaco.editor.getModel(uri)?.dispose();
    const model = monaco.editor.createModel(value, 'typescript', uri);
    host.innerHTML = '';
    const editor = monaco.editor.create(host, {
      model,
      theme: monacoTheme(),
      fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
      fontSize: 13.5,
      lineHeight: 22,
      fontLigatures: false,
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      automaticLayout: true,
      padding: { top: 16, bottom: 16 },
      tabSize: 2,
      wordWrap: 'on',
      folding: false,
      glyphMargin: false,
      lineNumbersMinChars: 3,
      overviewRulerLanes: 0,
      hideCursorInOverviewRuler: true,
      renderLineHighlight: 'line',
      fixedOverflowWidgets: true,
      stickyScroll: { enabled: false },
      bracketPairColorization: { enabled: false },
      matchBrackets: 'near',
      guides: { indentation: false },
      suggest: { showWords: false },
      scrollbar: { alwaysConsumeMouseWheel: false, verticalScrollbarSize: 10, horizontalScrollbarSize: 10 },
    });
    const fit = () => {
      host.style.height = Math.min(Math.max(editor.getContentHeight(), 340), 680) + 'px';
    };
    editor.onDidContentSizeChange(fit);
    fit();
    editor.onDidChangeModelContent(() => onChange(model.getValue()));
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, onRun);

    const themeWatch = new MutationObserver(() => monaco.editor.setTheme(monacoTheme()));
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if (document.fonts) document.fonts.ready.then(() => monaco.editor.remeasureFonts());

    return {
      kind: 'monaco',
      getValue: () => model.getValue(),
      setValue: v => { model.setValue(v); },
      focus: () => editor.focus(),
      reveal: (line, col) => { editor.revealLineInCenter(line); editor.setPosition({ lineNumber: line, column: col }); editor.focus(); },
      setAwaitMarkers: issues => {
        monaco.editor.setModelMarkers(model, 'await', issues.map(x => {
          const a = model.getPositionAt(x.index);
          const b = model.getPositionAt(x.end);
          return {
            severity: monaco.MarkerSeverity.Warning,
            message: `Missing await: ${x.name}() returns a Promise.`,
            startLineNumber: a.lineNumber, startColumn: a.column, endLineNumber: b.lineNumber, endColumn: b.column,
          };
        }));
      },
      async typeErrors() {
        try {
          await withTimeout(types, 20000);
        } catch (e) {
          return null;                                         // types unavailable: skip the check
        }
        const worker = await (await monaco.languages.typescript.getTypeScriptWorker())(uri);
        const diags = [
          ...await worker.getSyntacticDiagnostics(uri.toString()),
          ...await worker.getSemanticDiagnostics(uri.toString()),
        ];
        const flat = t => typeof t === 'string' ? t : t.messageText;
        return diags.filter(d => d.category === 1).map(d => {
          const pos = model.getPositionAt(d.start || 0);
          return { line: pos.lineNumber, col: pos.column, message: flat(d.messageText) };
        });
      },
      dispose() {
        themeWatch.disconnect();
        editor.dispose();
        model.dispose();
      },
    };
  }

  function createTextareaEditor(host, { value, onChange, onRun }) {
    host.innerHTML = '<textarea class="fallback-editor" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Your Playwright code"></textarea>';
    const ta = host.querySelector('textarea');
    ta.value = value;
    host.style.height = '';
    ta.addEventListener('input', () => onChange(ta.value));
    ta.addEventListener('keydown', e => {
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); onRun(); }
      if (e.key === 'Tab') {
        e.preventDefault();
        const s = ta.selectionStart;
        ta.setRangeText('  ', s, ta.selectionEnd, 'end');
        onChange(ta.value);
      }
    });
    return {
      kind: 'textarea',
      getValue: () => ta.value,
      setValue: v => { ta.value = v; },
      focus: () => ta.focus(),
      reveal: () => ta.focus(),
      setAwaitMarkers: () => {},
      typeErrors: async () => null,
      dispose: () => {},
    };
  }

  /* ================================================================== */
  /* Pages                                                               */
  /* ================================================================== */

  const EXERCISES = window.EXERCISES || [];
  const SOLVED_KEY = 'stp-solved';
  const codeKey = id => 'stp-code:' + id;
  const solved = () => new Set(JSON.parse(localStorage.getItem(SOLVED_KEY) || '[]'));
  function markSolved(id) {
    const s = solved();
    s.add(id);
    localStorage.setItem(SOLVED_KEY, JSON.stringify([...s]));
  }
  const MOD = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? '⌘' : 'Ctrl';
  const pad = n => String(n).padStart(2, '0');
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const LEVELS = ['Warm-up', 'Core', 'Stretch', 'Fix it', 'Find the bug', 'Refactor', 'Capstone', 'Interview'];
  const LEVEL_NOTES = {
    'Warm-up': 'One idea each: navigation, hooks, user-facing locators.',
    'Core': 'The everyday translations: waits, assertions, lists, forms, frames, dialogs and tabs.',
    'Stretch': 'Things that look different in Playwright: network mocking and page objects.',
    'Fix it': 'Working Playwright tests full of Selenium habits. Make them fast and reliable.',
    'Find the bug': 'Tests that type-check but are wrong. Read the symptom, find the cause.',
    'Refactor': 'Duplicated test code to restructure into fixtures, page objects and helpers.',
    'Capstone': 'A whole Selenium test class or suite to migrate in one go.',
    'Interview': 'Scenario questions that recur in Playwright interviews, answered in code.',
  };
  // Minimal styling for the rendered preview of a DOM snapshot (the iframe is sandboxed: no scripts run)
  const PREVIEW_HEAD = '<!doctype html><meta charset="utf-8"><style>' +
    'body{font:14px/1.5 system-ui,-apple-system,sans-serif;margin:14px;color:#1a1814;background:#fff}' +
    'h1{font-size:20px;margin:6px 0}h2{font-size:16px;margin:6px 0}h3{font-size:14px;margin:0;display:inline}' +
    'button{font:inherit;padding:3px 10px;margin:2px 4px 2px 0}' +
    'input,select,textarea{font:inherit;padding:3px 6px;margin:2px 10px 8px 4px}' +
    'table{border-collapse:collapse;margin:6px 0}td,th{border:1px solid #ddd;padding:4px 8px;text-align:left}' +
    'dialog{position:static;margin:10px 0;border:1px solid #bbb;border-radius:6px}' +
    '[role=status],[role=alert],.toast{color:#15803d;font-weight:600}' +
    'iframe{border:1px solid #ccc;height:70px;width:100%}ul{padding-left:20px}' +
    '</style>';

  const fileOf = ex => ex.file || (/export class/.test(ex.starter) ? 'login-page.ts' : `${ex.id}.spec.ts`);

  let current = null;   // { editor, timer }

  function leave() {
    if (!current) return;
    clearTimeout(current.timer);
    current.editor && current.editor.dispose();
    current = null;
  }

  function topicTitle(id) {
    const t = (window.TOPICS || []).find(x => x.id === id);
    return t ? t.title : id;
  }

  function renderList(main) {
    const done = solved();
    const count = EXERCISES.filter(e => done.has(e.id)).length;
    main.innerHTML = `
      <div class="page practice-home">
        <div class="eyebrow">Practice<span class="count">${count} / ${EXERCISES.length} solved</span></div>
        <h1>Translate it yourself</h1>
        <p class="lead">Each exercise gives you a piece of Selenium Java. Rewrite it in Playwright TypeScript in a real
          code editor that knows the Playwright API: autocomplete, inline docs, and red underlines for mistakes.</p>
        <ol class="how">
          <li><b>Read</b> the Selenium code, or the problem with an existing test, and the page's HTML, shown as source or rendered.</li>
          <li><b>Write</b> the Playwright version. The editor type-checks against Playwright ${PW_VERSION}.</li>
          <li><b>Check</b> with the button or <kbd>${MOD}</kbd> + <kbd>Enter</kbd>, then compare with the model answer.</li>
        </ol>
        <p class="note">Your code is checked, not run: there's no browser behind these exercises. Checks look for type
          errors, missing <code>await</code>s and the idioms each exercise is about. Your code and progress stay in this browser.</p>
        <div class="curriculum">
          ${LEVELS.map(level => {
            const list = EXERCISES.filter(e => e.level === level);
            if (!list.length) return '';
            return `
            <div class="cur-group">
              <div class="cur-head">
                <div class="kicker">${list.length} exercise${list.length > 1 ? 's' : ''}</div>
                <h3>${level}</h3>
                <p>${LEVEL_NOTES[level] || ''}</p>
              </div>
              <div class="cards">
                ${list.map(e => `
                  <a class="card${done.has(e.id) ? ' visited' : ''}" href="#/practice/${e.id}">
                    <strong>${esc(e.title)}</strong>
                    <span class="card-sum">${esc(topicTitle(e.topic))}</span>
                    <span class="card-foot"><span>${pad(EXERCISES.indexOf(e) + 1)} · ${e.checks.length + 2} checks</span><span class="go">${done.has(e.id) ? 'Solved' : 'Start →'}</span></span>
                  </a>`).join('')}
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>`;
    loadMonaco().catch(() => {});   // warm the cache while the user picks an exercise
  }

  function renderExercise(main, ex, hooks) {
    const i = EXERCISES.indexOf(ex);
    const prev = EXERCISES[i - 1];
    const next = EXERCISES[i + 1];
    const saved = localStorage.getItem(codeKey(ex.id));
    const allChecks = [
      ...ex.checks.map(c => c.label),
      'No TypeScript errors',
      'Every action and web-first assertion is <code>await</code>ed',
    ];
    const hl = window.highlight;
    const dom = ((window.EXERCISE_DOM || {})[ex.id] || '').replace(/^\n/, '');

    main.innerHTML = `
      <div class="page practice-page">
        <div class="eyebrow"><a href="#/practice">Practice</a><span class="count">${pad(i + 1)} / ${pad(EXERCISES.length)}</span><span class="level level-${ex.level.toLowerCase().replace(/\W/g, '')}">${ex.level}</span></div>
        <h1>${esc(ex.title)}</h1>
        ${ex.question ? `<blockquote class="ex-question"><span>Interview question</span>${esc(ex.question)}</blockquote>` : ''}
        <p class="lead">${ex.brief}</p>

        <div class="ex-grid">
          <div class="ex-left">
            ${ex.selenium ? `<div class="code-panel">
              <div class="pane-head sel"><span class="tool"><i class="dot dot-sel"></i>Selenium <small>${({ xml: 'XML', shell: 'Shell' })[ex.seleniumLang] || 'Java'}</small></span><span class="file">translate this</span></div>
              <pre class="cell sel"><code>${hl(ex.selenium, ex.seleniumLang || 'java')}</code></pre>
            </div>` : `<div class="problem-panel">
              <div class="problem-head">${ex.level === 'Find the bug' ? 'The symptom' : 'The problem'}</div>
              <div class="problem-body">${ex.problem || ''}</div>
              <div class="problem-foot">The test to ${ex.level === 'Refactor' ? 'refactor' : 'fix'} is in the editor.</div>
            </div>`}
            ${dom ? `<div class="dom-panel">
              <div class="pane-head dom-head">
                <span class="tool">The page</span><span class="file">relevant HTML</span>
                <span class="dom-tabs" role="tablist" aria-label="Page view">
                  <button role="tab" aria-selected="true" data-tab="html">HTML</button>
                  <button role="tab" aria-selected="false" data-tab="preview">Preview</button>
                </span>
              </div>
              <pre class="cell dom-code" data-pane="html"><code>${hl(dom, 'xml')}</code></pre>
              <iframe class="dom-preview" data-pane="preview" sandbox title="Rendered preview of the page" hidden></iframe>
            </div>` : ''}

            <div class="checks" id="checks">
              <div class="checks-head"><span>Checks</span><span class="score" id="score">not run yet</span></div>
              <ol>
                ${allChecks.map((label, k) => `${k === ex.checks.length ? '<li class="sep" aria-hidden="true"></li>' : ''}<li class="chk" data-k="${k}"><span class="mark" aria-hidden="true"></span><span class="chk-label">${label}</span><div class="chk-detail" hidden></div></li>`).join('')}
              </ol>
            </div>

            ${ex.hints && ex.hints.length ? `<details class="hints"><summary>Hints</summary><ul>${ex.hints.map(h => `<li>${h}</li>`).join('')}</ul></details>` : ''}
            <p class="ex-topic">Background reading: <a href="#/${ex.topic}">${esc(topicTitle(ex.topic))}</a></p>
          </div>

          <div class="ex-right">
            <div class="editor-panel">
              <div class="pane-head pw">
                <span class="tool"><i class="dot dot-pw"></i>Playwright <small>TypeScript</small></span>
                <span class="file">${fileOf(ex)}</span>
                <span class="editor-status" id="editor-status">loading editor…</span>
                <button class="copy" id="reset" title="Start over from the starter code">Reset</button>
              </div>
              <div class="editor-host" id="editor"><pre class="cell pw editor-placeholder"><code>${hl(saved || ex.starter, 'ts')}</code></pre></div>
              <div class="editor-foot">
                <button class="btn btn-primary btn-check" id="check">Check <kbd>${MOD}↵</kbd></button>
                <button class="btn" id="toggle-solution" aria-expanded="false">Show model answer</button>
                <span class="grow"></span>
                ${next ? `<a class="btn btn-next" href="#/practice/${next.id}">Next exercise <span class="arrow">→</span></a>` : `<a class="btn btn-next" href="#/practice">All exercises</a>`}
              </div>
            </div>
            <div class="result" id="result" aria-live="polite" hidden></div>
            <div class="code-panel solution" id="solution" hidden>
              <div class="pane-head pw"><span class="tool"><i class="dot dot-pw"></i>Model answer</span><span class="file">one good way, not the only one</span></div>
              <pre class="cell pw"><code>${hl(ex.solution.replace(/\s+$/, ''), 'ts')}</code></pre>
            </div>
          </div>
        </div>

        <footer class="pager">
          ${prev ? `<a class="prev" href="#/practice/${prev.id}"><small>← Previous exercise</small>${esc(prev.title)}</a>` : '<span></span>'}
          ${next ? `<a class="next" href="#/practice/${next.id}"><small>Next exercise →</small>${esc(next.title)}</a>` : '<span></span>'}
        </footer>
      </div>`;

    const $ = s => main.querySelector(s);
    const state = { editor: null, timer: 0, checked: false };
    current = state;

    const items = [...main.querySelectorAll('.chk')];
    const status = $('#editor-status');
    const result = $('#result');

    function setItem(k, pass, detail) {
      const li = items[k];
      li.classList.remove('pass', 'fail', 'skip');
      li.classList.add(pass === null ? 'skip' : pass ? 'pass' : 'fail');
      const d = li.querySelector('.chk-detail');
      d.hidden = !detail;
      d.innerHTML = detail || '';
    }

    async function check() {
      if (!state.editor) return;
      state.checked = true;
      const code = state.editor.getValue();
      const results = runChecks(ex, code);
      results.forEach((r, k) => setItem(k, r.pass));

      const awaits = findMissingAwaits(code);
      state.editor.setAwaitMarkers(awaits);
      const kAwait = ex.checks.length + 1;
      setItem(kAwait, awaits.length === 0, awaits.length
        ? awaits.slice(0, 3).map(x => {
          const p = lineCol(code, x.index);
          return `<button class="goto" data-line="${p.line}" data-col="${p.col}">Line ${p.line}</button> <code>${esc(x.name)}()</code> isn't awaited`;
        }).join('<br>')
        : '');

      const kTypes = ex.checks.length;
      setItem(kTypes, null, 'Checking…');
      const errors = await state.editor.typeErrors();
      if (current !== state) return;
      if (errors === null) {
        setItem(kTypes, null, state.editor.kind === 'monaco'
          ? 'Skipped: the Playwright type definitions could not be downloaded.'
          : 'Skipped: the code editor could not load, so there is no type checker.');
      } else {
        setItem(kTypes, errors.length === 0, errors.length
          ? errors.slice(0, 4).map(e => `<button class="goto" data-line="${e.line}" data-col="${e.col}">Line ${e.line}</button> ${esc(e.message)}`).join('<br>')
          : '');
      }

      const passed = results.filter(r => r.pass).length + (awaits.length === 0) + (errors === null || errors.length === 0);
      const total = results.length + 2;
      $('#score').textContent = `${passed} / ${total} passing`;
      $('#checks').classList.toggle('all-pass', passed === total);
      result.hidden = false;
      if (passed === total) {
        markSolved(ex.id);
        hooks.onSolved();
        result.className = 'result ok';
        result.innerHTML = `<b>All ${total} checks pass.</b> Compare with the model answer: it may show a shorter way.
          ${next ? `<a href="#/practice/${next.id}">Next: ${esc(next.title)} →</a>` : `<a href="#/practice">Back to all exercises →</a>`}`;
      } else {
        result.className = 'result';
        result.innerHTML = `<b>${passed} of ${total} checks pass.</b> The failing ones are marked on the left${ex.hints ? '; the hints may help' : ''}.`;
      }
    }

    // "Find the bug" exercises keep the missing-await underline hidden until the first Check, so it doesn't give the bug away
    const showLiveHints = () => ex.level !== 'Find the bug' || state.checked;

    function onChange(code) {
      localStorage.setItem(codeKey(ex.id), code);
      clearTimeout(state.timer);
      state.timer = setTimeout(() => {
        if (current !== state || !state.editor) return;
        if (showLiveHints()) state.editor.setAwaitMarkers(findMissingAwaits(state.editor.getValue()));
        if (state.checked) check();
      }, 700);
    }

    const opts = { id: ex.id, file: fileOf(ex), value: saved || ex.starter, onChange, onRun: check };
    const host = $('#editor');
    createMonacoEditor(host, opts)
      .catch(() => createTextareaEditor(host, opts))
      .then(editor => {
        if (current !== state) { editor.dispose(); return; }
        state.editor = editor;
        status.textContent = editor.kind === 'monaco' ? `type-checked · Playwright ${PW_VERSION}` : 'plain editor (offline mode)';
        status.classList.toggle('offline', editor.kind !== 'monaco');
        if (showLiveHints()) editor.setAwaitMarkers(findMissingAwaits(editor.getValue()));
      });

    const domPanel = $('.dom-panel');
    if (domPanel) {
      domPanel.querySelector('.dom-tabs').addEventListener('click', e => {
        const tab = e.target.closest('[data-tab]');
        if (!tab) return;
        domPanel.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', b === tab));
        domPanel.querySelectorAll('[data-pane]').forEach(el => { el.hidden = el.dataset.pane !== tab.dataset.tab; });
        const frame = domPanel.querySelector('.dom-preview');
        if (tab.dataset.tab === 'preview' && !frame.srcdoc) frame.srcdoc = PREVIEW_HEAD + dom;
      });
    }

    $('#check').addEventListener('click', check);
    $('#reset').addEventListener('click', () => {
      if (!state.editor) return;
      if (state.editor.getValue() !== ex.starter && !confirm('Replace your code with the starter code?')) return;
      state.editor.setValue(ex.starter);
      localStorage.removeItem(codeKey(ex.id));
      state.editor.focus();
    });
    $('#toggle-solution').addEventListener('click', e => {
      const sol = $('#solution');
      sol.hidden = !sol.hidden;
      e.currentTarget.textContent = sol.hidden ? 'Show model answer' : 'Hide model answer';
      e.currentTarget.setAttribute('aria-expanded', !sol.hidden);
    });
    main.querySelector('.ex-left').addEventListener('click', e => {
      const b = e.target.closest('.goto');
      if (b && state.editor) state.editor.reveal(+b.dataset.line, +b.dataset.col);
    });
  }

  window.Practice = {
    exercises: EXERCISES,
    solved,
    renderList,
    renderExercise,
    leave,
    lint: { normalize, scan, findMissingAwaits, runChecks },
  };
})();
