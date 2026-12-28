import { subjectOf } from "./workbooks.js";
import { validDate } from "./util.js";

// Kleine Zuordnung für den Kalender. Die vollständigen Hefte und Java-Tests
// werden weiterhin erst beim Wechsel in den Lernbereich geladen.
export const lessons = [
  {id:"bijektionen",subject:"DS",title:"Bijektionen und Mächtigkeit",skills:["inverse","sets","wordIndex"]},
  {id:"induktion",subject:"DS",title:"Vollständige Induktion",skills:["odd","divide"]},
  {id:"zaehlen",subject:"DS",title:"Kombinatorik und Doppelzählung",skills:["teams","union"]},
  {id:"graphen",subject:"DS",title:"Zusammenhang und Grapheninduktion",skills:["tree","paths"]},
  {id:"moore",subject:"ERA",title:"Vom Bitstrom zum Steuerwerk",skills:["bits"]},
  {id:"register",subject:"ERA",title:"Ein Port für zwei Operanden",skills:["processor","load"]},
  {id:"speicher",subject:"ERA",title:"Arrays und Schleifen in RISC-V",skills:["address","load"]},
  {id:"takt",subject:"ERA",title:"Taktzeit, CPI und Multicycle",skills:["time","cycles"]},
  {id:"listen",subject:"EIDIP",title:"Java-Listen und Generics",skills:["listEdit","trace","last"]},
  {id:"rekursion",subject:"EIDIP",title:"Rekursion und Wege in Java",skills:["calls"]},
];

export function javaWarmup(name) {
  const title=String(name || "").trim().toLowerCase();
  return title==="sum of two values"?"pair":title==="distinct numbers"?"distinct":null;
}

export function blockLesson(data,block) {
  if (!block?.id || !validDate(block.date) || block.homeworkId || block.videoKey) return null;
  const mod=data.modules.find(m=>m.id===block.moduleId);
  if (!mod || mod.archived) return null;
  const subject=subjectOf(mod);
  if (!subject) return null;
  const title=String(block.title || "").trim();
  const head=title.split("·")[0].trim();
  const topic=block.practiceId && data.topics.find(t=>t.id===block.practiceId && t.moduleId===block.moduleId);
  if (topic?.workbookId) return lessons.find(l=>l.id===topic.workbookId && l.subject===subject) || null;
  if (head===subject+"-Probeklausur" || head==="Probeklausur" || head==="Klausurtraining unter Zeitdruck")
    return {id:"exam",subject,title:head,skills:[]};
  const match=subject==="EIDIP" && /^Java-Training\s*·\s*\d+\s+([^·]+)/i.exec(title);
  if (match) {
    const id=javaWarmup(match[1]);
    return id ? {id:"java-"+id,subject,title:match[1].trim(),skills:[id]} : null;
  }
  return lessons.find(l=>l.subject===subject && (l.title===head || l.title===topic?.title)) || null;
}

// Referenz statt Kopie. Ein inzwischen umgeplanter Platz darf nicht durch
// eine alte Übung abgehakt werden, auch wenn seine Kalender-ID gleich bleibt.
export function linkedBlock(data,link) {
  if (!link) return null;
  const block=data.blocks?.find(b=>b.id===link.id && b.moduleId===link.moduleId);
  const lesson=blockLesson(data,block);
  return lesson && lesson.id===link.lesson ? {block,lesson} : null;
}
