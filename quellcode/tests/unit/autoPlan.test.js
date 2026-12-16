import { describe, expect, it } from "vitest";
import { autoPlan } from "../../src/lib/autoPlan.js";
import { plannedTime } from "../../src/lib/blocks.js";
import { emptyData, normalizeImport } from "../../src/lib/data.js";
import { stampChanges, mergeData } from "../../src/lib/sync.js";

const day = "2027-01-11";
const now = new Date(day+"T07:00:00");
const setup = () => ({ ...emptyData(), modules:[{id:"a", name:"Analysis", playbackRate:1.5}],
  settings:{autoBlocks:true,flexibleClasses:true,studyWindows:Array(7).fill("09:00-12:15 16:00-17:00*")} });
const lecture = {id:"l",date:"2027-01-10",type:"Vorlesung",start:"10:00",end:"11:30",moduleId:"a"};

describe("Automatischer Kalender", () => {
  it("plant sieben Tage genau einmal, auch beim Geräteabgleich und Tageswechsel", () => {
    const d = setup();
    const a = stampChanges(d,autoPlan(d,now));
    expect(a.blocks).toHaveLength(21);
    expect(autoPlan(a,now)).toBe(a);
    const b = normalizeImport(mergeData(a,stampChanges(d,autoPlan(d,now))).data);
    expect(b.blocks).toHaveLength(21);
    expect(autoPlan(b,now)).toBe(b);
    const next = autoPlan(b,new Date("2027-01-12T07:00:00"));
    expect(next.blocks).toHaveLength(24);
    expect(next.blocks.some(b => b.date === "2027-01-18")).toBe(true);
    expect(next.logs).toHaveLength(0);
    const paused = {...d,settings:{...d.settings,autoBlocks:false}};
    expect(autoPlan(paused,now)).toBe(paused);
  });
  it("schützt Änderungen, gelöschte Plätze und feste Termine", () => {
    const d = setup();
    const a = autoPlan(d,now);
    const changed = stampChanges(a,{...a,blocks:a.blocks.slice(1).map((b,i) => i === 0 ? {...b,title:"Meine Wahl"} : b)});
    const result = autoPlan({...changed, exams:[{date:"2027-01-13",time:""}],
      sessions:[{id:"s",date:"2027-01-12",type:"Sonstiges",start:"08:00",end:"14:00"}]},now);
    expect(result.blocks.some(b=>b.id === a.blocks[0].id)).toBe(false);
    expect(result.blocks.find(b=>b.id === a.blocks[1].id).title).toBe("Meine Wahl");
    expect(result.blocks.filter(b=>b.date === "2027-01-12")).toHaveLength(1);
    expect(result.blocks.some(b=>b.date === "2027-01-13")).toBe(false);
    expect(result.blocks.some(b=>b.date === day && b.start === "09:00")).toBe(false);
  });
  it("plant ein Video für zwei Räume und zählt den Selbsttest nur einmal", () => {
    const d = setup();
    d.sessions = [lecture,{...lecture,id:"parallel"}];
    const a = autoPlan(d,now);
    expect(a.blocks.filter(b=>b.videoKey)).toHaveLength(1);
    expect(a.blocks[0].videoMinutes).toBe(60);
    expect(plannedTime(a.blocks,[day])).toBe("3 h geplant · 1 h Video + 2 h aktiv · 1 h Reserve");
    d.sessions[1] = {...lecture,id:"parallel",watchedTo:"45"};
    expect(autoPlan(d,now).blocks[0].videoMinutes).toBe(30);
    d.sessions[1].watchedTo = "90";
    expect(autoPlan(d,now).blocks.some(b=>b.videoKey)).toBe(false);
  });
  it("setzt keine Aufzeichnung in zu kurze Lücken und schützt erledigte und laufende Blöcke", () => {
    const d = setup();
    d.sessions = [lecture];
    d.settings.studyWindows[0] = "09:00-09:45";
    const a = autoPlan(d,now);
    expect(a.blocks[0].videoKey).toBeUndefined();
    expect(a.blocks[1].videoKey).toBeTruthy();
    a.blocks[1].done = true;
    const updated = autoPlan({...a, homework:[{id:"hw",title:"Blatt",moduleId:"a",due:"2027-01-13"}]},new Date(day+"T09:10:00"));
    expect(updated.blocks).toContain(a.blocks[0]);
    expect(updated.blocks).toContain(a.blocks[1]);
    expect(updated.blocks.some(b=>b.homeworkId==="hw" && b.reserve)).toBe(false);
  });
});
