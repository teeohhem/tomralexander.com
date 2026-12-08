import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const URL = process.env.URL || 'http://127.0.0.1:4322/';
const OUT = '/opt/cursor/artifacts';

await mkdir(OUT, { recursive: true });

const shots = [
  { name: 'desktop-light', viewport: { width: 1440, height: 900 }, colorScheme: 'light' },
  { name: 'desktop-dark',  viewport: { width: 1440, height: 900 }, colorScheme: 'dark'  },
  { name: 'mobile-light',  viewport: { width: 390,  height: 844 }, colorScheme: 'light', isMobile: true, deviceScaleFactor: 2 },
  { name: 'mobile-dark',   viewport: { width: 390,  height: 844 }, colorScheme: 'dark',  isMobile: true, deviceScaleFactor: 2 },
];

const browser = await chromium.launch();

for (const shot of shots) {
  const context = await browser.newContext({
    viewport: shot.viewport,
    colorScheme: shot.colorScheme,
    deviceScaleFactor: shot.deviceScaleFactor ?? 1,
    isMobile: !!shot.isMobile,
    hasTouch: !!shot.isMobile,
    userAgent: shot.isMobile
      ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
      : undefined,
  });
  const page = await context.newPage();
  await page.goto(URL, { waitUntil: 'networkidle' });
  // allow fonts to settle
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);

  const viewportPath = `${OUT}/screenshot-${shot.name}-viewport.png`;
  await page.screenshot({ path: viewportPath, fullPage: false });
  console.log('wrote', viewportPath);

  const fullPath = `${OUT}/screenshot-${shot.name}-full.png`;
  await page.screenshot({ path: fullPath, fullPage: true });
  console.log('wrote', fullPath);

  await context.close();
}

await browser.close();
