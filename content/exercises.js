/* Practice exercises: translate a Selenium (Java) snippet into Playwright (TypeScript).
 *
 * Exercise: { id, title, topic, level, brief, selenium, starter?, solution, checks: [...], hints?: [...] }
 *   topic     id of the guide topic it practises (linked from the exercise and shown on that topic's page)
 *   level     'Warm-up' | 'Core' | 'Stretch'
 *   brief     HTML: what the page under test looks like, so the user can pick good locators
 *   starter   code the editor starts with (defaults to an empty test named after the exercise)
 *   file      file name shown above the editor (defaults to <id>.spec.ts)
 *   seleniumLang  highlighting for the Selenium snippet (defaults to java; e.g. 'xml' for testng.xml)
 *
 * Check:  { label, re }            passes when the regex matches the normalized code
 *         { label, re, absent }    passes when it does NOT match
 *         { label, test: code => boolean }
 *   Normalized code has comments removed, every string in single quotes, and no whitespace except a single
 *   space between two words: `await page.getByRole('button',{name:'Save'}).click()`.
 *   Two checks are added to every exercise automatically: "no type errors" and "every action is awaited".
 */
(function () {
  const testStarter = name => `import { test, expect } from '@playwright/test';

test('${name}', async ({ page }) => {
  // Translate the Selenium code into Playwright here.

});
`;
  const before = (a, b) => code => {
    const i = code.search(a);
    const j = code.search(b);
    return i !== -1 && j !== -1 && i < j;
  };

  window.EXERCISES = [

    /* ------------------------------------------------------------------ */
    {
      id: 'open-and-check',
      title: 'Open a page and check where you are',
      topic: 'navigation',
      level: 'Warm-up',
      brief: `Open the sign-in page and assert its title and URL. In Playwright, page-level checks are web-first
        assertions on <code>page</code> itself, so they retry while the page settles.`,
      selenium: `
driver.get("https://shop.example.com/login");
Assert.assertEquals(driver.getTitle(), "Sign in · Shop");
Assert.assertTrue(driver.getCurrentUrl().contains("/login"));`,
      solution: `import { test, expect } from '@playwright/test';

test('open and check', async ({ page }) => {
  await page.goto('https://shop.example.com/login');
  await expect(page).toHaveTitle('Sign in · Shop');
  await expect(page).toHaveURL(/\\/login/);
});
`,
      checks: [
        { label: 'Opens the sign-in page with <code>page.goto()</code>', re: /page\.goto\('[^']*\/login'\)/ },
        { label: 'Asserts the title with <code>toHaveTitle()</code>', re: /expect\(page\)\.toHaveTitle\('Sign in · Shop'\)/ },
        { label: 'Asserts the URL with <code>toHaveURL()</code>', re: /expect\(page\)\.toHaveURL\(/ },
        { label: "Doesn't snapshot <code>page.title()</code> or <code>page.url()</code> into <code>expect</code>", re: /expect\((await )?page\.(title|url)\(\)\)/, absent: true },
      ],
      hints: [
        `<code>await expect(page).toHaveTitle('…')</code> and <code>await expect(page).toHaveURL(/login/)</code>.`,
        `<code>toHaveURL</code> accepts a string or a regular expression, which is the closest match to <code>contains()</code>.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'hooks',
      title: '@BeforeMethod becomes beforeEach',
      topic: 'first-test',
      level: 'Warm-up',
      brief: `A TestNG class with a setup method and one test. Recreate both with Playwright Test. The config has
        <code>baseURL</code> set, so <code>page.goto('/dashboard')</code> works. The greeting is the page's only
        <code>&lt;h1&gt;</code>.`,
      selenium: `
@BeforeMethod
public void openDashboard() {
    driver.get(BASE_URL + "/dashboard");
}

@Test
public void showsGreeting() {
    WebElement h1 = driver.findElement(By.tagName("h1"));
    Assert.assertEquals(h1.getText(), "Hello, Ada");
}`,
      starter: `import { test, expect } from '@playwright/test';

// Write a beforeEach hook and one test here.
`,
      solution: `import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/dashboard');
});

test('shows greeting', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hello, Ada');
});
`,
      checks: [
        { label: 'Uses a <code>test.beforeEach</code> hook', re: /test\.beforeEach\(async\(\{page\}\)=>/ },
        { label: 'The hook opens <code>/dashboard</code>', re: /page\.goto\('[^']*\/dashboard'\)/ },
        { label: 'Declares a <code>test(…)</code> with the <code>page</code> fixture', re: /test\('[^']+',async\(\{page\}\)=>/ },
        { label: 'Asserts the heading text with <code>toHaveText()</code>', re: /\)\.toHaveText\('Hello, Ada'\)/ },
        { label: 'Finds the heading by role, not by tag name', re: /getByRole\('heading'/ },
      ],
      hints: [
        `Hooks receive fixtures just like tests: <code>test.beforeEach(async ({ page }) => { … })</code>.`,
        `<code>page.getByRole('heading', { level: 1 })</code> targets the <code>&lt;h1&gt;</code>.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'login-form',
      title: 'Fill a login form the user-facing way',
      topic: 'locators',
      level: 'Warm-up',
      brief: `The inputs have visible labels <strong>Email</strong> and <strong>Password</strong>, and the submit
        button reads <strong>Sign in</strong>. Use locators a user would recognise instead of ids and CSS.`,
      selenium: `
driver.findElement(By.id("email")).sendKeys("ada@example.com");
driver.findElement(By.id("password")).sendKeys("s3cret!");
driver.findElement(By.cssSelector("button[type='submit']")).click();`,
      solution: `import { test, expect } from '@playwright/test';

test('login form', async ({ page }) => {
  await page.getByLabel('Email').fill('ada@example.com');
  await page.getByLabel('Password').fill('s3cret!');
  await page.getByRole('button', { name: 'Sign in' }).click();
});
`,
      checks: [
        { label: 'Finds the email field with <code>getByLabel(\'Email\')</code>', re: /getByLabel\('Email'/ },
        { label: 'Finds the password field with <code>getByLabel(\'Password\')</code>', re: /getByLabel\('Password'/ },
        { label: 'Types both values with <code>fill()</code>', test: c => /\.fill\('ada@example\.com'\)/.test(c) && /\.fill\('s3cret!'\)/.test(c) },
        { label: 'Clicks the button found by role and name', re: /getByRole\('button',\{name:'Sign in'[^}]*\}\)\.click\(\)/ },
        { label: 'No ids or CSS selectors', re: /locator\('[#.[]|locator\('button/, absent: true },
      ],
      hints: [
        `<code>sendKeys</code> becomes <code>fill</code>, which clears the field first.`,
        `<code>page.getByRole('button', { name: 'Sign in' })</code> matches the accessible name, which is the button text.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'delete-the-wait',
      title: 'Delete the WebDriverWait',
      topic: 'waits',
      level: 'Core',
      brief: `Clicking <strong>Save</strong> shows a toast, <code>&lt;div role="status"&gt;Changes saved&lt;/div&gt;</code>,
        a moment later. In Playwright the wait and the check collapse into one web-first assertion.`,
      selenium: `
driver.findElement(By.id("save")).click();
WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));
WebElement toast = wait.until(
    ExpectedConditions.visibilityOfElementLocated(By.cssSelector(".toast")));
Assert.assertEquals(toast.getText(), "Changes saved");`,
      solution: `import { test, expect } from '@playwright/test';

test('delete the wait', async ({ page }) => {
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('status')).toHaveText('Changes saved');
});
`,
      checks: [
        { label: 'Clicks the <strong>Save</strong> button by role', re: /getByRole\('button',\{name:'Save'[^}]*\}\)\.click\(\)/ },
        { label: 'Checks the toast with a retrying <code>toHaveText()</code>', re: /expect\([^;]*\)\.toHaveText\('Changes saved'\)/ },
        { label: 'No fixed sleep (<code>waitForTimeout</code>)', re: /waitForTimeout/, absent: true },
        { label: 'No separate wait step (<code>waitForSelector</code> / <code>waitFor</code>)', re: /waitForSelector|\.waitFor\(/, absent: true },
      ],
      hints: [
        `<code>click()</code> already waits for the button to be visible and enabled.`,
        `<code>await expect(locator).toHaveText('…')</code> retries until the text appears or the timeout passes.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'retrying-assertions',
      title: 'Assert the locator, not its value',
      topic: 'assertions',
      level: 'Core',
      brief: `Three elements carry test ids: <code>order-status</code>, <code>track</code> and <code>cancel</code>.
        Translate each assertion into its web-first equivalent. This is the most common migration mistake.`,
      selenium: `
WebElement status = driver.findElement(By.cssSelector("[data-testid='order-status']"));
Assert.assertEquals(status.getText(), "Shipped");

WebElement track = driver.findElement(By.cssSelector("[data-testid='track']"));
Assert.assertTrue(track.isDisplayed());

WebElement cancel = driver.findElement(By.cssSelector("[data-testid='cancel']"));
Assert.assertFalse(cancel.isEnabled());`,
      solution: `import { test, expect } from '@playwright/test';

test('retrying assertions', async ({ page }) => {
  await expect(page.getByTestId('order-status')).toHaveText('Shipped');
  await expect(page.getByTestId('track')).toBeVisible();
  await expect(page.getByTestId('cancel')).toBeDisabled();
});
`,
      checks: [
        { label: 'Uses <code>getByTestId()</code>', re: /getByTestId\('(order-status|track|cancel)'\)/ },
        { label: 'Status text: <code>toHaveText(\'Shipped\')</code>', re: /\)\.toHaveText\('Shipped'\)/ },
        { label: 'Track button: <code>toBeVisible()</code>', re: /\)\.toBeVisible\(\)/ },
        { label: 'Cancel button: <code>toBeDisabled()</code>', re: /\)\.(toBeDisabled\(\)|not\.toBeEnabled\(\))/ },
        { label: 'Never <code>expect(await …)</code>: pass the locator itself', re: /expect\(await /, absent: true },
        { label: 'No <code>isVisible()</code> / <code>isEnabled()</code> snapshots', re: /\.(isVisible|isEnabled|isDisabled|textContent|innerText)\(\)/, absent: true },
      ],
      hints: [
        `<code>expect(await status.textContent()).toBe('Shipped')</code> reads once and fails if the text is late.`,
        `<code>await expect(page.getByTestId('order-status')).toHaveText('Shipped')</code> keeps retrying.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'list-items',
      title: 'Lists without findElements',
      topic: 'locators',
      level: 'Core',
      brief: `The cart is a <code>&lt;ul&gt;</code> with three <code>&lt;li&gt;</code> items. A Playwright locator can
        match many elements; assert on the whole list, or pick one with <code>first()</code> / <code>nth()</code>.`,
      selenium: `
List<WebElement> items = driver.findElements(By.cssSelector("ul.cart li"));
Assert.assertEquals(items.size(), 3);
Assert.assertEquals(items.get(0).getText(), "Coffee beans");
Assert.assertTrue(items.get(2).getText().contains("Grinder"));`,
      solution: `import { test, expect } from '@playwright/test';

test('list items', async ({ page }) => {
  const items = page.getByRole('listitem');
  await expect(items).toHaveCount(3);
  await expect(items.first()).toHaveText('Coffee beans');
  await expect(items.nth(2)).toContainText('Grinder');
});
`,
      checks: [
        { label: 'Counts with <code>toHaveCount(3)</code>', re: /\.toHaveCount\(3\)/ },
        { label: 'First item: <code>first()</code> or <code>nth(0)</code> + <code>toHaveText</code>', re: /(first\(\)|nth\(0\))\)\.toHaveText\('Coffee beans'\)/ },
        { label: 'Third item: <code>nth(2)</code> + <code>toContainText</code>', re: /(nth\(2\)|last\(\))\)\.toContainText\('Grinder'\)/ },
        { label: 'No <code>count()</code> snapshot', re: /\.count\(\)/, absent: true },
      ],
      hints: [
        `<code>page.getByRole('listitem')</code> or <code>page.locator('ul.cart li')</code> both match all three items.`,
        `<code>nth()</code> is zero-based, like <code>List.get()</code>.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'form-controls',
      title: 'Dropdowns, checkboxes and uploads',
      topic: 'actions',
      level: 'Core',
      brief: `Three labelled controls: a <code>&lt;select&gt;</code> labelled <strong>Country</strong>, a checkbox
        labelled <strong>I accept the terms</strong>, and a file input labelled <strong>Profile photo</strong>.`,
      selenium: `
new Select(driver.findElement(By.id("country"))).selectByVisibleText("Canada");

WebElement terms = driver.findElement(By.id("terms"));
if (!terms.isSelected()) {
    terms.click();
}

driver.findElement(By.id("avatar")).sendKeys("/tmp/avatar.png");`,
      solution: `import { test, expect } from '@playwright/test';

test('form controls', async ({ page }) => {
  await page.getByLabel('Country').selectOption('Canada');
  await page.getByLabel('I accept the terms').check();
  await page.getByLabel('Profile photo').setInputFiles('/tmp/avatar.png');
});
`,
      checks: [
        { label: 'Picks the country with <code>selectOption()</code>', re: /selectOption\(('Canada'|\{label:'Canada'\})\)/ },
        { label: 'Ticks the box with <code>check()</code>', re: /\.check\(\)/ },
        { label: 'No <code>if (!isSelected())</code> guard: <code>check()</code> is already idempotent', re: /\bif\(/, absent: true },
        { label: 'Uploads with <code>setInputFiles()</code>', re: /setInputFiles\('\/tmp\/avatar\.png'\)/ },
      ],
      hints: [
        `There is no <code>Select</code> helper class: <code>selectOption</code> lives on the locator.`,
        `<code>check()</code> does nothing if the box is already ticked, and verifies it ended up checked.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'table-row',
      title: 'Find a row, click its button',
      topic: 'tables',
      level: 'Core',
      brief: `A users table where every row has an <strong>Edit</strong> button. Click the one in the row for
        <code>ada@example.com</code>, without looping over rows.`,
      selenium: `
List<WebElement> rows = driver.findElements(By.cssSelector("#users tbody tr"));
for (WebElement row : rows) {
    if (row.getText().contains("ada@example.com")) {
        row.findElement(By.cssSelector("button.edit")).click();
        break;
    }
}`,
      solution: `import { test, expect } from '@playwright/test';

test('table row', async ({ page }) => {
  await page
    .getByRole('row')
    .filter({ hasText: 'ada@example.com' })
    .getByRole('button', { name: 'Edit' })
    .click();
});
`,
      checks: [
        { label: 'Starts from the rows: <code>getByRole(\'row\')</code> or a <code>tr</code> locator', re: /getByRole\('row'|locator\('[^']*tr'\)/ },
        { label: 'Narrows to one row with <code>filter({ hasText })</code>', re: /filter\(\{hasText:('ada@example\.com'|\/[^/]*ada[^/]*\/[a-z]*)\}\)/ },
        { label: 'Clicks the <strong>Edit</strong> button inside that row', re: /getByRole\('button',\{name:'Edit'[^}]*\}\)\.click\(\)/ },
        { label: 'No loop: the locator does the searching', re: /\bfor\(|\.all\(\)|forEach\(/, absent: true },
      ],
      hints: [
        `Locators chain: <code>page.getByRole('row').filter({ hasText: '…' })</code> is still a locator.`,
        `Calling <code>.getByRole('button', …)</code> on that row searches only inside it.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'iframe',
      title: 'Type into an iframe without switching',
      topic: 'frames-tabs-alerts',
      level: 'Core',
      brief: `The card field lives in <code>&lt;iframe id="payment"&gt;</code> and is labelled
        <strong>Card number</strong>. The <strong>Pay now</strong> button is on the main page.`,
      selenium: `
driver.switchTo().frame("payment");
driver.findElement(By.name("card")).sendKeys("4242 4242 4242 4242");
driver.switchTo().defaultContent();
driver.findElement(By.id("pay")).click();`,
      solution: `import { test, expect } from '@playwright/test';

test('iframe', async ({ page }) => {
  const payment = page.frameLocator('#payment');
  await payment.getByLabel('Card number').fill('4242 4242 4242 4242');
  await page.getByRole('button', { name: 'Pay now' }).click();
});
`,
      checks: [
        { label: 'Scopes into the frame with <code>frameLocator()</code> or <code>contentFrame()</code>', re: /frameLocator\('[^']+'\)|\.contentFrame\(\)/ },
        { label: 'Fills the card number', re: /\.fill\('4242 4242 4242 4242'\)/ },
        { label: 'Clicks <strong>Pay now</strong> on the main page', re: /page\.getByRole\('button',\{name:'Pay now'[^}]*\}\)\.click\(\)/ },
        { label: 'Uses a frame locator rather than <code>page.frame()</code>', re: /page\.frame\(/, absent: true },
      ],
      hints: [
        `<code>page.frameLocator('#payment')</code> returns something you can call <code>getByLabel</code> on.`,
        `There's nothing to switch back from: keep using <code>page</code> for the main document.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'dialog',
      title: 'Accept a confirm() dialog',
      topic: 'frames-tabs-alerts',
      level: 'Core',
      brief: `Clicking <strong>Delete project</strong> opens <code>confirm('Delete this project?')</code>. Playwright
        dismisses dialogs automatically unless you register a handler <em>before</em> the click.`,
      selenium: `
driver.findElement(By.id("delete")).click();
Alert alert = driver.switchTo().alert();
Assert.assertEquals(alert.getText(), "Delete this project?");
alert.accept();`,
      solution: `import { test, expect } from '@playwright/test';

test('dialog', async ({ page }) => {
  page.once('dialog', async dialog => {
    expect(dialog.message()).toBe('Delete this project?');
    await dialog.accept();
  });
  await page.getByRole('button', { name: 'Delete project' }).click();
});
`,
      checks: [
        { label: 'Registers a <code>dialog</code> handler', re: /page\.(once|on)\('dialog',/ },
        { label: 'The handler is registered before the click', test: before(/page\.(once|on)\('dialog'/, /Delete project'[^}]*\}\)\.click\(\)/) },
        { label: 'Checks the message with <code>dialog.message()</code>', re: /\.message\(\)\)\.toBe\('Delete this project\?'\)/ },
        { label: 'Accepts the dialog', re: /\.accept\(\)/ },
      ],
      hints: [
        `<code>page.once('dialog', async dialog => { … })</code> handles exactly the next dialog.`,
        `Inside the handler, <code>expect(dialog.message()).toBe('…')</code> is a plain, non-retrying check, so no <code>await</code>.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'new-tab',
      title: 'Follow a link into a new tab',
      topic: 'frames-tabs-alerts',
      level: 'Core',
      brief: `The <strong>Open invoice</strong> link has <code>target="_blank"</code>. Instead of juggling window
        handles, wait for the <code>popup</code> event, which gives you the new tab as its own <code>Page</code>.`,
      selenium: `
String original = driver.getWindowHandle();
driver.findElement(By.linkText("Open invoice")).click();
for (String handle : driver.getWindowHandles()) {
    if (!handle.equals(original)) {
        driver.switchTo().window(handle);
    }
}
Assert.assertTrue(driver.getTitle().contains("Invoice"));`,
      solution: `import { test, expect } from '@playwright/test';

test('new tab', async ({ page }) => {
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Open invoice' }).click();
  const invoice = await popupPromise;
  await expect(invoice).toHaveTitle(/Invoice/);
});
`,
      checks: [
        { label: "Waits for the <code>'popup'</code> event (or the context's <code>'page'</code> event)", re: /waitForEvent\('(popup|page)'\)/ },
        { label: 'Starts waiting before clicking the link', test: before(/waitForEvent\('(popup|page)'\)/, /Open invoice'[^}]*\}\)\.click\(\)/) },
        { label: 'Clicks the link by role and name', re: /getByRole\('link',\{name:'Open invoice'[^}]*\}\)\.click\(\)/ },
        { label: 'Asserts the title on the new tab, not the original page', re: /expect\((?!page\))[\w$]+\)\.toHaveTitle\(/ },
      ],
      hints: [
        `Store the promise first: <code>const popupPromise = page.waitForEvent('popup');</code>, then click, then <code>await popupPromise</code>.`,
        `If you await the event before clicking, it waits forever because the click never happens.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'evidence-config',
      title: 'Capture evidence on failure, in config',
      topic: 'trace-viewer',
      level: 'Core',
      file: 'playwright.config.ts',
      brief: `A TestNG suite needs a retry analyzer and a listener to get evidence from CI failures. Replace both with
        <code>playwright.config.ts</code>: retry twice on CI only (<code>process.env.CI</code> is set there), record a trace
        when a test is retried, and keep screenshots and videos only for failures.`,
      selenium: `
public class RetryAnalyzer implements IRetryAnalyzer {
    private int count = 0;

    @Override
    public boolean retry(ITestResult result) {
        return System.getenv("CI") != null && count++ < 2;
    }
}

public class EvidenceListener implements ITestListener {
    @Override
    public void onTestFailure(ITestResult result) {
        // screenshot via TakesScreenshot, keep the browser log,
        // fetch the video from the Grid, attach it all to the report
    }
}`,
      starter: `import { defineConfig } from '@playwright/test';

export default defineConfig({
  // Retries, traces, screenshots and videos go here.
});
`,
      solution: `import { defineConfig } from '@playwright/test';

export default defineConfig({
  retries: process.env.CI ? 2 : 0,
  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
});
`,
      checks: [
        { label: 'Retries only on CI: <code>retries: process.env.CI ? 2 : 0</code>', re: /retries:process\.env\.CI\?[1-9]:0/ },
        { label: 'Records a trace for retried or failed tests', re: /trace:'(on-first-retry|retain-on-failure|retain-on-first-failure|on-all-retries|retain-on-failure-and-retries)'/ },
        { label: 'Screenshots only on failure', re: /screenshot:'(only-on-failure|on-first-failure)'/ },
        { label: 'Keeps video only for failures', re: /video:'(retain-on-failure|retain-on-first-failure|on-first-retry)'/ },
        { label: 'Evidence options sit inside <code>use: { … }</code>', re: /use:\{[^}]*(trace|screenshot|video):/ },
        { label: "Doesn't trace every single test (<code>'on'</code> is heavy)", re: /trace:'on'/, absent: true },
      ],
      hints: [
        `<code>retries</code> is a top-level option; <code>trace</code>, <code>screenshot</code> and <code>video</code> go inside <code>use</code>.`,
        `Hover an option in the editor to see every allowed value.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'timeouts-config',
      title: 'Translate the timeouts',
      topic: 'timeouts',
      level: 'Core',
      file: 'playwright.config.ts',
      brief: `The Selenium suite below sets four kinds of timeout. Give each test 60 seconds, let assertions retry for up to
        10 seconds and allow 45 seconds for page loads. One of the four shouldn't be ported at all.`,
      selenium: `
driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(10));
driver.manage().timeouts().pageLoadTimeout(Duration.ofSeconds(45));

@Test(timeOut = 60000)
public void placesAnOrder() { ... }

// every explicit wait in the suite:
new WebDriverWait(driver, Duration.ofSeconds(10));`,
      starter: `import { defineConfig } from '@playwright/test';

export default defineConfig({
  // Test, assertion and navigation timeouts go here.
});
`,
      solution: `import { defineConfig } from '@playwright/test';

export default defineConfig({
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    navigationTimeout: 45_000,
  },
});
`,
      checks: [
        { label: 'Each test gets 60 seconds: top-level <code>timeout</code>', test: c => /[{,]timeout:(60_?000|60\*1_?000)/.test(c.replace(/(expect|use):\{[^}]*\}/g, '')) },
        { label: 'Assertions retry for 10 seconds: <code>expect: { timeout }</code>', re: /expect:\{[^}]*timeout:(10_?000|10\*1_?000)/ },
        { label: 'Page loads get 45 seconds: <code>use: { navigationTimeout }</code>', re: /use:\{[^}]*navigationTimeout:(45_?000|45\*1_?000)/ },
        { label: "The implicit wait isn't ported as <code>actionTimeout</code>", re: /actionTimeout/, absent: true },
        { label: 'No runner <code>timeout</code> inside <code>use</code>', re: /use:\{[^}]*[{,]timeout:/, absent: true },
      ],
      hints: [
        `Runner options (<code>timeout</code>, <code>expect</code>) are top-level; <code>navigationTimeout</code> is a browser option, so it goes inside <code>use</code>.`,
        `Playwright already waits for elements before every action, so the implicit wait has no counterpart.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'visual-mask',
      title: 'A stable screenshot test',
      topic: 'visual-testing',
      level: 'Core',
      brief: `The orders page shows a live clock (<code>data-testid="clock"</code>) and a spinner animation. Compare the page
        with a baseline named <code>orders.png</code>, covering the clock instead of hiding it with JavaScript, and freeze
        animations instead of sleeping.`,
      selenium: `
((JavascriptExecutor) driver).executeScript(
    "document.querySelector('[data-testid=clock]').style.visibility = 'hidden'");
Thread.sleep(1000); // let the spinner settle

Screenshot actual = new AShot().takeScreenshot(driver);
BufferedImage expected = ImageIO.read(new File("baselines/orders.png"));
assertFalse(new ImageDiffer().makeDiff(expected, actual.getImage()).hasDiff());`,
      solution: `import { test, expect } from '@playwright/test';

test('visual mask', async ({ page }) => {
  await expect(page).toHaveScreenshot('orders.png', {
    mask: [page.getByTestId('clock')],
    animations: 'disabled',
  });
});
`,
      checks: [
        { label: 'Compares with <code>toHaveScreenshot(\'orders.png\')</code>', re: /expect\(page\)\.toHaveScreenshot\('orders\.png'/ },
        { label: 'Covers the clock with <code>mask</code>', re: /mask:\[[^\]]*clock/ },
        { label: 'Freezes animations', re: /animations:'disabled'/ },
        { label: 'No hiding elements with JavaScript', re: /\.evaluate\(|addStyleTag/, absent: true },
        { label: 'No fixed sleep', re: /waitForTimeout/, absent: true },
        { label: 'No hand-made <code>page.screenshot()</code> comparison', re: /page\.screenshot\(/, absent: true },
      ],
      hints: [
        `<code>mask</code> takes an array of locators and paints a box over each one.`,
        `The first run of a new screenshot test fails and writes the baseline; that's expected.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'axe-scan',
      title: 'An accessibility scan',
      topic: 'accessibility',
      level: 'Core',
      brief: `Scan the checkout page for WCAG A and AA problems, skip the third-party chat widget (<code>#chat-widget</code>),
        and fail on any violation. The editor knows the <code>@axe-core/playwright</code> types.`,
      selenium: `
driver.get(baseUrl + "/checkout");

Results results = new AxeBuilder()
    .withTags(Arrays.asList("wcag2a", "wcag2aa"))
    .exclude("#chat-widget")
    .analyze(driver);

assertTrue(results.violationFree());`,
      starter: `import { test, expect } from '@playwright/test';
// Import the axe builder here.

test('checkout is accessible', async ({ page }) => {
  await page.goto('/checkout');
  // Scan the page and assert there are no violations.

});
`,
      solution: `import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('checkout is accessible', async ({ page }) => {
  await page.goto('/checkout');
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa'])
    .exclude('#chat-widget')
    .analyze();
  expect(results.violations).toEqual([]);
});
`,
      checks: [
        { label: "Imports <code>AxeBuilder</code> from <code>'@axe-core/playwright'</code>", re: /import( AxeBuilder |\{AxeBuilder\})from'@axe-core\/playwright'/ },
        { label: 'Creates the builder with the page', re: /new AxeBuilder\(\{page\}\)/ },
        { label: 'Limits the scan to WCAG A and AA', test: c => /withTags\(\[[^\]]*'wcag2a'/.test(c) && /withTags\(\[[^\]]*'wcag2aa'/.test(c) },
        { label: 'Skips the chat widget', re: /exclude\('#chat-widget'\)/ },
        { label: 'Awaits <code>analyze()</code>', re: /await new AxeBuilder[^;]*\.analyze\(\)/ },
        { label: 'Asserts there are no violations', re: /expect\([\w$]+\.violations\)\.toEqual\(\[\]\)/ },
      ],
      hints: [
        `It's a default export: <code>import AxeBuilder from '@axe-core/playwright';</code>`,
        `The builder takes the page in its constructor, so <code>analyze()</code> takes no arguments.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'aria-region',
      title: 'One ARIA snapshot instead of five asserts',
      topic: 'aria-snapshots',
      level: 'Core',
      brief: `Replace the checks below with one <code>toMatchAriaSnapshot()</code> on the <code>main</code> region: the
        level-1 heading <strong>Orders</strong>, the <strong>Recent orders</strong> list with <strong>ORD-1 Coffee</strong> as
        its first item, the checked <strong>Show shipped</strong> checkbox and the <strong>Export</strong> button.`,
      selenium: `
assertEquals(driver.findElement(By.tagName("h1")).getText(), "Orders");

WebElement list = driver.findElement(By.cssSelector("ul.recent"));
assertEquals(list.getAccessibleName(), "Recent orders");
assertEquals(list.findElements(By.tagName("li")).get(0).getText(), "ORD-1 Coffee");

WebElement shipped = driver.findElement(By.id("show-shipped"));
assertTrue(shipped.isSelected());
assertEquals(shipped.getAccessibleName(), "Show shipped");

assertEquals(driver.findElement(By.id("export")).getAriaRole(), "button");`,
      solution: `import { test, expect } from '@playwright/test';

test('aria region', async ({ page }) => {
  await expect(page.getByRole('main')).toMatchAriaSnapshot(\`
    - heading "Orders" [level=1]
    - list "Recent orders":
      - listitem: ORD-1 Coffee
    - checkbox "Show shipped" [checked]
    - button "Export"
  \`);
});
`,
      checks: [
        { label: "One <code>toMatchAriaSnapshot()</code> on <code>getByRole('main')</code>", re: /expect\(page\.getByRole\('main'\)\)\.toMatchAriaSnapshot\(/ },
        { label: 'Heading <code>"Orders" [level=1]</code>', re: /- heading "Orders" \[level=1\]/ },
        { label: 'The <code>"Recent orders"</code> list with <code>ORD-1 Coffee</code>', re: /- list "Recent orders":[\s\S]*- listitem: "?ORD-1 Coffee"?/ },
        { label: 'The checked <code>"Show shipped"</code> checkbox', re: /- checkbox "Show shipped" \[checked(=true)?\]/ },
        { label: 'The <code>"Export"</code> button', re: /- button "Export"/ },
        { label: 'No element-by-element reads', re: /\.(textContent|innerText|isChecked|getAttribute)\(/, absent: true },
      ],
      hints: [
        `Each line is <code>- role "name" [attribute]</code>; indent children under their parent.`,
        `Only list what you want to check: extra items in the real list don't fail the default match.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'evaluate-args',
      title: 'Pass several values into the page',
      topic: 'events-js',
      level: 'Core',
      brief: `<code>page.evaluate()</code> takes a single argument. Pass both the prices and the multiplier in one object
        (or array), compute the total inside the page, and assert it's 120. No <code>arguments[]</code>.`,
      selenium: `
JavascriptExecutor js = (JavascriptExecutor) driver;
Long total = (Long) js.executeScript(
    "return arguments[0].reduce((sum, p) => sum + p, 0) * arguments[1];",
    List.of(10, 20, 30), 2);
assertEquals(total, 120L);`,
      solution: `import { test, expect } from '@playwright/test';

test('evaluate args', async ({ page }) => {
  const total = await page.evaluate(
    ({ prices, factor }) => prices.reduce((sum, p) => sum + p, 0) * factor,
    { prices: [10, 20, 30], factor: 2 },
  );
  expect(total).toBe(120);
});
`,
      checks: [
        { label: 'Calls <code>page.evaluate()</code> with a function that destructures one argument', re: /page\.evaluate\(\((\{|\[)/ },
        { label: 'Passes the prices <code>[10, 20, 30]</code> in', re: /\[10,20,30\]/ },
        { label: 'Passes the multiplier <code>2</code> in the same argument', re: /(factor|multiplier|times|by|m):2\b|\[\[10,20,30\],2\]/ },
        { label: 'Asserts the total is <code>120</code>', re: /expect\([\w$]+\)\.toBe\(120\)/ },
        { label: 'No <code>arguments[…]</code>', re: /arguments\[/, absent: true },
      ],
      hints: [
        `<code>page.evaluate(({ a, b }) =&gt; …, { a: 1, b: 2 })</code>: one object in, destructured in the parameter list.`,
        `Passing two separate values after the function is a type error: evaluate accepts only one.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'two-users',
      title: 'Two users in one test',
      topic: 'multi-user',
      level: 'Core',
      brief: `An agent replies to a customer, and the customer should see the reply. Saved logins exist at
        <code>playwright/.auth/agent.json</code> and <code>playwright/.auth/ada.json</code>. The reply box is labelled
        <strong>Reply</strong>, the button reads <strong>Send</strong>, and the customer's inbox has the test id
        <code>inbox</code>. Use two contexts from the <code>browser</code> fixture, not two browsers.`,
      selenium: `
WebDriver agent = DriverFactory.loggedInAs("agent");
WebDriver customer = DriverFactory.loggedInAs("ada");
try {
  agent.get(baseUrl + "/support/42");
  agent.findElement(By.id("reply")).sendKeys("On its way!");
  agent.findElement(By.id("send")).click();

  customer.get(baseUrl + "/messages");
  new WebDriverWait(customer, Duration.ofSeconds(10)).until(
      ExpectedConditions.textToBePresentInElementLocated(By.id("inbox"), "On its way!"));
} finally {
  agent.quit();
  customer.quit();
}`,
      solution: `import { test, expect } from '@playwright/test';

test('two users', async ({ browser }) => {
  const agentContext = await browser.newContext({ storageState: 'playwright/.auth/agent.json' });
  const customerContext = await browser.newContext({ storageState: 'playwright/.auth/ada.json' });
  const agentPage = await agentContext.newPage();
  const customerPage = await customerContext.newPage();

  await agentPage.goto('/support/42');
  await agentPage.getByLabel('Reply').fill('On its way!');
  await agentPage.getByRole('button', { name: 'Send' }).click();

  await customerPage.goto('/messages');
  await expect(customerPage.getByTestId('inbox')).toContainText('On its way!');

  await agentContext.close();
  await customerContext.close();
});
`,
      checks: [
        { label: 'Uses the <code>browser</code> fixture', re: /async\(\{[^}]*\bbrowser\b[^}]*\}\)=>/ },
        { label: 'One context per user, each from its saved login', test: c => /newContext\(\{[^)]*storageState:'[^']*agent\.json'/.test(c) && /newContext\(\{[^)]*storageState:'[^']*ada\.json'/.test(c) },
        { label: 'A page in each context', test: c => (c.match(/\.newPage\(\)/g) || []).length >= 2 },
        { label: 'The agent sends <strong>On its way!</strong>', test: c => /getByLabel\('Reply'\)\.fill\('On its way!'\)/.test(c) && /getByRole\('button',\{name:'Send'[^}]*\}\)\.click\(\)/.test(c) },
        { label: "The customer's inbox shows it (retrying assertion)", re: /expect\([\w$]+\.getByTestId\('inbox'\)\)\.(toContainText|toHaveText)\('On its way!'\)/ },
        { label: 'Both contexts are closed', test: c => (c.match(/Context\.close\(\)|context\.close\(\)|\.close\(\)/g) || []).length >= 2 },
        { label: 'No extra browsers launched', re: /chromium\.launch|firefox\.launch|webkit\.launch/, absent: true },
      ],
      hints: [
        `<code>await browser.newContext({ storageState: '…' })</code>, then <code>await context.newPage()</code>.`,
        `Contexts you create inherit <code>baseURL</code> from the config, so relative URLs still work.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'library-script',
      title: 'A script without the test runner',
      topic: 'library',
      level: 'Core',
      file: 'status-screenshot.mts',
      brief: `This Selenium program saves a 1280×720 screenshot of the status page. Rewrite it as a plain script using the
        <code>playwright</code> library: no <code>test()</code>, and close the browser even if something fails.`,
      selenium: `
public static void main(String[] args) throws IOException {
  WebDriver driver = new ChromeDriver();
  try {
    driver.manage().window().setSize(new Dimension(1280, 720));
    driver.get("https://example.com/status");
    File shot = ((TakesScreenshot) driver).getScreenshotAs(OutputType.FILE);
    Files.copy(shot.toPath(), Path.of("status.png"));
  } finally {
    driver.quit();
  }
}`,
      starter: `// A plain script: import from the library, not from @playwright/test.

`,
      solution: `import { chromium } from 'playwright';

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.goto('https://example.com/status');
  await page.screenshot({ path: 'status.png' });
} finally {
  await browser.close();
}
`,
      checks: [
        { label: "Imports <code>chromium</code> from <code>'playwright'</code>", re: /import\{[^}]*\bchromium\b[^}]*\}from'playwright'/ },
        { label: 'Launches the browser', re: /await chromium\.launch\(/ },
        { label: 'Uses a 1280×720 viewport', re: /viewport:\{width:1280,height:720\}|setViewportSize\(\{width:1280,height:720\}\)/ },
        { label: 'Opens the status page and saves <code>status.png</code>', test: c => /\.goto\('https:\/\/example\.com\/status'\)/.test(c) && /\.screenshot\(\{path:'status\.png'/.test(c) },
        { label: 'Closes the browser in a <code>finally</code> block', re: /finally\{[^}]*await browser\.close\(\)/ },
        { label: 'No <code>test()</code> or <code>@playwright/test</code>', re: /@playwright\/test|\btest\(/, absent: true },
      ],
      hints: [
        `<code>browser.newPage({ viewport: { … } })</code> creates a context and a page in one call.`,
        `Top-level <code>await</code> works in a module file (<code>.mts</code>), so no wrapper function is needed.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'mock-api',
      title: 'Mock an API response',
      topic: 'network-mocking',
      level: 'Stretch',
      brief: `The orders page calls <code>GET /api/orders</code>. When it returns an empty array, the page shows
        <strong>No orders yet</strong>. Mock the call, open the page, and check the empty state.`,
      selenium: `
try (NetworkInterceptor interceptor = new NetworkInterceptor(
        driver,
        Route.matching(req -> req.getUri().contains("/api/orders"))
            .to(() -> req -> new HttpResponse()
                .setStatus(200)
                .addHeader("Content-Type", "application/json")
                .setContent(Contents.utf8String("[]"))))) {
    driver.get("https://shop.example.com/orders");
    Assert.assertTrue(driver.findElement(By.id("empty-state")).isDisplayed());
}`,
      solution: `import { test, expect } from '@playwright/test';

test('mock api', async ({ page }) => {
  await page.route('**/api/orders', route => route.fulfill({ json: [] }));
  await page.goto('https://shop.example.com/orders');
  await expect(page.getByText('No orders yet')).toBeVisible();
});
`,
      checks: [
        { label: 'Intercepts <code>/api/orders</code> with <code>page.route()</code>', re: /page\.route\(('[^']*api\/orders[^']*'|\/[^,]*api[^,]*orders[^,]*\/)/ },
        { label: 'Fulfils with an empty JSON array', re: /fulfill\(\{[^)]*(json:\[\]|body:'\[\]')/ },
        { label: 'Sets up the route before navigating', test: before(/page\.route\(/, /page\.goto\(/) },
        { label: 'Asserts <strong>No orders yet</strong> is visible', re: /getByText\('No orders yet'[^)]*\)\)\.toBeVisible\(\)/ },
      ],
      hints: [
        `<code>route.fulfill({ json: [] })</code> sets the body and the <code>Content-Type</code> header for you.`,
        `Glob patterns like <code>'**/api/orders'</code> match any host.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'websocket-mock',
      title: 'Answer for a WebSocket server',
      topic: 'network',
      level: 'Stretch',
      brief: `The live prices page opens <code>wss://live.example.com/prices</code> and sends <code>subscribe:ACME</code>.
        Instead of a stub server, answer from the test: reply <code>ACME:42.50</code>, then check that the element with test
        id <code>price</code> shows <strong>42.50</strong>.`,
      selenium: `
// Selenium can't stand in for a WebSocket server,
// so the suite starts a stub server the team maintains:
StubSocketServer stub = new StubSocketServer(8090);
stub.reply("subscribe:ACME", "ACME:42.50");
stub.start();

driver.get(baseUrl + "/live?socket=ws://localhost:8090");
new WebDriverWait(driver, Duration.ofSeconds(10)).until(
    ExpectedConditions.textToBe(By.cssSelector("[data-testid=price]"), "42.50"));
stub.stop();`,
      solution: `import { test, expect } from '@playwright/test';

test('websocket mock', async ({ page }) => {
  await page.routeWebSocket('wss://live.example.com/prices', ws => {
    ws.onMessage(message => {
      if (message === 'subscribe:ACME') ws.send('ACME:42.50');
    });
  });
  await page.goto('/live');
  await expect(page.getByTestId('price')).toHaveText('42.50');
});
`,
      checks: [
        { label: 'Routes the prices socket with <code>page.routeWebSocket()</code>', re: /routeWebSocket\(('[^']*prices[^']*'|\/[^,]*prices[^,]*\/)/ },
        { label: 'Listens with <code>ws.onMessage()</code>', re: /\.onMessage\(/ },
        { label: "Replies <code>'ACME:42.50'</code> to <code>'subscribe:ACME'</code>", test: c => /'subscribe:ACME'/.test(c) && /\.send\('ACME:42\.50'\)/.test(c) },
        { label: 'Sets up the route before opening the page', test: c => { const i = c.search(/routeWebSocket\(/); const j = c.search(/\.goto\(/); return i !== -1 && j !== -1 && i < j; } },
        { label: 'Checks the price with a retrying assertion', re: /expect\(page\.getByTestId\('price'\)\)\.(toHaveText|toContainText)\('42\.50'\)/ },
        { label: "Doesn't connect to the real server", re: /connectToServer\(/, absent: true },
      ],
      hints: [
        `The handler gets a route object: <code>ws.onMessage(message =&gt; …)</code> and <code>ws.send('…')</code>.`,
        `<code>routeWebSocket</code> returns a promise, so await it before <code>goto</code>.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'page-object',
      title: 'Port a PageFactory page object',
      topic: 'page-objects',
      level: 'Stretch',
      brief: `Rewrite the page object as a TypeScript class. Fields become <code>Locator</code>s built in the
        constructor; methods become <code>async</code>. The form has labels <strong>Email</strong> and
        <strong>Password</strong> and a <strong>Sign in</strong> button.`,
      selenium: `
public class LoginPage {
    @FindBy(id = "email") private WebElement email;
    @FindBy(id = "password") private WebElement password;
    @FindBy(css = "button[type='submit']") private WebElement submit;

    public LoginPage(WebDriver driver) {
        PageFactory.initElements(driver, this);
    }

    public void login(String user, String pass) {
        email.sendKeys(user);
        password.sendKeys(pass);
        submit.click();
    }
}`,
      starter: `import type { Page, Locator } from '@playwright/test';

export class LoginPage {
  // Locator fields, a constructor that takes a Page, and an async login method.
}
`,
      solution: `import type { Page, Locator } from '@playwright/test';

export class LoginPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;

  constructor(readonly page: Page) {
    this.email = page.getByLabel('Email');
    this.password = page.getByLabel('Password');
    this.submit = page.getByRole('button', { name: 'Sign in' });
  }

  async login(user: string, pass: string) {
    await this.email.fill(user);
    await this.password.fill(pass);
    await this.submit.click();
  }
}
`,
      checks: [
        { label: 'Fields are typed as <code>Locator</code>', test: c => (c.match(/:Locator\b/g) || []).length >= 3 },
        { label: 'The constructor takes a <code>Page</code>', re: /constructor\(((private|public|protected|readonly) )*[\w$]+:Page\)/ },
        { label: 'Locators are built with <code>getByLabel</code> / <code>getByRole</code>', test: c => /getByLabel\('Email'/.test(c) && /getByLabel\('Password'/.test(c) && /getByRole\('button',\{name:'Sign in'/.test(c) },
        { label: 'An <code>async login(user, pass)</code> method', re: /async login\([\w$]+:string,[\w$]+:string\)/ },
        { label: 'It fills both fields and clicks submit', test: c => (c.match(/\.fill\(/g) || []).length >= 2 && /\.click\(\)/.test(c) },
      ],
      hints: [
        `<code>constructor(readonly page: Page)</code> declares and assigns the field in one go.`,
        `Methods that act on the page must be <code>async</code> and <code>await</code> every action.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'projects-setup',
      title: 'Cross-browser projects with a setup step',
      topic: 'projects',
      level: 'Stretch',
      file: 'playwright.config.ts',
      seleniumLang: 'xml',
      brief: `This <code>testng.xml</code> runs the checkout tests in Chrome and Firefox, logging in first with a
        <code>@BeforeSuite</code> class, against an app someone starts by hand on port 3000. Write the config: start the app
        with <code>npm run start</code> (reuse a running one locally, never on CI), set the base URL, add a
        <code>setup</code> project for <code>*.setup.ts</code> files, and make Chromium and Firefox projects depend on it.`,
      selenium: `
<suite name="Regression" parallel="tests">
  <parameter name="baseUrl" value="http://localhost:3000"/>
  <test name="Chrome">
    <parameter name="browser" value="chrome"/>
    <classes>
      <class name="hooks.LogInOnce"/>  <!-- @BeforeSuite -->
      <class name="tests.CheckoutTest"/>
    </classes>
  </test>
  <test name="Firefox">
    <parameter name="browser" value="firefox"/>
    <classes>
      <class name="hooks.LogInOnce"/>
      <class name="tests.CheckoutTest"/>
    </classes>
  </test>
</suite>`,
      starter: `import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  // webServer, use.baseURL and projects go here.
});
`,
      solution: `import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  webServer: {
    command: 'npm run start',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
  use: {
    baseURL: 'http://localhost:3000',
  },
  projects: [
    { name: 'setup', testMatch: '**/*.setup.ts' },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
      dependencies: ['setup'],
    },
  ],
});
`,
      checks: [
        { label: '<code>webServer</code> runs <code>npm run start</code> and waits for port 3000', test: c => /webServer:\{/.test(c) && /command:'npm run start'/.test(c) && /url:'http:\/\/localhost:3000\/?'/.test(c) },
        { label: 'Reuses a running app locally, never on CI', re: /reuseExistingServer:!process\.env\.CI/ },
        { label: '<code>use.baseURL</code> points at the app', re: /use:\{[^}]*baseURL:'http:\/\/localhost:3000\/?'/ },
        { label: 'A <code>setup</code> project that matches <code>*.setup.ts</code>', test: c => { const m = c.match(/\{[^{}]*name:'setup'[^{}]*\}/); return !!m && /testMatch:[^,}]*setup/.test(m[0]); } },
        { label: 'Chromium and Firefox projects use <code>devices</code>', test: c => c.includes("devices['Desktop Chrome']") && c.includes("devices['Desktop Firefox']") },
        { label: 'Both browser projects depend on <code>setup</code>', test: c => (c.match(/dependencies:\['setup'\]/g) || []).length >= 2 },
      ],
      hints: [
        `Projects run in parallel unless one lists another in <code>dependencies</code>.`,
        `<code>testMatch</code> takes a glob such as <code>'**/*.setup.ts'</code> or a regular expression.`,
      ],
    },
  ];

  window.EXERCISES.forEach(ex => {
    ex.selenium = ex.selenium.replace(/^\n/, '');
    if (!ex.starter) ex.starter = testStarter(ex.id.replace(/-/g, ' '));
  });
})();
