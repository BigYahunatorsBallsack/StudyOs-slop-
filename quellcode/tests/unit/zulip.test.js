import { describe, it, expect, vi } from "vitest";
import { readZulip, zulipAlerts } from "../../src/server/zulip.js";
import { createHandler } from "../../src/server/handler.js";
import { priorityReason, sourcesFor, ZULIP_HOST } from "../../src/lib/zulipRules.js";
import { annotate, deadlineOf, readSnapshot, related, sheetId, suggestModule, threads } from "../../src/lib/zulip.js";
import { deadlinesFromData } from "../../src/lib/push.js";
import { emptyData } from "../../src/lib/data.js";
import { buildDeadlineIcs } from "../../src/server/calendar.js";

const env = {SUPABASE_URL:"https://project.example.org",SUPABASE_SERVICE_ROLE_KEY:"test",
  ZULIP_OWNER_ID:"u1",ZULIP_EMAIL:"a@example.org",ZULIP_API_KEY:"fake-key"};
const example = {id:123,stream_id:7,type:"stream",content_type:"text/x-markdown",content:"Abgabefrist verlängert",
  subject:"Blatt 6",sender_id:33,sender_full_name:"Beispiel",timestamp:1798142400,flags:["starred"],sender_email:"ignore@invalid"};
const upstream = vi.fn(async url=>{
  if (url.startsWith(env.SUPABASE_URL)) return Response.json({id:"u1"});
  if (url.includes("subscriptions")) return Response.json({result:"success",subscriptions:[
    {stream_id:7,name:"DS-Übung",subscribers:[54]}, {stream_id:8,name:"Alt",is_archived:true}]});
  return Response.json({result:"success",messages:[example,{...example,id:121,type:"private"},{...example,id:122,stream_id:8},
    {...example,id:120,content_type:"text/html"}, {...example,id:124,flags:["read"]}]});
});

describe("Zulip-Zugang",()=>{
  it("verlangt eine gültige Anmeldung", async()=>{
    const fetchImpl = vi.fn();
    const res = await createHandler({env,fetchImpl})(new Request("https://test/?action=zulip",{method:"POST"}));
    expect(res.status).toBe(401); expect(fetchImpl).not.toHaveBeenCalled();
  });
  it("sperrt andere Konten und unkonfigurierte Projekte vor der ersten Zulip-Anfrage",async()=>{
    const fn=vi.fn();
    expect((await readZulip("u2",{op:"channels"},env,fn)).status).toBe(403);
    expect((await readZulip("u1",{op:"channels"},{},fn)).status).toBe(503);
    expect(fn).not.toHaveBeenCalled();
  });
  it("liefert nur Namen und Kennungen der eigenen aktiven Kanäle",async()=>{
    const res=await createHandler({env,fetchImpl:upstream})(new Request("https://test/?action=zulip",
      {method:"POST",headers:{authorization:"Bearer login"},body:JSON.stringify({op:"channels"})}));
    expect(res.headers.get("cache-control")).toContain("no-store");
    expect(await res.json()).toEqual({channels:[{id:7,name:"DS-Übung"}]});
  });
  it.each([[],[-1],[1.23],["7"],[7,7],Array.from({length:13},(_,i)=>i+1)])("weist ungültige Auswahl %j zurück",async ids=>{
    expect((await readZulip("u1",{op:"messages",ids},env,upstream)).status).toBe(400);
  });
  it("blockiert unbekannte Kanäle sowie fremde Operatoren und schließt private Inhalte aus",async()=>{
    upstream.mockClear();
    const body={op:"messages",ids:[7,9],url:"https://invalid.example",search:"Blatt",unread:true,narrow:[{operator:"dm"}]};
    const r=await readZulip("u1",body,env,upstream);
    expect(r.data.missing).toEqual([9]);
    expect(r.data.messages.map(m=>m.id)).toEqual([124,123]);
    expect(r.data.before).toEqual({7:123});
    expect(r.data.messages[1]).toMatchObject({starred:true,unread:true,channel:"DS-Übung"});
    expect(JSON.stringify(r)).not.toMatch(/fake-key|ignore@invalid|subscribers/);
    const [url,opts]=upstream.mock.calls[1];
    expect(new URL(url).origin).toBe(ZULIP_HOST);
    expect(opts).toMatchObject({method:"GET",redirect:"error"});
    expect(JSON.parse(new URL(url).searchParams.get("narrow"))).toEqual([
      {operator:"channel",operand:7},{operator:"is",operand:"unread"},{operator:"search",operand:"Blatt"}]);
    expect(upstream).toHaveBeenCalledTimes(2);
    expect((await readZulip("u1",{op:"messages",ids:[8]},env,upstream)).status).toBe(403);
  });
  it("blättert ohne Anker-Dublette und übergibt das Thema unverändert",async()=>{
    const r=await readZulip("u1",{op:"messages",ids:[7],topic:"Blatt 6",before:{7:124}},env,upstream);
    expect(r.data.messages.map(m=>m.id)).toEqual([123]);
    const q=new URL(upstream.mock.calls.at(-1)[0]).searchParams;
    expect(q.get("anchor")).toBe("124");
    expect(q.get("include_anchor")).toBe("false");
    expect(q.get("apply_markdown")).toBe("false");
    expect(JSON.parse(q.get("narrow"))[1]).toEqual({operator:"topic",operand:"Blatt 6"});
  });
  it("begrenzt Fehlerantworten ohne Zugangsdaten weiterzureichen",async()=>{
    for (const status of [401,403,429,500]) {
      const r=await readZulip("u1",{op:"channels"},env,async()=>new Response("fake-key",{status}));
      expect(r.error).not.toContain("fake-key");
      expect(r.status).toBe(status===429 ? 429 : status===500 ? 502 : 403);
    }
    const r=await readZulip("u1",{op:"channels"},env,async()=>{throw Error("fake-key");});
    expect(r.error).not.toContain("fake-key");
  });
});

