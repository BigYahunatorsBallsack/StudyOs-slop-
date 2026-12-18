import { test, expect } from "@playwright/test";
import { guard, start, stored, nav } from "./helpers.js";
guard(test);

test("Lernheft öffnet Hilfen separat und speichert nur den bewerteten Versuch", async ({page}) => {
  await start(page);
  await nav(page,"Lernen").click();
  await page.getByRole("tab",{name:"Lernhefte",exact:true}).click();
  await page.getByRole("button",{name:/Bijektionen und Mächtigkeit/}).click();
  await page.getByRole("button",{name:"4 · Aufgaben"}).click();
  await page.getByText("Hinweis 1",{exact:true}).click();
  await expect(page.locator(".workbooks details[open]")).toHaveCount(1);
  await expect(page.getByText("Musterlösung 1")).toHaveCount(0);
  await page.getByRole("button",{name:"5 · Lösungen"}).click();
  await expect(page.locator(".workbooks details[open]")).toHaveCount(0);
  await page.getByText("Musterlösung 1",{exact:true}).click();
  await expect(page.getByText(/aa bekommt/)).toBeVisible();
  expect((await stored(page)).topics).toHaveLength(0);
  await page.getByRole("button",{name:"6 · Selbsttest"}).click();
  await page.getByRole("button",{name:"Mit Hinweis",exact:true}).click();
  await page.getByRole("button",{name:"Versuch speichern"}).click();
  await expect.poll(async () => (await stored(page)).topics[0]?.practice?.result).toBe("Mit Hinweis");
  await page.reload();
  await expect(page.getByRole("button",{name:/Bijektionen und Mächtigkeit/})).toBeVisible();
  await page.goto("./#lernhefte=moore");
  await page.getByRole("button",{name:"3 · Beispiel"}).click();
  await expect(page.getByRole("table",{name:"Vom Bitstrom zum Steuerwerk"})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("Theorie erklärt die Zustände und lässt den 01-Erkenner taktweise prüfen", async ({ page }) => {
  await start(page);
  await page.goto("./#lernhefte=moore");
  const click = name => page.getByRole("button",{name,exact:true}).click();
  await click("2 · Theorie");
  await click("Weiter mit Teil 2");
  await click("Bit 0");
  await click("Bit 0");
  await click("Bit 1");
  await expect(page.getByText("Zustand C · Ausgabe 1 · Takt 3")).toBeVisible();
  await click("Reset");
  await expect(page.getByText("Zustand A · Ausgabe 0 · Takt 0")).toBeVisible();
  await click("Weiter mit Teil 3");
  await expect(page.getByText("Eine Tabellenzeile in Hardware übersetzen")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
