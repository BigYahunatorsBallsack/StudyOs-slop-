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

test("Lesezeichen öffnet den richtigen Theorieteil und der Port zeigt parallele Arbeit", async ({page}) => {
  await start(page);
  await page.goto("./#lernhefte");
  const click = name => page.getByRole("button",{name,exact:true}).click();
  const search = page.getByRole("searchbox",{name:"Lernhefte durchsuchen"});
  await search.fill("nichtsdergleichen");
  await expect(page.getByText(/Kein Treffer. Probiere/)).toBeVisible();
  await search.fill("ERA ReadB");
  await page.getByRole("button",{name:/Ein Port für zwei Operanden/}).click();
  await click("2 · Theorie");
  await click("Teil 2");
  await click("Lesezeichen setzen");
  await page.reload();
  await page.goto("./#lernhefte");
  await page.getByRole("button",{name:/Weiterlesen · Theorie · Teil 2/}).click();
  await click("Nächster Takt");
  await click("Nächster Takt");
  await expect(page.getByText("Takt 3 von 5 · ReadB")).toBeVisible();
  await click("sw");
  await click("Nächster Takt");
  await click("Nächster Takt");
  await expect(page.getByText("Takt 3 von 4 · MemAddr")).toBeVisible();
  await click("Lesezeichen entfernen");
  await click("‹ Alle Lernhefte");
  await expect(page.getByRole("button",{name:/Weiterlesen · Theorie/})).toHaveCount(0);
  expect((await stored(page)).topics).toHaveLength(0);
});

test("Java-Training hält Übung und Original getrennt", async ({page}) => {
  await start(page);
  await page.goto("./#lernhefte=java");
  const solved = page.getByRole("checkbox",{name:"Distinct Numbers gelöst"});
  await page.getByText("Vorübung auflösen",{exact:true}).first().click();
  await page.getByRole("checkbox",{name:"Distinct Numbers Vorübung erledigt"}).check();
  await expect(solved).not.toBeChecked();
  await solved.check();
  await page.getByRole("button",{name:"‹ Alle Lernhefte"}).click();
  await page.getByRole("button",{name:/Java-Training · 22 Aufgaben/}).click();
  await expect(solved).toBeChecked();
  await expect(page.getByRole("checkbox",{name:"Distinct Numbers Vorübung erledigt"})).toBeChecked();
  await page.getByRole("button",{name:/^Wege und Raster/}).click();
  await expect(page.getByRole("link",{name:/Message Route/})).toHaveAttribute("href","https://cses.fi/problemset/task/1667");
  expect((await stored(page)).topics).toHaveLength(0);
});

test("Lernheft bietet Offline-Dateien und einen bearbeitbaren Termin an", async ({page}) => {
  await start(page);
  await page.goto("./#lernhefte");
  await expect(page.getByRole("link",{name:"Band 2 · PDF"})).toHaveAttribute("href","./lernen/Band-2.pdf");
  await page.getByRole("button",{name:/Vollständige Induktion/}).click();
  await page.getByText("Lernstunden planen",{exact:true}).click();
  await page.getByRole("button",{name:"Stunde 2 planen"}).click();
  await expect(page.locator("#f-title")).toHaveValue("Vollständige Induktion · Aufgaben und Selbsttest");
  await page.getByRole("button",{name:"Abbrechen",exact:true}).click();
  expect((await stored(page)).blocks || []).toHaveLength(0);
});
