import { test, expect } from "@playwright/test";
import { start, nav, guard, stored } from "./helpers.js";
import { choose } from "./select.js";
guard(test);

const button = (p,name) => p.getByRole("button",{name,exact:typeof name === "string"});
const click = (p,name) => button(p,name).click();
const draft = p => p.getByRole("textbox",{name:"Dein Entwurf"});
async function training(p) {
  await start(p);
  await nav(p,"Lernen").click();
  await p.getByRole("tab",{name:"Training",exact:true}).click();
}
async function fits(p) {
  expect(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

test("Übungsrunde aus Was jetzt funktioniert auch offline, nach Neuladen und ohne passendes Modul", async ({page,context}) => {
  await start(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await click(page,"Was jetzt?");
  await click(page,/15 Minuten · Übungsrunde/);
  await click(page,"ERA");
  await click(page,"Übungsrunde starten");
  await expect(page.getByText(/Markiere in 11101/)).toBeVisible();
  await click(page,"Zur Aufgabe");
  await draft(page).fill("Skizze 1");
  await context.setOffline(true);
  await page.reload();
  await expect(draft(page)).toHaveValue("Skizze 1");
  await expect(page.getByText(/mindestens zwei Nullen/)).toHaveCount(0);
  await click(page,"Lösung vergleichen");
  await click(page,"Zum Selbstcheck");
  await click(page,"Antwort vergleichen");
  await click(page,"Selbst gelöst");
  await click(page,"Runde abschließen");
  await expect(page.getByText("Den kritischen Pfad finden")).toBeVisible();
  await fits(page);
});

test("Heftentwurf bleibt lokal, Hilfe und Lösung bleiben getrennt, Fehler wird auf Wunsch protokolliert", async ({page}) => {
  await start(page);
  await page.goto("./#lernhefte=bijektionen");
  await click(page,"4 · Aufgaben");
  await click(page,"Aufgabe 1 einzeln üben");
  await draft(page).fill("Entwurf im Test");
  await click(page,"Hinweis anzeigen");
  await expect(page.getByText(/aa bekommt/)).toHaveCount(0);
  await click(page,"Lösung vergleichen");
  await expect(page.getByText(/aa bekommt/)).toBeVisible();
  await page.reload();
  await expect(draft(page)).toHaveValue("Entwurf im Test");
  await expect(page.getByText(/aa bekommt/)).toHaveCount(0);
  await click(page,"Lösung vergleichen");
  await click(page,"Mit Hinweis");
  expect((await stored(page)).topics).toHaveLength(0);
  await page.getByText("Im Lerncoach speichern (optional)").click();
  await choose(page.getByRole("combobox",{name:"Fehlerursache"}),"Ansatz");
  await click(page,"Versuch speichern");
  await expect.poll(async () => (await stored(page)).topics[0]?.practice?.history[0]?.mistake).toBe("Ansatz");
  const data = await stored(page);
  expect(JSON.stringify(data)).not.toContain("Entwurf im Test");
  expect(data.blocks || []).toHaveLength(0);
  await click(page,"Zur Aufgabenliste");
  await click(page,"Wiederholen · 1");
  await expect(page.locator(".training .wb-entry")).toHaveCount(1);
});

test("Fehler finden per Tastatur am Desktop und erneuter Versuch mit Heftlink", async ({page}) => {
  await page.setViewportSize({width:1366,height:900});
  await training(page);
  await click(page,"DS");
  await click(page,/Fehler finden · 3/);
  const line = page.locator(".train-line");
  await line.first().press("Enter");
  await expect(page.getByText(/Deine Zeile stimmt noch/)).toBeVisible();
  await fits(page);
  await click(page,"Erneut üben");
  await expect(page.getByText(/Korrektur/)).toHaveCount(0);
  await line.nth(2).press("Space");
  await expect(page.getByText(/Richtig! Erste/)).toBeVisible();
  await click(page,/Zum Heft · Vollständige Induktion/);
  await expect(button(page,"4 · Aufgaben")).toBeVisible();
});

test("Probeklausur verbirgt Lösungen bis zur Abgabe und führt zur unsicheren Aufgabe", async ({page}) => {
  await page.setViewportSize({width:360,height:800});
  await training(page);
  await click(page,"DS");
  await click(page,/Probeklausur · 45 Minuten/);
  await click(page,"45 Minuten starten");
  await draft(page).fill("Klausurversuch");
  await click(page,"☆ Markieren");
  await click(page,"Nächste Aufgabe");
  await page.reload();
  await expect(page.getByRole("timer")).toBeVisible();
  await expect(page.getByText("Wege prüfen")).toBeVisible();
  await click(page,/1 ★ · Entwurf/);
  await expect(draft(page)).toHaveValue("Klausurversuch");
  await fits(page);
  await expect(page.getByText(/aa bekommt|Musterlösung|Hinweis anzeigen/)).toHaveCount(0);
  await click(page,"Vorzeitig abgeben");
  await click(page,"Antworten sperren und abgeben?");
  await expect(draft(page)).toHaveCount(0);
  await expect(page.getByText(/aa bekommt/)).toBeVisible();
  await click(page,"Unsicher");
  await expect(button(page,"Auswertung anzeigen")).toBeDisabled();
  for (let i=0;i<2;i++) {
    await click(page,"Nächste Aufgabe");
    await click(page,"Sicher");
  }
  await click(page,"Auswertung anzeigen");
  await expect(page.getByText(/2 von 3 selbst/)).toBeVisible();
  await click(page,/Unsicher · Jetzt üben/);
  await expect(draft(page)).toHaveValue("");
  await expect(page.getByText(/aa bekommt/)).toHaveCount(0);
  await fits(page);
});

test("Ablauf im Hintergrund sperrt die Klausur beim Wiederöffnen", async ({page}) => {
  await page.clock.install();
  await training(page);
  await click(page,/Probeklausur · 45 Minuten/);
  await click(page,"45 Minuten starten");
  await draft(page).fill("Zwischenstand");
  await click(page,"‹ Training");
  await page.clock.fastForward(46*60*1000);
  await click(page,/Zur Auswertung/);
  await expect(page.getByText(/Die 45 Minuten sind vorbei/)).toBeVisible();
  await expect(page.getByText("Zwischenstand")).toBeVisible();
  await expect(draft(page)).toHaveCount(0);
});
