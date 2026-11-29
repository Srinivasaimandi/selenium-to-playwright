/* Advanced Browser Control topics: Multiple Users, Network Beyond Mocking, Events & Page Scripts, Faking Browser APIs.
 * Same format as content/topics.js. The Playwright examples were run against Playwright 1.65.1 with a local test
 * server (HTTP auth, HAR record/replay, WebSocket routing, init scripts, evaluate, exposeFunction). */
window.TOPIC_GROUPS = window.TOPIC_GROUPS || {};
window.TOPIC_GROUPS.advanced = [

  /* ================================================================== */
  {
    id: 'multi-user',
    group: 'Advanced Browser Control',
    title: 'Multiple Users in One Test',
    summary: 'Two browsers become two contexts: an admin and a customer side by side, each signed in, in milliseconds.',
    keywords: 'multiple users two users isolation browser context newcontext chat admin customer storagestate roles drivers',
    intro: `Testing a chat, an approval flow or anything where one user's action shows up for another means two sessions.
      In Selenium that's two <code>WebDriver</code> instances: two browser processes, each started and logged in
      separately. In Playwright it's two <strong>browser contexts</strong> in the browser you already have. Each context is
      a separate, incognito-like profile with its own cookies and storage, and creating one takes milliseconds.`,
    sections: [
      {
        id: 'two-users',
        title: 'Two users, one test',
        compare: {
          sel: { file: 'SupportChatTest.java' },
          pw: { file: 'support-chat.spec.ts' },
          segs: [
            [`
@Test
public void customerSeesReply() {
  WebDriver agentDriver = new ChromeDriver();      // a second browser process
  WebDriver customerDriver = new ChromeDriver();
  try {`, `
test('customer sees the reply', async ({ browser }) => {
  const agentContext = await browser.newContext();     // same browser, new profile
  const customerContext = await browser.newContext();
  const agentPage = await agentContext.newPage();
  const customerPage = await customerContext.newPage();`],
            [`
    agentDriver.get(baseUrl + "/support/42");
    agentDriver.findElement(By.id("reply")).sendKeys("On its way!");
    agentDriver.findElement(By.id("send")).click();`, `
  await agentPage.goto('/support/42');
  await agentPage.getByLabel('Reply').fill('On its way!');
  await agentPage.getByRole('button', { name: 'Send' }).click();`],
            [`
    customerDriver.get(baseUrl + "/messages");
    new WebDriverWait(customerDriver, Duration.ofSeconds(10)).until(
        ExpectedConditions.textToBePresentInElementLocated(By.id("inbox"), "On its way!"));`, `
  await customerPage.goto('/messages');
  await expect(customerPage.getByTestId('inbox')).toContainText('On its way!');`],
            [`
  } finally {
    agentDriver.quit();
    customerDriver.quit();
  }
}`, `
  await agentContext.close();
  await customerContext.close();
});`],
          ],
        },
        callout: {
          type: 'tip',
          body: `Ask for the <code>browser</code> fixture instead of <code>page</code> when a test needs more than one user.
            Contexts you create yourself still inherit everything from <code>use</code> in the config, including
            <code>baseURL</code>, so <code>agentPage.goto('/support/42')</code> works as usual.`,
        },
      },
      {
        id: 'signed-in',
        title: 'Each user already signed in',
        body: `<p>Logging two users in through the UI in every test is slow. Save each user's session once (see
          <a href="#/auth-reuse">Authentication Reuse</a>), then start each context from its saved state.</p>`,
        compare: {
          sel: { file: 'SupportChatTest.java' },
          pw: { file: 'support-chat.spec.ts' },
          segs: [
            [`
LoginPage.as(agentDriver).logIn("agent@shop.com", AGENT_PASSWORD);
LoginPage.as(customerDriver).logIn("ada@example.com", ADA_PASSWORD);`, `
const agentContext = await browser.newContext({ storageState: 'playwright/.auth/agent.json' });
const customerContext = await browser.newContext({ storageState: 'playwright/.auth/ada.json' });`],
          ],
        },
        callout: {
          type: 'diff',
          title: 'Isolation is the default',
          body: `Even with a single <code>page</code>, every test gets a fresh context, so cookies, local storage and logins never
            leak from one test into the next. That's what lets Playwright run tests in parallel without the
            <code>ThreadLocal&lt;WebDriver&gt;</code> bookkeeping Selenium suites need.`,
        },
      },
      {
        id: 'fixtures',
        title: 'Roles as fixtures',
        body: `<p>When many tests need the same roles, move the contexts into <a href="#/fixtures">fixtures</a>. Each test then
          asks for the pages it needs, and the fixtures close the contexts afterwards.</p>`,
        compare: {
          sel: { file: 'BaseTwoUserTest.java' },
          pw: { file: 'tests/roles.ts' },
          segs: [
            [`
public abstract class BaseTwoUserTest {
  protected WebDriver agent;
  protected WebDriver customer;

  @BeforeMethod
  public void startBoth() {
    agent = DriverFactory.loggedInAs("agent");
    customer = DriverFactory.loggedInAs("ada");
  }

  @AfterMethod(alwaysRun = true)
  public void quitBoth() {
    agent.quit();
    customer.quit();
  }
}`, `
import { test as base, type Page } from '@playwright/test';

export const test = base.extend<{ agentPage: Page; customerPage: Page }>({
  agentPage: async ({ browser }, use) => {
    const context = await browser.newContext({ storageState: 'playwright/.auth/agent.json' });
    await use(await context.newPage());
    await context.close();
  },
  customerPage: async ({ browser }, use) => {
    const context = await browser.newContext({ storageState: 'playwright/.auth/ada.json' });
    await use(await context.newPage());
    await context.close();
  },
});
export { expect } from '@playwright/test';`],
            [`
public class SupportChatTest extends BaseTwoUserTest { ... }`, `
// support-chat.spec.ts
test('customer sees the reply', async ({ agentPage, customerPage }) => {
  // ...
});`],
          ],
        },
      },
    ],
  },

  /* ================================================================== */
  {
    id: 'network',
    group: 'Advanced Browser Control',
    title: 'Network Beyond Mocking',
    summary: 'HTTP auth, proxies, waiting for responses, WebSockets, and recording real traffic to replay later.',
    keywords: 'network http auth basic authentication httpcredentials proxy waitforresponse websocket routewebsocket har record replay routefromhar glob url pattern',
    intro: `<a href="#/network-mocking">Network Mocking</a> covers faking and blocking HTTP calls. This page covers the rest
      of the network: sites behind basic auth, corporate proxies, asserting on a response, WebSockets, and recording real
      API traffic once to replay it in every run. Most of this needs Chrome DevTools or a proxy server in Selenium; in
      Playwright it works the same in every browser.`,
    sections: [
      {
        id: 'auth',
        title: 'HTTP authentication',
        compare: {
          sel: { file: 'Selenium' },
          pw: { file: 'Playwright' },
          segs: [
            [`
// Chromium-based browsers, via DevTools
((HasAuthentication) driver).register(UsernameAndPassword.of("bill", "pa55w0rd"));
driver.get("https://staging.example.com/admin");`, `
// playwright.config.ts: every test
use: {
  httpCredentials: { username: 'bill', password: 'pa55w0rd' },
},`],
            [`
// older trick, blocked by modern browsers for many requests:
// driver.get("https://bill:pa55w0rd@staging.example.com/admin");`, `
// or one context only
const context = await browser.newContext({
  httpCredentials: { username: 'bill', password: 'pa55w0rd' },
});`],
          ],
        },
        callout: {
          type: 'tip',
          body: `Keep real credentials in environment variables, for example
            <code>httpCredentials: { username: process.env.STAGING_USER!, password: process.env.STAGING_PASS! }</code>.`,
        },
      },
      {
        id: 'proxy',
        title: 'Going through a proxy',
        compare: {
          sel: { file: 'DriverFactory.java' },
          pw: { file: 'playwright.config.ts' },
          segs: [
            [`
Proxy proxy = new Proxy();
proxy.setHttpProxy("myproxy.com:3128");
proxy.setSslProxy("myproxy.com:3128");
proxy.setNoProxy("localhost");
options.setProxy(proxy);`, `
use: {
  proxy: {
    server: 'http://myproxy.com:3128',
    bypass: 'localhost',
    username: 'usr',      // optional
    password: 'pwd',
  },
},`],
          ],
        },
        callout: {
          type: 'tip',
          body: `HTTP(S) and SOCKS5 proxies are supported. A proxy can also be set for a single context with
            <code>browser.newContext({ proxy: { server: '…' } })</code>.`,
        },
      },
      {
        id: 'responses',
        title: 'Waiting for a response',
        body: `<p>Start waiting <em>before</em> the action that triggers the request, then await the promise: the same pattern
          as <a href="#/frames-tabs-alerts/tabs">new tabs</a>. You get the response itself, so you can check its status and
          body.</p>`,
        compare: {
          sel: { file: 'CheckoutTest.java' },
          pw: { file: 'checkout.spec.ts' },
          segs: [
            [`
// DevTools listener (Chromium only), collected into a list
devTools.addListener(Network.responseReceived(), event -> responses.add(event.getResponse()));`, `
const responsePromise = page.waitForResponse('**/api/orders');   // note: no await yet`],
            [`driver.findElement(By.id("place-order")).click();`, `await page.getByRole('button', { name: 'Place order' }).click();`],
            [`
// then search the list and hope it arrived in time`, `
const response = await responsePromise;
expect(response.status()).toBe(201);
expect(await response.json()).toMatchObject({ status: 'confirmed' });`],
          ],
        },
        callout: {
          type: 'tip',
          title: 'URL patterns',
          body: `In a glob, <code>*</code> matches anything except <code>/</code>, <code>**</code> matches anything including
            <code>/</code>, and the pattern must match the <em>whole</em> URL: <code>https://example.com/*.js</code> doesn't match
            <code>https://example.com/path/file.js</code>, but <code>**/*.js</code> does. For anything trickier, pass a regular
            expression or a predicate such as <code>response =&gt; response.url().includes('/orders')</code>.`,
        },
      },
      {
        id: 'websockets',
        title: 'WebSockets',
        body: `<p>Selenium can only watch WebSocket frames through Chrome DevTools and can't change them. Playwright can
          observe real sockets and also stand in for the server.</p>`,
        compare: {
          sel: { file: 'Selenium' },
          pw: { file: 'Playwright' },
          segs: [
            [`
// Chromium only, via DevTools
devTools.addListener(Network.webSocketFrameReceived(),
    frame -> System.out.println(frame.getResponse().getPayloadData()));`, `
// watch a real socket
page.on('websocket', ws => {
  ws.on('framesent', event => console.log('>>', event.payload));
  ws.on('framereceived', event => console.log('<<', event.payload));
});`],
            [`
// faking the server: run a stub WebSocket server next to the tests`, `
// or answer for the server: no backend needed
await page.routeWebSocket('wss://live.example.com/prices', ws => {
  ws.onMessage(message => {
    if (message === 'subscribe:ACME') ws.send('ACME:42.50');
  });
});
await page.goto('/live');`],
            ['', `
// or sit in the middle: forward to the real server, change one message
await page.routeWebSocket('wss://live.example.com/prices', ws => {
  const server = ws.connectToServer();
  ws.onMessage(message => server.send(message === 'subscribe:ACME' ? 'subscribe:TEST' : message));
});`],
          ],
        },
        callout: {
          type: 'warn',
          body: `Set up <code>routeWebSocket</code> before the page opens the socket. A socket answered entirely by
            <code>routeWebSocket</code> never reaches the network, so don't expect <code>page.on('websocket')</code> frame
            events for it; check what the page shows instead.`,
        },
      },
      {
        id: 'har',
        title: 'Record real traffic, replay it later',
        body: `<p>A HAR file is a recording of network traffic. Record your API's real responses once, commit the recording,
          and replay it in every run: realistic data, no backend, no flakiness from a shared test environment.</p>`,
        compare: {
          sel: { file: 'Selenium + BrowserMob Proxy' },
          pw: { file: 'orders.spec.ts' },
          segs: [
            [`
BrowserMobProxy proxy = new BrowserMobProxyServer();
proxy.start(0);
// ...point the browser at the proxy...
proxy.newHar("orders");
driver.get(baseUrl + "/orders");
proxy.getHar().writeTo(new File("hars/orders.har"));`, `
// 1. record: hits the real API and writes the HAR
await page.routeFromHAR('hars/orders.har', { url: '**/api/**', update: true });
await page.goto('/orders');`],
            [`
// replaying a HAR: not supported, write a stub server instead`, `
// 2. replay: drop update, and the API is served from the file
await page.routeFromHAR('hars/orders.har', { url: '**/api/**' });
await page.goto('/orders');
await expect(page.getByRole('listitem')).toHaveText(['ORD-1', 'ORD-2']);`],
          ],
        },
        callout: [
          {
            type: 'tip',
            body: `Response bodies are saved as separate files next to the <code>.har</code>. Edit one to tweak the data, or
              re-record by running with <code>update: true</code> again. Requests are matched strictly by URL and method (and
              body, for POST), and with <code>url</code> set, anything else still goes to the network.`,
          },
          {
            type: 'tip',
            body: `You can also record from the command line while you click around:
              <code>npx playwright open --save-har=orders.har --save-har-glob="**/api/**" https://example.com</code>.`,
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  {
    id: 'events-js',
    group: 'Advanced Browser Control',
    title: 'Events & Page Scripts',
    summary: 'Listeners and waitForEvent instead of WebDriverListener; evaluate() in depth; and why ElementHandle is the WebElement to avoid.',
    keywords: 'events listener page.on once off waitforevent console pageerror evaluate arguments evaluateall exposefunction executescript executeasyncscript elementhandle jshandle',
    intro: `Playwright objects emit events: a page tells you about console messages, uncaught errors, requests, downloads,
      popups and dialogs. And <code>evaluate()</code> runs your code inside the page. Both replace Selenium habits:
      <code>WebDriverListener</code> decorators, polling browser logs, and <code>executeScript</code> with
      <code>arguments[0]</code>. The basics are on <a href="#/actions/javascript">Actions</a>; this page goes deeper.`,
    sections: [
      {
        id: 'listeners',
        title: 'Listening to events',
        compare: {
          sel: { file: 'Selenium' },
          pw: { file: 'Playwright' },
          segs: [
            [`
public class LoggingListener implements WebDriverListener {
  @Override
  public void beforeClick(WebElement element) { log("click " + element); }
}
WebDriver driver = new EventFiringDecorator<>(new LoggingListener())
    .decorate(new ChromeDriver());`, `
page.on('request', request => console.log('>>', request.url()));`],
            [`
LogEntries logs = driver.manage().logs().get(LogType.BROWSER);   // poll, Chrome only`, `
page.on('console', msg => console.log(msg.type(), msg.text()));
page.on('pageerror', error => console.log('Uncaught:', error.message));`],
            ['', `
// once, then the listener removes itself
page.once('dialog', dialog => dialog.accept());`],
            ['', `
// stop listening
import type { Request } from '@playwright/test';
const onRequest = (request: Request) => console.log(request.url());
page.on('request', onRequest);
// ...
page.off('request', onRequest);`],
          ],
        },
        callout: {
          type: 'tip',
          title: 'Fail a test on any JavaScript error',
          body: `Collect errors in a <a href="#/fixtures">fixture</a> and assert afterwards:
            <code>page.on('pageerror', e =&gt; errors.push(e.message))</code>, then
            <code>expect(errors).toEqual([])</code> once the test body has run.`,
        },
      },
      {
        id: 'wait-for-event',
        title: 'Waiting for one event',
        body: `<p>Every "wait for something the page does" follows one pattern: start waiting, do the thing, then await. The
          waiting call takes the event name and returns what the event carries.</p>`,
        compare: {
          sel: { file: 'Selenium' },
          pw: { file: 'Playwright' },
          segs: [
            [`
// downloads: poll the download folder until the file appears`, `
const downloadPromise = page.waitForEvent('download');
await page.getByRole('button', { name: 'Export' }).click();
const download = await downloadPromise;`],
            [`
// new window: compare getWindowHandles() before and after`, `
const popupPromise = page.waitForEvent('popup');
await page.getByRole('link', { name: 'Open invoice' }).click();
const popup = await popupPromise;`],
            [`
// a request: DevTools listener, Chromium only`, `
const requestPromise = page.waitForRequest('**/api/analytics');
await page.getByRole('button', { name: 'Buy' }).click();
const request = await requestPromise;`],
          ],
        },
        callout: {
          type: 'warn',
          body: `Awaiting the event <em>before</em> the click waits forever, because the click never happens. Store the promise
            first, without <code>await</code>.`,
        },
      },
      {
        id: 'evaluate',
        title: 'evaluate() in depth',
        body: `<p>The function you pass to <code>evaluate()</code> runs in the browser, in a different process from your test.
          It can't see your variables, so values go in as <strong>one</strong> argument. Need several? Pass an object or an
          array.</p>`,
        compare: {
          sel: { file: 'Selenium' },
          pw: { file: 'Playwright' },
          segs: [
            [`
Long total = (Long) js.executeScript(
    "return arguments[0] + arguments[1];", 2, 3);`, `
const total = await page.evaluate(({ a, b }) => a + b, { a: 2, b: 3 });`],
            [`
Object status = js.executeAsyncScript(
    "const done = arguments[arguments.length - 1];" +
    "fetch('/api/health').then(r => done(r.status));");`, `
// async functions just work: evaluate waits for the promise
const status = await page.evaluate(async () => (await fetch('/api/health')).status);`],
            [`
String tag = (String) js.executeScript("return arguments[0].tagName;", heading);`, `
const tag = await page.getByRole('heading').evaluate(el => el.tagName);`],
            [`
List<WebElement> buttons = driver.findElements(By.tagName("button"));
// one executeScript call per element, or pass the list in`, `
const labels = await page.getByRole('button').evaluateAll(
  buttons => buttons.map(b => b.textContent),
);`],
            [`
// the page calling back into the test: not possible`, `
await page.exposeFunction('reportToTest', (msg: string) => console.log('page says', msg));
await page.evaluate(() => (window as any).reportToTest('hi'));`],
          ],
        },
        callout: {
          type: 'tip',
          body: `Arguments and return values must be serialisable (strings, numbers, booleans, null, arrays, plain objects,
            dates…). Functions and class instances don't survive the trip into the browser.`,
        },
      },
      {
        id: 'handles',
        title: 'ElementHandle: the WebElement to avoid',
        body: `<p>Playwright still has an object that works like a <code>WebElement</code>: an <code>ElementHandle</code>,
          returned by <code>page.$()</code> and <code>page.$$()</code>. It points at one specific DOM node, so it goes stale
          exactly like a <code>WebElement</code> when the page re-renders. The Playwright docs call it discouraged: use
          locators and web-first assertions instead.</p>`,
        compare: {
          sel: { file: 'Selenium' },
          pw: { file: 'Playwright' },
          segs: [
            [`
WebElement submit = driver.findElement(By.id("submit"));
// React re-renders the form...
submit.click();   // StaleElementReferenceException`, `
// discouraged: the same problem
const handle = await page.$('#submit');
await handle?.click();   // may act on a node that's no longer in the page`],
            ['', `
// preferred: looked up again on every use
const submit = page.getByRole('button', { name: 'Submit' });
await submit.click();`],
          ],
        },
        callout: {
          type: 'diff',
          body: `If you see <code>page.$</code>, <code>page.$$</code> or <code>waitForSelector</code> in a migrated suite, it's
            usually a <code>WebElement</code> habit carried over. Replace it with a locator. <code>evaluateHandle()</code> and
            <code>JSHandle</code> exist for holding on to JavaScript objects in the page, which tests rarely need.`,
        },
      },
    ],
  },

  /* ================================================================== */
  {
    id: 'browser-apis',
    group: 'Advanced Browser Control',
    title: 'Faking Browser APIs',
    summary: 'Replace navigator and window APIs before the page loads, check how the page calls them, and change them mid-test.',
    keywords: 'mock browser api addinitscript navigator battery getbattery defineproperty read-only cookieenabled exposefunction stub fake',
    intro: `Playwright has built-in switches for the common browser features: geolocation, permissions, locale, time zone,
      colour scheme, offline mode and the clock (see <a href="#/emulation">Emulation</a>). For everything else, such as
      newer or experimental APIs, you replace the API yourself with a script that runs <em>before</em> the page's own code.`,
    sections: [
      {
        id: 'init-script',
        title: 'Replace an API before the page loads',
        compare: {
          sel: { file: 'Selenium' },
          pw: { file: 'battery.spec.ts' },
          segs: [
            [`
// executeScript runs AFTER the page's scripts: too late to replace an API.
// Chromium only, via DevTools: Page.addScriptToEvaluateOnNewDocument`, `
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const mockBattery = {
      level: 0.75,
      charging: true,
      chargingTime: 1800,
      dischargingTime: Infinity,
      addEventListener: () => {},
    };
    (navigator as any).getBattery = async () => mockBattery;
  });
});`],
            [``, `
test('shows the battery level', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('battery')).toHaveText('75%');
});`],
          ],
        },
        callout: {
          type: 'tip',
          body: `<code>addInitScript</code> runs in every page of the context, on every navigation, before any of the page's
            scripts. You can also load it from a file: <code>page.addInitScript({ path: 'mocks/battery.js' })</code>.`,
        },
      },
      {
        id: 'read-only',
        title: 'Read-only properties',
        body: `<p>Assigning to a read-only property such as <code>navigator.cookieEnabled</code> silently does nothing. Redefine
          it on the prototype instead (this works when the property is configurable):</p>`,
        compare: {
          sel: { file: 'Selenium' },
          pw: { file: 'cookies-off.spec.ts' },
          segs: [
            [`
// js.executeScript("navigator.cookieEnabled = false");   // no effect`, `
await page.addInitScript(() => {
  Object.defineProperty(Object.getPrototypeOf(navigator), 'cookieEnabled', { value: false });
});
await page.goto('/');
await expect(page.getByText('Please enable cookies')).toBeVisible();`],
          ],
        },
      },
      {
        id: 'calls',
        title: 'Checking how the page uses the API',
        body: `<p>Combine an init script with <code>exposeFunction</code> to record every call the page makes, then assert on
          the list in your test.</p>`,
        compare: {
          sel: { file: 'Selenium' },
          pw: { file: 'battery.spec.ts' },
          segs: [
            [`
// no way for the page to report back to the test`, `
const calls: string[] = [];
await page.exposeFunction('logCall', (name: string) => calls.push(name));
await page.addInitScript(() => {
  (navigator as any).getBattery = async () => {
    (window as any).logCall('getBattery');
    return { level: 0.5, charging: false, addEventListener: () => {} };
  };
});
await page.goto('/');
await expect.poll(() => calls).toEqual(['getBattery']);`],
          ],
        },
        callout: {
          type: 'tip',
          body: `To change a fake mid-test, keep it on <code>window</code> in the init script, then call into it with
            <code>page.evaluate(() =&gt; (window as any).mockBattery.setLevel(0.2))</code>.`,
        },
      },
    ],
  },
];
