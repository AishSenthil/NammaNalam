import { test as baseTest, expect, Browser, BrowserContextOptions, Page, TestInfo } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

let counter = 0;

export async function saveCoverage(page: Page, key: string) {
  if (process.env.VITE_COVERAGE !== 'true') return;
  try {
    const coverage = await page.evaluate(() => {
      return (window as unknown as { __coverage__?: Record<string, unknown> }).__coverage__ || null;
    });
    if (coverage) {
      const nycDir = path.resolve(process.cwd(), '.nyc_output');
      fs.mkdirSync(nycDir, { recursive: true });
      counter += 1;
      const hash = crypto.createHash('md5').update(`${key}::${counter}`).digest('hex');
      fs.writeFileSync(path.join(nycDir, `cov-${hash}.json`), JSON.stringify(coverage));
    }
  } catch {
    // Ignore if page already closed
  }
}

export function attachPageLoggers(page: Page, label = 'page'): string[] {
  const logs: string[] = [];

  page.on('console', (msg) => {
    const loc = msg.location();
    const where = loc?.url ? ` (${loc.url}:${loc.lineNumber})` : '';
    logs.push(`[${new Date().toISOString()}][${label}][console.${msg.type()}] ${msg.text()}${where}`);
  });

  page.on('pageerror', (err) => {
    logs.push(`[${new Date().toISOString()}][${label}][pageerror] ${err.stack || err.message}`);
  });

  page.on('requestfailed', (req) => {
    logs.push(
      `[${new Date().toISOString()}][${label}][requestfailed] ${req.method()} ${req.url()} -> ${req.failure()?.errorText || 'unknown error'}`
    );
  });

  page.on('response', (res) => {
    if (res.status() >= 400) {
      logs.push(`[${new Date().toISOString()}][${label}][http ${res.status()}] ${res.request().method()} ${res.url()}`);
    }
  });

  return logs;
}

export async function persistFailureLogs(testInfo: TestInfo, logs: string[], label = 'browser') {
  if (logs.length === 0) {
    logs.push(`[${new Date().toISOString()}][${label}] No console/network errors recorded.`);
  }
  await testInfo.attach(`${label}-logs.txt`, {
    body: Buffer.from(logs.join('\n'), 'utf-8'),
    contentType: 'text/plain',
  });
}

export async function withTrackedContext(
  browser: Browser,
  testInfo: TestInfo,
  label: string,
  options: BrowserContextOptions,
  fn: (page: Page) => Promise<void>,
  initScript?: () => void
) {
  const context = await browser.newContext(options);
  if (initScript) {
    await context.addInitScript(initScript);
  }
  const page = await context.newPage();
  const logs = attachPageLoggers(page, label);

  try {
    await fn(page);
  } catch (err) {
    try {
      const screenshotBuffer = await page.screenshot({ fullPage: true });
      await testInfo.attach(`${label}-failure-screenshot.png`, {
        body: screenshotBuffer,
        contentType: 'image/png',
      });
    } catch {
      // Ignore if page closed
    }
    await persistFailureLogs(testInfo, logs, label);
    throw err;
  } finally {
    await saveCoverage(page, `${testInfo.titlePath.join('::')}::${label}`);
    await context.close();
  }
}

export const test = baseTest.extend({
  page: async ({ page }, use, testInfo) => {
    const logs = attachPageLoggers(page, 'main');
    const origReload = page.reload.bind(page);
    page.reload = async (options) => {
      await saveCoverage(page, `${testInfo.titlePath.join('::')}::pre-reload`);
      return origReload(options);
    };

    await use(page);

    await saveCoverage(page, testInfo.titlePath.join('::'));

    if (testInfo.status !== testInfo.expectedStatus) {
      await persistFailureLogs(testInfo, logs, 'main');
      try {
        const fullScreenshot = await page.screenshot({ fullPage: true });
        await testInfo.attach('main-fullpage-failure-screenshot.png', {
          body: fullScreenshot,
          contentType: 'image/png',
        });
      } catch {
        // Ignore if page already closed
      }
    }
  },
});

export { expect };
