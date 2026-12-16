import { test, expect } from '@playwright/test';
import { guard, start } from './helpers.js';

guard(test);
test('Die Wochenleiste bleibt über der Navigation, auch am Ende des Kalenders', async ({ page }) => {
  await page.setViewportSize({ width: 1338, height: 947 });
  await start(page, (day) => ({
    homework: [{ id: 'later', moduleId: 'ds', title: 'Späte Abgabe', due: day(0), dueTime: '23:59', status: 'ausgegeben' }],
  }));
  const week = page.getByRole('complementary', { name: 'Woche' });
  for (const [width, height] of [[1338, 947], [1100, 680], [1440, 850]]) {
    await page.setViewportSize({ width, height });
    await expect(week).toBeVisible();
    await week.evaluate(el => { el.scrollTop = el.scrollHeight; });
    const pane = await week.boundingBox();
    const nav = await page.getByRole('navigation', { name: 'Hauptnavigation' }).boundingBox();
    expect(pane.y + pane.height).toBeLessThan(nav.y - 8);
    await expect(week.getByRole('button', { name: /Abgabe Späte Abgabe/ })).toBeInViewport();
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(week).toHaveCount(0);
});
