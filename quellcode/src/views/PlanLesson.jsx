import React from "react";
import { fmtShort, iso, clockOf } from "../lib/util.js";
import { nextStudySlot } from "../lib/workbooks.js";

export function PlanLesson({ db, title, moduleId, minutes = 60, label = "60 Minuten planen" }) {
  const today = iso();
  const existing = (db.data.blocks || []).find(b => !b.done &&
    (b.date > today || (b.date === today && b.end > clockOf(new Date()))) &&
    (!moduleId || b.moduleId === moduleId) && b.title === title);
  function plan() {
    if (existing) return db.openForm("block",existing);
    const slot = nextStudySlot(db.data,new Date(),minutes);
    if (!slot) db.toast("Kein freies Lernfenster gefunden. Bitte wähle Datum und Uhrzeit.");
    db.openForm("block",{title, moduleId:moduleId || "", ...(slot || {date:today,start:"",end:""})},true);
  }
  return <button className="link-btn" onClick={plan}>{existing ?
    "Geplant · "+fmtShort(existing.date)+" · "+existing.start+"–"+existing.end : label}</button>;
}
