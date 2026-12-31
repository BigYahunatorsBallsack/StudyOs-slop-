import { toMin } from "./blocks.js";
import { clockOf, iso } from "./util.js";

// Die Automatik verwendet eine Platz-ID für wechselnde Aufgaben. Die Lernzeit
// folgt der Aufgabe auch beim Verschieben, aber nicht beim Tausch des Inhalts.
export const studyRef = b => JSON.stringify([b.id,b.moduleId || "",b.title,b.videoKey,b.practiceId,b.homeworkId]);
export const duration = b => Math.max(0,toMin(b.end)-toMin(b.start));

export function focusCredits(logs = []) {
  const sums = new Map();
  for (const l of logs) {
    if (!l.studyRef || !(Number(l.minutes)>0) || !Number.isFinite(Number(l.minutes))) continue;
    const k = JSON.stringify([l.moduleId || "", l.studyRef]);
    sums.set(k,(sums.get(k)||0)+Number(l.minutes));
  }
  return b => Math.min(duration(b),sums.get(JSON.stringify([b.moduleId || "", studyRef(b)])) || 0);
}

export const resolveStudy = (blocks, ref) => ref ? blocks?.find(b=>studyRef(b)===ref) ?? null : null;

// Eine kurze Phase darf kein langes Kalenderziel abhaken. Die blockId wird
// nur bei voller Restdauer übertragen, auch für Geräte mit älterer Version.
export function blockFocus(b, credit, requested=90) {
  const left = Math.max(0,duration(b)-credit);
  const minutes = Math.max(5,Math.min(90,requested,left));
  return { moduleId:b.moduleId || "", kind:b.kind, note:b.title || "", homeworkId:b.homeworkId || "",
    minutes, studyRef:studyRef(b), blockId:minutes>=left ? b.id : null };
}

export function finishedBlock(data, log, id) {
  if (!id) return null;
  const b = data.blocks?.find(x=>x.id===id);
  if (!b || b.done || (b.moduleId || "")!==(log.moduleId || "")) return null;
  if (log.studyRef && log.studyRef!==studyRef(b)) return null;
  const prior = focusCredits((data.logs||[]).filter(l=>!log.id || l.id!==log.id));
  return prior(b)+log.minutes>=duration(b) ? b : null;
}

// Am Tagesrand die verbleibende Zeit ablesen, ohne Start oder Ende umzuschreiben.
export function timeInBlock(b, now=new Date()) {
  const hm=clockOf(now);
  return b.date===iso(now) && b.start<=hm && hm<b.end ? toMin(b.end)-toMin(hm) : null;
}
