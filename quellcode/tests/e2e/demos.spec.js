import { test, expect } from "@playwright/test";
import { start, guard, stored } from "./helpers.js";
guard(test);

const btn=(page,name)=>page.getByRole("button",{name,exact:typeof name==="string"});
const click=(page,name)=>btn(page,name).click();
const demo=async(page,id)=>{
  await start(page);
  await page.goto("./#lernhefte="+id+"/beispiel");
  await expect(page.locator(".try-stage")).toBeVisible();
};
const fits=async page=>expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
const step=page=>page.locator(".try-explain");

test("Alle zehn Beispiele sind offline erreichbar und die Fachauswahl bleibt beim Zurückgehen erhalten",async({page,context})=>{
  await start(page);
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.reload();
  await page.goto("./#mitmachen");
  await expect(page.locator(".try-shelf button")).toHaveCount(10);
  const filters=page.getByRole("group",{name:"Mitmachbeispiele filtern"});
  await click(filters,"ERA");
  await expect(page.locator(".try-shelf button")).toHaveCount(4);
  await click(page,/Der 01-Erkenner/);
  await click(page,"Bit 0");
  await click(page,"Bit 1");
  await expect(page.getByText("Zustand C · Ausgabe 1 · Takt 2")).toBeVisible();
  await click(page,"‹ Mitmachbeispiele");
  await expect(btn(filters,"ERA")).toHaveAttribute("aria-pressed","true");
  await click(page,/Registerport im Takt/);
  await click(page,"Nächster Takt");
  await expect(page.getByText("Takt 2 von 5 · Decode")).toBeVisible();
  await click(page,"‹ Mitmachbeispiele");
  await click(filters,"DS");
  await click(page,/Wortnummern und Teilmengen/);
  await expect(page.getByRole("textbox",{name:"Nummer",exact:true})).toHaveValue("9");
  await click(page,"‹ Mitmachbeispiele");
  await click(page,"‹ Alle Lernhefte");
  await click(page,/10 Mitmachbeispiele/);
  await expect(page.locator(".try-shelf button")).toHaveCount(10);
  expect((await stored(page)).topics).toHaveLength(0);
});

test("Training übergibt das Fach und öffnet die passende Java-Aufgabe ohne Versuch",async({page})=>{
  await start(page);
  await page.goto("./#training");
  await click(page.getByRole("group",{name:"Fach für das Training"}),"EIDIP");
  await click(page,"Mitmachbeispiele öffnen →");
  await expect(page.locator(".try-shelf button")).toHaveCount(2);
  await click(page,/Die erste Fundstelle/);
  await click(page,/Letzten Treffer programmieren/);
  await expect(page.getByLabel("Java-Methodenrumpf")).toBeVisible();
  await expect(page.getByText(/Gib den letzten Index mit Wert ziel/)).toBeVisible();
  expect((await stored(page)).topics).toHaveLength(0);
});

test("Induktionsrand wächst ohne doppelte Ecke, dann folgt der Beweistrainer",async({page})=>{
  await page.setViewportSize({width:320,height:698});
  await demo(page,"induktion");
  const board=page.locator(".try-square");
  await expect(board.locator(".try-gap")).toHaveCount(7);
  await click(page,"6");
  await expect(page.getByText(/Was fehlt unten rechts/)).toBeVisible();
  await btn(page,"7").press("Space");
  await expect(page.getByText("9 + 7 = 16 = 4²")).toBeVisible();
  await expect(board.locator(".corner")).toHaveCount(1);
  await click(page,"Mit diesem Quadrat weiter");
  await expect(board.locator(".try-gap")).toHaveCount(9);
  const box=await board.boundingBox();
  expect(Math.abs(box.width-box.height)).toBeLessThan(2);
  await fits(page);
  await page.getByText("Vollständiger Lösungsweg aus dem Heft").click();
  await expect(page.getByRole("table",{name:"Vollständige Induktion"})).toBeVisible();
  await click(page,/Induktion beweisen/);
  await expect(page.getByText(/Summe S\(n\) der ersten n positiven ungeraden Zahlen/)).toBeVisible();
});

test("Kreis und Insel haben n−1 Kanten, Zusammenfügen ergibt einen Baum mit entfernbaren Blättern",async({page})=>{
  await demo(page,"graphen");
  const node=letter=>btn(page,new RegExp("^"+letter+" · Grad"));
  await click(page,"Kreis und Insel");
  await expect(page.getByText(/Die Kantenzahl allein/)).toBeVisible();
  await expect(page.locator(".try-graph line.loop")).toHaveCount(3);
  await node("A").click();
  await node("C").click();
  await expect(page.getByText(/2 Komponenten.*keinen Kreis/)).toBeVisible();
  await node("C").click();
  await node("D").click();
  await expect(page.getByText("Das ist ein Baum.")).toBeVisible();
  await node("D").click();
  await expect(btn(page,"Blatt entfernen")).toBeDisabled();
  await node("D").click();
  await node("F").press("Space");
  await click(page,"Blatt entfernen");
  await expect(node("F")).toHaveCount(0);
  await expect(page.getByText("5 Knoten · 4 Kanten")).toBeVisible();
  await click(page,"Rückgängig");
  await expect(page.getByText("6 Knoten · 5 Kanten")).toBeVisible();
  await click(page,"Ohne Kanten");
  await expect(page.getByText(/6 Komponenten/)).toBeVisible();
});

