import { test, expect } from "@playwright/test";
import { guard, start, stored, nav } from "./helpers.js";
guard(test);
const hero=page=>page.getByRole("region",{name:"Als Nächstes"});
const button=(root,name)=>root.getByRole("button",{name,exact:typeof name==="string"});
const timer=page=>page.evaluate(()=>JSON.parse(localStorage.getItem("studyos-timer-v1")));
const scheduled=day=>({blocks:[
  {id:"b",title:"Bijektionen und Mächtigkeit · Aufgaben und Selbsttest",moduleId:"ds",date:day(0),start:"09:00",end:"10:00"},
  {id:"c",title:"Vollständige Induktion",moduleId:"ds",date:day(0),start:"11:00",end:"12:00"},
]});

test("Zehn Minuten zählen nach Neuladen und der Rest bleibt offen",async ({page})=>{
  await page.clock.install({time:new Date("2027-01-11T09:00:00+01:00")});
  await start(page,scheduled);
  await button(hero(page),"10 min anfangen").click();
  await expect(page.getByRole("combobox",{name:"Fokusdauer"})).toHaveAttribute("data-value","10");
  await expect(page.locator(".study-focus")).toContainText("Der Block bleibt offen");
  await expect(page.locator(".study-focus")).toContainText("Teilmengen");
  await expect(page.getByText(/∅ → 00/)).toBeHidden();
  await page.getByText("Lösung anzeigen",{exact:true}).click();
  await expect(page.getByText(/∅ → 00/)).toBeVisible();
  await expect.poll(async()=>(await timer(page)).running).toBe(true);
  await page.reload();
  await expect(page.locator(".study-focus")).toContainText("Bijektionen");
  await page.clock.fastForward(601000);
  const note=page.getByRole("dialog",{name:"Fokusphase geschafft"});
  await expect(note).toContainText("Noch 50 min");
  await button(note,/Zum Lernblock/).click();
  await expect(page.locator(".study-row").first()).toContainText("10 min gelernt · 50 min übrig");
  await expect.poll(async()=>(await stored(page)).logs.length).toBe(1);
  expect((await stored(page)).blocks[0].done).toBeFalsy();
  await button(page.locator(".study-row").first(),"Weiterlernen").click();
  await expect.poll(async()=>(await timer(page)).length).toBe(50);
  await page.clock.fastForward(3001000);
  await expect.poll(async()=>(await stored(page)).blocks[0].done).toBe(true);
  expect((await stored(page)).logs.map(l=>l.minutes).sort((a,b)=>a-b)).toEqual([10,50]);
});

test("Bei spätem Start passt der Vorschlag bis zum nächsten Block und ersetzt keine Pause",async({page})=>{
  await page.clock.install({time:new Date("2027-01-11T09:59:30+01:00")});
  await page.setViewportSize({width:320,height:760});
  await start(page,scheduled);
  await expect(hero(page)).toContainText("Bijektionen");
  await page.clock.fastForward(41*60000);
  await expect(hero(page)).toContainText("Vollständige Induktion");
  await button(page,"Was jetzt?").click();
  const dlg=page.getByRole("dialog",{name:"Was jetzt?"});
  await dlg.getByRole("radio",{name:"60 min"}).click();
  await expect(dlg.getByRole("region",{name:"Vorschlag"})).toContainText("Offen von 09:00");
  await expect(button(dlg,"20 Minuten starten")).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await dlg.getByRole("radio",{name:"10 min"}).click();
  await button(dlg,"10 Minuten starten").click();
  await page.evaluate(()=>localStorage.setItem("studyos-groesse","large"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-size","large");
  await expect(button(page,"Pausieren")).toBeInViewport();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await button(page,"Pausieren").click();
  await expect.poll(async()=>(await timer(page)).running).toBe(false);
  const paused=await timer(page);
  await nav(page,"Heute").click();
  await button(hero(page),"Timer anzeigen").click();
  expect((await timer(page)).runId).toBe(paused.runId);
  expect((await timer(page)).running).toBe(false);
});

test("Videotermine führen zum Kurs und zum weitesten Stand der parallelen Räume",async({page})=>{
  await page.clock.setFixedTime(new Date("2027-01-11T09:00:00+01:00"));
  await start(page,day=>{
    const s={type:"Vorlesung",moduleId:"ds",date:day(-1),start:"08:00",end:"09:30"};
    return {modules:[{id:"ds",name:"Diskrete Strukturen",liveUrl:"https://example.org/kurs"}],
      sessions:[{...s,id:"a"},{...s,id:"b",watchedTo:"47:12"}],
      blocks:[{id:"v",moduleId:"ds",date:day(0),start:"09:00",end:"10:00",title:"Aufzeichnung",videoKey:["ds",day(-1),"08:00","09:30"].join("|")}]};
  });
  await expect(hero(page).getByRole("link",{name:/Aufzeichnung/})).toHaveAttribute("href","https://example.org/kurs");
  await button(hero(page),"Stand · 47:12").click();
  await expect(page.locator("#f-watchedTo")).toHaveValue("47:12");
});

test("Alte Videotermine bleiben im Verlauf und führen zur neuen Woche",async({page})=>{
  await page.clock.setFixedTime(new Date("2027-01-12T10:00:00+01:00"));
  await start(page,day=>{
    const b={id:"plan-"+day(-1)+"-0900",title:"Aufzeichnung zum Nachholen",date:day(-1),
      start:"09:00",end:"10:00",moduleId:"ds",videoKey:["ds",day(-2),"08:00","09:30"].join("|")};
    b.planStamp=JSON.stringify([b.date,b.start,b.end,b.moduleId,b.title,b.kind,b.homeworkId,b.practiceId,b.videoKey,b.videoMinutes,b.reserve]);
    return {blocks:[b,{...b,id:"neu",date:day(6),title:"Neuer Videotermin"}]};
  });
  await page.evaluate(()=>{location.hash="lernplan";});
  const plan=page.locator(".study-week");
  await expect(button(plan,"Verpasst 0")).toBeVisible();
  await button(plan,"Alle 1").click();
  await expect(plan).toContainText("Aufzeichnung zum Nachholen");
  await button(plan,/Neu geplant/).click();
  await expect(plan.locator(".study-row")).toHaveCount(1);
  await expect(plan.locator(".study-edit")).toContainText("Neuer Videotermin");
  await expect(plan.locator(".study-edit")).toBeFocused();
  expect((await stored(page)).blocks.map(b=>b.id)).toEqual(["plan-2027-01-11-0900","neu"]);
});
