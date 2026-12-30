import { test, expect } from "@playwright/test";
import { start, stored, guard } from "./helpers.js";
guard(test);
const btn=(page,name)=>page.getByRole("button",{name,exact:typeof name==="string"});
const click=(page,name)=>btn(page,name).click();
const input=page=>page.getByRole("textbox",{name:/Ergebniscode/});

test("ÜPA offline, Raster an der Ecke, Java-Datei und lokal gespeicherter Testlauf",async({page,context})=>{
  await page.setViewportSize({width:320,height:740});
  await start(page);
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  await page.goto("./#uepa");
  await click(page,/Als Nächstes · Reichweite/);
  await expect(page.getByText(/Mitte \(0,0\) · 3 andere/)).toBeVisible();
  await click(page,/Feld 1,1 erreichbar/);
  await expect(page.getByText(/Mitte \(1,1\) · 8 andere/)).toBeVisible();
  await click(page,"k = 4");
  await expect(page.getByText(/11 andere Felder/)).toBeVisible();
  await click(page,"(2,1)");
  await expect(page.getByText("Selbstcheck · 1 von 3")).toBeVisible();
  const dl=page.waitForEvent("download");
  await click(page,"UepaFeld.java speichern");
  expect((await dl).suggestedFilename()).toBe("UepaFeld.java");
  await input(page).fill("U1-wege-11");
  await expect(btn(page,"Ergebnis übernehmen")).toBeDisabled();
  await input(page).fill("U1-feld-10");
  await click(page,"Ergebnis übernehmen");
  await expect(page.getByText("Testlauf ausgewertet.")).toBeVisible();
  await page.reload();
  await page.goto("./#uepa");
  await expect(page.locator(".uepa-result").last()).toContainText("Offen");
  await click(page,"‹ ÜPA-Lernpfad");
  await expect(page.getByText("Offen · Nachbarn zählen")).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect((await stored(page)).topics).toHaveLength(0);
});

test("Generalprobe aus EIDIP läuft nach Neuladen weiter und gibt die Lösungen erst bei Abgabe frei",async({page})=>{
  await start(page);
  await page.goto("./#training");
  await click(page.getByRole("group",{name:"Fach für das Training"}),"EIDIP");
  await click(page,/ÜPA-Lernpfad · EIDIP/);
  await click(page,/Probe-ÜPA/);
  await click(page,"90 Minuten starten");
  await expect(page.getByRole("timer")).toContainText("übrig");
  await page.reload();
  await page.goto("./#uepa");
  await expect(page.getByText("Lösung zu Raster")).toHaveCount(0);
  await click(page,"Früher beenden");
  await click(page,"Zur Auswertung wechseln?");
  await expect(page.getByText("Lösung zu Raster")).toBeVisible();
  await input(page).fill("U1-probe-101");
  await click(page,"Ergebnis übernehmen");
  await click(page,"Dazu üben →");
  await expect(page.getByRole("heading",{name:"Rekursion und kürzeste Wege"})).toBeVisible();
});

test("Geplanter ÜPA-Block öffnet die passende Lerneinheit",async({page})=>{
  await start(page,day=>({
    modules:[{id:"e",name:"EIDIP"}],
    blocks:[{id:"e1",moduleId:"e",date:day(0),start:"10:00",end:"11:00",title:"ÜPA-Training · Interfaces und Vererbung"}]
  }));
  await page.goto("./#lernplan");
  await click(page,"ÜPA-Training öffnen");
  await expect(btn(page,"UepaTypen.java speichern")).toBeVisible();
  expect((await stored(page)).blocks[0].done).toBeFalsy();
});
