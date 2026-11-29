/* Strategy & Ecosystem topics: Selenium Habits to Drop, Java or TypeScript?, Running on Selenium Grid,
 * Playwright Without the Test Runner, AI Agents & MCP.
 * Same format as content/topics.js. Checked against Playwright 1.65.1 (docs, CLI help, a real library-mode run and
 * the files `init-agents` generates), the Playwright for Java 1.65.1 jar, and an ESLint run with typescript-eslint 8.74. */
window.TOPIC_GROUPS = window.TOPIC_GROUPS || {};
window.TOPIC_GROUPS.strategy = [

  /* ================================================================== */
  {
    id: 'best-practices',
    group: 'Strategy & Ecosystem',
    title: 'Selenium Habits to Drop',
    summary: 'The Selenium reflexes that make Playwright suites slow and flaky, what to do instead, and the guardrails that catch them.',
    keywords: 'best practices habits anti-patterns sleep xpath isolation third party lint eslint no-floating-promises tsc update browsers ci',
    intro: `Most problems in a freshly migrated suite aren't Playwright problems. They're Selenium habits that came along for
      the ride: sleeps, brittle XPath, tests that depend on each other, a login in every test. Here are the common ones,
      each with what to do instead and where this guide covers it, followed by the tooling that stops them coming back.`,
    sections: [
      {
        id: 'habits',
        title: 'Habits and their replacements',
        table: [
          'Waiting and checking',
          ['Fixed pauses', 'Thread.sleep(2000);', "await expect(page.getByRole('status')).toHaveText('Saved');"],
          ['Explicit waits before actions', 'wait.until(ExpectedConditions.elementToBeClickable(save));', "await page.getByRole('button', { name: 'Save' }).click();   // waits itself"],
          ['Reading a value, then asserting', 'assertTrue(banner.isDisplayed());', "await expect(page.getByText('Welcome')).toBeVisible();"],
          ['Implicit wait for everything', 'driver.manage().timeouts().implicitlyWait(…);', '// nothing: actions and web-first assertions wait'],
          'Finding elements',
          ['Selectors tied to markup', 'By.xpath("//div[3]/form/button[@class=\'btn primary\']")', "page.getByRole('button', { name: 'Sign in' })"],
          ['Keeping element references', 'WebElement save = driver.findElement(…);  // later: stale', "const save = page.getByRole('button', { name: 'Save' });   // looked up on use"],
          ['Looping to find a row', 'for (WebElement row : rows) if (row.getText()…)', "page.getByRole('row').filter({ hasText: 'ada@example.com' })"],
          'Structure',
          ['Tests that depend on each other', '@Test(dependsOnMethods = "createOrder")', '// each test sets up its own data; shared setup goes in a setup project'],
          ['Logging in through the UI every test', 'loginPage.logIn(user, password);  // @BeforeMethod', "use: { storageState: 'playwright/.auth/user.json' }"],
          ['A base class holding the driver', 'class BaseTest { protected static ThreadLocal<WebDriver> driver; }', '// fixtures: test(…, async ({ page }) => …)'],
          ['Testing someone else\'s service', '// drive the real payment provider page', "await page.route('**/payments/**', route => route.fulfill({ json: ok }));"],
          'Evidence and debugging',
          ['Screenshot listeners', 'onTestFailure → getScreenshotAs(…)', "use: { trace: 'on-first-retry' }"],
          ['Retries that hide flakiness', '@Test(retryAnalyzer = Retry.class)', 'npx playwright test --fail-on-flaky-tests'],
        ],
        callout: {
          type: 'tip',
          body: `Each row has its own page: <a href="#/waits">Waits</a>, <a href="#/assertions">Assertions</a>,
            <a href="#/locators">Locators</a>, <a href="#/fixtures">Fixtures</a>, <a href="#/auth-reuse">Authentication
            Reuse</a>, <a href="#/network-mocking">Network Mocking</a> and <a href="#/trace-viewer">Trace Viewer</a>.`,
        },
      },
      {
        id: 'principles',
        title: 'Three principles behind the rules',
        body: `<ul>
            <li><strong>Test what the user sees.</strong> Rely on rendered text, roles and labels, not on function names,
              CSS classes or DOM structure. A refactor that changes no behaviour shouldn't break a test.</li>
            <li><strong>Keep every test independent.</strong> Each test gets its own browser context, storage and data, and
              can run alone, in any order, on any worker. Repeated setup belongs in hooks, fixtures or setup projects, not in
              an earlier test.</li>
            <li><strong>Only test what you control.</strong> Mock third-party services, such as payment providers, maps and
              analytics, at the network level, and control your test data. If you use a shared environment, make sure the
              data you rely on doesn't change under you.</li>
          </ul>`,
        callout: {
          type: 'diff',
          body: `Selenium suites often order tests on purpose: create in one test, edit in the next, delete in the last. Playwright
            runs tests in parallel and in any order by default, so a suite like that fails in confusing ways. Make each test
            create what it needs, through the <a href="#/api-testing">API</a> when possible.`,
        },
      },
      {
        id: 'guardrails',
        title: 'Guardrails that catch the mistakes',
        body: `<p>The Java compiler stops a whole class of mistakes before a test runs. In TypeScript you add that safety net
          yourself. The most important rule catches a missing <code>await</code>, which <code>tsc</code> alone doesn't: a
          call without <code>await</code> is valid TypeScript.</p>`,
        compare: {
          sel: { file: 'pom.xml', lang: 'xml' },
          pw: { file: 'eslint.config.mjs' },
          segs: [
            [`<!-- the compiler catches type errors as part of mvn test;
     Checkstyle / SpotBugs for style and bug patterns -->
<plugin>
  <groupId>com.github.spotbugs</groupId>
  <artifactId>spotbugs-maven-plugin</artifactId>
</plugin>`, `
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  tseslint.configs.recommended,
  {
    files: ['**/*.ts'],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error',
    },
  },
);`],
          ],
        },
        callout: [
          {
            type: 'warn',
            title: 'TypeScript version',
            body: `<code>typescript-eslint</code> 8.74 supports TypeScript up to 6.0, while <code>npm i -D typescript</code> now
              installs 7.0, and npm refuses to install the two together. Pin the compiler for now:
              <code>npm i -D typescript@~6.0 eslint typescript-eslint</code>. With that setup, a test containing
              <code>page.goto('/login');</code> without <code>await</code> fails <code>npx eslint tests</code> with
              "Promises must be awaited…".`,
          },
          {
            type: 'tip',
            title: 'The rest of the checklist',
            body: `<ul>
                <li>Run <code>npx tsc --noEmit</code> on CI before the tests (<a href="#/async-await/project-setup">how</a>).</li>
                <li>Set <code>forbidOnly: !!process.env.CI</code> so a forgotten <code>test.only</code> can't skip the suite.</li>
                <li>Keep Playwright current: <code>npm install -D @playwright/test@latest</code>, then
                  <code>npx playwright install --with-deps</code> for the matching browsers.</li>
                <li>On CI, install only the browsers you run, for example <code>npx playwright install chromium --with-deps</code>.</li>
              </ul>`,
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  {
    id: 'java-or-ts',
    group: 'Strategy & Ecosystem',
    title: 'Playwright for Java or TypeScript?',
    summary: 'Playwright also has a Java API. What you keep, what you give up, and how to decide for your team.',
    keywords: 'java typescript language choice playwright java junit testng usePlaywright maven decision runner',
    intro: `This guide teaches Playwright in TypeScript, but Playwright also ships an official Java library, which a team of
      Java engineers may reasonably prefer. The browser automation is the same in every language; in the Playwright docs'
      words, "all core features for automating the browser are supported in all languages, while testing ecosystem
      integration is different". That second half is what the decision turns on.`,
    sections: [
      {
        id: 'same-api',
        title: 'The same API in both languages',
        compare: {
          sel: { file: 'CheckoutTest.java', label: 'Playwright', sub: 'Java + JUnit' },
          pw: { file: 'checkout.spec.ts' },
          segs: [
            [`import com.microsoft.playwright.Page;
import com.microsoft.playwright.junit.UsePlaywright;
import com.microsoft.playwright.options.AriaRole;
import org.junit.jupiter.api.Test;
import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;`, `import { test, expect } from '@playwright/test';`],
            [`
@UsePlaywright
public class CheckoutTest {
  @Test
  void showsConfirmation(Page page) {`, `
test('shows confirmation', async ({ page }) => {`],
            [`    page.navigate("https://shop.example.com/checkout");
    page.getByLabel("Email").fill("ada@example.com");
    page.getByRole(AriaRole.BUTTON,
        new Page.GetByRoleOptions().setName("Place order")).click();`, `  await page.goto('https://shop.example.com/checkout');
  await page.getByLabel('Email').fill('ada@example.com');
  await page.getByRole('button', { name: 'Place order' }).click();`],
            [`    assertThat(page.getByRole(AriaRole.HEADING)).hasText("Thank you");
  }
}`, `  await expect(page.getByRole('heading')).toHaveText('Thank you');
});`],
          ],
        },
        callout: {
          type: 'tip',
          body: `Locators, auto-waiting and the retrying <code>assertThat(…)</code> assertions are all there in Java. The left side
            is Playwright's Java API, not Selenium.`,
        },
      },
      {
        id: 'runner',
        title: 'What changes: the test runner',
        body: `<p>Playwright Test, the runner this guide uses, exists only for Node.js. In Java you run Playwright inside JUnit
          or TestNG, and you rebuild the runner features yourself or do without them.</p>`,
        compare: {
          sel: { lang: 'text', label: 'Playwright', sub: 'Java' },
          pw: { lang: 'text', label: 'Playwright', sub: 'TypeScript' },
          segs: [
            [`JUnit 5 with @UsePlaywright (experimental), or your own TestNG setup`, `Playwright Test, built in`],
            [`Fixtures: page, browserContext, browser, playwright, request`, `Built-in fixtures plus your own with test.extend()`],
            [`Parallel: JUnit config, one Playwright instance per thread`, `Parallel workers by default, plus --shard across machines`],
            [`Browsers and devices: your own parameterisation`, `projects in playwright.config.ts`],
            [`Retries: JUnit / TestNG mechanisms`, `retries, with flaky tests reported separately`],
            [`Traces: start and stop context.tracing() yourself`, `trace: 'on-first-retry', linked from the report`],
            [`Reports: Surefire, Allure, ...`, `HTML report with traces, screenshots and steps`],
            [`No equivalent`, `UI mode, watch mode, toHaveScreenshot(), the VS Code extension`],
          ],
        },
      },
      {
        id: 'decide',
        title: 'How to decide',
        body: `<p><strong>Lean towards Java</strong> if:</p>
          <ul>
            <li>the people writing and maintaining tests are Java engineers who won't be learning TypeScript;</li>
            <li>tests live inside a Java codebase and reuse its builders, API clients or test data;</li>
            <li>you depend on existing Java reporting, test management or CI plumbing that would be costly to replace.</li>
          </ul>
          <p><strong>Lean towards TypeScript</strong> if:</p>
          <ul>
            <li>you want the whole toolkit: UI mode, traces on retry, projects, sharding, screenshot assertions;</li>
            <li>front-end developers will contribute tests in the same language as the app;</li>
            <li>you're starting a new suite, and want to follow the docs and examples, most of which are written in TypeScript first.</li>
          </ul>`,
        callout: {
          type: 'diff',
          title: 'A middle path',
          body: `Some teams port to Playwright for Java first, which removes the flakiness of WebDriver with the smallest change,
            and move to TypeScript later for the runner features. If you expect to end up in TypeScript, going straight there
            avoids migrating twice.`,
        },
      },
      {
        id: 'java-start',
        title: 'If you choose Java',
        compare: {
          sel: { file: 'pom.xml', lang: 'xml', label: 'Playwright', sub: 'Java setup' },
          pw: { file: 'terminal', lang: 'shell', label: 'Terminal', sub: 'Maven' },
          segs: [
            [`<dependency>
  <groupId>com.microsoft.playwright</groupId>
  <artifactId>playwright</artifactId>
  <version>1.65.1</version>
</dependency>`, `# browsers download on first run; or install them explicitly:
mvn exec:java -e -D exec.mainClass=com.microsoft.playwright.CLI -D exec.args="install"`],
            [`<!-- src/test/resources/junit-platform.properties -->
<!-- junit.jupiter.execution.parallel.enabled = true -->
<!-- junit.jupiter.execution.parallel.mode.classes.default = concurrent -->`, `# open a trace recorded with context.tracing()
mvn exec:java -e -D exec.mainClass=com.microsoft.playwright.CLI -D exec.args="show-trace trace.zip"`],
          ],
        },
        callout: {
          type: 'tip',
          body: `Options such as headless mode or a base URL go in an <code>OptionsFactory</code> class named in the annotation:
            <code>@UsePlaywright(MyOptions.class)</code>. Most pages of this guide still apply: the locators, assertions and
            network features are the same, only the syntax differs.`,
        },
      },
    ],
  },

  /* ================================================================== */
  {
    id: 'selenium-grid',
    group: 'Strategy & Ecosystem',
    title: 'Running on Selenium Grid',
    summary: 'Point Playwright at an existing Grid with one environment variable. Experimental, and Chrome and Edge only.',
    keywords: 'selenium grid remote selenium_remote_url hub node docker standalone chromium edge experimental capabilities',
    intro: `Playwright doesn't need a Grid: it runs tests in parallel workers and splits a suite across machines with
      <a href="#/parallel/sharding">sharding</a>. But if your company already runs a Selenium Grid, for example for
      licensed browsers or an on-premises device lab, Playwright can launch Chrome and Edge on it. The feature is
      <strong>experimental</strong>, and the Playwright docs warn it may break in the future.`,
    sections: [
      {
        id: 'connect',
        title: 'Connecting',
        compare: {
          sel: { file: 'DriverFactory.java' },
          pw: { file: 'terminal', lang: 'shell' },
          segs: [
            [`WebDriver driver = new RemoteWebDriver(
    new URL("http://grid.example.com:4444"), new ChromeOptions());`, `# no code changes: set one environment variable
SELENIUM_REMOTE_URL=http://grid.example.com:4444 npx playwright test`],
            [`ChromeOptions options = new ChromeOptions();
options.setCapability("mygrid:options", Map.of("os", "windows"));`, `SELENIUM_REMOTE_URL=http://grid.example.com:4444 \\
SELENIUM_REMOTE_CAPABILITIES="{'mygrid:options':{os:'windows'}}" \\
npx playwright test`],
            [`// auth: a ClientConfig with credentials`, `SELENIUM_REMOTE_URL=http://grid.example.com:4444 \\
SELENIUM_REMOTE_HEADERS="{'Authorization':'Basic b64enc'}" \\
npx playwright test`],
          ],
        },
        callout: {
          type: 'tip',
          body: `Connection problems? Run with <code>DEBUG=pw:browser*</code> to see each step of the handshake with the Grid.`,
        },
      },
      {
        id: 'docker',
        title: 'Trying it with Docker',
        compare: {
          sel: { file: 'terminal', lang: 'shell' },
          pw: { file: 'terminal', lang: 'shell' },
          segs: [
            [`# a standalone Grid with Chromium`, `docker run -d -p 4444:4444 --shm-size="2g" \\
  -e SE_NODE_GRID_URL="http://localhost:4444" \\
  selenium/standalone-chromium:latest`],
            [`mvn test -Dgrid.url=http://localhost:4444`, `SELENIUM_REMOTE_URL=http://localhost:4444 npx playwright test`],
          ],
        },
        callout: {
          type: 'warn',
          body: `Set <code>SE_NODE_GRID_URL</code> on the nodes. Playwright talks to the node directly over the Chrome DevTools
            Protocol, so nodes must be reachable from the machine running the tests, not just the hub.`,
        },
      },
      {
        id: 'limits',
        title: 'Limits',
        body: `<ul>
            <li><strong>Google Chrome and Microsoft Edge only.</strong> Firefox and WebKit tests can't run on a Grid.</li>
            <li><strong>Selenium 4.</strong> The connection relies on Selenium 4 exposing the Chrome DevTools Protocol;
              Selenium 3 is supported on a best-effort basis.</li>
            <li><strong>Experimental.</strong> It's prioritised accordingly, and could stop working if Selenium changes how it
              exposes the protocol.</li>
          </ul>`,
        callout: {
          type: 'diff',
          body: `Treat the Grid as a bridge while you migrate, not the destination. Most teams find that Playwright's own
            workers and sharding, on ordinary CI machines, replace the Grid entirely and run faster.`,
        },
      },
    ],
  },

  /* ================================================================== */
  {
    id: 'library',
    group: 'Strategy & Ecosystem',
    title: 'Playwright Without the Test Runner',
    summary: 'The playwright package on its own, for scripts and tools: the closest thing to a plain Selenium main() program.',
    keywords: 'library playwright package script node chromium.launch scraping screenshot automation without test runner standalone',
    intro: `Everything so far uses <code>@playwright/test</code>, the test runner. Underneath is the
      <code>playwright</code> library: browsers, contexts, pages and locators, with no tests, fixtures or reports. It's the
      closest match to a Selenium program with a <code>main()</code> method, and the right tool for scripts: screenshots,
      monitoring, data setup, scraping. For end-to-end tests the Playwright docs recommend the runner.`,
    sections: [
      {
        id: 'script',
        title: 'A script, side by side',
        compare: {
          sel: { file: 'StatusScreenshot.java' },
          pw: { file: 'status-screenshot.mts' },
          segs: [
            [`public static void main(String[] args) throws IOException {
  WebDriver driver = new ChromeDriver();
  try {`, `import { chromium } from 'playwright';

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });`],
            [`    driver.manage().window().setSize(new Dimension(1280, 720));
    driver.get("https://example.com/status");`, `  await page.goto('https://example.com/status');`],
            [`    File shot = ((TakesScreenshot) driver).getScreenshotAs(OutputType.FILE);
    Files.copy(shot.toPath(), Path.of("status.png"));`, `  await page.screenshot({ path: 'status.png' });`],
            [`  } finally {
    driver.quit();
  }
}`, `} finally {
  await browser.close();
}`],
          ],
        },
        callout: {
          type: 'tip',
          body: `Install with <code>npm i -D playwright</code>, then <code>npx playwright install chromium</code> for the
            browser. Node.js 22.18 and later run TypeScript files directly by stripping the types:
            <code>node status-screenshot.mts</code>. Use the <code>.mts</code> extension (or set <code>"type": "module"</code>
            in <code>package.json</code>): <code>npm init -y</code> now writes <code>"type": "commonjs"</code>, and Node then
            rejects the <code>import</code> line in a plain <code>.ts</code> file.`,
        },
      },
      {
        id: 'differences',
        title: 'What the runner was doing for you',
        compare: {
          sel: { lang: 'text', label: 'Library', sub: 'playwright' },
          pw: { lang: 'text', label: 'Test runner', sub: '@playwright/test' },
          segs: [
            [`import { chromium } from 'playwright'`, `import { test, expect } from '@playwright/test'`],
            [`Launch a browser, create a context and page yourself`, `A fresh context and page per test, as fixtures`],
            [`Close the context and browser yourself`, `Cleaned up automatically`],
            [`No web-first assertions: check values yourself`, `expect(locator) retries until it passes`],
            [`Most operations time out after 30 s`, `Operations don't time out; each test has a 30 s limit`],
            [`Traces: context.tracing.start() / stop()`, `use: { trace: … } in the config`],
            [`node my-script.mts`, `npx playwright test`],
          ],
        },
        callout: {
          type: 'diff',
          body: `If a script grows assertions, retries and a growing list of cases, it has become a test suite: move it to
            <code>@playwright/test</code> rather than rebuilding the runner by hand.`,
        },
      },
    ],
  },

  /* ================================================================== */
  {
    id: 'ai-agents',
    group: 'Strategy & Ecosystem',
    title: 'AI Agents & MCP',
    summary: 'Playwright\'s planner, generator and healer agents, the Playwright MCP server, and using AI on a migration with care.',
    keywords: 'ai agents planner generator healer init-agents mcp model context protocol claude copilot vscode llm generate heal tests',
    intro: `Playwright ships two pieces for AI coding assistants. <strong>Test agents</strong> plan, write and repair
      Playwright tests inside your repository. The <strong>Playwright MCP server</strong> lets an assistant drive a browser,
      reading the page through its accessibility tree rather than screenshots. Selenium has no counterpart to either.`,
    sections: [
      {
        id: 'agents',
        title: 'The three test agents',
        body: `<ul>
            <li><strong>Planner</strong> explores the app and writes a Markdown test plan into <code>specs/</code>, from a
              request such as "plan tests for guest checkout" and, optionally, a requirements document.</li>
            <li><strong>Generator</strong> turns a plan into test files under <code>tests/</code>, checking selectors and
              assertions against the live app as it goes.</li>
            <li><strong>Healer</strong> runs a failing test, inspects the current page, patches locators, waits or data, and
              re-runs until it passes. If it concludes the feature itself is broken, it marks the test as skipped.</li>
          </ul>`,
        compare: {
          sel: { file: 'terminal', lang: 'shell' },
          pw: { file: 'terminal', lang: 'shell' },
          segs: [
            ['', `# pick your assistant: claude, copilot, codex, opencode or vscode
npx playwright init-agents --loop=claude`],
            ['', `# what it writes (for --loop=claude):
#   .claude/agents/playwright-test-planner.md
#   .claude/agents/playwright-test-generator.md
#   .claude/agents/playwright-test-healer.md
#   .mcp.json                 the agents' browser tools
#   tests/seed.spec.ts        where every run starts`],
          ],
        },
        callout: [
          {
            type: 'tip',
            title: 'The seed test',
            body: `<code>tests/seed.spec.ts</code> starts as an empty test. Put your setup in it, such as custom fixtures or a
              login, and the agents start every exploration from that state.`,
          },
          {
            type: 'warn',
            body: `The agent definitions are tied to your Playwright version: re-run <code>init-agents</code> after upgrading.
              In VS Code, the agent workflow needs VS Code 1.105 or later.`,
          },
        ],
      },
      {
        id: 'mcp',
        title: 'The Playwright MCP server',
        body: `<p>MCP (Model Context Protocol) is how assistants such as Claude, Copilot and Cursor call external tools. The
          Playwright MCP server gives them tools to open pages, click, type, read accessibility snapshots, take screenshots,
          and watch or mock network traffic.</p>`,
        compare: {
          sel: { file: 'mcp config', lang: 'text', label: 'Any MCP client', sub: 'JSON config' },
          pw: { file: 'terminal', lang: 'shell', label: 'Claude Code', sub: 'one command' },
          segs: [
            [`{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest"]
    }
  }
}`, `claude mcp add playwright npx @playwright/mcp@latest`],
          ],
        },
        callout: {
          type: 'warn',
          body: `One of the server's tools, <code>browser_run_code_unsafe</code>, runs arbitrary code in the Playwright process.
            The Playwright docs call it "RCE-equivalent — only enable it for trusted MCP clients".`,
        },
      },
      {
        id: 'migration',
        title: 'Using AI on a migration',
        body: `<p>Assistants are good at the mechanical part of a migration: turning a Selenium class into a first-draft
          Playwright file. They also repeat the habits in their input, so a literal translation keeps sleeps, XPath and
          <code>isDisplayed()</code> checks. Review every generated test the way you would a colleague's:</p>
          <ul>
            <li>locators are user-facing (<a href="#/locators/user-facing">role, label, text</a>) and actually match the app;</li>
            <li>assertions are web-first, with no <code>expect(await …)</code> and no sleeps;</li>
            <li>every action is awaited (the <a href="#/best-practices/guardrails">lint rule</a> checks this for you);</li>
            <li>the test sets up its own data and passes when run on its own.</li>
          </ul>`,
        callout: {
          type: 'tip',
          body: `Give the assistant this guide's patterns as instructions, for example "use getByRole and web-first assertions,
            never waitForTimeout", and the <a href="#/migration-checklist">Migration Checklist</a> as the definition of done.
            The Playwright docs note that generated tests may contain errors at first; that's what the healer is for.`,
        },
      },
    ],
  },
];
