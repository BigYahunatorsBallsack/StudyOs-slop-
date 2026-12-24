import { test, expect } from "@playwright/test";
import { start, nav, guard, stored } from "./helpers.js";
guard(test);
const btn=(page,name)=>page.getByRole("button",{name,exact:typeof name==="string"});
const click=(page,name)=>btn(page,name).click();

async function calendar(page) {
  await page.clock.setFixedTime(new Date("2027-01-11T08:00:00+01:00"));
  await start(page,day=>({
    modules:[{id:"d",name:"Diskrete Strukturen"},{id:"e",name:"Rechnerarchitektur"},{id:"j",code:"EIDIP",name:"Programmieren"}],
    blocks:[
      {id:"x",moduleId:"d",title:"Vollständige Induktion · Aufgaben und Selbsttest",date:day(7),start:"09:00",end:"10:00"},
      {id:"q",moduleId:"d",title:"DS-Probeklausur",date:day(7),start:"11:00",end:"12:00"},
      {id:"y",moduleId:"e",title:"Vom Bitstrom zum Steuerwerk",date:day(0),start:"09:00",end:"10:00"},
      {id:"j",moduleId:"j",title:"Java-Training · 04 Sum of Two Values",date:day(0),start:"11:00",end:"12:00"},
    ]
  }));
  await nav(page,"Woche").click();
}
const plan=page=>page.getByRole("tab",{name:"Lernplan",exact:true}).click();
async function fits(page) {
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
}

test("Direktlink zeigt genau den gewählten Tag, auch bei offener Wochenansicht",async({page})=>{
  await calendar(page);
  await page.goto("./#lernplan=2027-01-18");
  await expect(btn(page,/Direkt üben · Vollständige Induktion/)).toBeVisible();
  await expect(page.locator(".study-row")).toHaveCount(2);
  await page.goto("./#lernplan=2027-01-11");
  await expect(btn(page,/Direkt üben · Vom Bitstrom/)).toBeVisible();
  await expect(btn(page,/Direkt üben · Vollständige Induktion/)).toHaveCount(0);
  await page.goto("./#lernplan=2027-02-31");
  await expect(page.getByText("Ungültiges Datum. Hier ist die aktuelle Lernwoche.")).toBeVisible();
  await expect(page.locator(".study-row")).toHaveCount(2);
  expect((await stored(page)).blocks).toHaveLength(4);
});

test("Kalender öffnet den Beweis, behält Zwischenstand und kehrt zum richtigen Block zurück",async({page})=>{
  await page.setViewportSize({width:360,height:800});
  await calendar(page);
  await click(page,"Nächste Woche");
  await click(page,/Lernblock Vollständige Induktion/);
  await click(page,/Direkt üben · Vollständige Induktion/);
  await expect(page.getByText("Ungerade Zahlen",{exact:true})).toBeVisible();
  await click(page,/S\(1\) = 2/);
  await click(page,/S\(1\) = 1/);
  await click(page,"Zur Theorie");
  await expect(btn(page,"2 · Theorie")).toHaveAttribute("aria-current","step");
  await click(page,"Zurück zur Übung");
  await expect(page.getByText("2 / 4 · Annahme")).toBeVisible();
  for(const s of [/beliebiges, festes/,/S\(k\) \+ 2k \+ 1/,/Mit der Annahme folgt/]) await click(page,s);
  const a=Number((await page.getByText(/Welcher Summand/).innerText()).match(/\d+/)[0]);
  await page.getByLabel("Deine Zahl").fill(String(2*a+1));
  await page.getByLabel(/Eigene Begründung/).fill("Mein eigener Beweisschritt");
  await page.reload();
  await expect(page.getByLabel("Deine Zahl")).toHaveValue(String(2*a+1));
  await expect(page.getByLabel(/Eigene Begründung/)).toHaveValue("Mein eigener Beweisschritt");
  await click(page,"Antwort prüfen");
  await expect(page.getByText(/Richtig mit Hilfe/)).toBeVisible();
  const data=await stored(page);
  expect(data.blocks.every(b=>!b.done)).toBe(true);
  expect(JSON.stringify(data)).not.toContain("Mein eigener Beweisschritt");
  await click(page,"Lernblock als erledigt markieren");
  await click(page,"Zum Lernplan");
  await expect(btn(page,"Vollständige Induktion · Aufgaben und Selbsttest erledigt")).toHaveAttribute("aria-pressed","true");
  await expect(page.getByText(/Montag · 18.01./)).toBeVisible();
  await expect.poll(async()=>(await stored(page)).blocks.filter(b=>b.done).map(b=>b.id)).toEqual(["x"]);
  await fits(page);
});

test("Aufgabenstellung und Hinweis bleiben offline erhalten und eine Prüfung startet nur explizit",async({page,context})=>{
  await calendar(page);
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await plan(page);
  await click(page,/Direkt üben · Vom Bitstrom/);
  const stream=await page.locator(".lab-variant pre").innerText();
  await click(page,"Hinweis");
  await page.getByLabel("Dein Ergebnis").fill("7");
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator(".lab-variant pre")).toHaveText(stream);
  await expect(page.getByLabel("Dein Ergebnis")).toHaveValue("7");
  await expect(btn(page,"Hinweis")).toBeDisabled();
  await click(page,"‹ Training");
  await click(page,/Weiterüben · Überlappende Bitmuster/);
  await expect(page.getByLabel("Dein Ergebnis")).toHaveValue("7");
  await nav(page,"Woche").click();
  await click(page,"Nächste Woche");
  await click(page,/Probeklausur öffnen · DS/);
  await expect(page.getByRole("timer")).toHaveCount(0);
  await expect(btn(page,"90 Minuten starten")).toBeVisible();
  await click(page,"45 Minuten starten");
  await page.getByLabel("Dein Entwurf").fill("Etappe eins");
  await click(page,"Zum Lernplan");
  await click(page,/Probeklausur öffnen · DS/);
  await expect(page.getByLabel("Dein Entwurf")).toHaveValue("Etappe eins");
  await fits(page);
});

test("Java-Vorübung gehört zum richtigen Original und verändert den Kalender nicht",async({page})=>{
  await page.setViewportSize({width:1280,height:840});
  await calendar(page);
  await plan(page);
  await click(page,/Java-Vorübung · Sum of Two Values/);
  await expect(page.getByText("Paare mit Zielsumme",{exact:true})).toBeVisible();
  await click(page,"Zur Originalaufgabe");
  await expect(page.getByRole("heading",{name:/Sum of Two Values/})).toBeVisible();
  await click(page,"Passende Java-Vorübung");
  await expect(page.getByText("Paare mit Zielsumme",{exact:true})).toBeVisible();
  await expect(btn(page,"Zum Lernplan")).toBeVisible();
  expect((await stored(page)).blocks.every(b=>!b.done)).toBe(true);
});
