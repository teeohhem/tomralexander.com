import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const BASE = process.env.URL || 'http://127.0.0.1:4322';
const OUT = '/opt/cursor/artifacts';

await mkdir(OUT, { recursive: true });

const pages = [
  { name: 'home', path: '/' },
  { name: 'contact', path: '/contact' },
  { name: 'projects-index', path: '/projects' },
  { name: 'project-taskgroups', path: '/projects/taskgroups' },
  { name: 'project-sudoku-sprout', path: '/projects/sudoku-sprout' },
  { name: 'taskgroups-privacy', path: '/projects/taskgroups/privacy' },
];

const browser = await chromium.launch();

for (const scheme of ['light', 'dark']) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    colorScheme: scheme,
  });
  const page = await context.newPage();
  for (const p of pages) {
    await page.goto(BASE + p.path, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    const file = `${OUT}/${p.name}-${scheme}-full.png`;
    await page.screenshot({ path: file, fullPage: true });
    console.log('wrote', file);
  }
  await context.close();
}

// Also a mobile viewport shot of the key new pages
const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  colorScheme: 'light',
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  userAgent:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
});
const mPage = await mobile.newPage();
for (const p of [
  { name: 'contact-mobile', path: '/contact' },
  { name: 'projects-index-mobile', path: '/projects' },
  { name: 'taskgroups-privacy-mobile', path: '/projects/taskgroups/privacy' },
]) {
  await mPage.goto(BASE + p.path, { waitUntil: 'networkidle' });
  await mPage.evaluate(() => document.fonts.ready);
  await mPage.waitForTimeout(300);
  const file = `${OUT}/${p.name}-full.png`;
  await mPage.screenshot({ path: file, fullPage: true });
  console.log('wrote', file);
}

await browser.close();
