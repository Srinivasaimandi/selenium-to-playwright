/* Visual & Accessibility topics: Visual Comparisons, Accessibility Testing, ARIA Snapshots.
 * Same format as content/topics.js. Verified by running the Playwright examples against Playwright 1.65.1 and
 * @axe-core/playwright 4.14.1 (messages and file names below are real output); Java axe API checked against the
 * com.deque.html.axe-core:selenium 4.14.1 jar. */
window.TOPIC_GROUPS = window.TOPIC_GROUPS || {};
window.TOPIC_GROUPS.visualA11y = [

  /* ================================================================== */
  {
    id: 'visual-testing',
    group: 'Visual & Accessibility',
    title: 'Visual Comparisons',
    summary: 'Screenshot tests built into the runner: baselines in git, masking, tolerances, and stable baselines across machines.',
    keywords: 'visual regression screenshot tohavescreenshot baseline golden ashot applitools percy pixel diff mask threshold update-snapshots docker',
    intro: `Selenium has no visual testing of its own. Teams add AShot and an image-diff step, or pay for a service such as
      Applitools or Percy. Playwright Test has it built in: <code>toHaveScreenshot()</code> takes a screenshot, compares it
      pixel by pixel with a baseline image committed next to the test, and shows you the difference when it fails.`,
    sections: [
      {
        id: 'first',
        title: 'Your first screenshot test',
        compare: {
          sel: { file: 'OrdersVisualTest.java' },
          pw: { file: 'orders.spec.ts' },
          segs: [
            [`
Screenshot actual = new AShot()
    .shootingStrategy(ShootingStrategies.viewportPasting(100))
    .takeScreenshot(driver);`, `
await expect(page).toHaveScreenshot('orders.png');`],
            [`
BufferedImage expected = ImageIO.read(new File("baselines/orders.png"));
ImageDiff diff = new ImageDiffer().makeDiff(expected, actual.getImage());
assertFalse(diff.hasDiff());`, ''],
            [`
// first run: save the baseline yourself
// ImageIO.write(actual.getImage(), "PNG", new File("baselines/orders.png"));`, '', 'Baselines are written for you'],
          ],
        },
        callout: [
          {
            type: 'pw',
            title: 'What happens on each run',
            body: `<ol>
            <li><strong>First run:</strong> there's no baseline yet, so the test fails with
              <code>A snapshot doesn't exist at …/orders.spec.ts-snapshots/orders-chromium-darwin.png, writing actual.</code>
              and saves the screenshot as the new baseline.</li>
            <li><strong>Review and commit</strong> the <code>orders.spec.ts-snapshots/</code> folder. The baseline is now part of
              the test.</li>
            <li><strong>Later runs</strong> compare against it. On a difference the test fails with a message such as
              <code>296 pixels (ratio 0.01 of all image pixels) are different.</code> and saves
              <code>orders-expected.png</code>, <code>orders-actual.png</code> and <code>orders-diff.png</code> in
              <code>test-results/</code>. The HTML report shows them side by side with a slider.</li>
          </ol>`,
          },
          {
            type: 'tip',
            body: `Screenshot one component instead of the whole page with <code>await expect(page.getByRole('table'))
              .toHaveScreenshot('orders-table.png')</code>. Smaller screenshots fail for fewer unrelated reasons.`,
          },
        ],
      },
      {
        id: 'stable',
        title: 'Keeping screenshots stable',
        body: `<p>Visual tests fail on anything that changes between runs: clocks, animations, a blinking cursor, a hover
          effect. Playwright waits until two consecutive screenshots match before comparing, and has options for the rest.</p>`,
        compare: {
          sel: { file: 'OrdersVisualTest.java' },
          pw: { file: 'orders.spec.ts' },
          segs: [
            [``, `await expect(page).toHaveScreenshot('orders.png', {`],
            [`((JavascriptExecutor) driver).executeScript(
    "document.querySelector('[data-testid=clock]').style.visibility = 'hidden'");`, `  mask: [page.getByTestId('clock')],      // painted over with a solid box`],
            [`// wait for animations to finish, or inject CSS that stops them`, `  animations: 'disabled',                 // finite ones jump to the end, infinite ones reset`],
            [`// the text cursor blinks: click elsewhere first`, `  caret: 'hide',                          // the default`],
            [``, `});`],
          ],
        },
        callout: [
          {
            type: 'tip',
            title: 'Hide whole areas with CSS',
            body: `Instead of injecting a <code>&lt;style&gt;</code> tag with JavaScript, point every screenshot at a stylesheet
              in the config: <code>expect: { toHaveScreenshot: { stylePath: './screenshot.css' } }</code>, with rules such as
              <code>iframe { visibility: hidden; }</code> for ads and chat widgets.`,
          },
          {
            type: 'tip',
            body: `A hover effect left over from the last click shows up in the screenshot. Move the mouse away first:
              <code>await page.mouse.move(-1, -1)</code>.`,
          },
        ],
      },
      {
        id: 'tolerance',
        title: 'How different is too different?',
        body: `<p>By default any changed pixel fails the comparison, but each pixel is compared with a small colour tolerance
          (<code>threshold</code>, 0 to 1, default 0.2), which absorbs anti-aliasing noise. Allow a few changed pixels when
          rendering wobbles slightly:</p>`,
        compare: {
          sel: { file: 'OrdersVisualTest.java' },
          pw: { file: 'playwright.config.ts' },
          segs: [
            [`
ImageDiff diff = new ImageDiffer().makeDiff(expected, actual.getImage());
assertTrue(diff.getDiffSize() < 100);`, `
// one assertion
await expect(page).toHaveScreenshot('orders.png', { maxDiffPixels: 100 });`],
            ['', `
// or a ratio of the whole image
await expect(page).toHaveScreenshot('orders.png', { maxDiffPixelRatio: 0.01 });`],
            [`// a constant in your base test class`, `
// defaults for every screenshot, in the config
expect: {
  toHaveScreenshot: { maxDiffPixels: 100, threshold: 0.2 },
},`],
          ],
        },
        callout: {
          type: 'warn',
          body: `Keep tolerances small. <code>maxDiffPixelRatio: 0.01</code> sounds strict, but 1% of a 1280×720 screenshot is
            over 9,000 pixels: enough to hide a changed button label. Prefer a small <code>maxDiffPixels</code>, or mask the
            part that really varies.`,
        },
      },
      {
        id: 'baselines',
        title: 'Baselines per browser and machine',
        body: `<p>Baselines are named <code>{name}-{project}-{platform}.png</code>, for example
          <code>orders-chromium-darwin.png</code>, because fonts and anti-aliasing differ between browsers and operating
          systems. A baseline made on a Mac will fail on a Linux CI agent. Make and update baselines in the same environment
          that compares them, which usually means Playwright's Docker image.</p>`,
        compare: {
          sel: { file: 'terminal', lang: 'shell' },
          pw: { file: 'terminal', lang: 'shell' },
          segs: [
            [`# re-take baselines: delete the old images, run with a "record" flag`, `npx playwright test --update-snapshots          # same as -u: rewrite the ones that differ`],
            ['', `npx playwright test --update-snapshots=missing  # only add baselines that don't exist yet`],
            [`# make baselines on the CI image to match CI rendering`, `docker run --rm --ipc=host -v "$PWD":/work -w /work \\
  mcr.microsoft.com/playwright:v1.65.1-noble \\
  npx playwright test --update-snapshots`],
          ],
        },
        callout: [
          {
            type: 'tip',
            body: `Use the image tag that matches the <code>@playwright/test</code> version in your <code>package.json</code>, so
              the browser builds are the same ones your tests expect.`,
          },
          {
            type: 'tip',
            title: 'Different folder layout',
            body: `<code>snapshotPathTemplate</code> in the config controls where baselines go, for example
              <code>'{testDir}/__screenshots__/{testFilePath}/{arg}{ext}'</code>. Leave out <code>{platform}</code> only if every
              run happens on the same OS.`,
          },
        ],
      },
      {
        id: 'text',
        title: 'Snapshots of text and data',
        body: `<p><code>toMatchSnapshot()</code> uses the same baseline workflow for strings and binary data, which is handy
          for an export file or a generated document.</p>`,
        compare: {
          sel: { file: 'ExportTest.java' },
          pw: { file: 'export.spec.ts' },
          segs: [
            [`
String csv = Files.readString(Path.of(downloadDir, "orders.csv"));
assertEquals(csv, Files.readString(Path.of("expected/orders.csv")));`, `
import fs from 'fs';
// ...
const download = await downloadPromise;
const csv = await fs.promises.readFile(await download.path(), 'utf8');
expect(csv).toMatchSnapshot('orders.csv');`],
          ],
        },
      },
    ],
  },

  /* ================================================================== */
  {
    id: 'accessibility',
    group: 'Visual & Accessibility',
    title: 'Accessibility Testing',
    summary: 'axe-core in both worlds: the Deque Selenium library and @axe-core/playwright have almost the same API.',
    keywords: 'accessibility a11y axe axe-core deque wcag violations axebuilder scan include exclude disablerules tags',
    intro: `Automated accessibility checks in both worlds use the same engine: Deque's <strong>axe-core</strong>. Deque
      publishes a Selenium library for Java and an <code>@axe-core/playwright</code> package for Playwright, and their APIs
      are nearly identical, so this is one of the easiest parts of a migration.`,
    sections: [
      {
        id: 'install',
        title: 'Installing',
        compare: {
          sel: { file: 'pom.xml', lang: 'xml' },
          pw: { file: 'terminal', lang: 'shell' },
          segs: [
            [`<dependency>
  <groupId>com.deque.html.axe-core</groupId>
  <artifactId>selenium</artifactId>
  <version>4.14.1</version>
  <scope>test</scope>
</dependency>`, `npm i -D @axe-core/playwright`],
          ],
        },
      },
      {
        id: 'scan',
        title: 'Scanning a page',
        compare: {
          sel: { file: 'OrdersA11yTest.java' },
          pw: { file: 'orders.a11y.spec.ts' },
          segs: [
            [`import com.deque.html.axecore.selenium.AxeBuilder;
import com.deque.html.axecore.results.Results;`, `import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';`],
            [`
@Test
public void ordersPageHasNoViolations() {
  driver.get(baseUrl + "/orders");`, `
test('orders page has no violations', async ({ page }) => {
  await page.goto('/orders');`],
            [`
  Results results = new AxeBuilder()
      .withTags(Arrays.asList("wcag2a", "wcag2aa", "wcag21a", "wcag21aa"))
      .analyze(driver);`, `
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();`],
            [`
  assertTrue(results.violationFree());
}`, `
  expect(results.violations).toEqual([]);
});`],
          ],
        },
        callout: {
          type: 'tip',
          body: `A failure prints each violation: its rule <code>id</code> (for example <code>image-alt</code> or
            <code>button-name</code>), its impact, the elements involved and a <code>helpUrl</code> explaining the fix. The WCAG
            tags limit the scan to the rules for those conformance levels; leave them out to run every rule.`,
        },
      },
      {
        id: 'scope',
        title: 'Part of a page, after interactions, and known exceptions',
        compare: {
          sel: { file: 'Selenium' },
          pw: { file: 'Playwright' },
          segs: [
            [`
driver.findElement(By.id("menu-button")).click();
new WebDriverWait(driver, Duration.ofSeconds(5))
    .until(ExpectedConditions.visibilityOfElementLocated(By.id("menu")));`, `
await page.getByRole('button', { name: 'Menu' }).click();
await page.locator('#menu').waitFor();   // scan what's on screen now`],
            [`
Results results = new AxeBuilder()
    .include("#menu")
    .analyze(driver);`, `
const results = await new AxeBuilder({ page })
  .include('#menu')
  .analyze();`],
            [`
new AxeBuilder()
    .exclude("#chat-widget")
    .disableRules(Arrays.asList("color-contrast"))
    .analyze(driver);`, `
await new AxeBuilder({ page })
  .exclude('#chat-widget')
  .disableRules(['color-contrast'])
  .analyze();`],
          ],
        },
        callout: {
          type: 'warn',
          body: `<code>exclude()</code> skips the element and everything inside it for <em>every</em> rule, not just the one
            with the known issue. Prefer <code>disableRules()</code> for a single known problem, and fix it rather than leaving
            the exception in place.`,
        },
      },
      {
        id: 'fixture',
        title: 'One configured scanner for every test',
        body: `<p>The Java habit is a helper in the base test class. In Playwright that becomes a
          <a href="#/fixtures">fixture</a>, so every test gets a scanner with the team's tags and exclusions.</p>`,
        compare: {
          sel: { file: 'BaseTest.java' },
          pw: { file: 'tests/axe-test.ts' },
          segs: [
            [`
protected AxeBuilder axe() {
  return new AxeBuilder()
      .withTags(Arrays.asList("wcag2a", "wcag2aa"))
      .exclude("#chat-widget");
}`, `
import { test as base } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

export const test = base.extend<{ makeAxeBuilder: () => AxeBuilder }>({
  makeAxeBuilder: async ({ page }, use) => {
    await use(() => new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .exclude('#chat-widget'));
  },
});
export { expect } from '@playwright/test';`],
            [`
// in a test
Results results = axe().analyze(driver);`, `
// in a test
const results = await makeAxeBuilder().analyze();`],
          ],
        },
      },
      {
        id: 'report',
        title: 'Reports and known issues',
        compare: {
          sel: { file: 'Selenium' },
          pw: { file: 'Playwright' },
          segs: [
            [`
// write results.getViolations() to a file, attach it in a listener`, `
test('orders page', async ({ page }, testInfo) => {
  // ...
  await testInfo.attach('accessibility-scan-results', {
    body: JSON.stringify(results, null, 2),
    contentType: 'application/json',
  });
});`],
            [`
// compare rule ids against a hand-kept list of known issues`, `
// fail only on NEW violations: snapshot a fingerprint of the known ones
const fingerprints = results.violations.map(v => ({
  rule: v.id,
  targets: v.nodes.map(n => n.target),
}));
expect(JSON.stringify(fingerprints, null, 2)).toMatchSnapshot('a11y-known-issues.json');`],
          ],
        },
        callout: {
          type: 'diff',
          title: 'What automation can and cannot find',
          body: `In the Playwright docs' words, automated tests "can detect some common accessibility problems such as missing
            or invalid properties. But many accessibility problems can only be discovered through manual testing." Treat a
            clean axe scan as the floor, not proof of accessibility.`,
        },
      },
    ],
  },

  /* ================================================================== */
  {
    id: 'aria-snapshots',
    group: 'Visual & Accessibility',
    title: 'ARIA Snapshots',
    summary: 'Assert a whole region\'s structure, text and state in one readable YAML block. Playwright-only.',
    keywords: 'aria snapshot tomatcharia snapshot accessibility tree yaml role name structure getaccessiblename getariarole template',
    intro: `An ARIA snapshot describes part of the page the way assistive technology sees it: roles, accessible names and
      states, as YAML. One <code>toMatchAriaSnapshot()</code> assertion can replace a dozen element-by-element checks, and
      it keeps passing when the markup or CSS changes but the page means the same thing. Selenium 4 can read one element's
      role and name (<code>getAriaRole()</code>, <code>getAccessibleName()</code>); it has nothing that checks a whole
      region at once.`,
    sections: [
      {
        id: 'what',
        title: 'One assertion instead of many',
        compare: {
          sel: { file: 'OrdersTest.java' },
          pw: { file: 'orders.spec.ts' },
          segs: [
            [`
assertEquals(driver.findElement(By.tagName("h1")).getText(), "Orders");

List<WebElement> items = driver.findElements(By.cssSelector("ul.recent li"));
assertEquals(items.get(0).getText(), "ORD-1 Coffee");
assertTrue(items.get(2).getText().contains("ORD-3"));

WebElement shipped = driver.findElement(By.id("show-shipped"));
assertTrue(shipped.isSelected());
assertEquals(shipped.getAccessibleName(), "Show shipped");

assertEquals(driver.findElement(By.id("export")).getAriaRole(), "button");`, `
await expect(page.getByRole('main')).toMatchAriaSnapshot(\`
  - heading "Orders" [level=1]
  - list "Recent orders":
    - listitem: ORD-1 Coffee
    - listitem: /ORD-3/
  - checkbox "Show shipped" [checked]
  - button "Export"
\`);`],
          ],
        },
        callout: {
          type: 'pw',
          body: `The template is a constraint, not a full copy of the page: it lists only what matters. Here it skips the
            second order, the paragraph with a timestamp, and the rest of the page, and uses a regular expression for the third
            order.`,
        },
      },
      {
        id: 'syntax',
        title: 'Reading the syntax',
        body: `<p>Each line is <code>- role "accessible name" [attribute]</code>; indentation means nesting. Text after a colon
          is the element's text content, and <code>/url</code> holds a link's address. This is what Playwright generates for a
          small page:</p>`,
        compare: {
          sel: { file: 'page.html', lang: 'xml', label: 'HTML', sub: 'the page' },
          pw: { file: 'generated by page.ariaSnapshot()', lang: 'yaml', label: 'ARIA snapshot', sub: 'YAML' },
          segs: [
            [`<nav aria-label="Main">
  <a href="/orders">Orders</a>
  <a href="/settings">Settings</a>
</nav>`, `- navigation "Main":
  - link "Orders":
    - /url: /orders
  - link "Settings":
    - /url: /settings`],
            [`<h1>Orders</h1>`, `- heading "Orders" [level=1]`],
            [`<ul aria-label="Recent orders">
  <li>ORD-1 Coffee</li>
  <li>ORD-2 Grinder</li>
</ul>`, `- list "Recent orders":
  - listitem: ORD-1 Coffee
  - listitem: ORD-2 Grinder`],
            [`<label><input type="checkbox" checked> Show shipped</label>`, `- checkbox "Show shipped" [checked]
- text: Show shipped`],
            [`<button>Export</button>
<img src="logo.png">
<button></button>`, `- button "Export"
- img
- button`],
          ],
        },
        callout: {
          type: 'tip',
          body: `Look at the last lines: an image with no alt text and a button with no name show up as a bare
            <code>- img</code> and <code>- button</code>. Snapshots double as a quick accessibility review.`,
        },
      },
      {
        id: 'matching',
        title: 'Partial and strict matching',
        body: `<ul>
            <li>Leave out a name (<code>- button</code>) or an attribute (<code>- checkbox</code>) to match any value.</li>
            <li>Names in quotes must match exactly (case-sensitive, with whitespace normalised); <code>/regex/</code> names
              match a pattern.</li>
            <li>Children are matched in order, and by default extra children are allowed: a template with two list items
              passes against a list of three.</li>
          </ul>`,
        compare: {
          sel: { file: 'OrdersTest.java' },
          pw: { file: 'orders.spec.ts' },
          segs: [
            [`assertEquals(driver.findElements(By.cssSelector("ul.recent li")).size(), 2);`, `
await expect(page.getByRole('list')).toMatchAriaSnapshot(\`
  - list:
    - /children: equal
    - listitem: ORD-1 Coffee
    - listitem: ORD-2 Grinder
\`);   // fails if the list has a third item`],
            ['', `
// playwright.config.ts: strict matching everywhere
expect: { toMatchAriaSnapshot: { children: 'equal' } },`],
          ],
        },
        callout: {
          type: 'tip',
          body: `<code>/children: equal</code> requires exactly these direct children; <code>deep-equal</code> applies that
            to every level below too; <code>contain</code> is the default.`,
        },
      },
      {
        id: 'generate',
        title: "Don't write snapshots by hand",
        compare: {
          sel: { file: 'Selenium', lang: 'text' },
          pw: { file: 'Playwright', lang: 'shell' },
          segs: [
            [`Write each assertion by hand`, `# codegen: use the "Assert snapshot" tool and click a region`],
            ['', `# or start empty and let a run fill it in:
#   await expect(page.getByRole('main')).toMatchAriaSnapshot('');
npx playwright test --update-snapshots`],
            ['', `# keep big snapshots in their own file
#   await expect(page.getByRole('main')).toMatchAriaSnapshot({ name: 'orders-main.aria.yml' });`],
            ['', `# see what Playwright sees
#   console.log(await page.getByRole('main').ariaSnapshot());`],
          ],
        },
        callout: [
          {
            type: 'tip',
            body: `For snapshots written inline in the test, <code>--update-snapshots</code> produces a patch file to apply with
              <code>git apply</code> by default; <code>--update-source-method=overwrite</code> edits the test file directly and
              <code>3way</code> leaves merge-conflict markers to review. Snapshots in <code>.aria.yml</code> files are written
              directly, once for all browsers.`,
          },
          {
            type: 'diff',
            title: 'Screenshot or ARIA snapshot?',
            body: `Use <a href="#/visual-testing">screenshots</a> when the look matters: layout, colours, charts. Use ARIA
              snapshots when the content and structure matter: they don't break on a font or colour change, don't need
              per-OS baselines, and read well in code review.`,
          },
        ],
      },
    ],
  },
];
