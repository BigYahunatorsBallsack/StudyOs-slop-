import { describe,it,expect } from "vitest";
import { units, practiceUnits, mock, titleFor, unitForBlock, decodeReport, outcome, recommend, readProgress } from "../../src/lib/uepa.js";
import { sheets, program, javaName } from "../../src/lib/uepaJava.js";
import { lessons } from "../../src/views/uepaLessons.js";
import { findMaterial } from "../../src/views/materialSearch.js";
import { nextStudySlot } from "../../src/lib/workbooks.js";

describe("ÜPA-Lernpfad",()=>{
  it("verknüpft Kalender und Suche mit den passenden Aufgaben",()=>{
    for(const u of units) {
      expect(unitForBlock({title:titleFor(u)})).toBe(u);
      expect(unitForBlock({title:titleFor(u),homeworkId:"a"})).toBeFalsy();
    }
    expect(findMaterial("ÜPA-Lernpfad")[0].item.id).toBe("uepa");
    expect(findMaterial("UEPA")[0].item.id).toBe("uepa");
  });
  it("gibt für eine Probe 90 Minuten frei",()=>{
    const d={settings:{studyWindows:Array(7).fill("09:00-11:00")},sessions:[],exams:[],modules:[],blocks:[],homework:[]};
    expect(nextStudySlot(d,new Date("2027-01-11T07:00:00"),90)).toMatchObject({start:"09:00",end:"10:30"});
  });
  it("behält richtige Gruppengrößen in Java und in der Auswertung",()=>{
    for (const unit of units) {
      const file=program(unit);
      expect(file).toContain("class "+javaName(unit));
      expect(file.match(/throw new UnsupportedOperationException/g)).toHaveLength(unit.parts.length);
      expect(program(unit,true)).not.toContain("UnsupportedOperationException");
      expect(sheets[unit.id].tasks).toHaveLength(unit.parts.length);
      for(const task of sheets[unit.id].tasks) {
        expect(file).not.toContain(task.solution);
        expect(task.tests.length).toBeGreaterThanOrEqual(2);
      }
      if(unit!==mock) for(const [,choices,i] of lessons[unit.id].checks) expect(choices[i]).toBeTruthy();
    }
  });
  it("liest nur passende Ergebniszeilen und verwirft ungültige Daten",()=>{
    expect(decodeReport(units[0]," U1-feld-01\n")).toBe("01");
    for(const code of ["U1-feld-111","U1-suche-11","U1-feld-1x","U1-feld-1","11"]) expect(decodeReport(units[0],code)).toBeNull();
    expect(readProgress("{").records).toEqual({});
    expect(readProgress(JSON.stringify({active:"foo",records:{feld:{bits:"11",day:"x"}},end:-10}))).toEqual({active:"",records:{},end:0});
  });
  it("verschiebt die Reihenfolge nach Fehlern und selbstständigen Lösungen",()=>{
    const day="2027-01-11";
    const records={feld:{bits:"10",day}};
    expect(recommend({},day)).toBe(units[0]);
    expect(recommend(records,day)).toBe(units[1]);
    expect(recommend(records,"2027-01-12")).toBe(units[0]);
    expect(outcome({bits:"11",day,help:true},day).due).toBe("2027-01-12");
    for(const u of practiceUnits) records[u.id]={bits:"1".repeat(u.parts.length),day};
    expect(recommend(records,day)).toBe(mock);
    expect(recommend(records,"2027-01-14")).toBe(units[0]);
  });
});
