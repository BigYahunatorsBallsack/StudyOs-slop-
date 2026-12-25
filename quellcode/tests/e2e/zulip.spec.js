import { test, expect } from "@playwright/test";
import { start, nav, guard, openData, stored } from "./helpers.js";
import { choose } from "./select.js";

guard(test);

async function setup(page) {
  await page.addInitScript(()=>{
    localStorage.setItem("studyos-fake-user",JSON.stringify({id:"only",email:"sample@example.org"}));
    window.__studyosFakeCloud = async (op,uid,body)=>{
      if (op === "get") return null;
      if (op === "insert") return true;
      if (op !== "zulip") return null;
      const channels=[{id:7,name:"DS-Übung"},{id:8,name:"Feedback & Fragen"},{id:9,name:"Sonstiges"}];
      if (body.op==="channels") return {channels};
      const d = {channel:"DS-Übung",channelId:7,senderId:10,sender:"Lehrteam",at:1798100000,topic:"Blatt 10",unread:true};
      const rows = [
        {...d,id:103,text:"Abgabefrist verlängert bis 07.01.2027, 14:00 Uhr. <img src=x onerror=alert(1)>"},
        {...d,id:102,text:"Wer übernimmt b?",sender:"Anna",senderId:11,unread:false},
        {...d,id:101,text:"Antwort",topic:"Abbildungen",unread:false},
        {...d,id:100,text:"Ein Hinweis",topic:"Labor",channelId:8,channel:"Feedback & Fragen"},
        {...d,id:99,text:"Älterer Beitrag",topic:"Blatt 9"},
      ];
      if (body.search==="Fehler") return {error:"Verbindung unterbrochen"};
      const messages = rows.filter(m=>body.ids.includes(m.channelId) && (body.before ? m.id<100 : m.id>=100) &&
        (!body.unread || m.unread) && (body.topic===undefined || m.topic===body.topic) &&
        (!body.search || (m.topic+m.text).includes(body.search)));
      return {messages,missing:[],before:body.before || body.topic!==undefined ? {} : {7:101}};
    };
  });
  await start(page,()=>({homework:[{id:"h10",moduleId:"ds",title:"Übungsblatt 10",due:"2027-01-05",status:"ausgegeben",feedKey:"course-10",feedback:"Notiz bleibt"}]}));
  await openData(page,"Cloud & Sync");
  await page.getByLabel("Sync-Passphrase",{exact:true}).fill("only-a-test");
  await page.getByLabel("Sync-Passphrase wiederholen").fill("only-a-test");
  await page.getByRole("button",{name:"Festlegen und hochladen"}).click();
  await expect(page.getByText(/Letzter Abgleich/).first()).toBeVisible();
  await page.goto("./#zulip");
  await page.getByRole("button",{name:"Kanäle laden"}).click();
  await expect(page.getByRole("combobox",{name:"Modul für DS-Übung"})).toContainText("Diskrete Strukturen");
  await choose(page.getByRole("combobox",{name:"Modul für Feedback & Fragen"}),"ds");
  await page.getByRole("button",{name:/Zuordnung speichern \(2/}).click();
  await nav(page,"Heute").click();
  await expect(page.locator(".z-glimpse")).toHaveCount(1);
}

async function moduleTab(page) {
  await nav(page,"Module").click();
  await page.getByRole("button",{name:/Diskrete Strukturen/}).first().click();
  await page.getByRole("tab",{name:"Zulip"}).click();
}

test("Zulip → Heute, Diskussion, Fristvorschlag am Abo, Abmeldung",async ({page})=>{
  await setup(page);
  await page.locator(".z-glimpse").click();
  await expect(page.locator(".z-post")).toHaveCount(2);
  await expect(page.locator(".z-post img")).toHaveCount(0);
  await expect(page.locator(".z-post").last()).toContainText("<img");
  expect(JSON.stringify(await stored(page))).not.toContain("Abgabefrist verlängert");
  await page.getByRole("button",{name:"Frist prüfen"}).click();
  const dialog=page.getByRole("dialog");
  await expect(dialog.locator('input[type=date]').last()).toHaveValue("2027-01-07");
  await expect(dialog.locator('input[type=time]')).toHaveValue("14:00");
  expect((await stored(page)).homework[0].due).toBe("2027-01-05");
  await dialog.getByRole("button",{name:"Speichern"}).click();
  await expect.poll(async()=> (await stored(page)).homework[0]).toMatchObject({due:"2027-01-07",locked:["due"],feedback:"Notiz bleibt"});
  await page.getByRole("tab",{name:/Hausaufgaben/}).click();
  await page.getByRole("button",{name:"Diskussion in Zulip"}).click();
  await expect(page.locator(".z-post")).toHaveCount(2);
  await openData(page,"Cloud & Sync");
  await page.getByRole("button",{name:"Abmelden",exact:true}).click();
  await page.getByRole("button",{name:"Auf diesem Gerät abmelden?"}).click();
  await expect(page.getByRole("button",{name:"Code senden"})).toBeVisible();
  await nav(page,"Heute").click();
  await expect(page.locator(".z-glimpse")).toHaveCount(0);
  await moduleTab(page);
  await expect(page.getByRole("button",{name:"Zulip einrichten"})).toBeVisible();
});

test("Zulip filtern, suchen, nachladen, Person priorisieren und Notiz anlegen",async({page})=>{
  await setup(page);
  await moduleTab(page);
  await expect(page.locator(".z-topic")).toHaveCount(3);
  await page.getByRole("button",{name:"Ältere Nachrichten laden"}).click();
  await expect(page.locator(".z-topic")).toHaveCount(4);
  await page.getByRole("button",{name:"Wichtig",exact:true}).click();
  await expect(page.locator(".z-topic")).toHaveCount(1);
  await page.getByRole("button",{name:"Ungelesen",exact:true}).click();
  await expect(page.locator(".z-topic")).toHaveCount(2);
  const input = page.getByLabel("Zulip durchsuchen");
  await input.fill("Fehler"); await input.press("Enter");
  await expect(page.getByText("Verbindung unterbrochen")).toBeVisible();
  await input.fill("Labor"); await input.press("Enter");
  await expect(page.locator(".z-topic")).toHaveCount(1);
  await page.locator(".z-topic").click();
  await page.getByRole("button",{name:"Person priorisieren"}).click();
  await expect(page.locator(".z-post")).toContainText("Priorisierte Person");
  await page.getByRole("button",{name:"Als Notiz"}).click();
  await page.getByRole("dialog").getByRole("button",{name:"Speichern"}).click();
  await expect.poll(async()=> (await stored(page)).notes[0]?.text).toContain("/channel/8/near/100");
});

test("Lokale Zulip-Kopie ist flüchtig, funktioniert offline, erzeugt nur auf Wunsch Aufgaben",async({page})=>{
  await start(page);
  await moduleTab(page);
  await page.locator(".z-help summary").click();
  const file=page.getByLabel("Lokale Zulip-Datei");
  await file.setInputFiles({name:"test.json",mimeType:"application/json",buffer:Buffer.from("{}")});
  await expect(page.getByText(/gültige JSON-Datei/)).toBeVisible();
  await page.context().setOffline(true);
  const snapshot = {format:"studyos-zulip-1",channelId:19,channel:"DS",messages:[
    {id:1234,sender:"Team",topic:"Blatt 11",text:"Abgabe bis 21.01.2027 um 9:15",at:1798100000,unread:true}]};
  await file.setInputFiles({name:"test.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(snapshot))});
  await page.locator(".z-topic").click();
  await page.getByRole("button",{name:"Als Aufgabe"}).click();
  await page.getByRole("dialog").getByRole("button",{name:"Speichern"}).click();
  await expect.poll(async()=> (await stored(page)).homework[0]).toMatchObject({title:"Blatt 11",moduleId:"ds",due:"2027-01-21",dueTime:"09:15"});
  expect(JSON.stringify(await stored(page))).not.toContain("Abgabe bis 21.");
  await page.context().setOffline(false);
  await page.reload();
  await expect(page.getByRole("button",{name:"Zulip einrichten"})).toBeVisible();
  await expect(page.locator(".z-post")).toHaveCount(0);
});
