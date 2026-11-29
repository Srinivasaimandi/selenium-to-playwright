/* Practice exercises: translate a Selenium (Java) snippet into Playwright (TypeScript).
 *
 * Exercise: { id, title, topic, level, brief, selenium, starter?, solution, checks: [...], hints?: [...] }
 *   topic     id of the guide topic it practises (linked from the exercise and shown on that topic's page)
 *   level     'Warm-up' | 'Core' | 'Stretch' | 'Fix it' | 'Find the bug' | 'Refactor' | 'Capstone' | 'Interview'
 *   question  (optional) the interview question the exercise is based on, shown above the brief
 *   problem   HTML shown instead of Selenium code for 'Fix it', 'Find the bug' and 'Refactor' exercises,
 *             whose starter is the existing Playwright test to work on (leave out `selenium`)
 *   brief     HTML: what the page under test looks like, so the user can pick good locators
 *   starter   code the editor starts with (defaults to an empty test named after the exercise)
 *   file      file name shown above the editor (defaults to <id>.spec.ts)
 *   seleniumLang  highlighting for the Selenium snippet (defaults to java; 'xml' for testng.xml, 'shell' for scripts)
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
      id: 'shadow-dom',
      title: 'Into a shadow root without getShadowRoot()',
      topic: 'shadow-dom',
      level: 'Warm-up',
      brief: `<code>&lt;user-card&gt;</code> renders its content inside an open shadow root. Check the name shows
        <strong>Ada Lovelace</strong> and click the <strong>Follow</strong> button. Playwright locators go through open
        shadow roots on their own.`,
      selenium: `
WebElement host = driver.findElement(By.cssSelector("user-card"));
SearchContext root = host.getShadowRoot();
assertEquals(root.findElement(By.cssSelector(".name")).getText(), "Ada Lovelace");
root.findElement(By.cssSelector("button.follow")).click();`,
      solution: `import { test, expect } from '@playwright/test';

test('shadow dom', async ({ page }) => {
  const card = page.locator('user-card');
  await expect(card.locator('.name')).toHaveText('Ada Lovelace');
  await card.getByRole('button', { name: 'Follow' }).click();
});
`,
      checks: [
        { label: 'Checks the name with a retrying <code>toHaveText()</code>', re: /\)\.toHaveText\('Ada Lovelace'\)/ },
        { label: 'Clicks <strong>Follow</strong> found by role', re: /getByRole\('button',\{name:'Follow'[^}]*\}\)\.click\(\)/ },
        { label: 'No shadow-root plumbing', re: /shadowRoot|getShadowRoot|\.evaluate\(/, absent: true },
      ],
      hints: [
        `<code>page.locator('user-card .name')</code> and <code>page.locator('user-card').locator('.name')</code> both reach inside the shadow root.`,
        `Only XPath stops at shadow roots; CSS and role locators go through them.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'tags',
      title: 'TestNG groups become tags',
      topic: 'organizing-tests',
      level: 'Warm-up',
      brief: `Recreate these two tests inside a <code>checkout</code> group tagged <code>@checkout</code>. Tag the card test
        <code>@smoke</code>, and mark the gift-card test as a known bug that shouldn't run yet.`,
      selenium: `
@Test(groups = {"smoke", "checkout"})
public void paysWithCard() { ... }

@Test(groups = {"checkout"}, enabled = false, description = "Known bug SHOP-77")
public void appliesGiftCard() { ... }`,
      starter: `import { test, expect } from '@playwright/test';

// A tagged describe block with the two tests.
`,
      solution: `import { test, expect } from '@playwright/test';

test.describe('checkout', { tag: '@checkout' }, () => {
  test('pays with card', { tag: '@smoke' }, async ({ page }) => {
    // ...
  });

  test.fixme('applies a gift card', async ({ page }) => {
    // known bug SHOP-77
  });
});
`,
      checks: [
        { label: "A <code>checkout</code> group tagged <code>@checkout</code>", re: /test\.describe\('checkout',\{tag:('@checkout'|\[[^\]]*'@checkout'[^\]]*\])\}/ },
        { label: "<code>pays with card</code> tagged <code>@smoke</code>", re: /test\('pays with card',\{tag:('@smoke'|\[[^\]]*'@smoke'[^\]]*\])\}/ },
        { label: 'The gift-card test is marked <code>fixme</code> (or <code>skip</code>)', re: /test\.(fixme|skip)\('applies a gift card'/ },
        { label: 'No <code>test.only</code> left behind', re: /\.only\(/, absent: true },
      ],
      hints: [
        `Tags go in an options object before the test body: <code>test('title', { tag: '@smoke' }, async ({ page }) =&gt; { … })</code>.`,
        `<code>test.fixme()</code> doesn't run the test and shows it as "fixme" in the report, the closest match to <code>enabled = false</code>.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'serial-group',
      title: 'Tests that must run in order',
      topic: 'parallel',
      level: 'Warm-up',
      brief: `These two tests depend on each other. Put them in an <code>order lifecycle</code> group that runs serially, so
        they run in order in one worker and the second is skipped if the first fails. (Independent tests are better; use
        this when you can't avoid it.)`,
      selenium: `
@Test(priority = 1)
public void createsOrder() { ... }

@Test(priority = 2, dependsOnMethods = "createsOrder")
public void cancelsOrder() { ... }`,
      starter: `import { test, expect } from '@playwright/test';

// A serial describe block with both tests.
`,
      solution: `import { test, expect } from '@playwright/test';

test.describe('order lifecycle', () => {
  test.describe.configure({ mode: 'serial' });

  test('creates an order', async ({ page }) => {
    // ...
  });

  test('cancels the order', async ({ page }) => {
    // ...
  });
});
`,
      checks: [
        { label: "An <code>order lifecycle</code> group", re: /test\.describe\('order lifecycle',/ },
        { label: "Configured with <code>mode: 'serial'</code>", re: /test\.describe\.configure\(\{mode:'serial'\}\)/ },
        { label: 'Creates before it cancels', test: c => { const i = c.search(/test\('creates[^']*'/); const j = c.search(/test\('cancels[^']*'/); return i !== -1 && j !== -1 && i < j; } },
      ],
      hints: [
        `<code>test.describe.configure({ mode: 'serial' })</code> goes inside the describe block it applies to.`,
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
      id: 'foreach-async',
      title: 'Loop over elements without the forEach trap',
      topic: 'async-await',
      level: 'Core',
      brief: `Tick every checkbox in the to-do list, then check that three items have the <code>done</code> class. The
        tempting <code>forEach(async …)</code> starts every click and moves on without waiting for any of them.`,
      selenium: `
List<WebElement> boxes = driver.findElements(By.cssSelector(".todo input[type=checkbox]"));
for (WebElement box : boxes) {
    if (!box.isSelected()) box.click();
}
assertEquals(driver.findElements(By.cssSelector(".todo.done")).size(), 3);`,
      solution: `import { test, expect } from '@playwright/test';

test('foreach async', async ({ page }) => {
  for (const box of await page.getByRole('checkbox').all()) {
    await box.check();
  }
  await expect(page.locator('.todo.done')).toHaveCount(3);
});
`,
      checks: [
        { label: 'Loops with <code>for … of</code> over the matched elements', test: c => /for\(const[^)]*\bof /.test(c) && /\.all\(\)/.test(c) },
        { label: 'Awaits each <code>check()</code>', re: /await [\w$]+\.(check|click)\(\)/ },
        { label: 'No <code>forEach</code> with an async callback', re: /forEach\(async/, absent: true },
        { label: 'No <code>isChecked()</code> guard: <code>check()</code> is idempotent', re: /isChecked\(\)/, absent: true },
        { label: 'Asserts three done items with <code>toHaveCount(3)</code>', re: /expect\(page\.locator\('\.todo\.done'\)\)\.toHaveCount\(3\)/ },
      ],
      hints: [
        `<code>await locator.all()</code> gives you an array of locators to loop over with <code>for (const box of …)</code>.`,
        `Inside <code>forEach</code>, <code>await</code> only pauses the callback, not the test.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'optional-popup',
      title: 'A cookie banner that may or may not appear',
      topic: 'element-state',
      level: 'Core',
      brief: `A cookie banner (<code>#cookie-banner</code>) sometimes appears, and not always right away. Register a handler
        that clicks its <strong>Accept</strong> button whenever it shows up, then open <code>/cart</code> and click
        <strong>Checkout</strong>.`,
      selenium: `
driver.get(baseUrl + "/cart");
List<WebElement> banners = driver.findElements(By.id("cookie-banner"));
if (!banners.isEmpty() && banners.get(0).isDisplayed()) {
    banners.get(0).findElement(By.xpath(".//button[text()='Accept']")).click();
}
driver.findElement(By.id("checkout")).click();`,
      solution: `import { test, expect } from '@playwright/test';

test('optional popup', async ({ page }) => {
  await page.addLocatorHandler(page.locator('#cookie-banner'), async banner => {
    await banner.getByRole('button', { name: 'Accept' }).click();
  });
  await page.goto('/cart');
  await page.getByRole('button', { name: 'Checkout' }).click();
});
`,
      checks: [
        { label: "Registers <code>addLocatorHandler()</code> for <code>#cookie-banner</code>", re: /addLocatorHandler\(page\.locator\('#cookie-banner'\)/ },
        { label: 'The handler clicks <strong>Accept</strong>', re: /getByRole\('button',\{name:'Accept'[^}]*\}\)\.click\(\)/ },
        { label: 'The handler is registered before the page opens', test: c => { const i = c.search(/addLocatorHandler\(/); const j = c.search(/\.goto\(/); return i !== -1 && j !== -1 && i < j; } },
        { label: 'Clicks <strong>Checkout</strong>', re: /getByRole\('button',\{name:'Checkout'[^}]*\}\)\.click\(\)/ },
        { label: 'No one-off <code>isVisible()</code> or <code>count()</code> check', re: /\.(isVisible|count)\(\)/, absent: true },
      ],
      hints: [
        `<code>page.addLocatorHandler(locator, async banner =&gt; { … })</code> runs whenever that locator becomes visible before an action.`,
        `A one-off <code>isVisible()</code> check misses a banner that appears a second later.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'cookies-storage',
      title: 'Cookies and localStorage before the first load',
      topic: 'cookies-storage',
      level: 'Core',
      brief: `Open the dashboard already signed in (cookie <code>session=abc123</code> for
        <code>https://shop.example.com</code>) and with onboarding done (<code>localStorage</code> key
        <code>onboarding-done</code> set to <code>'true'</code>), loading the page only once. Then check the
        <strong>Dashboard</strong> heading is visible.`,
      selenium: `
driver.get(baseUrl);   // must be on the site before adding a cookie
driver.manage().addCookie(new Cookie("session", "abc123"));
((JavascriptExecutor) driver).executeScript(
    "localStorage.setItem('onboarding-done', 'true');");
driver.navigate().to(baseUrl + "/dashboard");   // load again so the app sees both`,
      solution: `import { test, expect } from '@playwright/test';

test('cookies storage', async ({ page }) => {
  await page.context().addCookies([
    { name: 'session', value: 'abc123', url: 'https://shop.example.com' },
  ]);
  await page.addInitScript(() => {
    localStorage.setItem('onboarding-done', 'true');
  });
  await page.goto('https://shop.example.com/dashboard');
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});
`,
      checks: [
        { label: "Adds the <code>session</code> cookie with <code>addCookies()</code>", test: c => /addCookies\(\[\{/.test(c) && /name:'session'/.test(c) && /value:'abc123'/.test(c) },
        { label: 'Gives the cookie a <code>url</code> (or <code>domain</code> and <code>path</code>)', re: /url:'https:\/\/shop\.example\.com\/?'|domain:'\.?shop\.example\.com'/ },
        { label: "Sets <code>onboarding-done</code> in an init script", re: /addInitScript\(\(\)=>\{?localStorage\.setItem\('onboarding-done','true'\)/ },
        { label: 'Both are set before the page opens', test: c => { const g = c.search(/\.goto\(/); const a = c.search(/addCookies\(/); const b = c.search(/addInitScript\(/); return g !== -1 && a !== -1 && b !== -1 && a < g && b < g; } },
        { label: 'Loads the page once (no reload)', test: c => !/\.reload\(\)/.test(c) && (c.match(/\.goto\(/g) || []).length === 1 },
        { label: 'Checks the <strong>Dashboard</strong> heading', re: /expect\([^;]*Dashboard[^;]*\)\.toBeVisible\(\)/ },
      ],
      hints: [
        `Cookies belong to the browser context: <code>page.context().addCookies([{ name, value, url }])</code>, no navigation needed.`,
        `<code>page.addInitScript()</code> runs before the page's own scripts on every load.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'emulation',
      title: 'A German user in Berlin, in dark mode',
      topic: 'emulation',
      level: 'Core',
      brief: `Every test in this file should run with a German locale, the Berlin time zone, a location in Berlin
        (latitude <code>52.52</code>, longitude <code>13.405</code>) with the permission granted, and dark mode. Then open
        <code>/stores</code> and check <strong>Nächste Filiale</strong> is visible.`,
      selenium: `
ChromeOptions options = new ChromeOptions();
options.addArguments("--lang=de-DE");
WebDriver driver = new ChromeDriver(options);
DevTools devTools = ((HasDevTools) driver).getDevTools();
devTools.createSession();
// time zone, geolocation and dark mode each need their own DevTools command,
// and the location permission needs a Chrome preference

driver.get(baseUrl + "/stores");
assertTrue(driver.findElement(By.xpath("//*[text()='Nächste Filiale']")).isDisplayed());`,
      solution: `import { test, expect } from '@playwright/test';

test.use({
  locale: 'de-DE',
  timezoneId: 'Europe/Berlin',
  geolocation: { latitude: 52.52, longitude: 13.405 },
  permissions: ['geolocation'],
  colorScheme: 'dark',
});

test('emulation', async ({ page }) => {
  await page.goto('/stores');
  await expect(page.getByText('Nächste Filiale')).toBeVisible();
});
`,
      checks: [
        { label: "Sets the options for the file with <code>test.use()</code>", re: /test\.use\(\{/ },
        { label: "<code>locale: 'de-DE'</code> and <code>timezoneId: 'Europe/Berlin'</code>", test: c => /locale:'de-DE'/.test(c) && /timezoneId:'Europe\/Berlin'/.test(c) },
        { label: 'A Berlin <code>geolocation</code> with the permission granted', test: c => /latitude:52\.52/.test(c) && /longitude:13\.405/.test(c) && /permissions:\[[^\]]*'geolocation'/.test(c) },
        { label: 'Dark mode', re: /colorScheme:'dark'/ },
        { label: 'Checks <strong>Nächste Filiale</strong> is visible', re: /getByText\('Nächste Filiale'[^)]*\)\)\.toBeVisible\(\)/ },
        { label: 'No DevTools sessions', re: /newCDPSession/, absent: true },
      ],
      hints: [
        `All of these are context options, so one <code>test.use({ … })</code> at the top of the file covers every test in it.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'config-file',
      title: 'testng.xml and config.properties in one file',
      topic: 'config',
      level: 'Core',
      file: 'playwright.config.ts',
      seleniumLang: 'xml',
      brief: `Translate the suite settings: tests live in <code>./tests</code>, run fully in parallel with 4 workers, write an
        HTML report, and every browser context gets the QA base URL and the <code>en-GB</code> locale. Runner settings go
        at the top level; browser settings go in <code>use</code>.`,
      selenium: `
<suite name="Regression" parallel="methods" thread-count="4">
  <listeners>
    <listener class-name="org.uncommons.reportng.HTMLReporter"/>
  </listeners>
  <test name="All">
    <packages><package name="tests.*"/></packages>
  </test>
</suite>

<!-- config.properties -->
<!-- baseUrl=https://qa.shop.example.com -->
<!-- locale=en-GB -->`,
      starter: `import { defineConfig } from '@playwright/test';

export default defineConfig({
  // Runner options here; browser options inside use.
});
`,
      solution: `import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 4,
  reporter: 'html',
  use: {
    baseURL: 'https://qa.shop.example.com',
    locale: 'en-GB',
  },
});
`,
      checks: [
        { label: "<code>testDir</code> points at the tests folder", re: /testDir:'(\.\/)?tests\/?'/ },
        { label: 'Fully parallel with 4 workers', test: c => /fullyParallel:true/.test(c) && /workers:4\b/.test(c) },
        { label: 'An HTML report', re: /reporter:('html'|\[\['html'|\[[^\]]*\['html')/ },
        { label: "<code>baseURL</code> inside <code>use</code>", re: /use:\{[^}]*baseURL:'https:\/\/qa\.shop\.example\.com\/?'/ },
        { label: "<code>locale: 'en-GB'</code> inside <code>use</code>", re: /use:\{[^}]*locale:'en-GB'/ },
      ],
      hints: [
        `<code>parallel="methods"</code> is <code>fullyParallel: true</code>; <code>thread-count</code> is <code>workers</code>.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'fixture',
      title: 'A page object as a fixture',
      topic: 'fixtures',
      level: 'Core',
      brief: `The <code>LoginPage</code> class is already written. Replace the base class with a fixture: extend
        <code>test</code> with a <code>loginPage</code> fixture that builds the page object, then write the test so it asks
        for <code>loginPage</code> and checks the form is visible.`,
      selenium: `
public class BaseTest {
    protected LoginPage loginPage;

    @BeforeMethod
    public void createPages() {
        loginPage = new LoginPage(driver);
    }
}

public class LoginTest extends BaseTest {
    @Test
    public void showsTheForm() {
        loginPage.open();
        assertTrue(loginPage.isFormVisible());
    }
}`,
      starter: `import { test as base, expect, type Page, type Locator } from '@playwright/test';

class LoginPage {
  readonly form: Locator;

  constructor(readonly page: Page) {
    this.form = page.getByRole('form', { name: 'Sign in' });
  }

  async open() {
    await this.page.goto('/login');
  }
}

// 1. Extend base with a loginPage fixture.
// 2. Write the test using it.
`,
      solution: `import { test as base, expect, type Page, type Locator } from '@playwright/test';

class LoginPage {
  readonly form: Locator;

  constructor(readonly page: Page) {
    this.form = page.getByRole('form', { name: 'Sign in' });
  }

  async open() {
    await this.page.goto('/login');
  }
}

const test = base.extend<{ loginPage: LoginPage }>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
});

test('shows the form', async ({ loginPage }) => {
  await loginPage.open();
  await expect(loginPage.form).toBeVisible();
});
`,
      checks: [
        { label: "Extends <code>base</code> with a typed <code>loginPage</code> fixture", re: /base\.extend<\{loginPage:LoginPage;?\}>\(/ },
        { label: 'The fixture hands <code>new LoginPage(page)</code> to <code>use()</code>', re: /loginPage:async\(\{page\},use\)=>\{?await use\(new LoginPage\(page\)\)/ },
        { label: 'The test asks for <code>loginPage</code>', re: /test\('[^']+',async\(\{[^}]*\bloginPage\b[^}]*\}\)=>/ },
        { label: 'Opens the page and checks the form', test: c => /await loginPage\.open\(\)/.test(c) && /expect\(loginPage\.form\)\.toBeVisible\(\)/.test(c) },
        { label: 'No <code>beforeEach</code> building page objects', re: /beforeEach/, absent: true },
      ],
      hints: [
        `<code>base.extend&lt;{ loginPage: LoginPage }&gt;({ loginPage: async ({ page }, use) =&gt; { await use(new LoginPage(page)); } })</code>`,
        `Declare the new <code>test</code> with <code>const test = …</code>; it replaces the imported one in this file.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'data-driven',
      title: '@DataProvider becomes a loop',
      topic: 'data-driven',
      level: 'Core',
      brief: `Recreate the data provider as an array of objects and generate one test per row, each with its own title.
        The form has labels <strong>Username</strong> and <strong>Password</strong>, a <strong>Sign in</strong> button, and
        the greeting has test id <code>greeting</code>.`,
      selenium: `
@DataProvider(name = "logins")
public Object[][] logins() {
    return new Object[][] {
        {"tom", "secret", "Welcome, tom"},
        {"ann", "hunter2", "Welcome, ann"},
        {"lee", "pa55word", "Welcome, lee"},
    };
}

@Test(dataProvider = "logins")
public void logsIn(String user, String pass, String greeting) {
    driver.get(baseUrl + "/login");
    driver.findElement(By.id("user")).sendKeys(user);
    driver.findElement(By.id("pass")).sendKeys(pass);
    driver.findElement(By.id("sign-in")).click();
    assertEquals(driver.findElement(By.id("greeting")).getText(), greeting);
}`,
      starter: `import { test, expect } from '@playwright/test';

// The data rows, then one test per row.
`,
      solution: `import { test, expect } from '@playwright/test';

const logins = [
  { user: 'tom', pass: 'secret', greeting: 'Welcome, tom' },
  { user: 'ann', pass: 'hunter2', greeting: 'Welcome, ann' },
  { user: 'lee', pass: 'pa55word', greeting: 'Welcome, lee' },
];

for (const { user, pass, greeting } of logins) {
  test(\`logs in as \${user}\`, async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Username').fill(user);
    await page.getByLabel('Password').fill(pass);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByTestId('greeting')).toHaveText(greeting);
  });
}
`,
      checks: [
        { label: 'All three rows of data', test: c => ['tom', 'ann', 'lee', 'Welcome, tom', 'Welcome, ann', 'Welcome, lee'].every(v => c.includes(`'${v}'`)) },
        { label: 'A <code>for … of</code> loop that declares a test per row', re: /for\(const[^)]*\bof [\w$.]+\)\{?test\(/ },
        { label: "Each test title includes the row's data", re: /test\('[^']*\$\{[^}]+\}[^']*',|test\((?:'[^']*'|[\w$.]+)(?:\+(?:'[^']*'|[\w$.]+))+,/ },
        { label: "Fills both fields from the row's values", test: c => (c.match(/\.fill\([\w$.]+\)/g) || []).length >= 2 },
        { label: "Checks the greeting from the row", re: /expect\(page\.getByTestId\('greeting'\)\)\.toHaveText\([\w$.]+\)/ },
      ],
      hints: [
        `Wrap <code>test(…)</code> in the loop, not the loop in one test: each row becomes its own test in the report.`,
        `Titles must be unique: <code>test(\`logs in as \${user}\`, …)</code>.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'seed-setup',
      title: '@BeforeSuite becomes a setup test',
      topic: 'global-setup',
      level: 'Core',
      file: 'seed.setup.ts',
      brief: `Write the file a setup project runs before everything else: a setup test that seeds the database with
        <code>POST /api/test-data/seed</code> through the <code>request</code> fixture, and fails if the call doesn't
        succeed. No browser is needed.`,
      selenium: `
public class SuiteHooks {
    @BeforeSuite
    public void seedDatabase() {
        given().post(baseApi + "/api/test-data/seed")
            .then().statusCode(200);
    }
}`,
      starter: `// A setup test: import test under the name "setup".

`,
      solution: `import { test as setup, expect } from '@playwright/test';

setup('seed database', async ({ request }) => {
  const response = await request.post('/api/test-data/seed');
  await expect(response).toBeOK();
});
`,
      checks: [
        { label: "Imports <code>test as setup</code>", re: /import\{[^}]*\btest as setup\b[^}]*\}from'@playwright\/test'/ },
        { label: 'A <code>setup(…)</code> test using the <code>request</code> fixture', re: /setup\('[^']+',async\(\{request\}\)=>/ },
        { label: 'Posts to <code>/api/test-data/seed</code>', re: /request\.post\('\/api\/test-data\/seed'/ },
        { label: 'Fails unless the call succeeds', re: /toBeOK\(\)|\.ok\(\)\)\.toBeTruthy\(\)|status\(\)\)\.toBe\(20[01]\)/ },
        { label: 'No browser: no <code>page</code> fixture', re: /\{[^}]*\bpage\b[^}]*\}\)=>/, absent: true },
      ],
      hints: [
        `<code>import { test as setup, expect } from '@playwright/test';</code> is the convention for setup files.`,
        `<code>await expect(response).toBeOK()</code> passes for any 2xx status.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'api-test',
      title: 'REST Assured becomes the request fixture',
      topic: 'api-testing',
      level: 'Core',
      brief: `Create a product through the API, check the response, then fetch it by id and check its price. Use the
        <code>request</code> fixture: no browser is needed.`,
      selenium: `
int id = given()
        .contentType(ContentType.JSON)
        .body(Map.of("name", "Laptop", "price", 999))
    .when()
        .post("/api/products")
    .then()
        .statusCode(201)
        .body("name", equalTo("Laptop"))
        .extract().path("id");

given().get("/api/products/" + id)
    .then().statusCode(200).body("price", equalTo(999));`,
      solution: `import { test, expect } from '@playwright/test';

test('api test', async ({ request }) => {
  const created = await request.post('/api/products', {
    data: { name: 'Laptop', price: 999 },
  });
  expect(created.status()).toBe(201);
  const product = await created.json();
  expect(product).toMatchObject({ name: 'Laptop' });

  const fetched = await request.get('/api/products/' + product.id);
  await expect(fetched).toBeOK();
  expect(await fetched.json()).toMatchObject({ price: 999 });
});
`,
      checks: [
        { label: 'Uses the <code>request</code> fixture, not a page', test: c => /async\(\{request\}\)=>/.test(c) },
        { label: 'Posts the product as JSON with <code>data</code>', test: c => /request\.post\('\/api\/products',\{data:\{/.test(c) && /name:'Laptop'/.test(c) && /price:999/.test(c) },
        { label: 'Expects status <code>201</code>', re: /status\(\)\)\.toBe\(201\)/ },
        { label: "Checks the created product's name", re: /toMatchObject\(\{[^}]*name:'Laptop'|\)\.toBe\('Laptop'\)/ },
        { label: 'Fetches it by id', re: /request\.get\('\/api\/products\/(\$\{[\w$.]+\}|'\+[\w$.]+)/ },
        { label: 'Checks the price is <code>999</code>', re: /toMatchObject\(\{[^}]*price:999|\)\.toBe\(999\)/ },
      ],
      hints: [
        `<code>request.post(url, { data })</code> sends <code>data</code> as JSON; <code>await response.json()</code> parses the body.`,
        `<code>toMatchObject()</code> checks only the fields you list, like REST Assured's <code>body("name", …)</code>.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'auth-setup',
      title: 'Log in once, save the session',
      topic: 'auth-reuse',
      level: 'Core',
      file: 'auth.setup.ts',
      brief: `Instead of logging in before every test class, write a setup test that logs in once and saves the session to
        <code>playwright/.auth/user.json</code>. Labels: <strong>Username</strong>, <strong>Password</strong>; button:
        <strong>Sign in</strong>; credentials come from the <code>APP_USER</code> and <code>APP_PASSWORD</code> environment
        variables; after login the app goes to <code>/dashboard</code>.`,
      selenium: `
// runs before every test class
driver.get(baseUrl + "/login");
driver.findElement(By.id("username")).sendKeys(System.getenv("APP_USER"));
driver.findElement(By.id("password")).sendKeys(System.getenv("APP_PASSWORD"));
driver.findElement(By.id("sign-in")).click();
new WebDriverWait(driver, Duration.ofSeconds(10))
    .until(ExpectedConditions.urlContains("/dashboard"));`,
      starter: `// A setup test that logs in once and saves the session.

`,
      solution: `import { test as setup } from '@playwright/test';

const authFile = 'playwright/.auth/user.json';

setup('authenticate', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill(process.env.APP_USER!);
  await page.getByLabel('Password').fill(process.env.APP_PASSWORD!);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL('**/dashboard');
  await page.context().storageState({ path: authFile });
});
`,
      checks: [
        { label: "Imports <code>test as setup</code>", re: /import\{[^}]*\btest as setup\b[^}]*\}from'@playwright\/test'/ },
        { label: 'Fills the credentials from the environment', test: c => /\.fill\(process\.env\.APP_USER!?\)/.test(c) && /\.fill\(process\.env\.APP_PASSWORD!?\)/.test(c) },
        { label: 'Clicks <strong>Sign in</strong>', re: /getByRole\('button',\{name:'Sign in'[^}]*\}\)\.click\(\)/ },
        { label: 'Waits for the dashboard before saving', re: /waitForURL\('[^']*dashboard[^']*'\)|toHaveURL\(/ },
        { label: "Saves the session to <code>playwright/.auth/user.json</code>", test: c => /storageState\(\{path:/.test(c) && c.includes("'playwright/.auth/user.json'") },
      ],
      hints: [
        `<code>await page.context().storageState({ path })</code> writes cookies and local storage to a file.`,
        `Save only after the login has finished, or you'll store a half-logged-in session.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'steps-attach',
      title: 'Allure steps and attachments, built in',
      topic: 'reporting',
      level: 'Core',
      brief: `Write the <code>checkout</code> test with an <code>issue</code> annotation for <code>SHOP-123</code>, two
        steps (<strong>Add Laptop to cart</strong> clicks <strong>Add to cart</strong>; <strong>Place order</strong> clicks
        <strong>Place order</strong>), and attach <code>orderJson</code> as <code>order.json</code> with content type
        <code>application/json</code>.`,
      selenium: `
@Test(description = "Checkout")
@Issue("SHOP-123")                 // Allure
public void checkout() {
    addToCart("Laptop");           // @Step("Add {name} to cart")
    placeOrder();                  // @Step("Place order")
    Allure.addAttachment("order.json", "application/json", orderJson);
}`,
      starter: `import { test, expect } from '@playwright/test';

const orderJson = JSON.stringify({ id: 'ORD-1', items: ['Laptop'] });

// Write the checkout test here.
`,
      solution: `import { test, expect } from '@playwright/test';

const orderJson = JSON.stringify({ id: 'ORD-1', items: ['Laptop'] });

test('checkout', {
  annotation: { type: 'issue', description: 'SHOP-123' },
}, async ({ page }) => {
  await test.step('Add Laptop to cart', async () => {
    await page.getByRole('button', { name: 'Add to cart' }).click();
  });
  await test.step('Place order', async () => {
    await page.getByRole('button', { name: 'Place order' }).click();
  });
  await test.info().attach('order.json', {
    body: orderJson,
    contentType: 'application/json',
  });
});
`,
      checks: [
        { label: "An <code>issue</code> annotation for <code>SHOP-123</code>", test: c => /annotation:\{?\[?\{?[^}]*type:'issue'/.test(c) && /description:'SHOP-123'/.test(c) },
        { label: "A step <strong>Add Laptop to cart</strong> that clicks <strong>Add to cart</strong>", re: /test\.step\('Add Laptop to cart',async\(\)=>\{await page\.getByRole\('button',\{name:'Add to cart'[^}]*\}\)\.click\(\)/ },
        { label: "A step <strong>Place order</strong> that clicks <strong>Place order</strong>", re: /test\.step\('Place order',async\(\)=>\{await page\.getByRole\('button',\{name:'Place order'[^}]*\}\)\.click\(\)/ },
        { label: "Attaches <code>order.json</code> as JSON", test: c => /\.attach\('order\.json',\{/.test(c) && /body:orderJson/.test(c) && /contentType:'application\/json'/.test(c) },
      ],
      hints: [
        `Options go before the body: <code>test('title', { annotation: { type, description } }, async ({ page }) =&gt; …)</code>.`,
        `<code>test.info()</code> returns the running test's info object, which has <code>attach()</code>.`,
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
    /* ------------------------------------------------------------------ */
    {
      id: 'web-server-multi',
      title: 'Start two servers, unless the site is deployed',
      topic: 'web-server',
      level: 'Stretch',
      file: 'playwright.config.ts',
      seleniumLang: 'shell',
      brief: `Before the tests, start the API (<code>npm run start:api</code>, ready at
        <code>http://localhost:3333/health</code>) and the web app (<code>npm run start:web</code>, at
        <code>http://localhost:3000</code>), named <code>API</code> and <code>Web</code>, reusing running servers locally but
        never on CI. When the <code>BASE_URL</code> environment variable is set, start nothing and test that URL instead.`,
      selenium: `
# CI script that runs before mvn verify
if [ -z "$BASE_URL" ]; then
  docker compose up -d api web
  ./wait-for-it.sh localhost:3333 -- ./wait-for-it.sh localhost:3000
  BASE_URL=http://localhost:3000
fi
mvn verify -DbaseUrl="$BASE_URL"`,
      starter: `import { defineConfig } from '@playwright/test';

export default defineConfig({
  // webServer and use.baseURL go here.
});
`,
      solution: `import { defineConfig } from '@playwright/test';

const baseURL = process.env.BASE_URL;

export default defineConfig({
  webServer: baseURL ? undefined : [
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
  ],
  use: {
    baseURL: baseURL ?? 'http://localhost:3000',
  },
});
`,
      checks: [
        { label: '<code>webServer</code> starts both commands', test: c => /webServer:/.test(c) && /command:'npm run start:api'/.test(c) && /command:'npm run start:web'/.test(c) },
        { label: 'Waits on the right URLs', test: c => /url:'http:\/\/localhost:3333\/health'/.test(c) && /url:'http:\/\/localhost:3000\/?'/.test(c) },
        { label: "Names them <code>API</code> and <code>Web</code>", test: c => /name:'API'/.test(c) && /name:'Web'/.test(c) },
        { label: 'Reuses running servers locally, never on CI', test: c => (c.match(/reuseExistingServer:!process\.env\.CI/g) || []).length >= 2 },
        { label: "Starts nothing when <code>BASE_URL</code> is set", test: c => /process\.env\.BASE_URL/.test(c) && /webServer:[^,]*(\?undefined:|\?\[\]:|undefined)|\.\.\.\([^)]*BASE_URL/.test(c) },
        { label: "Falls back to <code>http://localhost:3000</code> for <code>baseURL</code>", re: /baseURL:[\w$.]+\?\?'http:\/\/localhost:3000\/?'/ },
      ],
      hints: [
        `<code>webServer</code> accepts an array, and <code>undefined</code> means "start nothing".`,
        `Read <code>process.env.BASE_URL</code> once at the top of the config and use it in both places.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'unique-user',
      title: 'A fresh user per test, cleaned up afterwards',
      topic: 'test-data',
      level: 'Stretch',
      brief: `Write a <code>user</code> fixture that creates a user with a unique email through
        <code>POST /api/users</code> (body: <code>email</code> and <code>name: 'Test User'</code>), hands it to the test, and
        deletes it afterwards with <code>DELETE /api/users/:id</code>. Then a test that opens <code>/users/&lt;id&gt;</code>
        and checks the heading shows the email.`,
      selenium: `
@BeforeMethod
public void createUser() {
    email = "user_" + System.currentTimeMillis() + "@example.com";
    userId = given().contentType(ContentType.JSON)
        .body(Map.of("email", email, "name", "Test User"))
        .post("/api/users").then().statusCode(201)
        .extract().path("id");
}

@AfterMethod(alwaysRun = true)
public void deleteUser() {
    given().delete("/api/users/" + userId).then().statusCode(204);
}`,
      starter: `import { test as base, expect } from '@playwright/test';

type User = { id: string; email: string };

// 1. A user fixture: create, use, delete.
// 2. A test that uses it.
`,
      solution: `import { test as base, expect } from '@playwright/test';

type User = { id: string; email: string };

const test = base.extend<{ user: User }>({
  user: async ({ request }, use) => {
    const email = \`user_\${Date.now()}@example.com\`;
    const response = await request.post('/api/users', {
      data: { email, name: 'Test User' },
    });
    const user: User = await response.json();
    await use(user);
    await request.delete('/api/users/' + user.id);
  },
});

test('shows the new user', async ({ page, user }) => {
  await page.goto('/users/' + user.id);
  await expect(page.getByRole('heading')).toHaveText(user.email);
});
`,
      checks: [
        { label: "Extends <code>base</code> with a typed <code>user</code> fixture", re: /base\.extend<\{user:User;?\}>\(/ },
        { label: 'The fixture uses the <code>request</code> fixture', re: /user:async\(\{request\},use\)=>/ },
        { label: 'The email is unique per run', re: /Date\.now\(\)|randomUUID\(\)|parallelIndex|workerIndex|testId/ },
        { label: "Creates the user with <code>POST /api/users</code>", test: c => /request\.post\('\/api\/users',\{data:\{/.test(c) && /name:'Test User'/.test(c) },
        { label: 'Deletes it after <code>use()</code>', test: c => { const u = c.search(/await use\(/); const d = c.search(/request\.delete\('\/api\/users\//); return u !== -1 && d !== -1 && u < d; } },
        { label: 'The test asks for <code>user</code> and checks the heading', test: c => /async\(\{[^}]*\buser\b[^}]*\}\)=>/.test(c) && /toHaveText\(user\.email\)/.test(c) },
      ],
      hints: [
        `Everything before <code>await use(user)</code> is setup; everything after it is teardown, and runs even if the test fails.`,
        `<code>Date.now()</code> in a template literal is enough for a unique email.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'custom-matcher',
      title: 'A helper assertion becomes a custom matcher',
      topic: 'custom-assertions',
      level: 'Stretch',
      brief: `The element with test id <code>stock</code> shows text like <strong>12 in stock</strong>. Turn the helper into
        a <code>toHaveStock(locator, expected)</code> matcher with <code>expect.extend()</code>: read the number, retry
        with <code>expect.poll()</code> like a built-in matcher, and return <code>pass</code>, <code>name</code> and
        <code>message</code>. Then use it on <code>/products/42</code> to expect 12.`,
      selenium: `
public static void assertStock(WebElement el, int expected) {
    int actual = Integer.parseInt(el.getText().replace(" in stock", ""));
    Assert.assertEquals(actual, expected, "stock");
}

driver.get(baseUrl + "/products/42");
assertStock(driver.findElement(By.id("stock")), 12);`,
      starter: `import { test, expect as baseExpect, type Locator } from '@playwright/test';

// const expect = baseExpect.extend({ ... });

`,
      solution: `import { test, expect as baseExpect, type Locator } from '@playwright/test';

const expect = baseExpect.extend({
  async toHaveStock(locator: Locator, expected: number) {
    let actual: number | undefined;
    let pass = true;
    try {
      await baseExpect.poll(async () => {
        actual = parseInt(await locator.innerText(), 10);
        return actual;
      }).toBe(expected);
    } catch {
      pass = false;
    }
    return {
      pass,
      name: 'toHaveStock',
      message: () => 'expected stock ' + expected + ', got ' + actual,
    };
  },
});

test('custom matcher', async ({ page }) => {
  await page.goto('/products/42');
  await expect(page.getByTestId('stock')).toHaveStock(12);
});
`,
      checks: [
        { label: 'Builds <code>expect</code> with <code>baseExpect.extend()</code>', re: /const expect=baseExpect\.extend\(\{/ },
        { label: "An async <code>toHaveStock(locator: Locator, expected: number)</code>", re: /async toHaveStock\([\w$]+:Locator,[\w$]+:number/ },
        { label: 'Retries with <code>expect.poll()</code>', re: /baseExpect\.poll\(/ },
        { label: "Returns <code>pass</code>, <code>name</code> and <code>message</code>", test: c => /return\{[^}]*\bpass\b/.test(c) && /name:'toHaveStock'/.test(c) && /message:\(\)=>/.test(c) },
        { label: "Uses it: <code>expect(page.getByTestId('stock')).toHaveStock(12)</code>", re: /await expect\(page\.getByTestId\('stock'\)\)\.toHaveStock\(12\)/ },
      ],
      hints: [
        `Inside the matcher, use <code>baseExpect</code> (the original); the extended one is what your tests import.`,
        `Catch the failure from <code>poll()</code> and turn it into <code>pass = false</code> so your own message is shown.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'fake-share',
      title: 'Fake navigator.share and check the call',
      topic: 'browser-apis',
      level: 'Stretch',
      brief: `On <code>/orders/42</code>, the <strong>Share</strong> button calls <code>navigator.share({ title, url })</code>.
        Before the page loads, replace <code>navigator.share</code> with a fake that reports the URL back to the test, click
        <strong>Share</strong>, and check the page shared <code>https://shop.example.com/orders/42</code>.`,
      selenium: `
// Selenium can't replace navigator.share before the page's own scripts run,
// and the page has no way to report back to the test.
// Teams usually skip this check or test it by hand.`,
      solution: `import { test, expect } from '@playwright/test';

test('fake share', async ({ page }) => {
  const shared: string[] = [];
  await page.exposeFunction('recordShare', (url: string) => shared.push(url));
  await page.addInitScript(() => {
    navigator.share = async (data?: ShareData) => {
      await (window as any).recordShare(data?.url);
    };
  });
  await page.goto('/orders/42');
  await page.getByRole('button', { name: 'Share' }).click();
  await expect.poll(() => shared).toEqual(['https://shop.example.com/orders/42']);
});
`,
      checks: [
        { label: 'Exposes a function the page can call', re: /exposeFunction\('[\w$]+',/ },
        { label: "Replaces <code>navigator.share</code> in an init script", test: c => /addInitScript\(/.test(c) && /navigator\.share=|defineProperty\([^)]*'share'/.test(c) },
        { label: 'The fake calls the exposed function', test: c => { const m = c.match(/exposeFunction\('([\w$]+)'/); return !!m && new RegExp(m[1] + '\\(').test(c.slice(c.indexOf('addInitScript'))); } },
        { label: 'Both are set up before the page opens', test: c => { const g = c.search(/\.goto\(/); const e = c.search(/exposeFunction\(/); const a = c.search(/addInitScript\(/); return g !== -1 && e !== -1 && a !== -1 && e < g && a < g; } },
        { label: 'Clicks <strong>Share</strong>', re: /getByRole\('button',\{name:'Share'[^}]*\}\)\.click\(\)/ },
        { label: 'Checks the shared URL, retrying', re: /expect\.poll\([^;]*\)\.(toEqual\(\['https:\/\/shop\.example\.com\/orders\/42'\]\)|toContain\('https:\/\/shop\.example\.com\/orders\/42'\))/ },
      ],
      hints: [
        `<code>page.exposeFunction(name, fn)</code> adds <code>window[name]</code> in every page, calling back into the test.`,
        `The fake runs asynchronously, so check the list with <code>expect.poll(() =&gt; shared)</code>.`,
      ],
    },
    /* ================================================================== */
    /* Fix it: working Playwright tests full of Selenium habits */
    /* ================================================================== */
    {
      id: 'fix-sleeps',
      title: 'A slow, flaky test full of waits',
      topic: 'waits',
      level: 'Fix it',
      problem: `<p>This test takes over nine seconds and still fails about once in ten runs on CI with
        <code>expected true, received false</code>.</p>
        <p>Make it fast and reliable: no fixed waits, no separate wait steps, and assertions that retry. The field is
        labelled <strong>Name</strong>.</p>`,
      brief: `Remove the Selenium-style waiting and let Playwright's auto-waiting and web-first assertions do the work.`,
      starter: `import { test, expect } from '@playwright/test';

test('saves the profile', async ({ page }) => {
  await page.goto('/profile');
  await page.waitForTimeout(3000);
  await page.waitForSelector('#name');
  await page.locator('#name').fill('Ada');
  await page.waitForTimeout(1000);
  await page.getByRole('button', { name: 'Save' }).click();
  await page.waitForTimeout(5000);
  expect(await page.getByRole('status').isVisible()).toBe(true);
  expect(await page.getByRole('status').textContent()).toBe('Profile saved');
});
`,
      solution: `import { test, expect } from '@playwright/test';

test('saves the profile', async ({ page }) => {
  await page.goto('/profile');
  await page.getByLabel('Name').fill('Ada');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('status')).toHaveText('Profile saved');
});
`,
      checks: [
        { label: 'No fixed waits (<code>waitForTimeout</code>)', re: /waitForTimeout/, absent: true },
        { label: 'No separate wait steps (<code>waitForSelector</code>)', re: /waitForSelector/, absent: true },
        { label: 'No <code>expect(await …)</code> snapshots', re: /expect\(await /, absent: true },
        { label: 'Still fills <strong>Ada</strong> and clicks <strong>Save</strong>', test: c => /\.fill\('Ada'\)/.test(c) && /getByRole\('button',\{name:'Save'[^}]*\}\)\.click\(\)/.test(c) },
        { label: 'One retrying assertion on the status message', re: /expect\(page\.getByRole\('status'\)\)\.toHaveText\('Profile saved'\)/ },
      ],
      hints: [
        `<code>fill()</code> and <code>click()</code> wait for their element; the waits before them add nothing but time.`,
        `<code>toHaveText()</code> covers both "is it there" and "does it say the right thing", and retries.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'fix-locators',
      title: 'Locators that broke on a CSS refactor',
      topic: 'locators',
      level: 'Fix it',
      problem: `<p>A front-end refactor renamed some classes and moved two <code>div</code>s. Nothing changed for users,
        but this test broke.</p>
        <p>Rewrite every locator the way a user would find the element: fields labelled <strong>Email</strong> and
        <strong>Password</strong>, a button reading <strong>Create account</strong>, and a success message with
        <code>role="status"</code>.</p>`,
      brief: `Replace structure-based XPath and CSS with user-facing locators that survive markup changes.`,
      starter: `import { test, expect } from '@playwright/test';

test('signs up', async ({ page }) => {
  await page.goto('/signup');
  await page.locator('//div[2]/form/div[1]/input').fill('ada@example.com');
  await page.locator('form > div:nth-child(2) > input').fill('s3cret!');
  await page.locator('.btn.btn-primary.signup-btn').click();
  await expect(page.locator('div.alert.alert-success > span')).toHaveText('Welcome, Ada!');
});
`,
      solution: `import { test, expect } from '@playwright/test';

test('signs up', async ({ page }) => {
  await page.goto('/signup');
  await page.getByLabel('Email').fill('ada@example.com');
  await page.getByLabel('Password').fill('s3cret!');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('status')).toHaveText('Welcome, Ada!');
});
`,
      checks: [
        { label: 'Fields found by their labels', test: c => /getByLabel\('Email'[^)]*\)\.fill\('ada@example\.com'\)/.test(c) && /getByLabel\('Password'[^)]*\)\.fill\('s3cret!'\)/.test(c) },
        { label: 'The button found by role and name', re: /getByRole\('button',\{name:'Create account'[^}]*\}\)\.click\(\)/ },
        { label: 'The message found by its role', re: /expect\(page\.getByRole\('status'\)\)\.toHaveText\('Welcome, Ada!'\)/ },
        { label: 'No XPath or structural CSS left', re: /locator\('(\/\/|xpath=|[^']*(>|:nth-child|\.btn|div\.))/, absent: true },
      ],
      hints: [
        `Ask "how would a user describe this element?" The answer is usually its label, role and visible name.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'fix-handles',
      title: 'ElementHandles that go stale',
      topic: 'events-js',
      level: 'Fix it',
      problem: `<p>Since the app moved to React, this test fails now and then with <em>Element is not attached to the
        DOM</em>. Element handles point at one DOM node; after a re-render they're stale, exactly like a Selenium
        <code>WebElement</code>.</p>
        <p>Use locators and a web-first assertion instead. The title is the page's level-1 heading; the edit box is
        labelled <strong>List name</strong>.</p>`,
      brief: `Swap <code>page.$</code>, <code>waitForSelector</code> and <code>$eval</code> for locators.`,
      starter: `import { test, expect } from '@playwright/test';

test('renames a list', async ({ page }) => {
  await page.goto('/lists/7');
  const title = await page.$('h1');
  await title!.click();
  const input = await page.waitForSelector('input[name=title]');
  await input.fill('Groceries');
  await input.press('Enter');
  const heading = await page.$eval('h1', el => el.textContent);
  expect(heading).toBe('Groceries');
});
`,
      solution: `import { test, expect } from '@playwright/test';

test('renames a list', async ({ page }) => {
  await page.goto('/lists/7');
  await page.getByRole('heading', { level: 1 }).click();
  const name = page.getByLabel('List name');
  await name.fill('Groceries');
  await name.press('Enter');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Groceries');
});
`,
      checks: [
        { label: 'No element handles (<code>page.$</code>, <code>waitForSelector</code>, <code>$eval</code>)', re: /page\.\$\$?\(|\$\$?eval\(|waitForSelector\(/, absent: true },
        { label: 'Clicks the heading found by role', re: /getByRole\('heading',\{[^}]*level:1[^}]*\}\)\.click\(\)/ },
        { label: "Edits the box labelled <strong>List name</strong>", test: c => /getByLabel\('List name'/.test(c) && /\.fill\('Groceries'\)/.test(c) && /\.press\('Enter'\)/.test(c) },
        { label: 'Checks the new title with a retrying assertion', re: /\)\)\.toHaveText\('Groceries'\)/ },
      ],
      hints: [
        `A locator is looked up again on every use, so a re-render can't leave it pointing at a detached node.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'fix-assertions',
      title: 'Assertions that check once',
      topic: 'assertions',
      level: 'Fix it',
      problem: `<p>Every check in this test reads a value once and compares it. If the order summary is still loading,
        they fail; if it settles a moment later, the test is flaky.</p>
        <p>Replace each one with the web-first assertion that retries.</p>`,
      brief: `Title, URL, item count, total and the <strong>Paid</strong> checkbox: one web-first assertion each.`,
      starter: `import { test, expect } from '@playwright/test';

test('order summary', async ({ page }) => {
  await page.goto('/orders/42');
  expect(await page.title()).toBe('Order 42 · Shop');
  expect(page.url()).toContain('/orders/42');
  const items = await page.getByRole('listitem').count();
  expect(items).toBe(3);
  const total = await page.getByTestId('total').innerText();
  expect(total).toBe('$42.50');
  const paid = await page.getByRole('checkbox', { name: 'Paid' }).isChecked();
  expect(paid).toBeTruthy();
});
`,
      solution: `import { test, expect } from '@playwright/test';

test('order summary', async ({ page }) => {
  await page.goto('/orders/42');
  await expect(page).toHaveTitle('Order 42 · Shop');
  await expect(page).toHaveURL(/\\/orders\\/42/);
  await expect(page.getByRole('listitem')).toHaveCount(3);
  await expect(page.getByTestId('total')).toHaveText('$42.50');
  await expect(page.getByRole('checkbox', { name: 'Paid' })).toBeChecked();
});
`,
      checks: [
        { label: '<code>toHaveTitle()</code> and <code>toHaveURL()</code> on the page', test: c => /expect\(page\)\.toHaveTitle\('Order 42 · Shop'\)/.test(c) && /expect\(page\)\.toHaveURL\(/.test(c) },
        { label: '<code>toHaveCount(3)</code> on the list items', re: /getByRole\('listitem'\)\)\.toHaveCount\(3\)/ },
        { label: "<code>toHaveText('$42.50')</code> on the total", re: /getByTestId\('total'\)\)\.toHaveText\('\$42\.50'\)/ },
        { label: '<code>toBeChecked()</code> on <strong>Paid</strong>', re: /\)\)\.toBeChecked\(\)/ },
        { label: 'No values read before asserting', re: /expect\(await |expect\(page\.url\(\)\)|\.(count|innerText|textContent|isChecked)\(\)/, absent: true },
      ],
      hints: [
        `Pattern: <code>expect(await x.value()).toBe(v)</code> becomes <code>await expect(x).toHaveValueLike(v)</code>; pass the locator, not what you read from it.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'fix-shared-state',
      title: 'A test that only passes after another',
      topic: 'parallel',
      level: 'Fix it',
      problem: `<p>The second test passes only when it runs straight after the first, in the same worker. Run on its own,
        in parallel, or as a retry, <code>orderId</code> is <code>undefined</code>.</p>
        <p>Make each test independent: the cancel test should create the order it cancels.</p>`,
      brief: `Remove the shared variable. Don't force the tests into one worker with serial mode.`,
      starter: `import { test, expect } from '@playwright/test';

let orderId: string;

test('creates an order', async ({ request }) => {
  const response = await request.post('/api/orders', { data: { item: 'Laptop' } });
  orderId = (await response.json()).id;
  expect(response.status()).toBe(201);
});

test('cancels the order', async ({ request }) => {
  const response = await request.post('/api/orders/' + orderId + '/cancel');
  await expect(response).toBeOK();
});
`,
      solution: `import { test, expect } from '@playwright/test';

test('creates an order', async ({ request }) => {
  const response = await request.post('/api/orders', { data: { item: 'Laptop' } });
  expect(response.status()).toBe(201);
});

test('cancels an order', async ({ request }) => {
  const created = await request.post('/api/orders', { data: { item: 'Laptop' } });
  const { id } = await created.json();
  const response = await request.post('/api/orders/' + id + '/cancel');
  await expect(response).toBeOK();
});
`,
      checks: [
        { label: 'No variable shared between tests', re: /let orderId|let [\w$]+:string;/, absent: true },
        { label: 'The cancel test creates its own order first', test: c => { const i = c.search(/test\('cancels/); if (i === -1) return false; const rest = c.slice(i); const p = rest.search(/request\.post\('\/api\/orders',/); const x = rest.search(/\/cancel'\)/); return p !== -1 && x !== -1 && p < x; } },
        { label: 'It still checks the cancellation succeeded', re: /toBeOK\(\)|status\(\)\)\.toBe\(20[04]\)/ },
        { label: 'No serial mode to paper over it', re: /mode:'serial'/, absent: true },
      ],
      hints: [
        `If a test needs data, it creates that data. Through the API it costs milliseconds.`,
      ],
    },

    /* ================================================================== */
    /* Find the bug: code that type-checks but is wrong */
    /* ================================================================== */
    {
      id: 'bug-missing-await',
      title: 'It passes even when saving is broken',
      topic: 'async-await',
      level: 'Find the bug',
      problem: `<p>This test passes even on days when saving is broken and no message ever appears. There are no
        errors, no warnings, and the test report is green.</p>`,
      brief: `Find out why the test can't fail, and fix it.`,
      starter: `import { test, expect } from '@playwright/test';

test('saves the profile', async ({ page }) => {
  await page.goto('/profile');
  await page.getByLabel('Name').fill('Ada');
  await page.getByRole('button', { name: 'Save' }).click();
  expect(page.getByRole('status')).toHaveText('Profile saved');
});
`,
      solution: `import { test, expect } from '@playwright/test';

test('saves the profile', async ({ page }) => {
  await page.goto('/profile');
  await page.getByLabel('Name').fill('Ada');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('status')).toHaveText('Profile saved');
});
`,
      checks: [
        { label: 'The assertion is awaited', re: /await expect\(page\.getByRole\('status'\)\)\.toHaveText\('Profile saved'\)/ },
        { label: 'The steps are unchanged', test: c => /\.fill\('Ada'\)/.test(c) && /name:'Save'/.test(c) },
      ],
      hints: [
        `A web-first assertion returns a promise. Nobody waits for it, so the test ends first.`,
        `The <code>@typescript-eslint/no-floating-promises</code> lint rule catches this bug automatically.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'bug-event-order',
      title: 'The export test always times out',
      topic: 'events-js',
      level: 'Find the bug',
      problem: `<p>This test times out after 30 seconds, every run. Clicking <strong>Export</strong> by hand downloads
        <code>orders.csv</code> straight away.</p>`,
      brief: `Find out what the test is waiting for, and fix the order of the steps.`,
      starter: `import { test, expect } from '@playwright/test';

test('exports orders', async ({ page }) => {
  await page.goto('/orders');
  const download = await page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export' }).click();
  expect(download.suggestedFilename()).toBe('orders.csv');
});
`,
      solution: `import { test, expect } from '@playwright/test';

test('exports orders', async ({ page }) => {
  await page.goto('/orders');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('orders.csv');
});
`,
      checks: [
        { label: 'Starts waiting before the click, without awaiting yet', test: c => { const i = c.search(/waitForEvent\('download'\)/); const j = c.search(/Export'[^}]*\}\)\.click\(\)/); return i !== -1 && j !== -1 && i < j && !/=await page\.waitForEvent\('download'\)/.test(c); } },
        { label: 'Awaits the download after the click', re: /=await [\w$]+;|await Promise\.all/ },
        { label: 'Still checks the file name', re: /suggestedFilename\(\)\)\.toBe\('orders\.csv'\)/ },
      ],
      hints: [
        `<code>await page.waitForEvent('download')</code> pauses the test until a download starts. What has to happen for one to start?`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'bug-route-after-goto',
      title: 'The mock is ignored',
      topic: 'network-mocking',
      level: 'Find the bug',
      problem: `<p>The test fails with the real orders on screen, as if the mock didn't exist. The URL pattern is
        right.</p>`,
      brief: `Find why the page never sees the mocked response, and fix it without reloading the page.`,
      starter: `import { test, expect } from '@playwright/test';

test('shows an empty order list', async ({ page }) => {
  await page.goto('/orders');
  await page.route('**/api/orders', route => route.fulfill({ json: [] }));
  await expect(page.getByText('No orders yet')).toBeVisible();
});
`,
      solution: `import { test, expect } from '@playwright/test';

test('shows an empty order list', async ({ page }) => {
  await page.route('**/api/orders', route => route.fulfill({ json: [] }));
  await page.goto('/orders');
  await expect(page.getByText('No orders yet')).toBeVisible();
});
`,
      checks: [
        { label: 'The route is set up before the page loads', test: c => { const i = c.search(/\.route\(/); const j = c.search(/\.goto\(/); return i !== -1 && j !== -1 && i < j; } },
        { label: 'No reload to work around it', re: /\.reload\(\)/, absent: true },
        { label: 'Still checks the empty state', re: /getByText\('No orders yet'[^)]*\)\)\.toBeVisible\(\)/ },
      ],
      hints: [
        `The page requests <code>/api/orders</code> while it loads. A route only affects requests made after it exists.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'bug-wrong-row',
      title: 'It deleted the wrong product, and passed',
      topic: 'tables',
      level: 'Find the bug',
      problem: `<p>The test passes, but the trace shows it deleted <strong>Coffee beans</strong>, the first product, not
        the <strong>Laptop</strong>. Its assertion would pass whichever product went.</p>`,
      brief: `Fix the step so it deletes the Laptop row, and the assertion so it fails if the Laptop is still there.`,
      starter: `import { test, expect } from '@playwright/test';

test('deletes the laptop', async ({ page }) => {
  await page.goto('/products');
  await page.getByRole('button', { name: 'Delete' }).first().click();
  await expect(page.getByRole('row')).toHaveCount(3);
});
`,
      solution: `import { test, expect } from '@playwright/test';

test('deletes the laptop', async ({ page }) => {
  await page.goto('/products');
  const laptop = page.getByRole('row').filter({ hasText: 'Laptop' });
  await laptop.getByRole('button', { name: 'Delete' }).click();
  await expect(laptop).toHaveCount(0);
});
`,
      checks: [
        { label: "Finds the row with <code>filter({ hasText: 'Laptop' })</code>", re: /filter\(\{hasText:('Laptop'|\/Laptop\/[a-z]*)\}\)/ },
        { label: 'Clicks <strong>Delete</strong> inside that row', test: c => /filter\(\{hasText:[^}]*Laptop[^}]*\}\)\.getByRole\('button',\{name:'Delete'/.test(c) || /[\w$]+\.getByRole\('button',\{name:'Delete'[^}]*\}\)\.click\(\)/.test(c) && !/page\.getByRole\('button',\{name:'Delete'/.test(c) },
        { label: 'No <code>.first()</code> or <code>.nth()</code>', re: /\.(first|nth)\(/, absent: true },
        { label: 'Asserts the Laptop specifically is gone', re: /expect\((page\.getByRole\('row'\)\.filter\(\{hasText:[^}]*Laptop[^}]*\}\)|page\.getByText\('Laptop'[^)]*\)|[\w$]+)\)\.(toHaveCount\(0\)|toBeHidden\(\)|not\.toBeVisible\(\))/ },
        { label: 'No row count that any deletion would satisfy', re: /getByRole\('row'\)\)\.toHaveCount\(/, absent: true },
      ],
      hints: [
        `<code>.first()</code> silenced the strict-mode error, and with it the warning that the locator was ambiguous.`,
        `Keep the Laptop row locator in a variable, click inside it, then <code>await expect(laptop).toHaveCount(0)</code>.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'bug-parallel-data',
      title: 'Passed once, fails ever since',
      topic: 'test-data',
      level: 'Find the bug',
      problem: `<p>The sign-up test passed the first time it ran and has failed on every run since with
        <em>Email already registered</em>. With two browser projects configured, one of them fails even on a freshly
        reset database.</p>`,
      brief: `Find what every run, and every project, has in common, and make it unique.`,
      starter: `import { test, expect } from '@playwright/test';

test('signs up a new user', async ({ page }) => {
  await page.goto('/signup');
  await page.getByLabel('Email').fill('test.user@example.com');
  await page.getByLabel('Password').fill('s3cret!');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('status')).toHaveText('Account created');
});
`,
      solution: `import { test, expect } from '@playwright/test';

test('signs up a new user', async ({ page }) => {
  const email = \`user_\${Date.now()}_\${test.info().workerIndex}@example.com\`;
  await page.goto('/signup');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('s3cret!');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('status')).toHaveText('Account created');
});
`,
      checks: [
        { label: 'The email is unique per run', re: /Date\.now\(\)|randomUUID\(\)|workerIndex|parallelIndex|testId/ },
        { label: 'No fixed email address', re: /fill\('test\.user@example\.com'\)/, absent: true },
        { label: 'Still signs up and checks the message', test: c => /name:'Create account'/.test(c) && /toHaveText\('Account created'\)/.test(c) },
      ],
      hints: [
        `Every run and every project uses the same email, and the first one to sign up wins.`,
      ],
    },

    /* ================================================================== */
    /* Refactor */
    /* ================================================================== */
    {
      id: 'refactor-login-fixture',
      title: 'Three tests that log in by hand',
      topic: 'fixtures',
      level: 'Refactor',
      problem: `<p>Each test repeats the same five login steps before doing anything useful. Changing the login form
        means editing every test.</p>
        <p>Move the login into a fixture that gives tests a page that's already signed in. Keep each test's own steps
        and assertions.</p>`,
      brief: `One login, in one fixture, used by all three tests.`,
      starter: `import { test, expect } from '@playwright/test';

test('shows the dashboard', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill('ada');
  await page.getByLabel('Password').fill('secret');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL('**/dashboard');
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});

test('opens settings', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill('ada');
  await page.getByLabel('Password').fill('secret');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL('**/dashboard');
  await page.getByRole('link', { name: 'Settings' }).click();
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
});

test('signs out', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill('ada');
  await page.getByLabel('Password').fill('secret');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL('**/dashboard');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByText('Signed out')).toBeVisible();
});
`,
      solution: `import { test as base, expect, type Page } from '@playwright/test';

const test = base.extend<{ signedInPage: Page }>({
  signedInPage: async ({ page }, use) => {
    await page.goto('/login');
    await page.getByLabel('Username').fill('ada');
    await page.getByLabel('Password').fill('secret');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await page.waitForURL('**/dashboard');
    await use(page);
  },
});

test('shows the dashboard', async ({ signedInPage }) => {
  await expect(signedInPage.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});

test('opens settings', async ({ signedInPage }) => {
  await signedInPage.getByRole('link', { name: 'Settings' }).click();
  await expect(signedInPage.getByRole('heading', { name: 'Settings' })).toBeVisible();
});

test('signs out', async ({ signedInPage }) => {
  await signedInPage.getByRole('button', { name: 'Sign out' }).click();
  await expect(signedInPage.getByText('Signed out')).toBeVisible();
});
`,
      checks: [
        { label: 'The login steps appear once', test: c => (c.match(/getByLabel\('Username'\)/g) || []).length === 1 && (c.match(/name:'Sign in'/g) || []).length === 1 },
        { label: 'A fixture built with <code>base.extend</code> that hands over the page', test: c => /base\.extend<\{[\w$]+:Page;?\}>\(/.test(c) && /await use\(page\)/.test(c) },
        { label: 'All three tests use the fixture', test: c => { const m = c.match(/base\.extend<\{([\w$]+):Page/); return !!m && (c.match(new RegExp('async\\(\\{[^}]*\\b' + m[1] + '\\b[^}]*\\}\\)=>', 'g')) || []).length >= 3; } },
        { label: "Each test keeps its own checks", test: c => /'Dashboard'/.test(c) && /'Settings'/.test(c) && /'Signed out'/.test(c) },
      ],
      hints: [
        `A fixture can do work before <code>await use(page)</code>: here, the login.`,
        `Even better in a real suite: log in once and save <code>storageState</code> (see Authentication Reuse).`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'refactor-page-object',
      title: 'The same locators in every test',
      topic: 'page-objects',
      level: 'Refactor',
      problem: `<p>Both tests build the same "Add to cart" locator by hand, and the second builds it twice. When the
        product cards change, every copy has to change.</p>
        <p>Extract a <code>ShopPage</code> class with an <code>open()</code> method, an <code>add(product)</code> method and
        a <code>cartCount</code> locator. Keep the assertions in the tests.</p>`,
      brief: `One place for the shop page's locators; tests read like the steps a user takes.`,
      starter: `import { test, expect, type Page, type Locator } from '@playwright/test';

test('adds a laptop', async ({ page }) => {
  await page.goto('/shop');
  await page.getByRole('listitem').filter({ hasText: 'Laptop' })
    .getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByTestId('cart-count')).toHaveText('1');
});

test('adds two products', async ({ page }) => {
  await page.goto('/shop');
  await page.getByRole('listitem').filter({ hasText: 'Laptop' })
    .getByRole('button', { name: 'Add to cart' }).click();
  await page.getByRole('listitem').filter({ hasText: 'Mouse' })
    .getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByTestId('cart-count')).toHaveText('2');
});
`,
      solution: `import { test, expect, type Page, type Locator } from '@playwright/test';

class ShopPage {
  readonly cartCount: Locator;

  constructor(readonly page: Page) {
    this.cartCount = page.getByTestId('cart-count');
  }

  async open() {
    await this.page.goto('/shop');
  }

  async add(product: string) {
    await this.page.getByRole('listitem').filter({ hasText: product })
      .getByRole('button', { name: 'Add to cart' }).click();
  }
}

test('adds a laptop', async ({ page }) => {
  const shop = new ShopPage(page);
  await shop.open();
  await shop.add('Laptop');
  await expect(shop.cartCount).toHaveText('1');
});

test('adds two products', async ({ page }) => {
  const shop = new ShopPage(page);
  await shop.open();
  await shop.add('Laptop');
  await shop.add('Mouse');
  await expect(shop.cartCount).toHaveText('2');
});
`,
      checks: [
        { label: "A <code>ShopPage</code> class taking a <code>Page</code>", re: /class ShopPage\{[^]*constructor\(((private|public|readonly) )*[\w$]+:Page\)/ },
        { label: "An <code>add(product: string)</code> method", re: /async add\([\w$]+:string\)/ },
        { label: "The <strong>Add to cart</strong> locator is written once", test: c => (c.match(/name:'Add to cart'/g) || []).length === 1 },
        { label: "The <code>cart-count</code> locator is written once", test: c => (c.match(/getByTestId\('cart-count'\)/g) || []).length === 1 },
        { label: "Tests call <code>add('Laptop')</code> and <code>add('Mouse')</code>", test: c => /\.add\('Laptop'\)/.test(c) && /\.add\('Mouse'\)/.test(c) },
        { label: 'Assertions stay in the tests, not in the class', test: c => { const i = c.indexOf('class ShopPage{'); const j = c.indexOf("test('", i); return i !== -1 && j !== -1 && !c.slice(i, j).includes('expect(') && /toHaveText\('1'\)/.test(c) && /toHaveText\('2'\)/.test(c); } },
      ],
      hints: [
        `Page objects own the locators and the steps; tests own the expectations.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'refactor-slow-expect',
      title: 'The same timeout on every assertion',
      topic: 'custom-assertions',
      level: 'Refactor',
      problem: `<p>Report generation is slow, so every assertion here repeats <code>{ timeout: 15_000 }</code>. Raising
        the global timeout would slow down every other failure in the suite.</p>
        <p>Define a slow <code>expect</code> once, for these checks only, and use it for all four.</p>`,
      brief: `One configured <code>expect</code>, four assertions, no repeated options.`,
      starter: `import { test, expect } from '@playwright/test';

test('builds the annual report', async ({ page }) => {
  await page.goto('/reports/annual');
  await page.getByRole('button', { name: 'Generate' }).click();
  await expect(page.getByText('Report ready')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId('rows')).toHaveText('1,204 rows', { timeout: 15_000 });
  await expect(page.getByRole('link', { name: 'Download PDF' })).toBeEnabled({ timeout: 15_000 });
  await expect(page.getByRole('link', { name: 'Download CSV' })).toBeEnabled({ timeout: 15_000 });
});
`,
      solution: `import { test, expect } from '@playwright/test';

const slowExpect = expect.configure({ timeout: 15_000 });

test('builds the annual report', async ({ page }) => {
  await page.goto('/reports/annual');
  await page.getByRole('button', { name: 'Generate' }).click();
  await slowExpect(page.getByText('Report ready')).toBeVisible();
  await slowExpect(page.getByTestId('rows')).toHaveText('1,204 rows');
  await slowExpect(page.getByRole('link', { name: 'Download PDF' })).toBeEnabled();
  await slowExpect(page.getByRole('link', { name: 'Download CSV' })).toBeEnabled();
});
`,
      checks: [
        { label: 'Defines a slow expect with <code>expect.configure()</code>', re: /const [\w$]+=expect\.configure\(\{timeout:15_?000\}\)/ },
        { label: 'The timeout is written once', test: c => (c.match(/timeout:15_?000/g) || []).length === 1 },
        { label: 'All four assertions use it', test: c => { const m = c.match(/const ([\w$]+)=expect\.configure/); return !!m && (c.match(new RegExp('await ' + m[1] + '\\(', 'g')) || []).length >= 4; } },
        { label: 'The test timeout and global config are left alone', re: /setTimeout\(|test\.slow\(/, absent: true },
      ],
      hints: [
        `<code>expect.configure({ timeout })</code> returns a new <code>expect</code>; the default one is unchanged.`,
      ],
    },

    /* ================================================================== */
    /* Capstones: a whole class or suite */
    /* ================================================================== */
    {
      id: 'capstone-checkout',
      title: 'Migrate a whole TestNG test class',
      topic: 'first-test',
      level: 'Capstone',
      brief: `Migrate the class in one go. The login form has labels <strong>Username</strong> and
        <strong>Password</strong> and a <strong>Sign in</strong> button, and lands on <code>/shop</code>. Products are list
        items with an <strong>Add to cart</strong> button; the cart count has test id <code>cart-count</code>. Then a
        <strong>Cart</strong> link, a <strong>Checkout</strong> button, and the confirmation in the level-1 heading.`,
      selenium: `
public class CheckoutTest {
    private WebDriver driver;
    private WebDriverWait wait;

    @BeforeMethod
    public void setUp() {
        driver = new ChromeDriver();
        wait = new WebDriverWait(driver, Duration.ofSeconds(10));
        driver.get(BASE_URL + "/login");
        driver.findElement(By.id("username")).sendKeys("ada");
        driver.findElement(By.id("password")).sendKeys("secret");
        driver.findElement(By.cssSelector("button[type=submit]")).click();
        wait.until(ExpectedConditions.urlContains("/shop"));
    }

    @Test
    public void addsToCart() {
        driver.findElement(By.xpath(
            "//li[contains(., 'Laptop')]//button[text()='Add to cart']")).click();
        wait.until(ExpectedConditions.textToBe(By.id("cart-count"), "1"));
    }

    @Test
    public void checksOut() throws InterruptedException {
        driver.findElement(By.xpath(
            "//li[contains(., 'Laptop')]//button[text()='Add to cart']")).click();
        driver.findElement(By.linkText("Cart")).click();
        Thread.sleep(2000);
        driver.findElement(By.id("checkout")).click();
        WebElement heading = wait.until(
            ExpectedConditions.visibilityOfElementLocated(By.tagName("h1")));
        Assert.assertEquals(heading.getText(), "Thank you for your order");
    }

    @AfterMethod(alwaysRun = true)
    public void tearDown() {
        driver.quit();
    }
}`,
      starter: `import { test, expect } from '@playwright/test';

// The whole class: setup, both tests. (No driver to create or quit.)
`,
      solution: `import { test, expect } from '@playwright/test';

test.describe('checkout', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Username').fill('ada');
    await page.getByLabel('Password').fill('secret');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await page.waitForURL('**/shop');
  });

  test('adds to cart', async ({ page }) => {
    await page.getByRole('listitem').filter({ hasText: 'Laptop' })
      .getByRole('button', { name: 'Add to cart' }).click();
    await expect(page.getByTestId('cart-count')).toHaveText('1');
  });

  test('checks out', async ({ page }) => {
    await page.getByRole('listitem').filter({ hasText: 'Laptop' })
      .getByRole('button', { name: 'Add to cart' }).click();
    await page.getByRole('link', { name: 'Cart' }).click();
    await page.getByRole('button', { name: 'Checkout' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Thank you for your order');
  });
});
`,
      checks: [
        { label: '<code>@BeforeMethod</code> login becomes <code>test.beforeEach</code>', test: c => /test\.beforeEach\(async\(\{page\}\)=>/.test(c) && /getByLabel\('Username'\)\.fill\('ada'\)/.test(c) && /getByLabel\('Password'\)\.fill\('secret'\)/.test(c) && /name:'Sign in'/.test(c) },
        { label: 'Waits for <code>/shop</code> after signing in', re: /waitForURL\('[^']*shop[^']*'\)|toHaveURL\(/ },
        { label: 'Adds the Laptop through its list item', re: /filter\(\{hasText:'Laptop'\}\)\.getByRole\('button',\{name:'Add to cart'/ },
        { label: "The cart count: <code>toHaveText('1')</code>", re: /getByTestId\('cart-count'\)\)\.toHaveText\('1'\)/ },
        { label: '<strong>Cart</strong> link and <strong>Checkout</strong> button by role', test: c => /getByRole\('link',\{name:'Cart'[^}]*\}\)\.click\(\)/.test(c) && /getByRole\('button',\{name:'Checkout'[^}]*\}\)\.click\(\)/.test(c) },
        { label: 'The confirmation heading', re: /\)\)\.toHaveText\('Thank you for your order'\)/ },
        { label: 'No driver lifecycle, sleeps or XPath', re: /\.launch\(|\.close\(\)|waitForTimeout|locator\('(\/\/|xpath=)/, absent: true },
      ],
      hints: [
        `The driver, the wait object and <code>@AfterMethod</code> all disappear: each test gets a fresh <code>page</code>.`,
        `Group the tests with <code>test.describe</code> so the <code>beforeEach</code> applies only to them.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'capstone-suite-config',
      title: 'Migrate a whole suite configuration',
      topic: 'config',
      level: 'Capstone',
      file: 'playwright.config.ts',
      seleniumLang: 'xml',
      brief: `Replace the suite file in one config: tests in <code>./tests</code>, fully parallel, two retries on CI only,
        an HTML report plus JUnit XML at <code>results/junit.xml</code>, the QA base URL, a trace on the first retry and a
        screenshot on failure. Log in once in a <code>setup</code> project (<code>*.setup.ts</code>) that saves
        <code>playwright/.auth/user.json</code>, and run Chromium and Firefox projects that start from it.`,
      selenium: `
<suite name="Regression" parallel="tests" thread-count="4">
  <listeners>
    <listener class-name="listeners.ScreenshotOnFailure"/>
    <listener class-name="org.testng.reporters.JUnitReportReporter"/>
    <listener class-name="listeners.RetryTransformer"/>  <!-- 2 retries when CI is set -->
  </listeners>
  <parameter name="baseUrl" value="https://qa.shop.example.com"/>

  <test name="Chrome">
    <parameter name="browser" value="chrome"/>
    <classes>
      <class name="hooks.LogInOnce"/>   <!-- @BeforeSuite: log in, keep the cookies -->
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
  // The whole suite: runner options, reporters, use, and projects.
});
`,
      solution: `import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: [['html'], ['junit', { outputFile: 'results/junit.xml' }]],
  use: {
    baseURL: 'https://qa.shop.example.com',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'setup', testMatch: '**/*.setup.ts' },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: 'playwright/.auth/user.json' },
      dependencies: ['setup'],
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'], storageState: 'playwright/.auth/user.json' },
      dependencies: ['setup'],
    },
  ],
});
`,
      checks: [
        { label: 'Runner basics: <code>testDir</code>, fully parallel, retries on CI only', test: c => /testDir:'(\.\/)?tests\/?'/.test(c) && /fullyParallel:true/.test(c) && /retries:process\.env\.CI\?2:0/.test(c) },
        { label: 'HTML report plus JUnit XML at <code>results/junit.xml</code>', test: c => /\['html'/.test(c) && /\['junit',\{outputFile:'results\/junit\.xml'\}\]/.test(c) },
        { label: 'Base URL, trace and screenshot inside <code>use</code>', test: c => /use:\{[^}]*baseURL:'https:\/\/qa\.shop\.example\.com\/?'/.test(c) && /trace:'(on-first-retry|retain-on-failure)'/.test(c) && /screenshot:'only-on-failure'/.test(c) },
        { label: "A <code>setup</code> project for <code>*.setup.ts</code>", test: c => { const m = c.match(/\{[^{}]*name:'setup'[^{}]*\}/); return !!m && /testMatch:[^,}]*setup/.test(m[0]); } },
        { label: 'Chromium and Firefox projects with <code>devices</code>', test: c => c.includes("devices['Desktop Chrome']") && c.includes("devices['Desktop Firefox']") },
        { label: 'Both start from the saved login and depend on setup', test: c => (c.match(/storageState:'playwright\/\.auth\/user\.json'/g) || []).length >= 2 && (c.match(/dependencies:\['setup'\]/g) || []).length >= 2 },
      ],
      hints: [
        `Put <code>storageState</code> on the browser projects, not at the top level: the setup project runs before the file exists.`,
        `<code>reporter</code> takes a list: <code>[['html'], ['junit', { outputFile: '…' }]]</code>.`,
      ],
    },

    /* ================================================================== */
    /* Interview questions: scenarios that recur across Playwright interview guides */
    /* ================================================================== */
    {
      id: 'iv-strict-mode',
      title: 'The locator matches two buttons',
      topic: 'locators',
      level: 'Interview',
      question: `Your click fails with "strict mode violation: resolved to 2 elements". Why, and how do you fix it without .first()?`,
      brief: `The page lists products, each with a <strong>Delete</strong> button, and a dialog named <strong>Confirm
        delete</strong> that also has a <strong>Delete</strong> button. Click the one in the dialog. Selenium silently clicks
        whichever comes first in the DOM; Playwright refuses to guess.`,
      selenium: `
driver.findElement(By.xpath("//button[text()='Delete']")).click();
// clicks the first match in the DOM: here, the product's button, not the dialog's`,
      solution: `import { test, expect } from '@playwright/test';

test('strict mode', async ({ page }) => {
  await page
    .getByRole('dialog', { name: 'Confirm delete' })
    .getByRole('button', { name: 'Delete' })
    .click();
});
`,
      checks: [
        { label: 'Scopes the search to the <strong>Confirm delete</strong> dialog', test: c => /getByRole\('dialog',\{name:'Confirm delete'/.test(c) && !/page\.getByRole\('button',\{name:'Delete'/.test(c) },
        { label: 'Clicks the <strong>Delete</strong> button inside it', re: /getByRole\('button',\{name:'Delete'[^}]*\}\)\.click\(\)/ },
        { label: 'No <code>.first()</code>, <code>.last()</code> or <code>.nth()</code> to silence the error', re: /\.(first|last|nth)\(/, absent: true },
      ],
      hints: [
        `Strict mode is the point: an ambiguous locator is a bug waiting to click the wrong thing.`,
        `Start from the container that makes it unique (the dialog, a row, a card), then find the button inside it.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'iv-overlay',
      title: 'A loading overlay covers the button',
      topic: 'waits',
      level: 'Interview',
      question: `A spinner overlay sometimes covers the Save button and the test fails. A teammate added force: true. What's wrong with that, and what do you do instead?`,
      brief: `After the page loads, a full-screen spinner (test id <code>spinner</code>) covers the page for a moment. Click
        <strong>Save</strong> and check the toast with test id <code>toast</code> says <strong>Saved</strong>. Don't force
        the click and don't sleep.`,
      selenium: `
// typical workarounds
wait.until(ExpectedConditions.invisibilityOfElementLocated(By.cssSelector(".spinner")));
((JavascriptExecutor) driver).executeScript("arguments[0].click();",
    driver.findElement(By.id("save")));   // clicks "through" the overlay
assertEquals(driver.findElement(By.id("toast")).getText(), "Saved");`,
      solution: `import { test, expect } from '@playwright/test';

test('overlay', async ({ page }) => {
  await expect(page.getByTestId('spinner')).toBeHidden();
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByTestId('toast')).toHaveText('Saved');
});
`,
      checks: [
        { label: 'Clicks <strong>Save</strong> normally', re: /getByRole\('button',\{name:'Save'[^}]*\}\)\.click\(\)/ },
        { label: 'No <code>force: true</code>', re: /force:true/, absent: true },
        { label: 'No fixed sleep or JavaScript click', re: /waitForTimeout|\.evaluate\(|dispatchEvent\(/, absent: true },
        { label: 'Checks the toast with a retrying assertion', re: /expect\(page\.getByTestId\('toast'\)\)\.(toHaveText|toContainText)\('Saved'\)/ },
      ],
      hints: [
        `<code>click()</code> already waits until the button would receive the click, so it waits for the overlay to go. An explicit <code>await expect(spinner).toBeHidden()</code> first just makes the intent obvious.`,
        `<code>force: true</code> skips those checks: it clicks something a real user couldn't, which hides real bugs.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'iv-download',
      title: 'Download a file and check it',
      topic: 'actions',
      level: 'Interview',
      question: `How do you test that "Export CSV" downloads the right file?`,
      brief: `Clicking <strong>Export CSV</strong> downloads <code>orders.csv</code>. Wait for the download, check the
        suggested file name, and save it into the test's output folder.`,
      selenium: `
// ChromeOptions: prefs "download.default_directory" = downloadDir
driver.findElement(By.linkText("Export CSV")).click();
File file = new File(downloadDir, "orders.csv");
new WebDriverWait(driver, Duration.ofSeconds(10)).until(d -> file.exists());
assertTrue(file.length() > 0);`,
      solution: `import { test, expect } from '@playwright/test';

test('download', async ({ page }) => {
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Export CSV' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('orders.csv');
  await download.saveAs(test.info().outputPath('orders.csv'));
});
`,
      checks: [
        { label: "Starts waiting for <code>'download'</code> before the click", test: c => { const i = c.search(/waitForEvent\('download'\)/); const j = c.search(/Export CSV'[^)]*\)\.click\(\)/); return i !== -1 && j !== -1 && i < j; } },
        { label: 'Awaits the download promise', re: /=await [\w$]+;|await Promise\.all/ },
        { label: 'Checks the file name', re: /suggestedFilename\(\)\)\.toBe\('orders\.csv'\)/ },
        { label: "Saves it with <code>saveAs()</code>", re: /await [\w$]+\.saveAs\(/ },
        { label: 'No polling a downloads folder', re: /waitForTimeout|existsSync/, absent: true },
      ],
      hints: [
        `Same pattern as popups: <code>const downloadPromise = page.waitForEvent('download')</code>, click, then <code>await downloadPromise</code>.`,
        `<code>test.info().outputPath('orders.csv')</code> gives a per-test path under <code>test-results/</code>.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'iv-server-error',
      title: 'Show a friendly message when the API fails',
      topic: 'network-mocking',
      level: 'Interview',
      question: `How would you test the UI's error state when the backend returns a 500, without breaking the backend?`,
      brief: `When <code>GET /api/orders</code> fails, the orders page should show an alert saying <strong>Something went
        wrong</strong>. Make the API return a 500 for this test only, open <code>/orders</code>, and check the alert.`,
      selenium: `
// Chromium only, via DevTools
try (NetworkInterceptor interceptor = new NetworkInterceptor(driver,
        Route.matching(req -> req.getUri().contains("/api/orders"))
            .to(() -> req -> new HttpResponse().setStatus(500)))) {
    driver.get(baseUrl + "/orders");
    assertEquals(driver.findElement(By.cssSelector("[role=alert]")).getText(),
        "Something went wrong");
}`,
      solution: `import { test, expect } from '@playwright/test';

test('server error', async ({ page }) => {
  await page.route('**/api/orders', route => route.fulfill({ status: 500, body: 'Server error' }));
  await page.goto('/orders');
  await expect(page.getByRole('alert')).toHaveText('Something went wrong');
});
`,
      checks: [
        { label: "Routes <code>**/api/orders</code>", re: /page\.route\('[^']*api\/orders[^']*'/ },
        { label: 'Fulfils with status <code>500</code>', re: /fulfill\(\{[^}]*status:500/ },
        { label: 'Sets up the route before opening the page', test: c => { const i = c.search(/\.route\(/); const j = c.search(/\.goto\(/); return i !== -1 && j !== -1 && i < j; } },
        { label: 'Checks the alert text', re: /expect\(page\.getByRole\('alert'\)\)\.(toHaveText|toContainText)\('Something went wrong'\)/ },
      ],
      hints: [
        `<code>route.fulfill({ status: 500 })</code> answers the request without it ever reaching the server.`,
        `Routes only affect this test's page, so other tests in parallel still hit the real API.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'iv-request-payload',
      title: 'Check what the page sends to the API',
      topic: 'network',
      level: 'Interview',
      question: `The Save button should POST the profile as JSON. How do you assert the request body, not just the UI?`,
      brief: `Clicking <strong>Save</strong> sends <code>POST /api/profile</code> with a JSON body. Wait for that request,
        check it's a <code>POST</code>, and check its body contains <code>name: 'Ada'</code> and
        <code>email: 'ada@example.com'</code>.`,
      selenium: `
// needs BrowserMob Proxy or DevTools (Chromium only) to see requests
devTools.addListener(Network.requestWillBeSent(), e -> requests.add(e.getRequest()));
driver.findElement(By.id("save")).click();
// ...then search the list for /api/profile and parse its postData by hand`,
      solution: `import { test, expect } from '@playwright/test';

test('request payload', async ({ page }) => {
  const requestPromise = page.waitForRequest('**/api/profile');
  await page.getByRole('button', { name: 'Save' }).click();
  const request = await requestPromise;
  expect(request.method()).toBe('POST');
  expect(request.postDataJSON()).toMatchObject({ name: 'Ada', email: 'ada@example.com' });
});
`,
      checks: [
        { label: 'Starts waiting for the request before the click', test: c => { const i = c.search(/waitForRequest\(/); const j = c.search(/Save'[^}]*\}\)\.click\(\)/); return i !== -1 && j !== -1 && i < j; } },
        { label: 'Checks the method is <code>POST</code>', re: /method\(\)\)\.toBe\('POST'\)/ },
        { label: "Reads the body with <code>postDataJSON()</code>", re: /postDataJSON\(\)/ },
        { label: 'Checks <code>name</code> and <code>email</code>', test: c => /name:'Ada'/.test(c) && /email:'ada@example\.com'/.test(c) },
      ],
      hints: [
        `<code>page.waitForRequest(url)</code> resolves with the request object; <code>request.postDataJSON()</code> parses its body.`,
        `<code>toMatchObject()</code> ignores extra fields, so the test doesn't break when the form gains a field.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'iv-api-then-ui',
      title: 'Create data through the API, check it in the UI',
      topic: 'api-testing',
      level: 'Interview',
      question: `Your UI test needs a product to exist first. How do you set that up quickly and reliably?`,
      brief: `Create a product named <strong>Laptop</strong> with <code>POST /api/products</code> (the response contains
        its <code>id</code>), then open <code>/products/&lt;id&gt;</code> and check the level-1 heading says
        <strong>Laptop</strong>. Don't click through the admin UI to create it.`,
      selenium: `
// set-up through the admin UI: slow and fragile
driver.get(baseUrl + "/admin/products/new");
driver.findElement(By.id("name")).sendKeys("Laptop");
driver.findElement(By.id("save")).click();
String id = driver.getCurrentUrl().replaceAll(".*/", "");

driver.get(baseUrl + "/products/" + id);
assertEquals(driver.findElement(By.tagName("h1")).getText(), "Laptop");`,
      solution: `import { test, expect } from '@playwright/test';

test('api then ui', async ({ page, request }) => {
  const response = await request.post('/api/products', { data: { name: 'Laptop' } });
  const { id } = await response.json();

  await page.goto('/products/' + id);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Laptop');
});
`,
      checks: [
        { label: 'Uses both <code>page</code> and <code>request</code> fixtures', re: /async\(\{(page,request|request,page)\}\)=>/ },
        { label: "Creates the product with <code>request.post()</code>", test: c => /request\.post\('\/api\/products',\{data:\{/.test(c) && /name:'Laptop'/.test(c) },
        { label: 'Opens the new product page by id', re: /page\.goto\('\/products\/(\$\{[\w$.]+\}|'\+[\w$.]+)/ },
        { label: 'Checks the heading', re: /\)\)\.toHaveText\('Laptop'\)/ },
        { label: 'No setup through the admin UI', re: /admin/, absent: true },
      ],
      hints: [
        `The <code>request</code> fixture shares the config's <code>baseURL</code>, so relative URLs work for both.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'iv-live-search',
      title: 'Pick a result from a live search box',
      topic: 'waits',
      level: 'Interview',
      question: `A search box shows suggestions as you type, and the list re-renders on every key. How do you select one reliably?`,
      brief: `Type <code>lap</code> into the <strong>Search products</strong> box, choose the <strong>Laptop Pro</strong>
        option from the suggestions, and check the box then holds <strong>Laptop Pro</strong>. The suggestions are
        <code>role="option"</code> elements.`,
      selenium: `
WebElement box = driver.findElement(By.id("search"));
box.sendKeys("lap");
new WebDriverWait(driver, Duration.ofSeconds(5))
    .until(ExpectedConditions.visibilityOfElementLocated(By.cssSelector(".suggestions li")));
for (WebElement option : driver.findElements(By.cssSelector(".suggestions li"))) {
    if (option.getText().equals("Laptop Pro")) { option.click(); break; }   // may go stale mid-loop
}
assertEquals(box.getAttribute("value"), "Laptop Pro");`,
      solution: `import { test, expect } from '@playwright/test';

test('live search', async ({ page }) => {
  const search = page.getByLabel('Search products');
  await search.fill('lap');
  await page.getByRole('option', { name: 'Laptop Pro' }).click();
  await expect(search).toHaveValue('Laptop Pro');
});
`,
      checks: [
        { label: "Types into <strong>Search products</strong>", re: /getByLabel\('Search products'[^)]*\)(\.fill|;[^;]*\.fill)|\.fill\('lap'\)/ },
        { label: 'Clicks the <strong>Laptop Pro</strong> option by role', re: /getByRole\('option',\{name:'Laptop Pro'[^}]*\}\)\.click\(\)/ },
        { label: "Checks the value with <code>toHaveValue()</code>", re: /\.toHaveValue\('Laptop Pro'\)/ },
        { label: 'No looping over options or sleeping', re: /\.all\(\)|for\(|forEach|waitForTimeout/, absent: true },
      ],
      hints: [
        `A locator is looked up again on every use, so a list that re-renders can't leave you holding a stale element.`,
        `<code>click()</code> waits for the option to appear; no separate wait needed.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'iv-inactivity',
      title: 'Test a five-minute inactivity logout',
      topic: 'emulation',
      level: 'Interview',
      question: `The app signs users out after 5 minutes of inactivity. How do you test that without the test taking 5 minutes?`,
      brief: `Take control of the page's clock before it loads, open <code>/dashboard</code>, jump five minutes ahead, and
        check <strong>You have been signed out</strong> is visible.`,
      selenium: `
driver.get(baseUrl + "/dashboard");
Thread.sleep(5 * 60 * 1000);   // the test really takes five minutes
assertTrue(driver.findElement(By.xpath("//*[text()='You have been signed out']")).isDisplayed());`,
      solution: `import { test, expect } from '@playwright/test';

test('inactivity', async ({ page }) => {
  await page.clock.install();
  await page.goto('/dashboard');
  await page.clock.fastForward('05:00');
  await expect(page.getByText('You have been signed out')).toBeVisible();
});
`,
      checks: [
        { label: "Installs the fake clock before the page loads", test: c => { const i = c.search(/clock\.install\(/); const j = c.search(/\.goto\(/); return i !== -1 && j !== -1 && i < j; } },
        { label: 'Jumps five minutes ahead', re: /clock\.(fastForward|runFor)\(('05:00'|'5:00'|300_?000|5\*60\*1_?000)\)/ },
        { label: 'Checks the signed-out message', re: /getByText\('You have been signed out'[^)]*\)\)\.toBeVisible\(\)/ },
        { label: 'No real waiting', re: /waitForTimeout/, absent: true },
      ],
      hints: [
        `<code>page.clock.install()</code> must come before <code>goto()</code> so the page's timers use the fake clock.`,
        `<code>fastForward('05:00')</code> jumps the clock, firing due timers once, as if the user walked away.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'iv-token-to-browser',
      title: 'Log in through the API, then use the browser',
      topic: 'auth-reuse',
      level: 'Interview',
      question: `The UI login is slow. How do you get a token from the API and start the browser already authenticated?`,
      brief: `<code>POST /api/login</code> with <code>{ username: 'ada', password: 'secret' }</code> returns
        <code>{ token }</code>. The app reads the token from <code>localStorage</code> key <code>token</code> on load. Put it
        there before the page's first load, open <code>/dashboard</code>, and check the <strong>Dashboard</strong> heading.`,
      selenium: `
String token = given().contentType(ContentType.JSON)
    .body(Map.of("username", "ada", "password", "secret"))
    .post("/api/login").then().statusCode(200).extract().path("token");

driver.get(baseUrl);   // load once so localStorage exists for this origin
((JavascriptExecutor) driver).executeScript("localStorage.setItem('token', arguments[0]);", token);
driver.get(baseUrl + "/dashboard");   // and load again`,
      solution: `import { test, expect } from '@playwright/test';

test('token to browser', async ({ page, request }) => {
  const response = await request.post('/api/login', {
    data: { username: 'ada', password: 'secret' },
  });
  const { token } = await response.json();

  await page.addInitScript(value => {
    localStorage.setItem('token', value);
  }, token);
  await page.goto('/dashboard');
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});
`,
      checks: [
        { label: "Logs in with <code>request.post('/api/login')</code>", test: c => /request\.post\('\/api\/login',\{data:\{/.test(c) && /username:'ada'/.test(c) },
        { label: 'Passes the token into an init script as an argument', re: /addInitScript\([^]*localStorage\.setItem\('token',[\w$]+\)[^]*,[\w$.]+\)/ },
        { label: 'Sets it before the page loads, and loads once', test: c => { const i = c.search(/addInitScript\(/); const j = c.search(/\.goto\(/); return i !== -1 && j !== -1 && i < j && (c.match(/\.goto\(/g) || []).length === 1; } },
        { label: 'Checks the dashboard', re: /expect\([^;]*Dashboard[^;]*\)\.toBeVisible\(\)/ },
      ],
      hints: [
        `The init script runs in the browser, so it can't see your <code>token</code> variable: pass it as the second argument.`,
        `If the app reads a header instead, <code>await page.setExtraHTTPHeaders({ Authorization: 'Bearer ' + token })</code> does the job.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'iv-worker-account',
      title: 'One test account per worker',
      topic: 'fixtures',
      level: 'Interview',
      question: `Tests pass alone but fail in parallel because they share one test account. How do you give each worker its own?`,
      brief: `Write a <strong>worker-scoped</strong> <code>account</code> fixture: build a username from the worker's index,
        create the user with <code>POST https://shop.example.com/api/users</code> using an API context from the
        <code>playwright</code> fixture, hand <code>{ username }</code> to the tests, and delete the user when the worker
        finishes. Worker fixtures can't use test fixtures such as <code>page</code> or <code>request</code>.`,
      selenium: `
// TestNG: one account per thread
private static final ThreadLocal<String> account = new ThreadLocal<>();

@BeforeClass
public void createAccount() {
    String username = "user" + Thread.currentThread().getId();
    given().body(Map.of("username", username)).post("/api/users");
    account.set(username);
}`,
      starter: `import { test as base, expect } from '@playwright/test';

type Account = { username: string };

// A worker-scoped account fixture: base.extend<{}, { account: Account }>({ ... })
`,
      solution: `import { test as base, expect } from '@playwright/test';

type Account = { username: string };

const test = base.extend<{}, { account: Account }>({
  account: [async ({ playwright }, use, workerInfo) => {
    const username = \`user\${workerInfo.workerIndex}\`;
    const api = await playwright.request.newContext({ baseURL: 'https://shop.example.com' });
    await api.post('/api/users', { data: { username } });
    await use({ username });
    await api.delete('/api/users/' + username);
    await api.dispose();
  }, { scope: 'worker' }],
});

test('uses the worker account', async ({ page, account }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill(account.username);
});
`,
      checks: [
        { label: 'Declares the fixture as a worker fixture (second type argument)', re: /base\.extend<\{\},\{account:Account;?\}>\(/ },
        { label: "Marks it <code>{ scope: 'worker' }</code>", re: /\{scope:'worker'\}\]/ },
        { label: 'Builds the username from the worker index', re: /workerInfo\.(workerIndex|parallelIndex)|\.(workerIndex|parallelIndex)\b/ },
        { label: "Creates an API context from the <code>playwright</code> fixture", re: /playwright\.request\.newContext\(/ },
        { label: 'Creates the user, then deletes it after <code>use()</code>', test: c => { const p = c.search(/\.post\('\/api\/users'/); const u = c.search(/await use\(/); const d = c.search(/\.delete\('\/api\/users\//); return p !== -1 && u !== -1 && d !== -1 && p < u && u < d; } },
        { label: "Doesn't use test fixtures (<code>page</code>, <code>request</code>) inside it", test: c => { const m = c.match(/account:\[async\(\{([^}]*)\}/); return !!m && !/\b(page|request|context)\b/.test(m[1]); } },
      ],
      hints: [
        `Worker fixtures are the second type argument: <code>base.extend&lt;{}, { account: Account }&gt;</code>, and the fixture is an array: <code>[async (…) =&gt; { … }, { scope: 'worker' }]</code>.`,
        `The third parameter is <code>workerInfo</code>; <code>workerInfo.workerIndex</code> is unique per worker process.`,
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'iv-test-lock',
      title: 'Two tests share a global setting',
      topic: 'parallel',
      level: 'Interview',
      question: `Two tests in different files change the same store-wide setting and break each other in parallel. How do you stop them colliding without making the whole suite serial?`,
      brief: `Both tests below change the store currency. Give them a shared lock named <code>store-settings</code>, so they
        never run at the same time while every other test still runs in parallel. (Test locks are newer: Playwright 1.63
        and later.)`,
      selenium: `
// TestNG: run the whole class on one thread, and keep it out of the parallel suite
@Test(singleThreaded = true)
public class StoreSettingsTest {
    @Test public void switchesToEuro() { ... }
    @Test public void switchesToPound() { ... }
}`,
      starter: `import { test, expect } from '@playwright/test';

test('switches the store to euro', async ({ page }) => {
  // ...
});

test('switches the store to pound', async ({ page }) => {
  // ...
});
`,
      solution: `import { test, expect } from '@playwright/test';

test('switches the store to euro', { lock: 'store-settings' }, async ({ page }) => {
  // ...
});

test('switches the store to pound', { lock: 'store-settings' }, async ({ page }) => {
  // ...
});
`,
      checks: [
        { label: "Both tests declare <code>lock: 'store-settings'</code>", test: c => (c.match(/lock:('store-settings'|\[[^\]]*'store-settings'[^\]]*\])/g) || []).length >= 2 || /test\.describe\([^,]*,\{[^}]*lock:'store-settings'/.test(c) },
        { label: "Doesn't make tests serial", re: /mode:'serial'|workers:1\b/, absent: true },
        { label: "Doesn't use the <code>-exclusive-</code> lock (it would pause everything)", re: /-exclusive-/, absent: true },
      ],
      hints: [
        `The lock goes in the details object: <code>test('title', { lock: 'store-settings' }, async ({ page }) =&gt; …)</code>, or once on a <code>test.describe</code>.`,
        `Tests that share a lock name never overlap, even across files; tests without it keep running in parallel.`,
      ],
    },
  ];

  window.EXERCISES.forEach(ex => {
    if (ex.selenium) ex.selenium = ex.selenium.replace(/^\n/, '');
    if (!ex.starter) ex.starter = testStarter(ex.id.replace(/^iv-/, '').replace(/-/g, ' '));
  });
})();
