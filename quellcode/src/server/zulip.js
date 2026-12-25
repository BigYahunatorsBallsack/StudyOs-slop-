import { ZULIP_HOST, MAX_CHANNELS, cleanIds, priorityReason, validId } from "../lib/zulipRules.js";

const failure = (error, status = 400) => ({ error, status });
const unavailable = () => failure("Zulip ist gerade nicht erreichbar. Bitte später erneut versuchen.", 502);
const MAX_RESPONSE = 3 * 1024 * 1024;

/* Ein privater Zugang pro Installation, ausschließlich für den hinterlegten StudyOS-Nutzer.
   Die App kann weder Zieladresse, Pfad, Zugang noch beliebige Suchoperatoren vorgeben. */
async function request(env, fetchImpl, path, params) {
  const url = new URL("/api/v1/" + path, ZULIP_HOST);
  url.search = new URLSearchParams(params).toString();
  try {
    const auth = btoa(String.fromCharCode(...new TextEncoder().encode(env.ZULIP_EMAIL.trim() + ":" + env.ZULIP_API_KEY.trim())));
    const res = await fetchImpl(url.href, { method:"GET", redirect:"error", signal:AbortSignal.timeout(10000),
      headers:{ Accept:"application/json", Authorization:"Basic " + auth, "User-Agent":"StudyOS/3.7" } });
    if (res.status === 429) return failure("Zulip begrenzt gerade die Anfragen. Bitte in einigen Minuten erneut versuchen.", 429);
    if ([401,403].includes(res.status)) return failure("Zulip hat den Zugriff abgelehnt. Prüfe den API-Zugang und die Kanalrechte.", 403);
    if (!res.ok || !res.body) return unavailable();
    const reader = res.body.getReader(), decoder = new TextDecoder();
    let data = "", size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_RESPONSE) { await reader.cancel(); return failure("Die Antwort von Zulip ist zu groß.", 413); }
      data += decoder.decode(value, {stream:true});
    }
    const result = JSON.parse(data + decoder.decode());
    return result?.result === "success" ? {data:result} : unavailable();
  } catch { return unavailable(); }
}

function normalize(m, channel) {
  if (m?.type !== "stream" || m.stream_id !== channel.id || !validId(m.id) || !validId(m.timestamp) ||
      typeof m.content !== "string" || m.content_type === "text/html") return [];
  const flags = Array.isArray(m.flags) ? m.flags : [];
  return [{
    id:m.id, channelId:channel.id, channel:channel.name, topic:String(m.subject || "").slice(0,200),
    senderId:validId(m.sender_id) ? m.sender_id : null, sender:String(m.sender_full_name || "Unbekannt").slice(0,120),
    at:m.timestamp, text:m.content.length > 12000 ? m.content.slice(0,12000) + "… (weiter in Zulip)" : m.content,
    unread:Array.isArray(m.flags) && !flags.includes("read"), starred:flags.includes("starred"),
    mentioned:flags.includes("mentioned") || flags.includes("wildcard_mentioned"),
  }];
}

async function channelPage(env, fetchImpl, channel, body) {
  const before = body.before?.[channel.id];
  const narrow = [{ operator:"channel", operand:channel.id }];
  if (body.unread === true) narrow.push({operator:"is",operand:"unread"});
  if (typeof body.topic === "string") narrow.push({operator:"topic",operand:body.topic});
  if (body.search) narrow.push({operator:"search",operand:body.search});
  const pageSize = body.ids.length === 1 ? 40 : 20;
  const r = await request(env, fetchImpl, "messages", {
    anchor:before || "newest", include_anchor:before ? "false" : "true", num_before:String(pageSize), num_after:"0",
    apply_markdown:"false", allow_empty_topic_name:"true", narrow:JSON.stringify(narrow),
  });
  if (r.error) return r;
  if (!Array.isArray(r.data.messages)) return unavailable();
  const messages = r.data.messages.flatMap(m => normalize(m,channel)).filter(m => !before || m.id < before);
  const cursor = !r.data.found_oldest && messages.length ? Math.min(...messages.map(m=>m.id)) : null;
  return { messages, cursor, id:channel.id };
}

