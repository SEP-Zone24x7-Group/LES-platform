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
    
    // Set desktop viewport size
    await page.setViewport({ width: 1280, height: 1024 });
    
    // Capture page errors
    page.on('pageerror', (err) => {
      console.error('PAGE ERROR EXCEPTION:', err.toString());
    });
    
    // Capture console messages
    page.on('console', (msg) => {
      const type = msg.type();
      const text = msg.text();
      if (type === 'error' || text.includes('Error') || text.includes('exception')) {
        console.log(`CONSOLE ${type.toUpperCase()}: ${text}`);
      }
    });

    console.log('Navigating to http://localhost:3002/portal/dashboard...');
    await page.goto('http://localhost:3002/portal/dashboard', { waitUntil: 'networkidle0' });
    console.log('Page loaded successfully.');

    // 1. Inspect the Progress Indicator
    console.log('Inspecting Progress Indicator...');
    const progressInfo = await page.evaluate(() => {
      const root = document.querySelector('[data-slot="progress"]');
      const indicator = document.querySelector('[data-slot="progress-indicator"]');
      
      if (!root) return { error: 'Progress root not found' };
      
      const getStyles = (el) => {
        if (!el) return 'not found';
        const style = window.getComputedStyle(el);
        return {
          tagName: el.tagName,
          className: el.className,
          display: style.display,
          height: style.height,
          width: style.width,
          backgroundColor: style.backgroundColor,
          borderRadius: style.borderRadius,
          visibility: style.visibility,
          opacity: style.opacity
        };
      };

      return {
        root: getStyles(root),
        indicator: getStyles(indicator)
      };
    });
    console.log('Progress Indicator details:', JSON.stringify(progressInfo, null, 2));

    // 2. Click the product dropdown trigger in the sidebar
    console.log('Clicking the product dropdown trigger...');
    const triggerSelector = 'aside [data-slot="dropdown-menu-trigger"]';
    await page.waitForSelector(triggerSelector);
    await page.click(triggerSelector);
    
    // Wait for the dropdown content to appear
    console.log('Waiting for dropdown menu items...');
    await page.waitForSelector('[data-slot="dropdown-menu-item"]');
    
    // List menu items
    const items = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('[data-slot="dropdown-menu-item"]')).map(el => el.textContent.trim());
    });
    console.log('Dropdown items found:', items);

    // Click on "LES Analytics"
    console.log('Clicking on LES Analytics...');
    await page.evaluate(() => {
      const els = Array.from(document.querySelectorAll('[data-slot="dropdown-menu-item"]'));
      const item = els.find(el => el.textContent.includes('LES Analytics'));
      if (item) {
        item.click();
      } else {
        console.error('LES Analytics item not found!');
      }
    });

    // Wait for state updates / re-render
    console.log('Waiting after selection...');
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Check if the page is crashed (white screen) or if we still have the dashboard header
    const pageStatus = await page.evaluate(() => {
      const header = document.querySelector('h1');
      return {
        bodyEmpty: document.body.innerHTML.trim() === '',
        headerText: header ? header.textContent : 'none',
        activeProductText: document.querySelector('aside [data-slot="dropdown-menu-trigger"]')?.textContent.trim() || 'none'
      };
    });
    console.log('Page status after click:', pageStatus);

  } catch (error) {
    console.error('Test execution failed:', error);
  } finally {
    if (browser) {
      await browser.close();
      console.log('Browser closed.');
    }
  }
})();
