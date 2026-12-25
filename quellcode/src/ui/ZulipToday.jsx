import React from "react";
import { threads } from "../lib/zulip.js";
import { subjectOf } from "../lib/workbooks.js";

export function ZulipToday({db}) {
  const z = db.zulip;
  const items = threads(z.messages.filter(m=>m.reason && m.unread)).slice(0,3);
  if (!items.length && !z.error && !z.missing.length) return null;
  return <section className="surface mb-3 z-today" aria-label="Wichtige Zulip-Nachrichten">
    <div className="study-head"><h3 className="section-title">Zulip</h3>
      <button className="link-btn text-xs" onClick={()=>db.goSettings("kalender","zulip")}>Kanäle</button></div>
    {items.map(({latest:m,key})=>{
      const mod = db.mod(m.moduleId);
      return <button className="z-glimpse" key={key} style={{"--mod":mod?.color}} onClick={()=>db.openZulip(m)}>
        <b>{subjectOf(mod) || mod?.code || mod?.name}</b>
        <span className="truncate">{m.topic ? m.topic+" · "+m.reason : m.text}</span>
        <span>{new Date(m.at*1000).toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit"})}</span>
      </button>;
    })}
    {z.error && <p className="study-caption">Zulip konnte nicht aktualisiert werden. <button className="link-btn" onClick={z.refresh}>Erneut versuchen</button></p>}
    {!!z.missing.length && <p className="study-caption">Bitte die Kanalzuordnung prüfen.</p>}
  </section>;
}
