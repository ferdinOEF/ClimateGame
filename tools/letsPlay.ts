import type { Page } from "playwright";

/**
 * Section 48.6: How to play is one screen, and "Let's play" (class `brief-cta`) is on it. A tool that starts Play
 * Panjim presses it. A build from Section 40 to 47 had three screens with Next; the loop still presses Next first.
 */
export async function letsPlay(page: Page, timeout = 120000): Promise<void> {
  await page.waitForSelector(".brief-cta", { state: "attached", timeout });
  for (let i = 0; i < 6; i++) {
    const next = page.locator(".howto-next:visible");
    if ((await next.count()) === 0) break;
    await next.first().click();
    await page.waitForTimeout(150);
  }
  await page.locator(".brief-cta:visible").first().click();
}