test("PIN-Regeln erklären 432 oder 486 Möglichkeiten und blockieren verbotene Ziffern",async({page})=>{
  await demo(page,"zaehlen");
  const digits=page.getByRole("group",{name:"Ziffer einsetzen"});
  await expect(page.getByText("0702 · eine von 432 PINs")).toBeVisible();
  await click(page,"Ziffern vertauschen");
  await expect(page.getByText("0207 · eine von 432 PINs")).toBeVisible();
  await expect(btn(digits,"7")).toBeDisabled();
  await click(page,"72");
  await expect(page.getByText(/72 Belegungen/)).toBeVisible();
  await click(page,"Wiederholung erlaubt");
  await expect(page.getByText(/72 Belegungen/)).toHaveCount(0);
  await click(digits,"7");
  await click(page,"Nullen an Stelle 1 und 2");
  await expect(page.getByText("0077 · eine von 486 PINs")).toBeVisible();
  await expect(btn(page,"Ziffern vertauschen")).toBeDisabled();
  await click(page,"Verschiedene Ziffern");
  await expect(page.getByText("0078 · eine von 432 PINs")).toBeVisible();
});

test("Taktzeit folgt dem Maximum und der Befehlsmix verändert die Laufzeit",async({page})=>{
  await page.setViewportSize({width:320,height:700});
  await demo(page,"takt");
  await page.evaluate(()=>{ document.documentElement.dataset.size="large"; });
  await click(page,"Decode um 20 ps verkürzen");
  await expect(page.getByText("Multicycle · 820 µs")).toBeVisible();
  await click(page,"Memory um 20 ps verkürzen");
  await expect(page.getByText(/Execute und Memory liegen gleichauf/)).toBeVisible();
  await click(page,"Nur Loads");
  await expect(page.getByText("Beide sind gleich schnell.")).toBeVisible();
  await click(page,"Memory um 20 ps verlängern");
  await expect(page.getByText("Multicycle braucht 100 µs mehr.")).toBeVisible();
  await click(page,"Heftwerte wiederherstellen");
  await expect(page.getByText("Multicycle braucht 80 µs weniger.")).toBeVisible();
  await fits(page);
});

test("RISC-V veranschaulicht Laden, Zurückgehen und den Sprung über das leere Array",async({page})=>{
  await demo(page,"speicher");
  for(let i=0;i<3;i++)await click(page,"Nächster Schritt ›");
  await expect(step(page)).toContainText("lw t1, 0(a0)");
  await click(page,"‹ Schritt zurück");
  await expect(step(page)).toContainText("beq a1, zero, done");
  await click(page,"Zum Ergebnis");
  await expect(step(page)).toContainText("Die Funktion gibt 9 zurück.");
  await click(page,"Leeres Array");
  await expect(step(page)).toContainText("Schritt 1 von 5");
  await click(page,"Zum Ergebnis");
  await expect(step(page)).toContainText("0 Lesezugriffe");
  await click(page,"Zum Anfang");
  await expect(btn(page,"‹ Schritt zurück")).toBeDisabled();
});

test("Java erkennt den ersten Treffer und unterscheidet den Rückweg vom Ende einer Suche",async({page})=>{
  await demo(page,"listen");
  await click(page,"Zum Ergebnis");
  await expect(page.getByText(/Rückgabe 2/)).toBeVisible();
  await click(page,"Zu frühes return");
  await click(page,"Zum Ergebnis");
  await expect(page.getByText(/Treffer bei Index 2 wurde übersehen/)).toBeVisible();
  await click(page,"null");
  await click(page,"Zum Ergebnis");
  await expect(step(page)).toContainText("return 0");
  await click(page,"‹ Mitmachbeispiele");
  await click(page,/Rekursion auf dem Aufrufstapel/);
  await click(page,"Zum Ergebnis");
  await expect(step(page)).toContainText("Die Suche endet mit true.");
  await click(page,"Zu frühes return");
  await click(page,"Zum Ergebnis");
  await expect(page.getByText(/Der Weg A → C → D ging verloren/)).toBeVisible();
  await click(page,"Alle Nachbarn prüfen");
  await click(page,"E");
  await click(page,"Zum Ergebnis");
  await expect(step(page)).toContainText("Die Suche endet mit false.");
  expect((await stored(page)).topics).toHaveLength(0);
});