describe("Zuordnung, Fristen und lokale Ansicht",()=>{
  const modules = [{id:"ds",code:"IN0015"},{id:"era",code:"IN0004"},{id:"ei",code:"CIT123001"}];
  it.each([["DS-Übungen","ds"],["ERA26-Orga","era"],["EIDI_allgemein","ei"],["Andere",""]])("%s wird zu %s",(name,want)=>{
    expect(suggestModule({name},modules)).toBe(want);
  });
  it("ordnet uneindeutige oder archivierte Module nicht automatisch zu",()=>{
    expect(suggestModule({name:"DS"},[...modules,{name:"DS",id:"alt"}])).toBe("");
    expect(sourcesFor({sources:[{id:7,moduleId:"ds"}]},[{id:"ds",archived:true}])).toEqual([]);
  });
  it("trennt Themen nach Kanal, behält den jüngsten Beitrag und zählt ungelesene",()=>{
    const rows=[{id:3,channelId:7,topic:"A",unread:true},{id:2,channelId:8,topic:"A"},{id:1,channelId:7,topic:"A",mentioned:true}];
    const g=threads(annotate(rows,[{id:7,moduleId:"ds"},{id:8,moduleId:"era"}],[]));
    expect(g).toHaveLength(2); expect(g[0]).toMatchObject({latest:{id:3},reason:"Erwähnung",unread:1});
  });
  it("erkennt nur eindeutige Fristen und kein ungültiges Kalenderdatum",()=>{
    const parse = text=>deadlineOf({topic:"Abgabe",text});
    expect(parse("bis 7.1.2027, 9:05 Uhr")).toEqual({due:"2027-01-07",dueTime:"09:05"});
    expect(parse("2027-01-07")).toEqual({due:"2027-01-07",dueTime:""});
    expect(parse("31.02.2027")).toBeNull();
    expect(parse("vom 1.1.2027 auf 2.1.2027")).toBeNull();
    expect(deadlineOf({topic:"Zeit",text:"Vorlesung 1.2.2027"})).toBeNull();
  });
  it("verwechselt Blatt 6 nicht mit 60, anderen Modulen oder Bonus-Aufgaben",()=>{
    const h={moduleId:"ds",title:"H06 – Relationen"};
    expect(related({moduleId:"ds",topic:"Übungsblatt 6"},h)).toBe(true);
    for(const topic of ["Blatt 60","B06","Blatt 6, Blatt 5"]) expect(related({moduleId:"ds",topic},h)).toBe(false);
    expect(related({moduleId:"era",topic:"Blatt 6"},h)).toBe(false);
    expect(sheetId("HA Nr. 6")).toBe("h6");
  });
  it("begrenzt lokale Dateien auf freigegebene Felder",()=>{
    const raw={format:"studyos-zulip-1",channelId:7,channel:"DS",messages:[{id:1,at:1,topic:"A",text:"B",sender:"C",link:"javascript:void()",token:"private"}]};
    expect(JSON.stringify(readSnapshot(raw,"ds"))).not.toMatch(/javascript|private/);
    expect(()=>readSnapshot({...raw,channelId:-1},"ds")).toThrow();
    expect(()=>readSnapshot({...raw,messages:[{}]},"ds")).toThrow();
  });
  it("erkennt Ankündigungen in Singular und Plural und priorisierte Personen",()=>{
    for (const channel of ["DS-Ankündigung","ERA-Ankündigungen","Announcements"]) expect(priorityReason({channel})).toBe("Ankündigung");
    expect(priorityReason({senderId:3},null,[3])).toBe("Priorisierte Person");
  });
});

describe("Zulip-Push",()=>{
  it("enthält keine Texte, kein Kanalabo im Fristenkalender und ist anfangs aus",()=>{
    const d=emptyData();
    d.modules=[{id:"ds",name:"Diskrete Strukturen"}];
    d.settings.push=true;
    d.settings.zulip={sources:[{id:7,moduleId:"ds",name:"privat",important:true}],people:[33]};
    const pref=()=>deadlinesFromData(d).find(x=>x.kind==="zulip");
    expect(pref()).toBeUndefined();
    d.settings.zulip.since=123;
    expect(pref()).toMatchObject({ids:[7],important:[7],people:[33]});
    expect(JSON.stringify(pref())).not.toContain("privat");
    expect(buildDeadlineIcs([pref()])).not.toContain("VEVENT");
  });
  it("benachrichtigt nur bei neuen ungelesenen Treffern, ohne Inhalt oder Dopplungen",async()=>{
    const row={user_id:"u1"}, pref={ids:[7],since:example.timestamp-1}, sent={}, now=new Date(example.timestamp*1000);
    const alerts=await zulipAlerts(row,pref,sent,now,env,upstream);
    expect(alerts).toHaveLength(1);
    expect(alerts[0].keys).toEqual(["zulip:123"]);
    expect(JSON.stringify(alerts)).not.toMatch(/Beispiel|Abgabefrist|Blatt/);
    expect(await zulipAlerts(row,pref,sent,now,env,upstream)).toEqual([]);
    expect(await zulipAlerts(row,pref,{"zulip:123":"ok"},now,env,upstream)).toEqual([]);
    expect(await zulipAlerts(row,{...pref,since:example.timestamp+1},{},now,env,upstream)).toEqual([]);
  });
});
