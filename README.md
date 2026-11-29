# Selenium → Playwright

A side-by-side guide that teaches Selenium (Java) engineers Playwright (TypeScript).
Every topic shows Selenium on the left and Playwright on the right; equivalent lines share a row.

The guide has **52 topics in 11 groups** (192 sections), plus **67 practice exercises** in a type-checked editor (Selenium translations, plus fix-it, find-the-bug, refactor,
capstone and interview challenges):
Getting Started · Core Concepts · Tooling · Configuration · Test Design · Beyond Selenium · Visual & Accessibility ·
Advanced Browser Control · Running at Scale · Strategy & Ecosystem · Reference.

Live: https://srinivasaimandi.github.io/selenium-to-playwright/

## Run it

No build step and no dependencies (the Fraunces, Inter and JetBrains Mono web fonts load from Google Fonts, with system fallbacks). Either open `index.html` directly in a browser, or serve the folder:

```bash
python3 -m http.server 4173
```

Then visit http://localhost:4173.

## Project layout

```
index.html            page shell: top bar, view toggle, sidebar, content area
assets/styles.css     "field guide" theme (light/dark), layout, comparison grid, responsive rules
assets/highlight.js   tiny syntax highlighter (java, ts, shell, xml, yaml, text)
assets/app.js         router (#/topic/section), sidebar, page rendering, contents rail, copy buttons
content/topics.js     menu order for every group; also holds Getting Started, most Core Concepts topics and the Cheat Sheet
content/core-concepts-more.js  Async/Await, Shadow DOM, Element State, Web Tables, Cookies, Emulation
content/test-design.js       Page Object Model, Fixtures, Data-driven Tests
content/test-design-more.js  Tags & Annotations, Global Setup, Test Data, Custom Assertions
content/beyond-selenium.js   Network Mocking, API Testing, Authentication Reuse, Debugging (listed under Tooling)
content/tooling.js           VS Code, Codegen, UI Mode, Trace Viewer, Command Line
content/configuration.js     The Config File, Projects, Timeouts, Starting Your App (webServer)
content/visual-a11y.js       Visual Comparisons, Accessibility Testing, ARIA Snapshots
content/advanced.js          Multiple Users, Network Beyond Mocking, Events & Page Scripts, Faking Browser APIs
content/running-at-scale.js  Parallel Execution, Reporting, CI/CD
content/strategy.js          Selenium Habits to Drop, Java or TypeScript?, Selenium Grid, Library mode, AI Agents & MCP
content/migration.js         Migration Checklist (ticks are saved in localStorage)
content/exercises.js         Practice exercises: Selenium snippet, starter, model answer, checks
content/exercise-dom.js      HTML snapshots of the page each exercise works against (shown as source and preview)
assets/practice.js           Practice pages: Monaco editor, Playwright types, grading
```

`topics.js` pulls in the group files with `...window.TOPIC_GROUPS.<name>` (or single topics such as
`window.TOPIC_GROUPS.core.shadowDom`), so menu order follows
that array. Group files must be loaded before `topics.js` in `index.html`.

## Adding or editing a topic

Everything is data in the `content/` files. A topic looks like:

```js
{
  id: 'locators',                 // URL: #/locators
  group: 'Core Concepts',         // sidebar heading
  title: 'Locators',
  summary: 'Shown on the home page card',
  intro: 'Lead paragraph (HTML allowed)',
  sections: [
    {
      id: 'classic',              // URL: #/locators/classic
      title: 'CSS, XPath, id and friends',
      body: '<p>Optional prose</p>',
      compare: {
        sel: { file: 'LoginTest.java' },          // lang defaults to java; label/sub override the pane title
        pw:  { file: 'login.spec.ts' },           // lang defaults to ts
        segs: [
          ['driver.findElement(By.id("email"))', "page.locator('#email')"],
          ['Thread.sleep(1000);', '', 'Optional text shown on the empty side'],
        ],
      },
      callout: { type: 'diff' | 'tip' | 'warn' | 'pw', title: 'Optional', body: 'HTML' },
    },
  ],
}
```

- Each `segs` pair renders as one row, so matching lines line up. Leave a side as `''` when it has no counterpart.
- Code is written in template literals: keep it flush-left, escape `${` as `\${`, and avoid backslashes.
- To announce a future topic, add `{ group: 'Test Design', title: 'Page Object Model', soon: true }`.

## Practice exercises

`#/practice` lists the exercises; `#/practice/<id>` opens one. Most exercises show a Selenium snippet and an editor for the
Playwright version. Fix-it, find-the-bug and refactor challenges instead start with an existing Playwright test in the
editor and describe the problem (the `problem` field); interview exercises also show the question they're based on. Nothing runs: pressing **Check** (or Cmd/Ctrl + Enter) grades the code with

1. **TypeScript diagnostics** against Playwright's real type definitions,
2. **a missing-`await` check** for actions and web-first assertions (also shown as warnings while typing),
3. **the exercise's own checks**: regexes run against normalized code (comments removed, all strings in single
   quotes, no whitespace except between two words), for example `getByRole('button',{name:'Save'})`.

The editor is [Monaco](https://microsoft.github.io/monaco-editor/) 0.52.2 and the types come from
`playwright-core` / `playwright` 1.65.1. Both load from jsDelivr only when a practice page opens. If they can't load,
the page falls back to a plain textarea: the regex and `await` checks still run, and the type check is marked skipped.

Exercises that interact with a page also show **the page**: an HTML snapshot from `content/exercise-dom.js`, keyed by
exercise id, with a tab that renders it in a sandboxed iframe. A snapshot should include both the ids and classes the
Selenium snippet uses and the labels, roles and test ids the model answer uses, and mark anything that appears only after
an action with an HTML comment. Before release, every locator in each model answer is resolved against its snapshot in a
real browser.

To add an exercise, append an object to `content/exercises.js` (the format is documented at the top of that file),
and make sure its `solution` passes every check and type-checks cleanly. Exercises link back to the guide through
`topic`, and each topic page lists the exercises that practise it.

## Saved in the browser

Everything is stored in `localStorage`, nothing leaves the browser:

- `stp-theme`: light or dark
- `stp-side`: which code is shown (both, Selenium only, Playwright only)
- `stp-visited`: topics opened, which drives the progress meter and the ticks on the home page
- `check:<id>`: Migration Checklist ticks
- `stp-solved`: exercises solved; `stp-code:<id>`: your code for each exercise

Keyboard: `/` focuses search (Enter opens the first match, Esc clears it), `←` / `→` move between topics.
