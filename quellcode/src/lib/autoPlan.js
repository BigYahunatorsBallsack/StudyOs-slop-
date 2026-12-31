import { focusCredits, studyRef } from "./blockFocus.js";
import { personalBlocks, toHM, toMin } from "./blocks.js";
import { addDays, iso, clockOf } from "./util.js";

/* Die Uhrzeit identifiziert denselben Platz auf allen Geräten. Nur unveränderte
   automatische Einträge sind beweglich. Eigene Änderungen bleiben feste Termine. */
const slotId = b => "plan-" + b.date + "-" + String(b.start).replace(":","");
const signature = b => JSON.stringify([b.date,b.start,b.end,b.moduleId,b.title,b.kind,b.homeworkId,b.practiceId,b.videoKey,b.videoMinutes,b.reserve]);

export const isAutomatic = b => b.id === slotId(b) && b.planStamp === signature(b);

export function autoPlan(data, now = new Date()) {
  const { autoBlocks, studyWindows } = data.settings;
  if (!autoBlocks || !Array.isArray(studyWindows) || !studyWindows.some(Boolean)) return data;
  const today = iso(now), clock = clockOf(now);
  const days = Array.from({length:7},(_,i) => addDays(today,i));
  const pending = new Map(), fixed = [];
  const excluded = new Set((data.deleted || []).filter(t => t.c === "blocks" && !t.studyBreak).map(t => t.id));
  const credit = focusCredits(data.logs);
  const live = data.settings.liveTimer;
  for (const b of data.blocks || []) {
    if (days.includes(b.date) && !b.done && isAutomatic(b) && !credit(b)
      && !(live?.id && live.studyRef===studyRef(b))
      && (b.date > today || b.start > clock)) pending.set(b.id,b);
    else {
      fixed.push(b);
      excluded.add(b.id);
    }
  }
  /* personalBlocks lässt zehn Minuten um Termine frei, zwischen zwei
     Lernblöcken bleiben auch nach Beginn des ersten 15 Minuten Pause. */
  const busy = fixed.map(b => b.planStamp && days.includes(b.date)
    ? {...b,start:toHM(Math.max(0,toMin(b.start)-5)),end:toHM(Math.min(1439,toMin(b.end)+5))} : b);
  const planned = personalBlocks({...data,blocks:busy},days,now,b => excluded.has(slotId(b)));
  let changed = pending.size !== planned.length;
  const next = planned.map(b => {
    const id = slotId(b), prev = pending.get(id), planStamp = signature(b);
    if (prev?.planStamp === planStamp) return prev;
    changed = true;
    return { ...b, id, planStamp, created:prev?.created || today, done:false };
  });
  return changed ? {...data,blocks:[...fixed,...next]} : data;
}
