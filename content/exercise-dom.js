/* DOM snapshots for practice exercises: the relevant markup of the page each exercise works against.
 * Shown on the exercise page as highlighted HTML and as a rendered preview, so readers can pick locators.
 *
 * Keyed by exercise id. Each snapshot includes the ids and classes the Selenium snippet uses AND the labels, roles
 * and test ids the Playwright answer uses. Elements that only appear after an action are marked with a comment.
 * Every locator in each model answer is checked against its snapshot in a real browser before release.
 * Write plain HTML in template literals: no backticks or "${" inside.
 */
window.EXERCISE_DOM = {

  'open-and-check': `
<title>Sign in · Shop</title>
<!-- https://shop.example.com/login -->
<main>
  <h1>Sign in</h1>
  <form>
    <label for="email">Email</label> <input id="email" type="email">
    <label for="password">Password</label> <input id="password" type="password">
    <button type="submit">Sign in</button>
  </form>
</main>`,

  'hooks': `
<!-- /dashboard -->
<nav><a href="/dashboard">Dashboard</a> <a href="/settings">Settings</a></nav>
<main>
  <h1>Hello, Ada</h1>
  <p>You have 3 open orders.</p>
</main>`,

  'login-form': `
<form>
  <label for="email">Email</label>
  <input id="email" type="email">

  <label for="password">Password</label>
  <input id="password" type="password">

  <button type="submit">Sign in</button>
</form>`,

  'shadow-dom': `
<user-card>
  <template shadowrootmode="open">
    <img src="ada.png" alt="">
    <span class="name">Ada Lovelace</span>
    <button class="follow">Follow</button>
  </template>
</user-card>`,

  'delete-the-wait': `
<form>
  <label for="title">Title</label> <input id="title" value="Q3 report">
  <button id="save" type="button">Save</button>
</form>

<!-- appears a moment after clicking Save -->
<div class="toast" role="status">Changes saved</div>`,

  'retrying-assertions': `
<section>
  <h2>Order ORD-1042</h2>
  <p data-testid="order-status">Shipped</p>
  <button data-testid="track">Track parcel</button>
  <button data-testid="cancel" disabled>Cancel order</button>
</section>`,

  'list-items': `
<h2>Your cart</h2>
<ul class="cart">
  <li>Coffee beans</li>
  <li>Milk frother</li>
  <li>Burr Grinder</li>
</ul>`,

  'form-controls': `
<form>
  <label for="country">Country</label>
  <select id="country">
    <option>United States</option>
    <option>Canada</option>
    <option>Mexico</option>
  </select>

  <label><input id="terms" type="checkbox"> I accept the terms</label>

  <label for="avatar">Profile photo</label>
  <input id="avatar" type="file">
</form>`,

  'table-row': `
<table id="users">
  <thead>
    <tr><th>Name</th><th>Email</th><th></th></tr>
  </thead>
  <tbody>
    <tr><td>Grace Hopper</td><td>grace@example.com</td><td><button class="edit">Edit</button></td></tr>
    <tr><td>Ada Lovelace</td><td>ada@example.com</td><td><button class="edit">Edit</button></td></tr>
    <tr><td>Alan Turing</td><td>alan@example.com</td><td><button class="edit">Edit</button></td></tr>
  </tbody>
</table>`,

  'iframe': `
<h2>Checkout</h2>
<!-- the card form lives in its own document inside the iframe -->
<iframe id="payment" name="payment" title="Payment" srcdoc="
  <label for='card'>Card number</label>
  <input id='card' name='card'>
"></iframe>

<button id="pay">Pay now</button>`,

  'dialog': `
<h2>Project settings</h2>
<!-- clicking opens a native dialog: confirm('Delete this project?') -->
<button id="delete">Delete project</button>`,

  'new-tab': `
<h2>Order ORD-1042</h2>
<a href="/invoices/INV-7" target="_blank">Open invoice</a>

<!-- the new tab's document has: <title>Invoice INV-7 · Shop</title> -->`,

  'visual-mask': `
<main>
  <h1>Orders</h1>
  <p data-testid="clock">Updated 09:41:27</p>   <!-- changes every second -->
  <div class="spinner"></div>                    <!-- CSS animation -->
  <ul>
    <li>ORD-1 Coffee</li>
    <li>ORD-2 Grinder</li>
  </ul>
</main>`,

  'aria-region': `
<main>
  <h1>Orders</h1>
  <ul class="recent" aria-label="Recent orders">
    <li>ORD-1 Coffee</li>
    <li>ORD-2 Grinder</li>
    <li>ORD-3 Filters</li>
  </ul>
  <label><input id="show-shipped" type="checkbox" checked> Show shipped</label>
  <button id="export">Export</button>
</main>`,

  'two-users': `
<!-- the agent's page: /support/42 -->
<section>
  <h2>Ticket #42</h2>
  <label for="reply">Reply</label> <textarea id="reply"></textarea>
  <button id="send">Send</button>
</section>

<!-- the customer's page: /messages -->
<section>
  <h2>Messages</h2>
  <ul id="inbox" data-testid="inbox">
    <li>On its way!</li>   <!-- appears after the agent sends it -->
  </ul>
</section>`,

  'foreach-async': `
<ul>
  <li class="todo"><label><input type="checkbox"> Buy milk</label></li>
  <li class="todo"><label><input type="checkbox"> Book flights</label></li>
  <li class="todo"><label><input type="checkbox"> Call the bank</label></li>
</ul>
<!-- each li gains class="todo done" once its box is ticked -->`,

  'optional-popup': `
<!-- /cart -->
<h2>Your cart</h2>
<button id="checkout">Checkout</button>

<!-- sometimes shown on load, sometimes a few seconds later, sometimes never -->
<div id="cookie-banner">
  <p>We use cookies.</p>
  <button>Accept</button>
</div>`,

  'cookies-storage': `
<!-- https://shop.example.com/dashboard, when the session cookie is valid
     and localStorage has onboarding-done = 'true' -->
<main>
  <h1>Dashboard</h1>
  <p>Welcome back, Ada.</p>
</main>`,

  'emulation': `
<!-- /stores, rendered for a German user near Berlin -->
<main>
  <h1>Filialen</h1>
  <h2>Nächste Filiale</h2>
  <p>Alexanderplatz 1, 10178 Berlin · geöffnet bis 20:00</p>
</main>`,

  'fixture': `
<!-- /login -->
<form aria-label="Sign in">
  <label for="user">Username</label> <input id="user">
  <label for="pass">Password</label> <input id="pass" type="password">
  <button type="submit">Sign in</button>
</form>`,

  'data-driven': `
<!-- /login -->
<form>
  <label for="user">Username</label> <input id="user">
  <label for="pass">Password</label> <input id="pass" type="password">
  <button id="sign-in" type="submit">Sign in</button>
</form>

<!-- after signing in -->
<p id="greeting" data-testid="greeting">Welcome, tom</p>`,

  'auth-setup': `
<!-- /login -->
<form>
  <label for="username">Username</label> <input id="username">
  <label for="password">Password</label> <input id="password" type="password">
  <button id="sign-in" type="submit">Sign in</button>
</form>
<!-- on success the app navigates to /dashboard -->`,

  'steps-attach': `
<!-- /products/laptop -->
<h1>Laptop</h1>
<button>Add to cart</button>

<!-- the cart drawer, after adding -->
<aside>
  <p>1 item</p>
  <button>Place order</button>
</aside>`,

  'mock-api': `
<!-- /orders: the list is filled from GET /api/orders -->
<h1>Orders</h1>
<ul id="orders"></ul>

<!-- shown when the API returns [] -->
<p id="empty-state">No orders yet</p>`,

  'websocket-mock': `
<!-- /live: opens wss://live.example.com/prices and sends "subscribe:ACME" -->
<h1>ACME Corp</h1>
<p>Price: <span data-testid="price">42.50</span></p>   <!-- filled from the socket's reply -->`,

  'page-object': `
<!-- /login -->
<form>
  <label for="email">Email</label> <input id="email" type="email">
  <label for="password">Password</label> <input id="password" type="password">
  <button type="submit">Sign in</button>
</form>`,

  'unique-user': `
<!-- /users/u_123, for the user created by the fixture -->
<main>
  <h1>user_1764412345678@example.com</h1>
  <p>Name: Test User</p>
</main>`,

  'custom-matcher': `
<!-- /products/42 -->
<h1>Burr Grinder</h1>
<p id="stock" data-testid="stock">12 in stock</p>`,

  'fake-share': `
<!-- /orders/42: Share calls navigator.share({ title, url }) -->
<h1>Order ORD-42</h1>
<button>Share</button>`,

  'fix-sleeps': `
<!-- /profile -->
<form>
  <label for="name">Name</label> <input id="name">
  <button type="button">Save</button>
</form>

<!-- appears a moment after saving -->
<p role="status">Profile saved</p>`,

  'fix-locators': `
<!-- /signup, after the refactor: same text and labels, new classes and structure -->
<main>
  <section class="auth-card">
    <form class="stack">
      <div class="field">
        <label for="email">Email</label> <input id="email" type="email">
      </div>
      <div class="field">
        <label for="password">Password</label> <input id="password" type="password">
      </div>
      <button class="button button--primary">Create account</button>
    </form>
  </section>
  <!-- after signing up -->
  <div class="notice" role="status">Welcome, Ada!</div>
</main>`,

  'fix-handles': `
<!-- /lists/7: clicking the heading swaps in an edit box (React re-renders both) -->
<h1>Shopping</h1>

<!-- after clicking the heading -->
<label for="title">List name</label>
<input id="title" name="title" value="Shopping">`,

  'fix-assertions': `
<title>Order 42 · Shop</title>
<!-- /orders/42 -->
<h1>Order 42</h1>
<ul>
  <li>Laptop</li>
  <li>Mouse</li>
  <li>USB-C cable</li>
</ul>
<p>Total: <span data-testid="total">$42.50</span></p>
<label><input type="checkbox" checked disabled> Paid</label>`,

  'bug-missing-await': `
<!-- /profile -->
<form>
  <label for="name">Name</label> <input id="name">
  <button type="button">Save</button>
</form>

<!-- appears after a successful save; on a broken day, it never does -->
<p role="status">Profile saved</p>`,

  'bug-event-order': `
<!-- /orders -->
<h1>Orders</h1>
<button>Export</button>   <!-- downloads orders.csv -->`,

  'bug-route-after-goto': `
<!-- /orders: requests GET /api/orders while loading -->
<h1>Orders</h1>
<ul id="orders"></ul>

<!-- shown when the API returns [] -->
<p>No orders yet</p>`,

  'bug-wrong-row': `
<!-- /products -->
<table>
  <tr><th>Product</th><th></th></tr>
  <tr><td>Coffee beans</td><td><button>Delete</button></td></tr>
  <tr><td>Laptop</td><td><button>Delete</button></td></tr>
  <tr><td>Mouse</td><td><button>Delete</button></td></tr>
</table>`,

  'bug-parallel-data': `
<!-- /signup -->
<form>
  <label for="email">Email</label> <input id="email" type="email">
  <label for="password">Password</label> <input id="password" type="password">
  <button>Create account</button>
</form>

<!-- after signing up (or "Email already registered" if the email exists) -->
<p role="status">Account created</p>`,

  'refactor-login-fixture': `
<!-- /login -->
<form>
  <label for="u">Username</label> <input id="u">
  <label for="p">Password</label> <input id="p" type="password">
  <button>Sign in</button>
</form>

<!-- /dashboard, after signing in -->
<nav><a href="/settings">Settings</a> <button>Sign out</button></nav>
<h1>Dashboard</h1>

<!-- /settings -->
<h1>Settings</h1>

<!-- after signing out -->
<p>Signed out</p>`,

  'refactor-page-object': `
<!-- /shop -->
<header>Cart: <span data-testid="cart-count">0</span></header>
<ul>
  <li><h3>Laptop</h3> <button>Add to cart</button></li>
  <li><h3>Mouse</h3> <button>Add to cart</button></li>
  <li><h3>Monitor</h3> <button>Add to cart</button></li>
</ul>`,

  'refactor-slow-expect': `
<!-- /reports/annual -->
<h1>Annual report</h1>
<button>Generate</button>

<!-- after generation finishes (5 to 12 seconds) -->
<p>Report ready</p>
<p data-testid="rows">1,204 rows</p>
<a href="/reports/annual.pdf">Download PDF</a>
<a href="/reports/annual.csv">Download CSV</a>`,

  'capstone-checkout': `
<!-- /login -->
<form>
  <label for="username">Username</label> <input id="username">
  <label for="password">Password</label> <input id="password" type="password">
  <button type="submit">Sign in</button>
</form>

<!-- /shop, after signing in -->
<header><a href="/cart">Cart</a> <span id="cart-count" data-testid="cart-count">0</span></header>
<ul>
  <li>Laptop <button>Add to cart</button></li>
  <li>Mouse <button>Add to cart</button></li>
</ul>

<!-- /cart -->
<button id="checkout">Checkout</button>

<!-- after checking out -->
<h1>Thank you for your order</h1>`,

  'iv-strict-mode': `
<ul>
  <li>Laptop <button>Delete</button></li>
  <li>Mouse <button>Delete</button></li>
</ul>

<dialog open aria-label="Confirm delete">
  <p>Delete Laptop?</p>
  <button>Cancel</button>
  <button>Delete</button>
</dialog>`,

  'iv-overlay': `
<!-- covers the page for a moment after load, then disappears -->
<div class="spinner" data-testid="spinner"></div>

<form>
  <label for="bio">Bio</label> <textarea id="bio"></textarea>
  <button id="save" type="button">Save</button>
</form>

<!-- after saving -->
<p id="toast" data-testid="toast">Saved</p>`,

  'iv-download': `
<h1>Orders</h1>
<a href="/exports/orders.csv" download="orders.csv">Export CSV</a>`,

  'iv-server-error': `
<!-- /orders: shows the list, or this alert when GET /api/orders fails -->
<h1>Orders</h1>
<div role="alert">Something went wrong</div>`,

  'iv-request-payload': `
<!-- Save sends POST /api/profile with {"name": ..., "email": ...} -->
<form>
  <label for="name">Name</label> <input id="name" value="Ada">
  <label for="email">Email</label> <input id="email" value="ada@example.com">
  <button id="save" type="button">Save</button>
</form>`,

  'iv-api-then-ui': `
<!-- /admin/products/new: the slow route the Selenium version clicks through -->
<form>
  <label for="name">Name</label> <input id="name">
  <button id="save">Save</button>
</form>

<!-- /products/p_17, for the product created through the API -->
<main>
  <h1>Laptop</h1>
  <p>In stock</p>
</main>`,

  'iv-live-search': `
<label for="search">Search products</label>
<input id="search" role="combobox" aria-expanded="true" aria-controls="suggestions">

<!-- re-rendered on every keystroke -->
<ul id="suggestions" class="suggestions" role="listbox">
  <li role="option">Laptop Pro</li>
  <li role="option">Laptop Air</li>
  <li role="option">Laptop stand</li>
</ul>`,

  'iv-inactivity': `
<!-- /dashboard -->
<h1>Dashboard</h1>

<!-- replaces the page after 5 minutes without activity -->
<p>You have been signed out</p>`,

  'iv-token-to-browser': `
<!-- /dashboard, when localStorage has a valid token -->
<main>
  <h1>Dashboard</h1>
  <p>Welcome back, Ada.</p>
</main>`,

  'iv-worker-account': `
<!-- /login -->
<form>
  <label for="username">Username</label> <input id="username">
  <label for="password">Password</label> <input id="password" type="password">
  <button>Sign in</button>
</form>`,
};
