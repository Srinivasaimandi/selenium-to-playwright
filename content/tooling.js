/* Tooling topics: VS Code, Codegen, UI Mode, Trace Viewer, Command Line.
 * (Debugging lives in content/beyond-selenium.js but is listed in this group.)
 * Same format as content/topics.js. Facts checked against Playwright 1.65 (docs and `npx playwright … --help`). */
window.TOPIC_GROUPS = window.TOPIC_GROUPS || {};
window.TOPIC_GROUPS.tooling = {

  /* ================================================================== */
  vscode: {
    id: 'vscode',
    group: 'Tooling',
    title: 'VS Code Extension',
    summary: 'The IntelliJ workflow, for Playwright: run buttons in the gutter, breakpoints, locator picking and recording.',
    keywords: 'vs code vscode extension ide intellij run debug breakpoint gutter test explorer pick locator record show browser',
    intro: `Most Selenium Java engineers live in IntelliJ: a green arrow next to each <code>@Test</code>, breakpoints, and a
      Run window. The Playwright team maintains an official <strong>VS Code extension</strong> that gives you the same
      workflow, plus things IntelliJ can't do for Selenium: a live browser that highlights the locator under your cursor, a
      locator picker, and a recorder that writes code into your test.`,
    sections: [
      {
        id: 'install',
        title: 'Installing',
        body: `<p>Install the <strong>Playwright Test for VS Code</strong> extension published by Microsoft
          (<code>ms-playwright.playwright</code>) from the Extensions view. Open a folder that already has a
          <code>playwright.config.ts</code> and the extension finds your tests on its own.</p>`,
        compare: {
          sel: { lang: 'text', label: 'IntelliJ', sub: 'Selenium project' },
          pw: { lang: 'text', label: 'VS Code', sub: 'Playwright project' },
          segs: [
            [`Open the project; IntelliJ imports pom.xml`, `Open the folder; the extension reads playwright.config.ts`],
            [`TestNG / JUnit support is built in`, `Extensions view (Cmd/Ctrl+Shift+X) → search "Playwright" → install`],
            [`New project: File → New → Project → Maven`, `New project: Command Palette (Cmd/Ctrl+Shift+P) → "Test: Install Playwright"`],
          ],
        },
        callout: {
          type: 'tip',
          body: `"Test: Install Playwright" asks which browsers to download and can add a GitHub Actions workflow for you.
            Everything it sets up ends up in <code>playwright.config.ts</code>, so you can change it later. If you'd rather stay
            in a JetBrains IDE, check its docs for Playwright support; the official extension from the Playwright team is for
            VS Code, and that's what this page covers.`,
        },
      },
      {
        id: 'run',
        title: 'Running tests',
        body: `<p>Open the <strong>Testing</strong> view (the beaker icon in the Activity Bar). It holds the test tree and a
          <strong>Playwright</strong> panel with your projects, tools and settings.</p>`,
        compare: {
          sel: { lang: 'text', label: 'IntelliJ', sub: 'Selenium project' },
          pw: { lang: 'text', label: 'VS Code', sub: 'Playwright project' },
          segs: [
            [`Green ▶ in the gutter next to @Test`, `Green ▶ in the gutter next to test(…)`],
            [`Right-click a class or package → Run Tests`, `▶ next to a file, or at the top of the Testing view for everything`],
            [`Pick a browser: edit the driver factory or a -D property`, `Pick browsers: tick projects in the Playwright panel`],
            [`The browser window always opens (unless headless)`, `Tick "Show browser" to watch; untick to run headless`],
            [`Results in the Run tool window`, `✓ / ✗ and duration next to each test; output in Test Results`],
          ],
        },
        callout: {
          type: 'tip',
          body: `Setup projects show up in the test tree and can be run on their own, and the gear icon switches between several
            config files if your repo has more than one.`,
        },
      },
      {
        id: 'debug',
        title: 'Debugging',
        compare: {
          sel: { lang: 'text', label: 'IntelliJ', sub: 'Selenium project' },
          pw: { lang: 'text', label: 'VS Code', sub: 'Playwright project' },
          segs: [
            [`Click the gutter for a breakpoint → Debug 'LoginTest'`, `Click the gutter for a breakpoint → right-click ▶ → Debug Test`],
            [`Evaluate Expression: driver.findElement(…) to test a locator`, `With "Show browser" on, put the cursor on a locator: the browser highlights what it matches`],
            [`Failure: a stack trace in the Run window`, `Failure: expected vs. received inline in the editor, plus the call log`],
            [`Screenshots from a listener, opened by hand`, `Tick "Show trace viewer": the trace opens as soon as the test finishes`],
          ],
        },
        callout: {
          type: 'pw',
          title: 'Live locator highlighting',
          body: `This is the feature Selenium users miss most once they've tried it: edit
            <code>page.getByRole('button', { name: 'Save' })</code> while a browser is open and see straight away whether it
            matches one element, several, or none.`,
        },
      },
      {
        id: 'record',
        title: 'Picking locators and recording',
        compare: {
          sel: { lang: 'text', label: 'Selenium', sub: 'tools' },
          pw: { lang: 'text', label: 'VS Code', sub: 'Playwright panel' },
          segs: [
            [`DevTools → right-click → Copy → Copy selector / Copy XPath`, `Pick locator: hover, click, press Enter to copy a recommended locator`],
            [`Selenium IDE: record in the browser, export to Java`, `Record new: opens a browser and writes a new test file as you click`],
            [``, `Record at cursor: put the cursor inside a test, then click and type; the code lands at the cursor`],
          ],
        },
        callout: {
          type: 'diff',
          body: `Picked and recorded locators prefer role, label, text and test id over CSS and XPath (see
            <a href="#/locators">Locators</a>). Recording is also the quickest way to learn which locator Playwright would choose
            for an awkward element. The <a href="#/codegen">Codegen</a> page covers the recorder in depth.`,
        },
      },
    ],
  },

  /* ================================================================== */
  codegen: {
    id: 'codegen',
    group: 'Tooling',
    title: 'Codegen: Recording Tests',
    summary: 'Selenium IDE, but it writes Playwright Test code with good locators, plus assertions, emulation and saved logins.',
    keywords: 'codegen record recorder selenium ide generate test inspector pick locator assert emulate device save storage java target',
    intro: `Selenium IDE records clicks into its own format, which you then export to Java and usually rewrite.
      <code>npx playwright codegen</code> records straight into Playwright Test code, chooses user-facing locators, and can
      add assertions while you record. Treat the result as a first draft, not a finished test.`,
    sections: [
      {
        id: 'record',
        title: 'Recording a test',
        compare: {
          sel: { file: 'Selenium IDE', lang: 'text' },
          pw: { file: 'terminal', lang: 'shell' },
          segs: [
            [`Install the Selenium IDE browser extension`, `npx playwright codegen https://demo.playwright.dev/todomvc`],
            [`Record → click and type → Stop`, `# Two windows open: a browser and the Inspector. Click and type; code appears as you go.`],
            [`File → Export → Java (JUnit / TestNG)`, `npx playwright codegen -o tests/todo.spec.ts https://demo.playwright.dev/todomvc`],
            [``, `npx playwright codegen -b firefox https://demo.playwright.dev/todomvc   # chromium is the default`],
          ],
        },
        callout: {
          type: 'tip',
          title: 'After recording',
          body: `Rename the test, move repeated steps into a <a href="#/page-objects">page object</a> or
            <a href="#/fixtures">fixture</a>, replace hard-coded data, and check every locator still reads like something a user
            would recognise. Recordings capture <em>what</em> you did, not <em>why</em>.`,
        },
      },
      {
        id: 'assertions',
        title: 'Adding assertions while you record',
        body: `<p>The Inspector toolbar has three assertion tools. Pick one, then click an element on the page:
          <strong>assert visibility</strong>, <strong>assert text</strong> (the element contains some text) and
          <strong>assert value</strong> (an input's value).</p>`,
        compare: {
          sel: { file: 'Selenium IDE commands', lang: 'text' },
          pw: { file: 'generated code' },
          segs: [
            [`assert element present | id=welcome`, `await expect(page.getByText('Welcome back')).toBeVisible();`],
            [`assert text | css=h1 | Dashboard`, `await expect(page.getByRole('heading')).toContainText('Dashboard');`],
            [`assert value | id=email | ada@example.com`, `await expect(page.getByLabel('Email')).toHaveValue('ada@example.com');`],
          ],
        },
        callout: {
          type: 'diff',
          body: `Generated assertions are <a href="#/assertions">web-first</a>: they retry until they pass. A recorded
            Selenium IDE assertion exported to Java checks once, so it fails if the page is still loading.`,
        },
      },
      {
        id: 'locators',
        title: 'Picking a single locator',
        body: `<p>Stop recording and click <strong>Pick locator</strong> in the Inspector. Hover any element to see the
          locator Playwright would use, click to keep it, and edit it in the field to check what else it matches. The same
          picker is in <a href="#/ui-mode">UI mode</a> and the <a href="#/vscode">VS Code extension</a>.</p>`,
        compare: {
          sel: { file: 'Chrome DevTools', lang: 'text' },
          pw: { file: 'Pick locator' },
          segs: [
            [`Right-click → Copy → Copy full XPath:
/html/body/div[2]/main/form/div[3]/button`, `page.getByRole('button', { name: 'Sign in' })`],
            [`Copy selector:
#root > div > form > input:nth-child(2)`, `page.getByLabel('Email')`],
          ],
        },
        callout: {
          type: 'tip',
          title: 'Your team uses data-qa or data-test?',
          body: `Codegen looks for <code>data-testid</code> by default. Pass <code>--test-id-attribute=data-qa</code> to codegen,
            and set <code>use: { testIdAttribute: 'data-qa' }</code> in the config so <code>getByTestId()</code> matches it in
            your tests too.`,
        },
      },
      {
        id: 'emulation',
        title: 'Recording on a phone, in dark mode, or signed in',
        body: `<p>Codegen accepts the same emulation options as the config, so you can record against the page as a mobile user
          or in another locale. Selenium IDE has no equivalent.</p>`,
        compare: {
          sel: { file: 'terminal', lang: 'shell' },
          pw: { file: 'terminal', lang: 'shell' },
          segs: [
            ['', `npx playwright codegen --device="iPhone 13" https://example.com`],
            ['', `npx playwright codegen --viewport-size="1280,720" --color-scheme=dark https://example.com`],
            ['', `npx playwright codegen --lang="de-DE" --timezone="Europe/Berlin" https://example.com`],
            [`# Selenium IDE: log in again at the start of every recording`, `npx playwright codegen --save-storage=auth.json https://example.com/login   # log in once`],
            ['', `npx playwright codegen --load-storage=auth.json https://example.com/dashboard  # start signed in`],
          ],
        },
        callout: {
          type: 'warn',
          body: `<code>auth.json</code> holds real session cookies. Keep it on your machine and out of git. For tests, use
            <a href="#/auth-reuse">a setup project that logs in</a> instead.`,
        },
      },
      {
        id: 'java',
        title: 'Seeing it in Java first',
        body: `<p>Codegen can also write code for Playwright's Java library: <code>--target java</code>, or
          <code>--target java-junit</code> for a JUnit test class. Recording the same flow both ways is a quick way to see how
          the API you'd write in Java maps to the TypeScript this guide uses.</p>`,
        compare: {
          sel: { file: 'codegen --target java (abridged)', label: 'Playwright', sub: 'Java' },
          pw: { file: 'codegen (default target)' },
          segs: [
            [`page.navigate("https://demo.playwright.dev/todomvc/");`, `await page.goto('https://demo.playwright.dev/todomvc/');`],
            [`page.getByRole(AriaRole.TEXTBOX, new Page.GetByRoleOptions()
    .setName("What needs to be done?")).fill("Buy milk");`, `await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Buy milk');`],
            [`page.getByRole(AriaRole.TEXTBOX, new Page.GetByRoleOptions()
    .setName("What needs to be done?")).press("Enter");`, `await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');`],
            [`assertThat(page.getByTestId("todo-title")).containsText("Buy milk");`, `await expect(page.getByTestId('todo-title')).toContainText('Buy milk');`],
          ],
        },
        callout: {
          type: 'tip',
          body: `The left side is Playwright's own Java API, not Selenium. The calls line up one for one; what TypeScript adds is
            <code>await</code> on every action (see <a href="#/async-await">Async/Await for Java Devs</a>).`,
        },
      },
    ],
  },

  /* ================================================================== */
  uiMode: {
    id: 'ui-mode',
    group: 'Tooling',
    title: 'UI Mode',
    summary: 'A test runner window with watch mode, a timeline and DOM snapshots of every step. Nothing like it for Selenium.',
    keywords: 'ui mode --ui watch timeline snapshot dom before after network console filter tag pick locator interactive runner',
    intro: `UI mode is a desktop window for running and inspecting tests. Pick any test and run it, then click through every
      action and see the page as it was before and after, with the network calls, console output and Playwright's own log
      for that step. Add watch mode and a test re-runs every time you save. Selenium has no equivalent: the closest you get
      is breakpoints plus screenshots.`,
    sections: [
      {
        id: 'open',
        title: 'Opening it',
        compare: {
          sel: { file: 'IntelliJ', lang: 'text' },
          pw: { file: 'terminal', lang: 'shell' },
          segs: [
            [`Run tool window: a tree of tests with pass/fail`, `npx playwright test --ui`],
            [`Filter by typing in the tree`, `# filter by name, @tag, status (passed / failed / skipped) and project`],
            [`Rerun Failed Tests button`, `# filter on "failed", then ▶ at the top of the list`],
            [``, `npx playwright test --ui-port=8080 --ui-host=0.0.0.0   # inside Docker or a remote dev box`],
          ],
        },
        callout: {
          type: 'warn',
          body: `With <code>--ui-host</code>, anyone who can reach that address and port can open UI mode, including your traces
            and any secrets in them. <code>0.0.0.0</code> means other machines on the network, so use it only inside a container
            or behind a firewall.`,
        },
      },
      {
        id: 'tour',
        title: 'Where to look for what',
        body: `<p>Run a test, click any action in the list, and the panels below follow along. Here's where the evidence you
          would normally assemble by hand in Selenium lives:</p>`,
        compare: {
          sel: { lang: 'text', label: 'Selenium', sub: 'habit' },
          pw: { lang: 'text', label: 'UI mode', sub: 'panel' },
          segs: [
            [`Screenshot in a failure listener`, `Timeline: hover anywhere to see the page at that moment`],
            [`Re-run with a breakpoint to inspect the DOM at one step`, `Actions: click a step, then switch between the Before and After snapshots`],
            [`Copy the page source into a file to inspect it`, `Pop out the snapshot and use the browser's DevTools on it`],
            [`driver.manage().logs().get(LogType.BROWSER)`, `Console: browser and test output for the selected step`],
            [`BrowserMob proxy or DevTools to see requests`, `Network: every request, with headers and bodies`],
            [`Log lines around each step`, `Log: what Playwright waited for (visible, enabled, stable) before acting`],
            [`Stack trace in the IDE`, `Errors: the message, plus a red marker on the timeline`],
            [`Open the test file and find the line`, `Source: the line for the selected step, with an "Open in VS Code" button`],
          ],
        },
        callout: {
          type: 'tip',
          body: `Drag across the timeline to select a range of actions: the Console and Network tabs then show only what happened
            during that range. The Attachments tab shows visual comparison failures with a slider between expected and actual.`,
        },
      },
      {
        id: 'watch',
        title: 'Watch mode',
        compare: {
          sel: { file: 'IntelliJ', lang: 'text' },
          pw: { lang: 'text', label: 'UI mode', sub: 'watch' },
          segs: [
            [`Edit the test → switch to the IDE → Run → wait for a new browser`, `Click the eye icon next to a test: it re-runs every time you save`],
            [``, `The eye icon at the top of the list watches every test`],
          ],
        },
        callout: {
          type: 'pw',
          body: `Keep your editor and UI mode side by side, watch the test you're writing, and every save gives you a fresh run
            with a full timeline. It turns writing a test into a tight edit-and-see loop.`,
        },
      },
      {
        id: 'locators',
        title: 'Trying locators against a snapshot',
        body: `<p>Click <strong>Pick locator</strong>, hover over the DOM snapshot and click an element. The locator opens in a
          playground where you can edit it and see every element it matches in that snapshot, without re-running the test.
          It's the fastest way to fix a locator that matched nothing or more than one element.</p>`,
      },
    ],
  },

  /* ================================================================== */
  traceViewer: {
    id: 'trace-viewer',
    group: 'Tooling',
    title: 'Trace Viewer',
    summary: 'Record every action with DOM snapshots, network and console, then step through a CI failure on your laptop.',
    keywords: 'trace viewer trace.zip show-trace on-first-retry retain-on-failure ci failure snapshot network console timeline flaky',
    intro: `When a Selenium test fails on CI, you usually get a stack trace and, if you wrote a listener for it, a screenshot.
      A Playwright <strong>trace</strong> is a single zip file holding every action with DOM snapshots before and after,
      the network calls, console output, Playwright's log and the line of test code. You open it on your laptop and step
      through the failure as if you had been watching.`,
    sections: [
      {
        id: 'record',
        title: 'Recording traces',
        compare: {
          sel: { file: 'EvidenceListener.java' },
          pw: { file: 'playwright.config.ts' },
          segs: [
            [`
public class EvidenceListener implements ITestListener {
  @Override
  public void onTestFailure(ITestResult result) {`, `
export default defineConfig({
  retries: process.env.CI ? 2 : 0,
  use: {`],
            [`
    // a screenshot via TakesScreenshot, the browser log,
    // maybe a HAR from a proxy... then attach it all to the report`, `    trace: 'on-first-retry',`],
            [`
  }
}`, `
  },
});`],
          ],
        },
        body: `<p>The <code>trace</code> option decides which runs record a trace and which traces are kept:</p>
          <ul>
            <li><code>'on-first-retry'</code>: only the first retry of a failing test. The usual CI choice, together with <code>retries</code>.</li>
            <li><code>'retain-on-failure'</code>: record every run, keep only failures. Good when you don't retry.</li>
            <li><code>'retain-on-first-failure'</code>: record only the first run, keep it if it failed.</li>
            <li><code>'on-all-retries'</code> and <code>'retain-on-failure-and-retries'</code>: more evidence for hunting flaky tests.</li>
            <li><code>'on'</code>: every test, always. Heavy, so use it locally rather than for a whole CI suite.</li>
            <li><code>'off'</code>: no traces.</li>
          </ul>`,
        callout: {
          type: 'tip',
          body: `Override the config for one run with <code>npx playwright test --trace on</code>. UI mode records a trace for
            every test anyway.`,
        },
      },
      {
        id: 'open',
        title: 'Opening a trace',
        compare: {
          sel: { file: 'Selenium', lang: 'text' },
          pw: { file: 'terminal', lang: 'shell' },
          segs: [
            [`Download the screenshots and logs from the CI job`, `npx playwright show-report   # click the trace icon next to a failed test`],
            [`Open them side by side and guess what happened`, `npx playwright show-trace test-results/checkout-chromium/trace.zip`],
            [``, `npx playwright show-trace https://ci.example.com/artifacts/trace.zip`],
            [``, `npx playwright show-report playwright-report.zip   # a whole report downloaded from CI`],
          ],
        },
        callout: {
          type: 'pw',
          title: 'No install needed',
          body: `Drag a <code>trace.zip</code> onto <a href="https://trace.playwright.dev">trace.playwright.dev</a>. It's a static
            page that opens the trace in your browser without sending it anywhere, which makes it easy to share a trace with
            someone who doesn't have the project set up.`,
        },
      },
      {
        id: 'read',
        title: 'Investigating a failure, step by step',
        body: `<ol>
            <li><strong>Errors</strong>: read the message. A red marker on the timeline shows when it happened.</li>
            <li><strong>Actions</strong>: click the failing step. Compare the <strong>Before</strong>, <strong>Action</strong>
              and <strong>After</strong> snapshots. The Action snapshot marks exactly where Playwright clicked or typed.</li>
            <li><strong>Log</strong>: see what Playwright was waiting for. "waiting for element to be visible, enabled and
              stable" followed by retries usually means a spinner, an overlay, or a disabled button.</li>
            <li><strong>Network</strong>: did the API call the page needed fail, or come back slowly?</li>
            <li><strong>Console</strong>: look for JavaScript errors in the app itself.</li>
          </ol>
          <p><strong>Source</strong> highlights the test line for each step, <strong>Call</strong> shows the locator and
          timing, <strong>Metadata</strong> shows the browser and viewport, and <strong>Attachments</strong> holds screenshots
          and visual diffs.</p>`,
        callout: {
          type: 'diff',
          body: `Snapshots are real DOM, not images: you can pop one out, open DevTools on it and inspect styles and attributes.
            That is what makes "it passed on my machine" failures debuggable.`,
        },
      },
      {
        id: 'ci',
        title: 'Getting traces out of CI',
        body: `<p>Traces are written under <code>test-results/</code> and linked from the HTML report in
          <code>playwright-report/</code>. Upload the report as a build artifact (the <a href="#/ci-cd">CI/CD</a> page has a
          GitHub Actions example), download it after a failure, and open it with <code>npx playwright show-report</code>.</p>`,
        callout: {
          type: 'tip',
          title: 'Not using the test runner?',
          body: `Scripts that use Playwright as a library can record traces too: call
            <code>await context.tracing.start({ screenshots: true, snapshots: true })</code> before the steps and
            <code>await context.tracing.stop({ path: 'trace.zip' })</code> after them.`,
        },
      },
    ],
  },

  /* ================================================================== */
  cli: {
    id: 'cli',
    group: 'Tooling',
    title: 'Command Line',
    summary: 'Maven and Surefire flags, translated: filtering, re-running failures, repeating, workers, retries and reports.',
    keywords: 'command line cli mvn maven surefire flags grep project last-failed repeat-each workers retries shard reporter headed list only-changed npm scripts',
    intro: `In a Selenium project, the command line is Maven: <code>mvn test</code> plus <code>-D</code> properties that
      Surefire, TestNG and your own framework each interpret. Playwright's runner has one set of flags that does all of it.
      Run <code>npx playwright test --help</code> for the full list for your installed version.`,
    sections: [
      {
        id: 'select',
        title: 'Choosing what runs',
        compare: {
          sel: { file: 'terminal', lang: 'shell' },
          pw: { file: 'terminal', lang: 'shell' },
          segs: [
            [`mvn test`, `npx playwright test`],
            [`mvn test -Dtest=LoginTest`, `npx playwright test login.spec.ts`],
            [`mvn test -Dtest=LoginTest#validUser`, `npx playwright test login.spec.ts:12        # the test at line 12`],
            [`mvn test -Dtest='Checkout*'`, `npx playwright test checkout               # files whose path matches "checkout"`],
            [`mvn test -Dgroups=smoke`, `npx playwright test --grep @smoke`],
            [`mvn test -DexcludedGroups=slow`, `npx playwright test --grep-invert @slow`],
            [`mvn test -Dbrowser=firefox    # your own property`, `npx playwright test --project=firefox`],
            ['', `npx playwright test --only-changed=main     # only test files changed since main`],
            ['', `npx playwright test --list                  # print what would run, run nothing`],
          ],
        },
        callout: {
          type: 'tip',
          body: `File arguments are regular expressions matched against the file path, so <code>npx playwright test
            checkout</code> runs every spec file with "checkout" anywhere in its path.`,
        },
      },
      {
        id: 'rerun',
        title: 'Re-running, repeating and stopping early',
        compare: {
          sel: { file: 'terminal', lang: 'shell' },
          pw: { file: 'terminal', lang: 'shell' },
          segs: [
            [`# TestNG: an IRetryAnalyzer on every test`, `npx playwright test --retries=2`],
            [`mvn test -Dsurefire.suiteXmlFiles=target/surefire-reports/testng-failed.xml`, `npx playwright test --last-failed`],
            [`# @Test(invocationCount = 20), then undo the edit`, `npx playwright test login.spec.ts --repeat-each=20`],
            [`mvn test -Dsurefire.skipAfterFailureCount=1`, `npx playwright test -x                      # stop at the first failure`],
            ['', `npx playwright test --max-failures=10`],
            ['', `npx playwright test --fail-on-flaky-tests    # "passed on retry" fails the run`],
          ],
        },
        callout: {
          type: 'pw',
          title: 'Hunting a flaky test',
          body: `<code>npx playwright test checkout.spec.ts:30 --repeat-each=50 --workers=4 --trace=retain-on-failure</code> runs
            one test 50 times in parallel and keeps a <a href="#/trace-viewer">trace</a> of every failure.`,
        },
      },
      {
        id: 'environment',
        title: 'Speed, browsers and environments',
        compare: {
          sel: { file: 'terminal', lang: 'shell' },
          pw: { file: 'terminal', lang: 'shell' },
          segs: [
            [`mvn test -Dparallel=methods -DthreadCount=4`, `npx playwright test --workers=4`],
            [`mvn test -Dheadless=false     # your own property`, `npx playwright test --headed`],
            [`# per-test timeout: @Test(timeOut = 60000)`, `npx playwright test --timeout=60000`],
            [`# split across machines: a Grid`, `npx playwright test --shard=2/4`],
            [`mvn test -Denv=staging`, `BASE_URL=https://staging.example.com npx playwright test`],
          ],
        },
        callout: {
          type: 'tip',
          body: `Playwright has no <code>-D</code> system properties. Pass settings as environment variables and read them in
            <code>playwright.config.ts</code>, for example <code>baseURL: process.env.BASE_URL ?? 'http://localhost:3000'</code>.`,
        },
      },
      {
        id: 'reports',
        title: 'Reports, traces and snapshots',
        compare: {
          sel: { file: 'terminal', lang: 'shell' },
          pw: { file: 'terminal', lang: 'shell' },
          segs: [
            [`# results land in target/surefire-reports`, `npx playwright test --reporter=list,html`],
            ['', `npx playwright test --add-reporter=dot      # keep the configured reporters, add one`],
            [`# open target/surefire-reports/index.html`, `npx playwright show-report`],
            ['', `npx playwright merge-reports ./blob-report --reporter=html   # combine shards`],
            ['', `npx playwright test --trace=on`],
            ['', `npx playwright test -u                      # update screenshot baselines`],
          ],
        },
      },
      {
        id: 'scripts',
        title: 'Maven profiles → npm scripts',
        body: `<p>Teams usually wrap common commands. In Maven that's a profile; in a Playwright project it's a script in
          <code>package.json</code>, run with <code>npm run &lt;name&gt;</code>.</p>`,
        compare: {
          sel: { file: 'pom.xml', lang: 'xml' },
          pw: { file: 'package.json' },
          segs: [
            [`
<profile>
  <id>smoke</id>
  <properties>
    <groups>smoke</groups>
  </properties>
</profile>`, `
"scripts": {
  "test": "playwright test",
  "test:smoke": "playwright test --grep @smoke",`],
            [`<!-- no equivalent -->`, `  "test:ui": "playwright test --ui",`],
            [`
<!-- mvn test -Psmoke -->`, `
  "report": "playwright show-report"
}
// npm run test:smoke`],
          ],
        },
      },
      {
        id: 'other',
        title: 'Other commands',
        compare: {
          sel: { file: 'terminal', lang: 'shell' },
          pw: { file: 'terminal', lang: 'shell' },
          segs: [
            [`mvn dependency:resolve`, `npx playwright install                     # browsers for this Playwright version`],
            ['', `npx playwright install --with-deps chromium  # plus OS libraries, e.g. on a CI image`],
            [`# Selenium IDE`, `npx playwright codegen https://example.com`],
            ['', `npx playwright show-trace trace.zip`],
            [`mvn clean`, `npx playwright clear-cache                 # clear compiled test caches`],
            [`mvn -v`, `npx playwright --version`],
          ],
        },
      },
    ],
  },
};
