const puppeteer = require('puppeteer');

(async () => {
  let browser;
  try {
    console.log('Launching browser...');
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 1024 });

    page.on('pageerror', (err) => {
      console.error('PAGE ERROR EXCEPTION:', err.toString());
    });

    page.on('console', (msg) => {
      const type = msg.type();
      const text = msg.text();
      if (type === 'error' || text.includes('Error') || text.includes('exception')) {
        console.log(`CONSOLE ${type.toUpperCase()}: ${text}`);
      }
    });

    // 1. Go to login gateway
    console.log('Navigating to http://localhost:3000/...');
    await page.goto('http://localhost:3000/', { waitUntil: 'networkidle0' });
    console.log('Login gateway loaded.');

    // 2. Select Admin role (which pre-fills credentials)
    console.log('Selecting Admin role...');
    const adminButtonSelector = 'button ::-p-text(Admin)';
    // Let's find button with text "Admin" and click it
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const adminBtn = btns.find(b => b.textContent.includes('Admin'));
      if (adminBtn) adminBtn.click();
      else console.error('Admin button not found');
    });
    await new Promise(resolve => setTimeout(resolve, 300));

    // 3. Submit login
    console.log('Submitting login form...');
    await page.click('button[type="submit"]');

    // 4. Wait for navigation/redirection to admin-dashboard
    console.log('Waiting for redirection to admin dashboard...');
    // The redirect goes to http://localhost:3001/admin or http://localhost:3005/admin?
    // Let's wait for navigation or a selector. The admin dashboard url is port 3005 in current env.
    await new Promise(resolve => setTimeout(resolve, 3000));
    console.log('Current URL is:', page.url());

    // Click on user profile trigger in admin dashboard
    console.log('Checking for avatar/profile trigger...');
    const triggerSelector = 'header [data-slot="dropdown-menu-trigger"]';
    // Wait for the trigger or elements to load
    await page.waitForSelector(triggerSelector);
    console.log('Clicking the profile trigger...');
    await page.click(triggerSelector);

    // Wait for the dropdown content
    console.log('Waiting for profile dropdown content...');
    await page.waitForSelector('[data-slot="dropdown-menu-content"]');
    console.log('Dropdown content opened successfully!');

    // Let's extract items in menu
    const items = await page.evaluate(() => {
      const els = Array.from(document.querySelectorAll('[data-slot="dropdown-menu-item"]'));
      return els.map(el => el.textContent.trim());
    });
    console.log('Profile dropdown items:', items);

    // Click Sign Out to verify logout redirects back to login gateway
    console.log('Clicking Sign Out...');
    await page.evaluate(() => {
      const items = Array.from(document.querySelectorAll('[data-slot="dropdown-menu-item"]'));
      const signOut = items.find(item => item.textContent.includes('Sign Out') || item.textContent.includes('Sign out'));
      if (signOut) signOut.click();
      else console.error('Sign Out item not found');
    });

    await new Promise(resolve => setTimeout(resolve, 2000));
    console.log('Final URL after sign out:', page.url());

  } catch (error) {
    console.error('Test execution failed:', error);
  } finally {
    if (browser) {
      await browser.close();
      console.log('Browser closed.');
    }
  }
})();