export async function readZulip(userId, body, env, fetchImpl) {
  if (!env.ZULIP_OWNER_ID || !env.ZULIP_EMAIL || !env.ZULIP_API_KEY) return failure("Der Zulip-Zugang ist auf dem Server noch nicht eingerichtet.", 503);
  if (!userId || env.ZULIP_OWNER_ID !== userId) return failure("Für dieses StudyOS-Konto ist Zulip nicht freigeschaltet.", 403);
  if (!body || !["channels","messages"].includes(body.op)) return failure("Unbekannte Zulip-Anfrage.");
  const ids = cleanIds(body.ids);
  if (body.op === "messages" && (!ids.length || ids.length !== body.ids.length || ids.length > MAX_CHANNELS ||
      (body.search !== undefined && (typeof body.search !== "string" || body.search.length > 100)) ||
      (body.topic !== undefined && (ids.length !== 1 || typeof body.topic !== "string" || body.topic.length > 200)) ||
      (body.before !== undefined && ids.some(id => !validId(body.before?.[id]))))) return failure("Ungültige Kanalauswahl oder Suche.");
  const r = await request(env, fetchImpl, "users/me/subscriptions", {});
  if (r.error) return r;
  if (!Array.isArray(r.data.subscriptions)) return unavailable();
  const channels = r.data.subscriptions.filter(c => validId(c?.stream_id) && typeof c.name === "string" && !c.is_archived)
    .map(c=>({id:c.stream_id,name:c.name.slice(0,160)}));
  if (body.op === "channels") return {data:{channels}};
  const selected = ids.map(id=>channels.find(c=>c.id === id));
  const missing = ids.filter((id,i)=>!selected[i]);
  if (missing.length === ids.length) return failure("Die Kanäle sind nicht mehr abonniert. Bitte die Zuordnung prüfen.", 403);
  const pages = [];
  for (let i=0; i<selected.length; i+=4) {
    const batch = await Promise.all(selected.slice(i,i+4).filter(Boolean).map(c=>channelPage(env,fetchImpl,c,body)));
    const bad = batch.find(p => "error" in p);
    if (bad) return bad;
    pages.push(...batch);
  }
  return {data:{
    messages:pages.flatMap(p=>p.messages).sort((a,b)=>b.id-a.id),
    before:Object.fromEntries(pages.filter(p=>p.cursor).map(p=>[p.id,p.cursor])), missing,
  }};
}

/* Sammelhinweis ohne Kursnamen, Nachrichtentexte oder Personen auf dem Sperrbildschirm.
   Aufruf nur bei expliziter Aktivierung und höchstens alle fünf Minuten. */
export async function zulipAlerts(row, pref, sent, now, env, fetchImpl) {
  if (!pref || !row.user_id || row.user_id !== env.ZULIP_OWNER_ID || !validId(pref.since)) return [];
  const prev = Date.parse(sent["zulip:last"] || "");
  if (now.getTime() - prev < 300000) return [];
  const ids = cleanIds(pref.ids);
  if (!ids.length) return [];
  sent["zulip:last"] = now.toISOString();
  const result = await readZulip(row.user_id, {op:"messages", ids, unread:true}, env, fetchImpl);
  if (!result.data) return [];
  const important = cleanIds(pref.important), people = cleanIds(pref.people,30);
  const fresh = result.data.messages.filter(m=>m.unread && m.at >= pref.since && m.at * 1000 > now.getTime() - 1800000 &&
    !sent["zulip:"+m.id] && priorityReason(m, {important:important.includes(m.channelId)}, people));
  if (!fresh.length) return [];
  return [{ key:"zulip:"+fresh[0].id, keys:fresh.map(m=>"zulip:"+m.id), title:"StudyOS · Zulip",
    body:fresh.length === 1 ? "Eine wichtige Nachricht" : fresh.length+" wichtige Nachrichten",
    tag:"studyos-zulip", url:"./?aktion=heute", ttl:1800 }];
}
