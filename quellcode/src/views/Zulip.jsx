import React, { useEffect, useState } from "react";
import { Card, ConfirmButton } from "../ui/primitives.jsx";
import { Select } from "../ui/select.jsx";
import { SUPABASE_URL } from "../lib/cloud-config.js";
import { DONE_HW } from "../lib/constants.js";
import { fmt, iso } from "../lib/util.js";
import { MAX_CHANNELS, ZULIP_HOST } from "../lib/zulipRules.js";
import { annotate, channelLink, deadlineOf, messageLink, readSnapshot, related, suggestModule, threads } from "../lib/zulip.js";
import { useZulipQuery } from "../app/useZulip.js";

const stamp = t => new Date(t).toLocaleString("de-DE",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});
const board = <a className="link-btn" href={ZULIP_HOST} target="_blank" rel="noopener noreferrer">TUM-Zulip ↗</a>;
const manage = db => db.goSettings("kalender","zulip");

export function ZulipSetup({db}) {
  const z = db.zulip, config = db.data.settings.zulip;
  const modules = db.data.modules.filter(m=>!m.archived);
  const [list,setList] = useState(null), [draft,setDraft] = useState({});
  const [error,setError] = useState(""), [busy,setBusy] = useState(false);
  const [filter,setFilter] = useState("");
  const load = async () => {
    setBusy(true); setError(""); setFilter("");
    try {
      const {channels} = await db.cloud.zulip({op:"channels"});
      const choices = {};
      for (const c of channels) {
        const saved = z.sources.find(s=>s.id === c.id);
        choices[c.id] = saved || {id:c.id, moduleId:z.active ? "" : suggestModule(c,modules),important:false};
      }
      setDraft(choices);
      setList(channels.sort((a,b)=>Number(!!choices[b.id].moduleId)-Number(!!choices[a.id].moduleId) || a.name.localeCompare(b.name,"de")));
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };
  const set = (id,patch) => setDraft(prev=>({...prev,[id]:{...prev[id],...patch}}));
  const selected = Object.values(draft).filter(s=>s.moduleId && modules.some(m=>m.id===s.moduleId));
  const save = () => {
    db.patchSettings({zulip:{owner:z.owner, sources:selected, people:z.people, since:z.active ? config.since : 0}});
    setList(null); setDraft({}); setError("");
    db.toast("Zulip-Kanäle zugeordnet.");
  };
  const disconnect = () => { db.patchSettings({zulip:null}); setList(null); setDraft({}); setError(""); db.toast("Zulip-Abruf deaktiviert."); };
  const project = SUPABASE_URL?.split("//")[1]?.split(".")[0];
  return <Card title="Zulip" action={board} className="z-stack">
    <p className="text-sm">Lies die Diskussionen in deinen Modulen. Wichtige ungelesene Themen erscheinen unter „Heute“. Dein Lesestatus in Zulip bleibt unverändert.</p>
    {!z.owner ? <button className="btn" onClick={()=>db.goSettings("cloud","cloud")}>Cloud-Sync öffnen</button> : <>
      {!list && <>
        {!!z.sources.length && <div className="study-actions">
          {[...new Set(z.sources.map(s=>s.moduleId))].map(mid=><button key={mid} className="btn" onClick={()=>db.openZulip({moduleId:mid})}>{db.mod(mid)?.name} →</button>)}
        </div>}
        <div className="study-actions">
          <button className="btn btn-primary" onClick={load} disabled={busy}>{busy ? "Verbinde …" : z.active ? "Kanäle ändern" : "Kanäle laden"}</button>
          {z.active && <ConfirmButton label="Abruf deaktivieren" confirmLabel="Zuordnung entfernen?" onConfirm={disconnect} />}
        </div>
      </>}
      {error && <p role="alert" className="notice notice-warn">{error}</p>}
      {list && <>
        <p className="study-caption">{list.length ? "Prüfe die Zuordnung vor dem Speichern. Ein Stern stuft den gesamten Kanal als wichtig ein." : "Dieser Zugang hat noch keine Kanäle abonniert."}</p>
        {list.length>6 && <input className="field" type="search" aria-label="Kanäle filtern" placeholder="Kanal suchen" value={filter} onChange={e=>setFilter(e.target.value)} />}
        {list.filter(c=>c.name.toLowerCase().includes(filter.trim().toLowerCase())).map(c=><div key={c.id} className="z-source">
          <b>#{c.name}</b>
          <Select aria-label={"Modul für "+c.name} className="field text-sm" value={draft[c.id].moduleId} onChange={e=>set(c.id,{moduleId:e.target.value})}>
            <option value="">Auslassen</option>
            {modules.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
          </Select>
          <button className="btn" disabled={!draft[c.id].moduleId} aria-label={c.name+" priorisieren"} aria-pressed={draft[c.id].important} onClick={()=>set(c.id,{important:!draft[c.id].important})}>{draft[c.id].important ? "★" : "☆"}</button>
        </div>)}
        {z.sources.some(s=>!list.some(c=>c.id === s.id)) && <p className="notice notice-warn">Nicht mehr abonnierte Kanäle werden beim Speichern entfernt.</p>}
        <div className="study-actions">
          <button className="btn btn-primary" disabled={!selected.length || selected.length>MAX_CHANNELS} onClick={save}>Zuordnung speichern ({selected.length}/{MAX_CHANNELS})</button>
          <button className="btn" onClick={()=>setList(null)}>Abbrechen</button>
        </div>
      </>}
      {z.active && !list && <>
        {db.data.settings.push ? <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!config.since}
          onChange={e=>db.patchSettings({zulip:{...config,since:e.target.checked ? Math.ceil(Date.now()/1000) : 0}})} /> Push für neue wichtige Nachrichten</label>
          : <button className="link-btn" onClick={()=>db.goSettings("benachrichtigungen","push")}>Push-Erinnerungen einrichten</button>}
        <p className="study-caption">Bei aktiviertem Push erhält der Erinnerungsdienst die ausgewählten Kanal- und Personen-IDs. Benachrichtigungen zeigen nur die Anzahl.</p>
        {!!z.people.length && <button className="link-btn" onClick={()=>db.patchSettings({zulip:{...config,people:[]}})}>Priorisierte Personen zurücksetzen ({z.people.length})</button>}
      </>}
      <details className="z-help" open={!!error || undefined}><summary>Einrichtung für den privaten Zugriff</summary>
        <p>Die Supabase-Funktion „studyos“ ab Version 3.7 ruft ausschließlich abonnierte Kanäle ab. Wenn möglich, verwende einen zugelassenen Bot, der nur deine Kurskanäle abonniert hat. Die Lesemarkierungen gehören dann dem Bot.</p>
        <p>Falls nötig, aktualisiere die Funktion mit der Datei <a className="link-btn" href="./studyos-edge.ts" download="index.ts">index.ts</a> unter <a className="link-btn" href={"https://supabase.com/dashboard/project/"+project+"/functions"} target="_blank" rel="noopener noreferrer">Edge Functions ↗</a> für „studyos“.</p>
        <p>Hinterlege die drei Werte einmal direkt unter <a className="link-btn" href={"https://supabase.com/dashboard/project/"+project+"/functions/secrets"} target="_blank" rel="noopener noreferrer">Supabase Secrets ↗</a>.</p>
        <p><b>ZULIP_OWNER_ID</b><br/><code>{z.owner}</code></p>
        <p><b>ZULIP_EMAIL</b> · E-Mail des Zulip-Zugangs<br/><b>ZULIP_API_KEY</b> · zugehöriger API-Schlüssel</p>
        <p>Ein persönlicher Schlüssel hat weitreichende Rechte. Halte ihn geheim. Du findest ihn, falls freigeschaltet, in Zulip unter „Konto & Datenschutz“. Entferne die Secrets in Supabase, um den Zugriff vollständig zu beenden.</p>
      </details>
    </>}
    <p className="study-caption">Die App hält Nachrichten nur im Arbeitsspeicher. Gespeicherte Notizen und Aufgaben werden Teil deiner Studiendaten. Eine lokale Datei kannst du im Modul unter „Zulip“ öffnen.</p>
    {!z.active && !!modules.length && <div className="study-actions">{modules.filter(m=>m.status==="belegt").slice(0,5).map(m=>
      <button key={m.id} className="link-btn" onClick={()=>db.openZulip({moduleId:m.id})}>{m.name} →</button>)}</div>}
  </Card>;
}

function LocalCopy({db,mid,loaded}) {
  const [error,setError] = useState("");
  const load = async e => {
    const file = e.target.files?.[0];
    e.target.value="";
    if (!file) return;
    try {
      if (file.size>6*1024*1024) throw Error();
      const items=readSnapshot(JSON.parse(await file.text()),mid);
      db.zulip.importCopy(mid,items); setError(""); db.toast(items.length+" Nachrichten geöffnet.");
    } catch { setError("Bitte eine gültige JSON-Datei aus dem Zulip-Exporter wählen (max. 6 MB)."); }
  };
  return <details className="z-help"><summary>Lokale Nachrichtendatei öffnen</summary>
    <p>Ohne Supabase kannst du einen Kanal auf deinem Rechner mit Python 3 abrufen. Der Schlüssel bleibt auf deinem Gerät.</p>
    <p><a className="link-btn" download href="./studyos_zulip.py">studyos_zulip.py herunterladen</a></p>
    <p>Starte im Download-Ordner <code>python3 studyos_zulip.py</code> (Windows <code>py studyos_zulip.py</code>). Wähle den Kanal und öffne die erzeugte JSON-Datei hier. Sie enthält die Texte des gewählten Kanals. Bewahre sie geschützt auf.</p>
    <input type="file" aria-label="Lokale Zulip-Datei" accept=".json,application/json" onChange={load}/>
    <p>Pro Modul ersetzt der Import die bisherige Datei. Beim Neuladen wird die Anzeige geleert.</p>
    {loaded && <button className="btn" onClick={()=>db.zulip.importCopy(mid,[])}>Lokale Ansicht schließen</button>}
    {error && <p role="alert">{error}</p>}
  </details>;
}

function Message({db,m}) {
  const z = db.zulip, cfg = db.data.settings.zulip;
  const important = z.people.includes(m.senderId);
  const toggle = () => db.patchSettings({zulip:{...cfg,people:important ? z.people.filter(id=>id!==m.senderId) : [...z.people,m.senderId]}});
  const match = db.data.homework.filter(h=>!DONE_HW.has(h.status) && related(m,h));
  const deadline = deadlineOf(m);
  const existing = match.length === 1 ? match[0] : null;
  const title = m.topic || m.text.split("\n")[0].slice(0,100) || "Zulip";
  const draft = { moduleId:m.moduleId, title };
  const url = messageLink(m);
  const task = { ...draft, issued:iso(new Date(m.at*1000)), ...deadline, feedback:url };
  const update = existing && deadline && (deadline.due !== existing.due || deadline.dueTime && deadline.dueTime !== existing.dueTime);
  return <article className="z-post" id={"zulip-post-"+m.id} tabIndex={-1}>
    <div className="study-head"><b>{m.sender}</b><span>{stamp(m.at*1000)}{m.unread && " · ungelesen"}</span></div>
    {m.reason && <b className="z-reason">{m.reason}</b>}
    <div className="z-text">{m.text}</div>
    {deadline && <p className="study-caption">Mögliche Abgabe am {fmt(deadline.due)} {deadline.dueTime}{update && " · bisher "+fmt(existing.due)+" "+(existing.dueTime || "")}. Bitte vor dem Speichern prüfen.</p>}
    <div className="study-actions">
      {update && <button className="btn btn-primary" onClick={()=>db.openForm("homework",{...existing,due:deadline.due,dueTime:deadline.dueTime || existing.dueTime || ""})}>Frist prüfen</button>}
      {existing ? <button className="btn" onClick={()=>db.openForm("homework",existing)}>Zum Blatt</button>
        : <button className="btn" onClick={()=>db.openForm("homework",task,true)}>Als Aufgabe</button>}
      <button className="btn" onClick={()=>db.openForm("note",{...draft,text:m.text+"\n\n"+url},true)}>Als Notiz</button>
      <a className="link-btn" target="_blank" rel="noopener noreferrer" href={url}>In Zulip ↗</a>
      {m.senderId && !m.local && <button className="link-btn" aria-pressed={important} disabled={!important && z.people.length>=30} onClick={toggle}>{important ? "Priorität entfernen" : "Person priorisieren"}</button>}
    </div>
  </article>;
}

export function ZulipPanel({db,module:mod}) {
  const z = db.zulip;
  const [filter,setFilter] = useState("Alle"), [query,setQuery] = useState(""), [search,setSearch] = useState("");
  const [thread,setThread] = useState(null);
  const mid = mod.id, mine = z.messages.filter(m=>m.moduleId === mid);
  const ids = z.sources.filter(c=>c.moduleId === mid).map(c=>c.id);
  const live = !!ids.length;
  const open = m => setThread({id:m.id,topic:m.topic,channelId:m.channelId,channel:m.channel,local:!!m.local});
  useEffect(()=>{
    if (db.zulipTarget?.moduleId !== mid) return;
    const target = mine.find(m=>m.id===db.zulipTarget.id);
    if (target) open(target);
    db.setZulipTarget(null);
  },[db.zulipTarget,mid]);
  const detail = thread && (thread.local ? mine.some(m=>m.local && m.channelId===thread.channelId && m.topic===thread.topic) : ids.includes(thread.channelId)) ? thread : null;
  const targeted = !!detail || filter==="Ungelesen" || !!search;
  const opts = detail ? {topic:detail.topic} : {search,unread:filter==="Ungelesen"};
  const request = useZulipQuery(db.cloud,z.owner,targeted && live ? (detail ? [detail.channelId] : ids) : [],opts);
  const page = targeted && live ? request : z;
  let messages = targeted && live ? annotate(request.messages,z.sources,z.people) : mine;
  if (detail) messages = messages.filter(m=>m.channelId===detail.channelId && m.topic===detail.topic);
  else {
    if (!live && search) messages=messages.filter(m=>(m.topic+" "+m.text).toLowerCase().includes(search.toLowerCase()));
    if (filter==="Wichtig") messages=messages.filter(m=>m.reason);
    if (filter==="Ungelesen") messages=messages.filter(m=>m.unread);
  }
  const jumpId = detail && messages.some(m=>m.id===detail.id) ? detail.id : 0;
  useEffect(()=>{
    if (!jumpId) return;
    const post = document.getElementById("zulip-post-"+jumpId);
    if (!post) return;
    post.focus({preventScroll:true});
    post.scrollIntoView({block:"center",behavior:"instant"});
  },[jumpId]);
  const groups = threads(messages);
  const back = () => { setThread(null); window.scrollTo({top:0,behavior:"instant"}); };
  if (mod.archived) return <Card title="Zulip">Das Modul ist archiviert. {board}</Card>;
  return <div className="z-stack">
    <Card title="Zulip" action={<button className="link-btn" onClick={()=>manage(db)}>Kanäle zuordnen</button>} className="z-stack">
      {!live && !mine.length && <>
        <p>Verbinde die Kanäle für {mod.name}, um Themen und Antworten hier zu lesen.</p>
        <div className="study-actions"><button className="btn btn-primary" onClick={()=>manage(db)}>Zulip einrichten</button>{board}</div>
      </>}
      {!live && <LocalCopy db={db} mid={mid} loaded={!!mine.length} />}
      {(live || !!mine.length) && <>
        <div className="study-head">
          <span className="study-caption">{live ? ids.length+" "+(ids.length===1?"Kanal":"Kanäle")+(page.stamp ? " · Stand "+stamp(page.stamp) : "") : "Lokale Kopie · nur für diese Sitzung"}</span>
          {live && <button className="link-btn" onClick={page.refresh} disabled={page.loading}>Aktualisieren</button>}
        </div>
        {detail ? <>
          <div className="study-head"><button className="link-btn" onClick={back}>← Themen</button><a className="link-btn" target="_blank" rel="noopener noreferrer" href={channelLink(detail.channelId)}>#{detail.channel} ↗</a></div>
          <h3 className="row-title">{detail.topic || "Ohne Thema"}</h3>
        </> : <>
          <div className="study-pills" role="group" aria-label="Nachrichten filtern">
            {["Alle","Wichtig","Ungelesen"].map(name=><button key={name} aria-pressed={filter===name} onClick={()=>setFilter(name)}>{name}</button>)}
          </div>
          <form className="z-search" onSubmit={e=>{ e.preventDefault(); setSearch(query.trim()); }}>
            <input type="search" className="field" placeholder="z. B. Blatt 10" maxLength={100} value={query} aria-label="Zulip durchsuchen" onChange={e=>{ setQuery(e.target.value); if (!e.target.value) setSearch(""); }} />
            <button type="submit" className="btn">Suchen</button>
          </form>
          {!!search && <button className="link-btn" onClick={()=>{setSearch(""); setQuery("");}}>Suche nach „{search}“ aufheben ×</button>}
          {filter==="Wichtig" && <p className="study-caption">Treffer aus den geladenen Nachrichten nach Kanal, Person, Erwähnung, Stern und Stichwörtern.</p>}
        </>}
        {live && page.loading && <p role="status">Lade Nachrichten …</p>}
        {live && page.error && <p role="alert" className="notice notice-warn">{page.error}</p>}
        {live && page.missing.some(id=>ids.includes(id)) && <p className="notice notice-warn">Mindestens ein Kanal ist nicht mehr verfügbar. Bitte die Zuordnung prüfen.</p>}
        {!messages.length && (!live || (!page.loading && !page.error)) && <p className="study-caption">Keine passenden Nachrichten in dieser Auswahl.</p>}
        {!detail && groups.map(({key,latest:m,unread,reason})=>
          <button key={key} className="z-topic" onClick={()=>{open(m);window.scrollTo({top:0,behavior:"instant"});}}>
            <span className="study-head"><span>#{m.channel}</span><span>{stamp(m.at*1000)}</span></span>
            <b>{m.topic || "Ohne Thema"}</b>
            <span className="z-snippet">{m.sender} · {m.text}</span>
            {(reason || !!unread) && <span className="study-head"><span className="z-reason">{reason}</span>{!!unread && <b>{unread} ungelesen</b>}</span>}
          </button>)}
        {live && page.older && <button className="btn" onClick={page.older} disabled={page.loading}>Ältere Nachrichten laden</button>}
        {detail && [...messages].reverse().map(m=><Message key={m.id} db={db} m={m} />)}
        {detail && messages.length>2 && <button className="link-btn" onClick={back}>← Zurück zu den Themen</button>}
      </>}
    </Card>
  </div>;
}
