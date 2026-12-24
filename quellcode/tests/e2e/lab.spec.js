import { test, expect } from "@playwright/test";
import { start, stored, guard, nav } from "./helpers.js";
import { choose } from "./select.js";
guard(test);
const btn=(page,name)=>page.getByRole("button",{name,exact:typeof name==="string"});
const click=(page,name)=>btn(page,name).click();
const select=page=>page.getByRole("combobox",{name:"Übung auswählen"});
async function training(page) {
  await start(page);
  await page.goto("./#training");
  await expect(btn(page,"Aufgabengenerator")).toBeVisible();
  await expect(btn(page,"Klausurreife Fortschritt ansehen")).toBeVisible();
}
async function fits(page) {
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
}

test("Java offline testen, Entwurf lokal behalten und Datei mit Tests exportieren",async({page,context})=>{
  await training(page);
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await click(page,"Java-Spielplatz");
  const input=page.getByLabel("Java-Methodenrumpf");
  await input.fill("");
  await input.pressSequentially("return 3;");
  await expect(input).toHaveValue("return 3;");
  const answer="int n=0; for(int i=0;i<a.length;i++){ if (a[i]==ziel) n++; } return n;";
  await input.fill(answer);
  await context.setOffline(true);
  await page.reload();
  await nav(page,"Lernen").click();
  await page.getByRole("tab",{name:"Training",exact:true}).click();
  await expect(input).toHaveValue(answer);
  await click(page,"14 Tests starten");
  await expect(page.getByText("14 von 14 Tests bestanden")).toBeVisible();
  expect(JSON.stringify(await stored(page))).not.toContain("a[i]==ziel");
  await page.getByText("Mit einem echten JDK prüfen").click();
  const download=page.waitForEvent("download");
  await click(page,"StudyLab.java speichern");
  expect((await download).suggestedFilename()).toBe("StudyLab.java");
  await choose(select(page),"last");
  await click(page,"Hinweis");
  await choose(select(page),"count");
  await expect(input).toHaveValue(answer);
  await expect(page.getByText(/Erster Testlauf gewertet · Selbst gelöst/)).toBeVisible();
  await fits(page);
});

test("Generator, lokale Schwachstellen und angeleiteter Beweis",async({page})=>{
  await training(page);
  await click(page,"DS");
  await expect(btn(page,"Java-Spielplatz")).toHaveCount(0);
  await click(page,"Aufgabengenerator");
  await choose(select(page),"paths");
  const graph=page.locator(".lab-graph figcaption");
  const first=await graph.innerText();
  await click(page,"Neue Variante");
  await expect(graph).not.toHaveText(first);
  await page.getByLabel("Dein Ergebnis").fill("0");
  await click(page,"Antwort prüfen");
  await expect(page.getByText(/Noch nicht richtig/)).toBeVisible();
  await click(page,"Klausurreife ansehen");
  await expect(btn(page,/Als Nächstes · Wege im Graphen/)).toBeVisible();
  await click(page,"‹ Training");
  await click(page,"DS-Beweistrainer");
  await click(page,/S\(1\) = 2/);
  await expect(page.getByText(/Der erste Summand/)).toBeVisible();
  for (const step of [/S\(1\) = 1/,/beliebiges, festes/,/S\(k\) \+ 2k \+ 1/,/Mit der Annahme folgt/]) await click(page,step);
  const a=Number((await page.getByText(/Welcher Summand/).innerText()).match(/\d+/)[0]);
  await page.getByLabel("Deine Zahl").fill(String(2*a+1));
  await click(page,"Antwort prüfen");
  await expect(page.getByText(/Richtig mit Hilfe/)).toBeVisible();
  expect((await stored(page)).topics).toHaveLength(0);
  await fits(page);
});

test("ERA schrittweise am Desktop und sechs Aufgaben mit fortlaufender Uhr",async({page})=>{
  await page.setViewportSize({width:1366,height:900});
  await training(page);
  await click(page,"ERA-Simulator");
  for(let i=0;i<15;i++) await click(page,"Nächster Takt");
  await expect(page.locator(".lab-write")).toContainText("x5");
  await expect(page.locator(".lab-write")).toContainText("0 → 12");
  await click(page,"Zurück");
  await expect(page.locator(".lab-write")).toContainText("MDR");
  await page.getByRole("slider",{name:"Startwert x2"}).press("ArrowRight");
  await expect(page.getByText(/Takt 0 \/ 15/)).toBeVisible();
  await click(page,"‹ Training");
  await click(page,/Probeklausur · 45 Minuten/);
  await click(page,"90 Minuten starten");
  await expect(page.getByRole("timer")).toHaveText(/^(90|89):/);
  await click(page,"6 · Leer");
  const draft=page.getByLabel("Dein Entwurf");
  await draft.fill("Ende");
  await page.reload();
  await nav(page,"Lernen").click();
  await page.getByRole("tab",{name:"Training",exact:true}).click();
  await expect(draft).toHaveValue("Ende");
  await expect(page.getByRole("timer")).toBeVisible();
  await fits(page);
});

test("Freie Tage und Schwächenpriorität werden erst mit dem Profil übernommen",async({page})=>{
  await start(page);
  await click(page,"Lerncoach");
  await page.getByRole("tab",{name:"Lernprofil"}).click();
  await page.getByLabel("Frei ab").fill("2030-03-30");
  await page.getByLabel(/Bis einschließlich/).fill("2030-04-01");
  await click(page,"Freie Tage hinzufügen");
  await page.getByLabel("Schwache Themen zuerst wiederholen").check();
  expect((await stored(page)).settings.studyBreaks || []).toHaveLength(0);
  await click(page,"Lernprofil speichern");
  await expect.poll(async()=>(await stored(page)).settings.studyBreaks).toEqual(["2030-03-30","2030-03-31","2030-04-01"]);
  expect((await stored(page)).settings.focusWeak).toBe(true);
  await page.getByText("3 freie Tage bearbeiten").click();
  await click(page,"31.03.2030 wieder freigeben");
  await click(page,"Lernprofil speichern");
  await expect.poll(async()=>(await stored(page)).settings.studyBreaks).toEqual(["2030-03-30","2030-04-01"]);
  await fits(page);
});
