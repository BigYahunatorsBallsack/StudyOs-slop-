import { test, expect } from "@playwright/test";
import { guard, start, stored, nav } from "./helpers.js";
guard(test);

async function setup(page) {
  await page.clock.setFixedTime(new Date("2026-12-23T12:20:00+01:00"));
  await start(page, day => ({
    settings:{ defaultsRev:2, studyWindows:Array(7).fill("09:00-17:00") },
    blocks:[
      {id:"a", moduleId:"ds", title:"Vollständige Induktion · Aufgaben und Selbsttest", date:day(0),start:"09:00",end:"09:45"},
      {id:"b", moduleId:"ds", title:"Beweise", date:day(0),start:"13:00",end:"14:00"},
      {id:"c", moduleId:"ds", title:"Reserve · Karten", reserve:true, date:day(0),start:"15:30",end:"16:00"},
      {id:"d", moduleId:"ds", title:"Relationen", date:day(1),start:"11:00",end:"12:00"},
    ],
  }));
  await nav(page,"Heute").click();
}

test("Heute führt in die Lernwoche, Nachholen ändert erst beim Speichern den vorhandenen Block", async ({page}) => {
  await setup(page);
  await page.getByRole("button",{name:/Heute · 1 h 45 min offen/}).click();
  await expect(page.getByRole("tab",{name:"Lernplan",exact:true})).toHaveAttribute("aria-selected","true");
  await expect(page.locator(".study-row")).toHaveCount(3);
  await page.getByRole("button",{name:/^Mi 105 Minuten · 23\.12\./}).click();
  await expect(page.locator(".study-row")).toHaveCount(2);
  await page.getByRole("button",{name:"Verpasst 1"}).click();
  const late = page.getByRole("button",{name:"Nachholen",exact:true});
  await late.click();
  const slot = page.getByRole("button",{name:/14:15–15:00/});
  await slot.click();
  await expect(page.locator("#f-start")).toHaveValue("14:15");
  await page.getByRole("button",{name:"Abbrechen",exact:true}).click();
  expect((await stored(page)).blocks.find(b => b.id === "a").start).toBe("09:00");
  await late.click();
  await slot.click();
  await page.getByRole("button",{name:"Speichern",exact:true}).click();
  await expect.poll(async () => (await stored(page)).blocks.find(b => b.id === "a").start).toBe("14:15");
  expect((await stored(page)).blocks).toHaveLength(4);
  await expect(page.locator(".study-row")).toHaveCount(0);
  await page.getByRole("button",{name:"Offen 2"}).click();
  await page.getByRole("button",{name:"Beweise erledigt"}).click();
  await expect(page.locator(".study-row")).toHaveCount(1);
  await page.getByRole("button",{name:"Lernhefte",exact:true}).click();
  await expect(page.getByRole("button",{name:"4 · Aufgaben"})).toHaveAttribute("aria-current","step");
});

test("Suchtreffer springen zu einem Theorieteil und zur richtigen Java-Aufgabe", async ({page}) => {
  await setup(page);
  const search = async q => {
    await page.getByRole("button",{name:"Suchen (Strg + K)"}).click();
    await page.getByLabel("Suchbegriff").fill(q);
  };
  await search("Eine Tabellenzeile in Hardware");
  await page.getByRole("option",{name:/Eine Tabellenzeile in Hardware/}).click();
  await expect(page.getByText("Eine Tabellenzeile in Hardware übersetzen",{exact:true})).toBeVisible();
  await search("Message Route");
  await page.getByRole("option",{name:/Message Route/}).click();
  await expect(page.getByRole("heading",{name:"Message Route"})).toBeVisible();
  await page.getByRole("button",{name:"Alle Aufgaben anzeigen"}).click();
  await page.getByLabel("Alle 22 Aufgaben durchsuchen").fill("Fence Painting");
  await page.getByRole("checkbox",{name:"Fence Painting Vorübung erledigt"}).check();
  await page.getByRole("button",{name:"Vorübung geschafft, Original offen"}).click();
  // The completed task disappears immediately from this filter.
  await page.getByRole("checkbox",{name:"Fence Painting gelöst"}).click();
  await expect(page.getByText(/0 Treffer in allen Gruppen/)).toBeVisible();
  await page.getByRole("button",{name:"Zurücksetzen",exact:true}).click();
  await page.getByRole("button",{name:/^Einstieg ·/}).click();
  await expect(page.getByRole("checkbox",{name:"Fence Painting gelöst"})).toBeChecked();
});

test("Lernplan funktioniert auch bei 320 Pixeln und ohne Einträge in der Folgewoche", async ({page}) => {
  await setup(page);
  await page.setViewportSize({width:320,height:710});
  await nav(page,"Woche").click();
  await page.getByRole("tab",{name:"Lernplan",exact:true}).click();
  await page.getByRole("button",{name:"Reserve 1"}).click();
  await expect(page.locator(".study-row")).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("button",{name:"Nächste Woche"}).click();
  await expect(page.getByText(/Diese Woche ist noch kein Lernblock geplant/)).toBeVisible();
});
