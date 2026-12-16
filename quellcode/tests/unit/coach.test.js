import { describe, it, expect } from "vitest";
import { emptyData, normalizeImport } from "../../src/lib/data.js";
import { addDays } from "../../src/lib/util.js";
import { practicePatch, previewPackage, saveDay, learningReport } from "../../src/lib/coach.js";
import { combinedHomework, rankedTasks } from "../../src/lib/priorities.js";
import { windowsOf, suggestBlocks } from "../../src/lib/blocks.js";
import { nextUp } from "../../src/lib/next.js";
import { stampChanges, mergeData } from "../../src/lib/sync.js";

const day = "2027-01-11";
const base = () => ({ ...emptyData(), modules: [{id:"a", name:"Analysis", code:"A"}, {id:"b",name:"Biologie",practiceOnly:true}] });
const hw = { id:"x", title:"Blatt 4", moduleId:"a", due:addDays(day,2), status:"ausgegeben" };
const pack = (d, fields) => previewPackage(d,JSON.stringify({studyos:1,...fields}),day);

describe("Lerncoach", () => {
  it("verbindet nur eindeutige Moodle-Doppelungen in der Anzeige", () => {
    const other = { ...hw, id:"y", moduleId:"orphan", source:"moodle", dueTime:"14:00" };
    const d = { ...base(), homework:[hw,other] };
    expect(combinedHomework(d)).toEqual([{ ...hw,dueTime:"14:00" }]);
    expect(d.homework[0]).not.toHaveProperty("dueTime");
    expect(combinedHomework({...d,homework:[hw,{...other, status:"bewertet"}]})).toHaveLength(2);
    expect(combinedHomework({...d,homework:[hw,{...other,moduleId:"b"}]})).toHaveLength(2);
  });
  it("nimmt aktuelle Pflichtaufgaben vor alten oder freiwilligen", () => {
    const d = { ...base(), homework:[{...hw,id:"old",due:addDays(day,-8)},{...hw,id:"opt",due:day,moduleId:"b"},hw] };
    expect(rankedTasks(d,day,"10:00").map(h=>h.id)).toEqual(["x","old"]);
    expect(nextUp(d,day,"10:00").item.id).toBe("x");
  });
  it("trennt planbare Zeit, Reserven und Prüfungen und respektiert die Tagesform", () => {
    const d = base();
    d.settings.studyWindows = ["09:00-13:00, 16:00-17:00*"];
    d.homework = [hw];
    d.exams = [{date:day,time:"10:00"}];
    const now = new Date(day+"T08:30:00");
    const plan = suggestBlocks(d,[day],now);
    expect(plan.map(b => b.start)).toEqual(["09:00","12:10","16:00"]);
    expect(plan[2].title).toContain("Reserve");
    const light = saveDay(d,addDays(day,-1),4,2,"Pause");
    expect(suggestBlocks(light,[day],now)).toHaveLength(2);
    expect(() => windowsOf("09:00-12:00 10:00-11:00")).toThrow();
    expect(() => windowsOf("25:10-28:00")).toThrow();
    expect(suggestBlocks({...d,blocks:plan},[day],now)).toHaveLength(0);
  });
  it("legt Karten, Blöcke, Themen und Prüfungen nur einmal an und prüft Konflikte", () => {
    const d = base();
    const block = {module:"A",date:day,start:"09:00",end:"10:30",title:"Test"};
    const items = {cards:[{module:"A",front:"Frage",back:"Antwort"}],topics:[{module:"A",title:"Folgen"}],blocks:[block],exams:[{module:"A",date:addDays(day,3)}]};
    const p = pack(d,items);
    expect(p.items).toHaveLength(4);
    expect(pack(p.data,items).skipped).toBe(4);
    expect(d.topics).toEqual([]);
    expect(() => pack(d,{blocks:[block,{...block,start:"10:00"}]})).toThrow(/Konflikt/i);
    expect(() => pack(d,{exams:[{module:"A",date:"2027-02-31"}]})).toThrow();
    expect(() => pack(d,{topics:[{module:"A",title:"A",state:"sicher"}]})).toThrow();
    expect(() => pack(d,{notes:[]})).toThrow();
  });
  it("übernimmt Profile nur nach Prüfung und lässt fremde Einstellungen unangetastet", () => {
    const d = base();
    const profile = { flex:true, practice:["A"], windows:["08:00-11:00","","","","","",""] };
    const plan = pack(d,{profile});
    expect(plan.items.length).toBe(3);
    expect(d.modules[0].practiceOnly).toBe(undefined);
    expect(plan.data.modules[0].practiceOnly).toBe(true);
    expect(pack(plan.data,{profile}).items).toHaveLength(0);
    expect(() => pack(d,{profile:{...profile,settings:{}}})).toThrow();
  });
  it("wertet Hilfen aus und verlangt einen späteren Test für die höchste Stufe", () => {
    const a = practicePatch({},"Mit Hinweis","Ansatz",day);
    expect(a.practice.due).toBe(addDays(day,1));
    const b = practicePatch(a,"Neue Aufgabe gelöst","",day);
    expect(practicePatch(b,"Unter Zeitdruck gelöst","",day).practice.level).toBe(4);
    const c = practicePatch(b,"Unter Zeitdruck gelöst","",addDays(day,2));
    expect(c.practice.level).toBe(5);
    expect(c.practice.history[0].mistake).toBe("Ansatz");
  });
  it("bewahrt den Tagesabschluss beim Abgleich und lässt private Texte aus dem Bericht", () => {
    const d = base();
    d.cards = [{id:"c",moduleId:"a",front:"PRIVAT",back:"PRIVAT",due:day}];
    const a = saveDay(d,day,4,5,"PRIVAT");
    const b = stampChanges(d,saveDay(a,day,6,7,"PRIVAT"));
    const copy = normalizeImport(mergeData(d,b).data);
    expect(copy.notes).toHaveLength(1);
    expect(learningReport(copy,day).checkIns[0].energy).toBe(7);
    expect(JSON.stringify(learningReport(copy,day))).not.toContain("PRIVAT");
  });
});
