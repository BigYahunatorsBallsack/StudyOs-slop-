import { describe, it, expect } from "vitest";
import { studySlots, studyWeek, workload } from "../../src/lib/agenda.js";
import { nextUp } from "../../src/lib/next.js";
import { findMaterial } from "../../src/views/materialSearch.js";
import { searchAll } from "../../src/lib/data.js";

const mon = "2026-03-02", tue = "2026-03-03";
const now = new Date(2026,2,2,9,13);
const block = { title:"Graphen", id:"a", moduleId:"ds", date:mon, start:"09:00", end:"10:00" };
const reserve = { ...block, id:"r", start:"10:00", end:"10:45", title:"Reserve · Karten" };
const data = { sessions:[], exams:[], modules:[], cards:[], homework:[], topics:[], notes:[], logs:[], blocks:[],
  settings:{ studyWindows:Array(7).fill("09:00-14:00") } };

describe("Lernwoche", () => {
  it("zählt Reserven separat und Videos pro Block höchstens einmal", () => {
    expect(workload([block,reserve,{...block,done:true},{...block,videoMinutes:90}]))
      .toEqual({ total:180, count:3, done:1, finished:60, reserve:45, video:60, open:120 });
  });
  it("filtert nach Modul und Woche und zählt nur abgelaufene offene Blöcke als verpasst", () => {
    const list = [reserve,block,{...block,date:tue},{...block,moduleId:"era"},{...block,done:true},{...block,date:"2026-03-11"}];
    const week = studyWeek(list,[mon,tue],"ds",mon,"10:45");
    expect(week.counts).toEqual({ all:4, open:2, reserve:1, missed:1 });
    expect(week.daily[0].list[0]).toBe(block);
    expect(list[0]).toBe(reserve);
    expect(studyWeek(list,[mon,tue],"ds",mon,"09:59").counts.missed).toBe(0);
  });
  it("gibt freien Reserven keinen Vorrang vor der nächsten Pflicht", () => {
    const next = {...block, start:"12:00",end:"13:00"};
    const d = {...data,blocks:[reserve,next]};
    expect(nextUp(d,mon,"10:15").item).toBe(next);
    const session = { id:"x",date:mon,start:"11:00",end:"11:30",type:"Seminar" };
    expect(nextUp({...d,sessions:[session]},mon,"10:15").item).toBe(session);
  });
  it("findet den Block im Suchfeld", () => {
    expect(searchAll({...data,blocks:[block]},"Lernblock Graphen")[0]).toMatchObject({kind:"block",item:block});
  });
  it("findet Java-Originale und einzelne Theorieteile, ohne identische Hefte mehrfach zu zeigen", () => {
    expect(findMaterial("Message Route")[0].item).toEqual({id:"java",exercise:7});
    expect(findMaterial("Eine Tabellenzeile in Hardware")[0].item).toEqual({id:"moore",step:1,index:2});
    const hits = findMaterial("induktion");
    expect(hits.filter(h => h.item.id === "induktion")).toHaveLength(1);
    expect(findMaterial("  ")).toEqual([]);
  });
});

describe("Nachholen", () => {
  it("behält die Dauer bei und berücksichtigt Puffer, Prüfungen und reservierte Zeiten", () => {
    const d = {...data,blocks:[block],settings:{studyWindows:["09:00-14:00","10:00-13:00*","10:00-12:00","10:00-14:00"]},
      exams:[{date:"2026-03-04"},{date:"2026-03-05",time:"10:00"}]};
    expect(studySlots(d,45,now)).toEqual([
      {date:mon,start:"10:15",end:"11:00"},
      {date:"2026-03-05",start:"12:15",end:"13:00"},
      {date:"2026-03-09",start:"09:00",end:"09:45"},
    ]);
    expect(d.blocks).toEqual([block]);
  });
  it("schlägt keine Zeiten nach einer Abgabefrist oder für eine abgegebene Aufgabe vor", () => {
    const hw = {id:"b",due:mon,dueTime:"10:15"};
    const d = {...data,homework:[hw]};
    expect(studySlots(d,45,now,"b")).toEqual([{date:mon,start:"09:30",end:"10:15"}]);
    expect(studySlots(d,46,now,"b")).toEqual([]);
    expect(studySlots({...d,homework:[{...hw,status:"abgegeben"}]},45,now,"b")).toEqual([]);
    expect(studySlots(d,0,now)).toEqual([]);
  });
});
