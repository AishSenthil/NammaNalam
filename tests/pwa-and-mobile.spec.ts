import { test, expect, withTrackedContext } from './fixtures';

test.describe('PWA Installability (iOS & Android), Offline Indicator & Mobile Viewports', () => {
  test('serves valid PWA manifest and PNG/SVG icons', async ({ request, page }) => {
    await page.goto('/');

    const manifestRes = await request.get('/manifest.webmanifest');
    expect(manifestRes.status()).toBe(200);
    const manifest = await manifestRes.json();

    expect(manifest.id).toBe('/');
    expect(manifest.short_name).toBe('நம்ம நலம்');
    expect(manifest.short_name.length).toBeLessThanOrEqual(12);
    expect(manifest.display).toBe('standalone');
    expect(manifest.start_url).toBe('/');

    const iconPaths = [
      '/pwa-192x192.png',
      '/pwa-512x512.png',
      '/pwa-maskable-512x512.png',
      '/apple-touch-icon.png',
      '/icon.svg',
    ];
    for (const p of iconPaths) {
      const res = await request.get(p);
      expect(res.status()).toBe(200);
    }

    // Verify iOS Safari meta tags in HTML head
    await expect(page.locator('meta[name="apple-mobile-web-app-capable"]')).toHaveAttribute('content', 'yes');
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute('href', '/apple-touch-icon.png');
  });

  test('handles Android beforeinstallprompt accepted, dismissed, and appinstalled flows', async ({ page }) => {
    await page.goto('/');

    // Fire beforeinstallprompt with accepted outcome
    await page.evaluate(() => {
      const evt = new Event('beforeinstallprompt', { cancelable: true }) as Event & {
        prompt: () => Promise<void>;
        userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
      };
      evt.prompt = async () => {};
      evt.userChoice = Promise.resolve({ outcome: 'accepted', platform: 'web' });
      window.dispatchEvent(evt);
    });

    const installBtn = page.getByRole('button', { name: /Install App/i });
    await expect(installBtn).toBeVisible();
    await installBtn.click();
    await expect(installBtn).toHaveCount(0);

    // Reload and test dismissed outcome -> falls back to guide modal
    await page.reload();
    await page.evaluate(() => {
      const evt = new Event('beforeinstallprompt', { cancelable: true }) as Event & {
        prompt: () => Promise<void>;
        userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
      };
      evt.prompt = async () => {};
      evt.userChoice = Promise.resolve({ outcome: 'dismissed', platform: 'web' });
      window.dispatchEvent(evt);
    });
    await page.getByRole('button', { name: /Install App/i }).click();
    await expect(page.getByRole('heading', { name: 'Install நம்ம நலம்' })).toBeVisible();
    await page.getByRole('button', { name: 'Got it' }).click();

    // Test appinstalled event hides install button
    await page.evaluate(() => {
      window.dispatchEvent(new Event('appinstalled'));
    });
    await expect(page.getByRole('button', { name: /Install App/i })).toHaveCount(0);
  });

  test('shows iOS Safari install guide on iPhone viewport', async ({ browser }, testInfo) => {
    await withTrackedContext(
      browser,
      testInfo,
      'ios-safari',
      {
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
      },
      async (iosPage) => {
        await iosPage.goto('/');
        await iosPage.getByTitle('Install on iPhone / iPad').click();
        await expect(iosPage.getByText('iPhone & iPad (Safari)')).toBeVisible();
        await expect(iosPage.getByText('Android (Chrome)')).toHaveCount(0);
        await iosPage.getByLabel('Close install guide').click();
        const iosOverflow = await iosPage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
        expect(iosOverflow).toBe(true);
      }
    );
  });

  test('shows Android Chrome install guide on Pixel viewport', async ({ browser }, testInfo) => {
    await withTrackedContext(
      browser,
      testInfo,
      'android-chrome',
      {
        viewport: { width: 412, height: 915 },
        isMobile: true,
        hasTouch: true,
        userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
      },
      async (androidPage) => {
        await androidPage.goto('/');
        await androidPage.getByTitle('Install on Android').click();
        await expect(androidPage.getByText('Android (Chrome)')).toBeVisible();
        await expect(androidPage.getByText('iPhone & iPad (Safari)')).toHaveCount(0);
        await androidPage.getByRole('button', { name: 'Got it' }).click();
        const androidOverflow = await androidPage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
        expect(androidOverflow).toBe(true);
      }
    );
  });

  test('shows dual iOS & Android guide on desktop and iPadOS guide on iPad, and hides in standalone mode', async ({ browser }, testInfo) => {
    await withTrackedContext(
      browser,
      testInfo,
      'desktop-guide',
      {
        viewport: { width: 1280, height: 800 },
        isMobile: false,
        hasTouch: false,
        userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      },
      async (desktopPage) => {
        await desktopPage.goto('/');
        await desktopPage.getByTitle('Install Mobile App (iOS & Android)').click();
        await expect(desktopPage.getByText('iPhone & iPad (Safari)')).toBeVisible();
        await expect(desktopPage.getByText('Android (Chrome)')).toBeVisible();
        await desktopPage.getByRole('button', { name: 'Got it' }).click();
      }
    );

    await withTrackedContext(
      browser,
      testInfo,
      'ipados-safari',
      {
        viewport: { width: 820, height: 1180 },
        isMobile: false,
        hasTouch: true,
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
      },
      async (ipadPage) => {
        await ipadPage.goto('/');
        await ipadPage.getByTitle('Install on iPhone / iPad').click();
        await expect(ipadPage.getByText('iPhone & iPad (Safari)')).toBeVisible();
        await ipadPage.getByRole('button', { name: 'Got it' }).click();
      },
      () => {
        Object.defineProperty(window.navigator, 'platform', { value: 'MacIntel', configurable: true });
        Object.defineProperty(window.navigator, 'maxTouchPoints', { value: 5, configurable: true });
      }
    );

    await withTrackedContext(
      browser,
      testInfo,
      'standalone-mode',
      {},
      async (standalonePage) => {
        await standalonePage.goto('/');
        await expect(standalonePage.getByRole('button', { name: /Install App/i })).toHaveCount(0);
      },
      () => {
        Object.defineProperty(window.navigator, 'standalone', { value: true, configurable: true });
      }
    );

    await withTrackedContext(
      browser,
      testInfo,
      'native-capacitor-mode',
      { viewport: { width: 1280, height: 800 } },
      async (nativePage) => {
        await nativePage.goto('/');
        await expect(nativePage.getByRole('button', { name: /Install App/i })).toHaveCount(0);
        await expect(nativePage.getByTitle('Simulate iPhone View')).toHaveCount(0);
      },
      () => {
        (window as unknown as { webkit?: { messageHandlers?: { bridge?: { postMessage: () => void } } } }).webkit = {
          messageHandlers: {
            bridge: { postMessage: () => {} },
          },
        };
      }
    );
  });

  test('displays OfflineIndicator when offline and hides when back online', async ({ context, page }) => {
    await page.goto('/');
    await expect(page.getByText(/Offline Mode/)).toHaveCount(0);

    await context.setOffline(true);
    await page.evaluate(() => window.dispatchEvent(new Event('offline')));
    await expect(page.getByText(/Offline Mode/)).toBeVisible();

    await context.setOffline(false);
    await page.evaluate(() => window.dispatchEvent(new Event('online')));
    await expect(page.getByText(/Offline Mode/)).toHaveCount(0);
  });
});
