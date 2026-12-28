import { test, expect } from "@playwright/test";
import { start, guard, stored } from "./helpers.js";
guard(test);

const path="./#lernhefte=bijektionen/beispiel";
const field=(p,name)=>p.getByRole("textbox",{name,exact:true});
const button=(p,name)=>p.getByRole("button",{name,exact:typeof name==="string"});
const fits=async page=>expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);

test("Wort und Nummer bleiben beim Blockwechsel, Zurückrechnen und Umschalten synchron",async({page})=>{
  await start(page);
  await page.goto(path);
  const word=field(page,"Wort"), number=field(page,"Nummer");
  await expect(word).toHaveValue("aba");
  await expect(number).toHaveValue("9");
  await expect(page.getByText("010₂ = 0 + 2 + 0 = 2")).toBeVisible();
  await page.getByText("Wie wird aus 9 wieder aba?").click();
  await expect(page.getByText(/010 → aba/)).toBeVisible();
  await button(page,/^a 0 · 4 Stelle 1 wechseln/).click();
  await expect(number).toHaveValue("13");
  await button(page,"bab 101 Position 5 Nummer 12").click();
  await expect(word).toHaveValue("bab");
  await number.fill("6");
  await expect(word).toHaveValue("bb");
  await button(page,"Nächstes Wort").click();
  await expect(word).toHaveValue("aaa");
  await expect(number).toHaveValue("7");
  await expect(button(page,"aaa 000 Position 0 Nummer 7")).toHaveAttribute("aria-current","true");
  await number.fill("0");
  await expect(word).toHaveValue("ε");
  await expect(button(page,"Vorheriges Wort")).toBeDisabled();
  await word.fill("baab");
  await expect(number).toHaveValue("24");
  await expect(page.locator(".word-list > button")).toHaveCount(8);
  await fits(page);
  expect((await stored(page)).topics).toHaveLength(0);
});

test("Unterscheidet Auswahlbits von Wortnummern, prüft Eingaben und läuft auch offline",async({page,context})=>{
  await page.setViewportSize({width:320,height:698});
  await start(page);
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.reload();
  await page.goto(path);
  await button(page,"Teilmenge ↔ Bits").click();
  await expect(page.getByText("{a} ↔ 10",{exact:true})).toBeVisible();
  await button(page,"a 1 · dabei").click();
  await expect(page.getByText("∅ ↔ 00",{exact:true})).toBeVisible();
  await button(page,"a 0 · fehlt").click();
  await button(page,"10 als Wort ansehen →").click();
  await expect(field(page,"Wort")).toHaveValue("ba");
  await expect(field(page,"Nummer")).toHaveValue("5");
  await field(page,"Nummer").fill("511");
  await expect(page.getByRole("alert").filter({hasText:"von 0 bis 510"})).toBeVisible();
  await expect(page.locator(".word-sum")).toHaveCount(0);
  await field(page,"Nummer").fill("510");
  await expect(button(page,"Nächstes Wort")).toBeDisabled();
  await expect(field(page,"Wort")).toHaveValue("bbbbbbbb");
  await page.evaluate(()=>{ document.documentElement.dataset.size="large"; });
  await page.evaluate(()=>document.fonts.ready);
  const terms=page.locator(".word-sum b");
  await expect(terms).toHaveText(["255","255","510"]);
  expect(await terms.evaluateAll(nodes=>nodes.every(el=>el.clientHeight<=Math.ceil(parseFloat(getComputedStyle(el).lineHeight))
    && el.scrollWidth<=el.clientWidth+1))).toBe(true);
  await fits(page);
  await field(page,"Wort").fill("abc");
  await expect(page.getByText(/Gib bis zu 8 Zeichen/)).toBeVisible();
  await button(page,"Letzte Eingabe wiederherstellen").click();
  await expect(field(page,"Wort")).toHaveValue("bbbbbbbb");
});

test("Vom Heft zum Training mit gezielter Rückmeldung und lokalem Entwurf",async({page})=>{
  await start(page);
  await page.evaluate(()=>localStorage.setItem("studyos-training-v1:guest",JSON.stringify({
    pendingLab:{wordIndex:{seed:0,help:false}}
  })));
  await page.goto("./#lernhefte=bijektionen");
  await button(page,"3 · Beispiel").click();
  await button(page,"Wortnummern üben →").click();
  const question=page.getByText(/Welche Nummer hat das Wort/);
  const word=(await question.innerText()).match(/Wort ([ab]+)\?/)[1];
  const position=parseInt(word.replaceAll("a","0").replaceAll("b","1"),2);
  await field(page,"Dein Ergebnis").fill(String(position));
  await button(page,"Antwort prüfen").click();
  await expect(page.getByText(/Die kürzeren Wörter fehlen noch/)).toBeVisible();
  await button(page,"Neue Variante").click();
  const n=Number((await page.getByText(/Welches Wort hat die Nummer/).innerText()).match(/Nummer (\d+)/)[1]);
  const answer=(n+1).toString(2).slice(1).replaceAll("0","a").replaceAll("1","b");
  await field(page,"Dein Wort").fill("23");
  await button(page,"Antwort prüfen").click();
  await expect(page.getByText("Gib ein Wort nur aus a und b ein.")).toBeVisible();
  await field(page,"Dein Wort").fill(answer.toUpperCase());
  await page.reload();
  await expect(field(page,"Dein Wort")).toHaveValue(answer.toUpperCase());
  await button(page,"Antwort prüfen").click();
  await expect(page.getByText("Richtig! Ergebnis "+answer)).toBeVisible();
  await button(page,"Klausurreife ansehen").click();
  await expect(button(page,/DS · Wortnummern.*Selbst gelöst/)).toBeVisible();
  expect((await stored(page)).topics).toHaveLength(0);
});
