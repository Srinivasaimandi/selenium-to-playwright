/* Configuration topics: The Config File, Projects, Timeouts, Starting Your App (webServer).
 * Same format as content/topics.js. Facts checked against Playwright 1.65 (docs and the type definitions);
 * the config snippets were type-checked and loaded with `npx playwright test --list`. */
window.TOPIC_GROUPS = window.TOPIC_GROUPS || {};
window.TOPIC_GROUPS.configuration = {

  /* ================================================================== */
  config: {
    id: 'config',
    group: 'Configuration',
    title: 'The Config File',
    summary: 'testng.xml, Surefire settings, config.properties and ChromeOptions, all in one typed playwright.config.ts.',
    keywords: 'playwright.config.ts defineconfig testng.xml pom surefire config.properties chromeoptions use options top-level test.use launchoptions',
    intro: `A Selenium project spreads its settings across <code>testng.xml</code> (suites, parallelism, listeners), the
      Surefire section of <code>pom.xml</code>, a <code>config.properties</code> file and a driver factory full of
      <code>ChromeOptions</code>. Playwright puts all of it in one file, <code>playwright.config.ts</code>. It's TypeScript,
      so your editor autocompletes every option and underlines typos.`,
    sections: [
      {
        id: 'anatomy',
        title: 'One file instead of four',
        compare: {
          sel: { file: 'testng.xml + config.properties', lang: 'xml' },
          pw: { file: 'playwright.config.ts' },
          segs: [
            [``, `import { defineConfig, devices } from '@playwright/test';
`],
            [`<suite name="Regression" parallel="methods" thread-count="4">`, `export default defineConfig({
  fullyParallel: true,
  workers: 4,`],
            [`  <packages><package name="tests.*"/></packages>`, `  testDir: './tests',`],
            [`  <!-- RetryAnalyzer on every @Test -->`, `  retries: process.env.CI ? 2 : 0,`],
            [`  <listeners>
    <listener class-name="listeners.ExtentReportListener"/>
  </listeners>`, `  reporter: [['list'], ['html']],`],
            [`<!-- config.properties: baseUrl=https://qa.example.com -->`, `  use: {
    baseURL: 'https://qa.example.com',`],
            [`<!-- EvidenceListener: screenshot on failure -->`, `    screenshot: 'only-on-failure',
    trace: 'on-first-retry',
  },`],
            [`  <test name="Chrome">
    <parameter name="browser" value="chrome"/>
  </test>`, `  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],`],
            [`</suite>`, `});`],
          ],
        },
        callout: {
          type: 'tip',
          body: `Hover any option in VS Code to read its documentation and allowed values. <code>defineConfig</code> exists only
            to give you those types; it doesn't change the config.`,
        },
      },
      {
        id: 'where',
        title: 'Top level or inside use?',
        body: `<p>Options come in two kinds. <strong>Top-level</strong> options control the test runner: which files run, how
          many at once, retries, timeouts and reports. Options inside <strong><code>use</code></strong> describe the browser
          context each test gets: base URL, viewport, locale, saved login, evidence on failure.</p>`,
        table: [
          'Top level: how the runner behaves',
          ['Where tests live', '<packages><package name="tests.*"/></packages>', "testDir: './tests'"],
          ['Which files are tests', '// Surefire includes: **/*Test.java', "testMatch: '**/*.spec.ts'"],
          ['Time per test', '@Test(timeOut = 30000)', 'timeout: 30_000'],
          ['Retry window per assertion', '// no equivalent: assertions check once', 'expect: { timeout: 5_000 }'],
          ['Retries', '@Test(retryAnalyzer = Retry.class)', 'retries: 2'],
          ['Parallel threads', '<suite parallel="methods" thread-count="4">', 'fullyParallel: true, workers: 4'],
          ['Fail if a test is focused', '// no equivalent', 'forbidOnly: !!process.env.CI'],
          ['Reports', '<listener class-name="…ExtentReportListener"/>', "reporter: [['html']]"],
          ['Artifacts folder', '// target/', "outputDir: 'test-results'"],
          ['Limit for the whole run', '// a CI job timeout', 'globalTimeout: 60 * 60 * 1000'],
          ['Start the app first', '// spring-boot-maven-plugin start/stop', "webServer: { command: 'npm run start', url: 'http://localhost:3000' }"],
          ['Browsers and environments', '<parameter name="browser" value="chrome"/>', "projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }]"],
          'Inside use: what every browser context gets',
          ['Base URL', 'config.getProperty("baseUrl")', "baseURL: 'https://qa.example.com'"],
          ['Headless, window size', 'options.addArguments("--headless=new", "--window-size=1280,720")', 'headless: true, viewport: { width: 1280, height: 720 }'],
          ['Locale, time zone', 'options.addArguments("--lang=de-DE")', "locale: 'de-DE', timezoneId: 'Europe/Berlin'"],
          ['Start signed in', '// log in again before every test', "storageState: 'playwright/.auth/user.json'"],
          ['Evidence on failure', '// a TestNG listener', "screenshot: 'only-on-failure', trace: 'on-first-retry', video: 'retain-on-failure'"],
          ['Action and page-load limits', 'driver.manage().timeouts().pageLoadTimeout(…)', 'actionTimeout: 10_000, navigationTimeout: 30_000'],
          ['Headers, basic auth, proxy', '// DevTools commands or a proxy', "extraHTTPHeaders: { 'X-Team': 'qa' }, httpCredentials: { username: 'u', password: 'p' }"],
          ['Self-signed certificates', 'options.setAcceptInsecureCerts(true)', 'ignoreHTTPSErrors: true'],
          ['Test id attribute', '// By.cssSelector("[data-qa=…]")', "testIdAttribute: 'data-qa'"],
        ],
        callout: {
          type: 'warn',
          title: 'Option at the wrong level?',
          body: `Your editor underlines <code>use: { retries: 2 }</code> or a top-level <code>baseURL</code>. But Playwright
            doesn't type-check when it runs, so the run still starts and the option does nothing. The same happens without any
            warning when the options come from a shared object you spread into the config. If a setting seems to have no
            effect, check which level it's at.`,
        },
      },
      {
        id: 'scopes',
        title: 'Overriding options for a project, file or group',
        body: `<p>A <code>use</code> option can be set at three levels, and the more specific one wins: the whole config, one
          project, or one file or <code>describe</code> block with <code>test.use()</code>.</p>`,
        compare: {
          sel: { file: 'Selenium' },
          pw: { file: 'Playwright' },
          segs: [
            [`// testng.xml: a different <parameter> per <test> block`, `
// playwright.config.ts: one project
{ name: 'german', use: { ...devices['Desktop Chrome'], locale: 'de-DE' } },`],
            [`
// one class needs a phone-sized window: build different ChromeOptions
public class MobileMenuTest extends BaseTest {
  @BeforeMethod
  public void resize() {
    driver.manage().window().setSize(new Dimension(375, 667));
  }
}`, `
// mobile-menu.spec.ts: every test in this file
test.use({ viewport: { width: 375, height: 667 } });`],
            ['', `
// just one group of tests
test.describe('French checkout', () => {
  test.use({ locale: 'fr-FR' });

  test('shows prices in euros', async ({ page }) => {
    // ...
  });
});`],
          ],
        },
        callout: {
          type: 'tip',
          body: `Inside a nested group, <code>test.use({ baseURL: undefined })</code> goes back to the value from the config.`,
        },
      },
      {
        id: 'launch',
        title: 'Raw browser flags',
        body: `<p>Most <code>ChromeOptions</code> arguments have a first-class Playwright option (see the table above). For the
          rest, <code>launchOptions</code> passes settings straight to the browser launch, and <code>channel</code> picks
          installed Chrome or Edge instead of the bundled Chromium.</p>`,
        compare: {
          sel: { file: 'DriverFactory.java' },
          pw: { file: 'playwright.config.ts' },
          segs: [
            [`ChromeOptions options = new ChromeOptions();`, `use: {`],
            [`options.setBinary("/path/to/chrome");   // or use the installed Chrome`, `  channel: 'chrome',          // 'chrome', 'msedge', 'chrome-beta', ...`],
            [`options.addArguments("--disable-gpu");`, `  launchOptions: {
    args: ['--disable-gpu'],   // Chromium command-line switches`],
            [`// slow everything down while debugging: no built-in option`, `    slowMo: 250,               // ms between actions
  },`],
            [`WebDriver driver = new ChromeDriver(options);`, `},`],
          ],
        },
        callout: {
          type: 'tip',
          body: `For values that change between machines or CI, read environment variables in the config; see
            <a href="#/data-driven/environment">Environments and parameters</a> and
            <a href="#/ci-cd/ci-settings">CI-friendly config</a>.`,
        },
      },
    ],
  },

  /* ================================================================== */
  projects: {
    id: 'projects',
    group: 'Configuration',
    title: 'Projects',
    summary: 'One suite, many runs: browsers, devices, environments, smoke vs. full, and setup that runs first.',
    keywords: 'projects cross browser testng.xml tests devices mobile environments staging smoke split dependencies setup teardown no-deps project flag',
    intro: `A <strong>project</strong> is a named run of your tests with its own settings. In TestNG you get the same effect
      by repeating <code>&lt;test&gt;</code> blocks in <code>testng.xml</code> with different parameters, or by keeping
      several suite files. Playwright runs every project by default, in parallel, and reports each one separately.`,
    sections: [
      {
        id: 'browsers',
        title: 'Browsers and devices',
        compare: {
          sel: { file: 'testng.xml', lang: 'xml' },
          pw: { file: 'playwright.config.ts' },
          segs: [
            [`<suite name="Cross-browser" parallel="tests">`, `export default defineConfig({
  projects: [`],
            [`  <test name="Chrome">
    <parameter name="browser" value="chrome"/>
    <packages><package name="tests.*"/></packages>
  </test>`, `    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },`],
            [`  <test name="Firefox">
    <parameter name="browser" value="firefox"/>
    <packages><package name="tests.*"/></packages>
  </test>`, `    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },`],
            [`  <!-- mobile: Chrome mobileEmulation or a device cloud -->`, `    { name: 'Mobile Chrome', use: { ...devices['Pixel 5'] } },
    { name: 'Mobile Safari', use: { ...devices['iPhone 12'] } },`],
            [`  <!-- installed Chrome: point at the binary -->`, `    { name: 'Google Chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },`],
            [`</suite>`, `  ],
});`],
          ],
        },
        callout: {
          type: 'tip',
          body: `<code>devices['Pixel 5']</code> sets the viewport, user agent, touch support and pixel ratio together. The
            <a href="#/browsers">Browsers &amp; Configuration</a> page covers choosing browsers in more detail.`,
        },
      },
      {
        id: 'environments',
        title: 'Environments',
        body: `<p>Projects aren't only for browsers. Any setting can differ, so one config can describe staging and
          production, each with its own base URL and retry policy.</p>`,
        compare: {
          sel: { file: 'pom.xml', lang: 'xml' },
          pw: { file: 'playwright.config.ts' },
          segs: [
            [`<profiles>`, `projects: [`],
            [`  <profile>
    <id>staging</id>
    <properties>
      <baseUrl>https://staging.example.com</baseUrl>
    </properties>
  </profile>`, `  {
    name: 'staging',
    use: { baseURL: 'https://staging.example.com' },
    retries: 2,
  },`],
            [`  <profile>
    <id>production</id>
    <properties>
      <baseUrl>https://www.example.com</baseUrl>
    </properties>
  </profile>`, `  {
    name: 'production',
    use: { baseURL: 'https://www.example.com' },
    retries: 0,
  },`],
            [`</profiles>
<!-- mvn test -Pstaging -->`, `],
// npx playwright test --project=staging`],
          ],
        },
      },
      {
        id: 'split',
        title: 'Smoke tests and the full suite',
        compare: {
          sel: { file: 'testng-smoke.xml', lang: 'xml' },
          pw: { file: 'playwright.config.ts' },
          segs: [
            [`<suite name="Smoke">
  <test name="smoke">
    <groups><run><include name="smoke"/></run></groups>
    <packages><package name="tests.*"/></packages>
  </test>
</suite>`, `projects: [
  {
    name: 'smoke',
    testMatch: /.*smoke.spec.ts/,
    retries: 0,
  },`],
            [`<!-- testng-regression.xml: everything else, with retries -->`, `  {
    name: 'regression',
    testIgnore: /.*smoke.spec.ts/,
    retries: 2,
  },
],`],
          ],
        },
        callout: {
          type: 'tip',
          body: `Tags work too: give the smoke project <code>grep: /@smoke/</code> instead of a file pattern (see
            <a href="#/organizing-tests">Tags &amp; Annotations</a>).`,
        },
      },
      {
        id: 'dependencies',
        title: 'Setup that runs first',
        body: `<p>A project can depend on other projects. Playwright runs the dependencies first; only when all their tests
          pass do the dependent projects start, in parallel. If a dependency fails, the projects that need it don't run.
          This is how you log in once or seed data before the real tests.</p>`,
        compare: {
          sel: { file: 'BaseTest.java' },
          pw: { file: 'playwright.config.ts' },
          segs: [
            [`
@BeforeSuite
public void logIn() {
  // runs before every class, inside the same TestNG run
}`, `
projects: [
  { name: 'setup', testMatch: '**/*.setup.ts', teardown: 'cleanup' },
  { name: 'cleanup', testMatch: '**/*.teardown.ts' },`],
            [`
@Test(dependsOnMethods = "logIn")
public void checkout() { ... }`, `
  {
    name: 'chromium',
    use: { ...devices['Desktop Chrome'] },
    dependencies: ['setup'],   // runs after setup; cleanup runs after it
  },
],`],
          ],
        },
        callout: [
          {
            type: 'diff',
            body: `Setup projects are ordinary tests, so they appear in the report and record traces. See
              <a href="#/global-setup">Global Setup &amp; Teardown</a> and <a href="#/auth-reuse">Authentication Reuse</a>
              for complete examples.`,
          },
          {
            type: 'tip',
            body: `Running one project with <code>--project=chromium</code> still runs its setup first. Add
              <code>--no-deps</code> to skip dependencies and teardowns, for example when you're iterating on one test and
              you're already logged in.`,
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  timeouts: {
    id: 'timeouts',
    group: 'Configuration',
    title: 'Timeouts',
    summary: 'Every Playwright timeout next to its Selenium counterpart, with defaults and how to change each one.',
    keywords: 'timeout timeouts test.slow settimeout expect timeout actiontimeout navigationtimeout globaltimeout implicit pageload script beforeall fixture',
    intro: `Selenium has implicit, page-load and script timeouts on the driver, explicit waits in the test, and TestNG's
      <code>timeOut</code> on top. Playwright has fewer knobs and different defaults: <strong>30 seconds per test</strong>
      and <strong>5 seconds per assertion</strong>, with actions and navigations bounded only by the test's own limit.
      The <a href="#/waits/timeouts">Waits</a> page has the short version; this is the full picture.`,
    sections: [
      {
        id: 'matrix',
        title: 'Every timeout, side by side',
        table: [
          'Set in playwright.config.ts',
          ['Whole test (default 30 s)', '@Test(timeOut = 30000)', 'timeout: 30_000'],
          ['Each web-first assertion (default 5 s)', 'new WebDriverWait(driver, Duration.ofSeconds(5))', 'expect: { timeout: 5_000 }'],
          ['Each action (default: no limit)', 'driver.manage().timeouts().implicitlyWait(…)', 'use: { actionTimeout: 10_000 }'],
          ['Each navigation (default: no limit)', 'driver.manage().timeouts().pageLoadTimeout(…)', 'use: { navigationTimeout: 30_000 }'],
          ['Whole run (default: no limit)', '<forkedProcessTimeoutInSeconds>3600</…>', 'globalTimeout: 60 * 60 * 1000'],
          'Set in the test',
          ['One test', '@Test(timeOut = 120000)', 'test.setTimeout(120_000);'],
          ['One slow test', '// raise timeOut by hand', 'test.slow();   // triples the timeout'],
          ['Every test in a group', '// timeOut on each method', 'test.describe.configure({ timeout: 60_000 });'],
          ['One assertion', 'new WebDriverWait(driver, Duration.ofSeconds(15)).until(…)', 'await expect(toast).toBeVisible({ timeout: 15_000 });'],
          ['One action', '// no per-call limit', "await page.getByText('Export').click({ timeout: 10_000 });"],
          ['One navigation', '// pageLoadTimeout is global', "await page.goto('/reports', { timeout: 60_000 });"],
          ['Async script', 'driver.manage().timeouts().scriptTimeout(…)', '// no separate limit: page.evaluate() counts against the test timeout'],
        ],
        callout: {
          type: 'warn',
          title: "Don't port implicitlyWait",
          body: `An implicit wait of 10 s is not the same as <code>actionTimeout: 10_000</code>. Playwright already waits for
            each element to be ready, and the test timeout stops a stuck action. Leave <code>actionTimeout</code> and
            <code>navigationTimeout</code> unset unless you have a reason; the Playwright docs say you shouldn't normally need
            them.`,
        },
      },
      {
        id: 'test',
        title: 'The test timeout',
        body: `<p>The test timeout covers the test function, the setup of its fixtures and its <code>beforeEach</code> hooks.
          <code>afterEach</code> hooks and fixture teardown get a separate budget of the same length, which starts when the
          test function finishes. When it runs out you see:</p>
          <p><code>Test timeout of 30000ms exceeded.</code></p>`,
        compare: {
          sel: { file: 'ReportTest.java' },
          pw: { file: 'report.spec.ts' },
          segs: [
            [`
@Test(timeOut = 120000)
public void exportsAYearOfData() { ... }`, `
test('exports a year of data', async ({ page }) => {
  test.setTimeout(120_000);
  // ...
});`],
            [`
// no equivalent: pick a number`, `
test('builds the annual report', async ({ page }) => {
  test.slow();   // 3 × the configured timeout
  // ...
});`],
            [`
// a slow @BeforeMethod eats into every test's timeOut`, `
test.beforeEach(async ({ page }, testInfo) => {
  // give every test that runs this hook 30 s more
  testInfo.setTimeout(testInfo.timeout + 30_000);
});`],
          ],
        },
        callout: {
          type: 'tip',
          body: `<code>test.slow()</code> scales with the config: if you raise <code>timeout</code> for CI, slow tests get three
            times the new value. That's usually better than hard-coding a number in the test.`,
        },
      },
      {
        id: 'assertions',
        title: 'Assertion, action and navigation timeouts',
        body: `<p>The assertion timeout is how long a web-first assertion keeps retrying. It's separate from the test timeout:
          a 5-second assertion inside a 30-second test fails after 5 seconds with a message like
          <code>expect.toHaveText with timeout 5000ms</code> in the call log.</p>`,
        compare: {
          sel: { file: 'OrderTest.java' },
          pw: { file: 'order.spec.ts' },
          segs: [
            [`
new WebDriverWait(driver, Duration.ofSeconds(20))
    .until(ExpectedConditions.textToBe(By.id("status"), "Shipped"));`, `
// this one backend job is slow: give just this check longer
await expect(page.getByTestId('status')).toHaveText('Shipped', { timeout: 20_000 });`],
            [`
driver.manage().timeouts().pageLoadTimeout(Duration.ofSeconds(60));
driver.get(baseUrl + "/reports");`, `
await page.goto('/reports', { timeout: 60_000 });`],
          ],
        },
        callout: {
          type: 'diff',
          body: `Raise timeouts on the one assertion or call that needs it, not for the whole suite. A global
            <code>expect: { timeout: 30_000 }</code> makes every genuine failure take 30 seconds to report.`,
        },
      },
      {
        id: 'suite',
        title: 'Hooks, fixtures and the whole run',
        compare: {
          sel: { file: 'Selenium / TestNG' },
          pw: { file: 'Playwright' },
          segs: [
            [`
@BeforeClass(timeOut = 60000)
public void seedData() { ... }`, `
test.beforeAll(async () => {
  test.setTimeout(60_000);   // this hook's own budget
  // ...
});`],
            [`
// a slow shared resource: no separate budget`, `
const test = base.extend<{ reportData: string }>({
  reportData: [async ({}, use) => {
    // ... slow setup ...
    await use('ready');
  }, { timeout: 60_000 }],   // this fixture's own budget
});`],
            [`
<!-- pom.xml: kill a hung run -->
<forkedProcessTimeoutInSeconds>3600</forkedProcessTimeoutInSeconds>`, `
// playwright.config.ts
globalTimeout: 60 * 60 * 1000,   // stop the whole run after an hour`],
          ],
        },
        callout: {
          type: 'tip',
          body: `<code>beforeAll</code> and <code>afterAll</code> hooks get the same length as the test timeout, but their own
            budget: a slow <code>beforeAll</code> doesn't use up the first test's time. When <code>globalTimeout</code> is hit,
            Playwright stops the run and reporters still write a report.`,
        },
      },
    ],
  },

  /* ================================================================== */
  webServer: {
    id: 'web-server',
    group: 'Configuration',
    title: 'Starting Your App',
    summary: 'webServer starts your app (or several) before the tests and stops it afterwards, locally and on CI.',
    keywords: 'webserver web server start app dev server spring boot maven plugin reuseexistingserver baseurl backend frontend ci local',
    intro: `Selenium suites usually assume the application is already running: someone starts it, a Jenkins stage deploys
      it, or a Maven plugin starts it before the integration tests. Playwright's <code>webServer</code> option starts your
      app, waits until it answers, runs the tests and stops it again, so <code>npx playwright test</code> works on a fresh
      checkout.`,
    sections: [
      {
        id: 'basic',
        title: 'Start the app before the tests',
        compare: {
          sel: { file: 'pom.xml', lang: 'xml' },
          pw: { file: 'playwright.config.ts' },
          segs: [
            [`<plugin>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-maven-plugin</artifactId>
  <executions>`, `export default defineConfig({
  webServer: {`],
            [`    <execution>
      <id>start-app</id>
      <phase>pre-integration-test</phase>
      <goals><goal>start</goal></goals>
    </execution>`, `    command: 'npm run start',
    url: 'http://localhost:3000',   // ready when this answers`],
            [`    <!-- local runs: is it already running? start it by hand -->`, `    reuseExistingServer: !process.env.CI,`],
            [`    <execution>
      <id>stop-app</id>
      <phase>post-integration-test</phase>
      <goals><goal>stop</goal></goals>
    </execution>
  </executions>
</plugin>`, `  },
  // stopped automatically after the run`],
            [`<!-- config.properties: baseUrl=http://localhost:8080 -->`, `  use: {
    baseURL: 'http://localhost:3000',
  },
});`],
          ],
        },
        callout: {
          type: 'tip',
          body: `<code>reuseExistingServer: !process.env.CI</code> means: on your laptop, use the app if it's already running
            (so your dev server isn't restarted every run); on CI, always start a fresh one and fail if the port is taken.`,
        },
      },
      {
        id: 'options',
        title: 'Useful options',
        body: `<ul>
            <li><code>url</code>: Playwright polls it until it returns a 2xx, 3xx, 400, 401, 402 or 403 status.</li>
            <li><code>timeout</code>: how long to wait for the app to come up. Defaults to 60 seconds.</li>
            <li><code>cwd</code> and <code>env</code>: where to run the command and with which variables. The command
              inherits your environment, plus <code>PLAYWRIGHT_TEST=1</code>.</li>
            <li><code>stdout</code> / <code>stderr</code>: the app's output is ignored and its errors are shown by default.
              Set <code>stdout: 'pipe'</code> to see everything when the app won't start.</li>
            <li><code>gracefulShutdown</code>: send <code>SIGTERM</code> or <code>SIGINT</code> and wait, instead of killing
              the process straight away. Ignored on Windows.</li>
            <li><code>wait</code>: treat the app as started when its output matches a regular expression, for apps that
              print a line such as "Listening on port 3000".</li>
          </ul>`,
        compare: {
          sel: { file: 'pom.xml', lang: 'xml' },
          pw: { file: 'playwright.config.ts' },
          segs: [
            [`<configuration>
  <wait>1000</wait>
  <maxAttempts>180</maxAttempts>`, `webServer: {
  command: 'npm run start',
  url: 'http://localhost:3000/health',
  timeout: 180_000,`],
            [`  <environmentVariables>
    <SPRING_PROFILES_ACTIVE>test</SPRING_PROFILES_ACTIVE>
  </environmentVariables>`, `  env: { NODE_ENV: 'test' },`],
            [`</configuration>`, `  stdout: 'pipe',
  gracefulShutdown: { signal: 'SIGTERM', timeout: 5_000 },
},`],
          ],
        },
      },
      {
        id: 'multiple',
        title: 'Frontend and backend together',
        compare: {
          sel: { file: 'terminal', lang: 'shell' },
          pw: { file: 'playwright.config.ts' },
          segs: [
            [`# start the API, start the UI, wait, then run the tests
docker compose up -d api web
mvn verify`, `webServer: [
  {
    name: 'API',
    command: 'npm run start:api',
    url: 'http://localhost:3333/health',
    reuseExistingServer: !process.env.CI,
  },
  {
    name: 'Web',
    command: 'npm run start:web',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
],`],
          ],
        },
        callout: {
          type: 'tip',
          body: `<code>name</code> prefixes each server's log lines, so you can tell whose output you're reading. A
            <code>command</code> can be anything, including <code>docker compose up</code>.`,
        },
      },
      {
        id: 'deployed',
        title: 'Local app or a deployed environment',
        body: `<p>When the tests run against an environment that's already deployed, there's nothing to start. Skip
          <code>webServer</code> when a base URL is given:</p>`,
        compare: {
          sel: { file: 'terminal', lang: 'shell' },
          pw: { file: 'playwright.config.ts' },
          segs: [
            [`mvn verify                          # starts the app via the plugin`, `const baseURL = process.env.BASE_URL;
`],
            [`mvn test -DbaseUrl=https://staging.example.com -DskipStart=true`, `export default defineConfig({
  webServer: baseURL ? undefined : {
    command: 'npm run start',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
  use: {
    baseURL: baseURL ?? 'http://localhost:3000',
  },
});
// BASE_URL=https://staging.example.com npx playwright test`],
          ],
        },
      },
    ],
  },
};
