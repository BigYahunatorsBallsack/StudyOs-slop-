import { describe, it, expect } from "vitest";
import { challenges, checkJava, javaSource, testInputs } from "../../src/lib/javaTasks.js";
import { compileBody } from "../../src/lib/javaPractice.js";
import { kinds, nextSeed, question, proofs, proof } from "../../src/lib/variants.js";
import { skills, addResult, progress, cpuTrace, readLab } from "../../src/lib/lab.js";
import { makeExam, rankTasks, restore, catalog } from "../../src/lib/training.js";
import { books } from "../../src/views/workbooks.js";
import { autoPlan } from "../../src/lib/autoPlan.js";
import { studySlots } from "../../src/lib/agenda.js";
import { nextGap } from "../../src/lib/dayview.js";
import { suggestBlocks } from "../../src/lib/blocks.js";
import { emptyData, normalizeImport } from "../../src/lib/data.js";
import { buildPlan } from "../../src/lib/plan.js";
import { stampChanges, mergeData } from "../../src/lib/sync.js";

describe("Übungen im Browser",()=>{
  it("verknüpft alle Übungen mit dem richtigen Fach und wechselt Varianten",()=>{
    expect(new Set(skills.map(s=>s.id)).size).toBe(23);
    for(const s of skills.filter(s=>s.book)) expect(books.find(b=>b.id===s.book)?.subject).toBe(s.subject);
    for(const [id] of kinds) for(let n=0;n<40;n++) {
      const seed=n*16177799, q=question(id,seed);
      if (id==="wordIndex" && seed%2===1) expect(q.answer).toMatch(/^[ab]{2,6}$/);
      else expect(Number.isInteger(q.answer)).toBe(true);
      expect(question(id,nextSeed(id,seed))).not.toEqual(q);
      if(id==="paths") {
        const walk=i=>i===5?1:q.edges.filter(([u])=>u===i).reduce((s,[,v])=>s+walk(v),0);
        expect(q.answer).toBe(walk(0));
      }
      if(id==="trace") {
        const [arr,...body]=q.code.split("\n");
        const a=arr.match(/-?\d+/g).map(Number);
        expect(compileBody(body.join("\n")+" return s;")(a,0)).toBe(q.answer);
      }
    }
    for (const [id] of proofs) {
      const task=proof(id,56);
      expect(task.parts).toHaveLength(4);
      expect(task.parts.every(([,good,bad,why])=>good!==bad && why.length>8)).toBe(true);
      expect(Number.isInteger(task.answer)).toBe(true);
    }
  });
  it("prüft jede Vorlage und dieselben Testdaten im Java-Export",()=>{
    expect(testInputs).toHaveLength(14);
    for(const task of challenges) {
      const checked=checkJava(task,task.answer);
      expect(checked.rows).toHaveLength(14);
      expect(checked.rows.every(r=>r.ok)).toBe(true);
      expect(checkJava(task,task.start).rows.some(r=>!r.ok)).toBe(true);
      const source=javaSource(task,task.answer);
      for(const [a,z] of testInputs) expect(source).toContain("test(new int[]{"+a.join(", ")+"}, "+z+", "+task.expected(a,z)+");");
    }
  });
  it("beachtet int, Kurzschluss, Sichtbarkeit und Fehlergrenzen",()=>{
    const run=body=>compileBody(body)([],1);
    expect(run("return -7/3 + 2 * 4;")).toBe(6);
    expect(run("return 2147483647 + ziel;")).toBe(-2147483648);
    expect(run("int i=0; while(i<4) ++i; if(a.length==0 || a[i]==0) return i; else return 0;")).toBe(4);
    expect(run("for(int i=1;i<4;i++){ if(i==2)return i; } return -1;")).toBe(2);
    expect(()=>run("while(true) {}")).toThrow(/Schrittlimit/);
    expect(()=>run("return a[0];")).toThrow(/Index 0/);
    expect(()=>run("return 1 / 0;")).toThrow(/Division/);
    expect(()=>run("if (false) return 1;")).toThrow(/fehlt return/);
    for(const code of ["window.alert();", "return 3", "return true;", "a[0]=1;", "int i=0; int i=1;", "if(ziel) return 1;",
      "{int j=1;} return j;", "for(int i=0;i<1;i++){} return i;", "return "+"!".repeat(100)+"true;", " ".repeat(6001)]) {
      expect(()=>compileBody(code)).toThrow();
    }
  });
  it("bewertet nur die drei jüngsten Versuche, trennt Tage und verwirft ungültige Daten",()=>{
    let history={};
    const day="2027-01-11";
    const rank=()=>progress(history,"DS").find(s=>s.id==="teams").rank;
    for(let i=0;i<11;i++) history=addResult(history,"teams","solo",day);
    expect(history.teams).toHaveLength(10);
    expect(rank()).toBe(3);
    history=addResult(history,"teams","solo","2027-01-12");
    expect(rank()).toBe(4);
    for(let i=0;i<2;i++) history=addResult(history,"teams","miss","2027-01-13");
    expect(rank()).toBe(0);
    expect(progress(history,"DS")[0].id).toBe("teams");
    const saved=readLab({history:{...history,paths:[{day:"2027-02-31",result:"solo"},null]},javaDrafts:{count:"ab",paths:"x"},javaStatus:{count:"hint",last:3}});
    expect(saved.history.paths).toEqual([]);
    expect(saved.javaDrafts).toEqual({count:"ab"});
    expect(saved.javaStatus).toEqual({count:"hint"});
  });
  it("hält Zwischenergebnisse beim Laden und Speichern korrekt",()=>{
    for(const [x,y] of [[1,2],[0,0],[31,31]]) {
      const frames=cpuTrace(x,y);
      expect(frames).toHaveLength(16);
      expect(frames[0].values.x4).toBe(0);
      expect(frames.find(s=>s.phase==="MemWrite").values).toMatchObject({A:100,B:x+y,ALU:104,RAM:x+y,x5:0});
      expect(frames.at(-1).values).toMatchObject({x4:x+y,x5:x+y,MDR:x+y,RAM:x+y});
    }
  });
  it("setzt beide Klausurlängen in allen Fächern fort und sperrt bei Ablauf",()=>{
    const tasks=catalog(books);
    for(const subject of ["DS","EIDIP","ERA","Gemischt"]) for(const minutes of [45,90]) {
      const n=minutes/15;
      const exam=makeExam(rankTasks(tasks,subject,emptyData(),{}),subject,1000,minutes);
      expect(new Set(exam.ids).size).toBe(n);
      const counted=exam.ids.map(id=>tasks.find(t=>t.id===id).book.subject);
      if(subject==="Gemischt") for(const s of ["DS","ERA","EIDIP"]) expect(counted.filter(x=>x===s)).toHaveLength(n/3);
      else expect(counted.every(x=>x===subject)).toBe(true);
      exam.index=n-1;
      const encode=()=>JSON.stringify({view:"exam",exam});
      expect(restore(encode(),tasks,1000+minutes*60000-1).exam).toEqual(exam);
      expect(restore(encode(),tasks,1000+minutes*60000).exam.phase).toBe("review");
      exam.index=n;
      expect(restore(encode(),tasks,1001).exam).toBeUndefined();
    }
  });
});

const day="2027-01-11", now=new Date(day+"T07:00:00");
const setup=()=>({...emptyData(),modules:[{id:"a", name:"Analysis"}],
  settings:{autoBlocks:true,studyWindows:Array(7).fill("09:00-10:00")}});
describe("Lernprofil",()=>{
  it("priorisiert nur auf Wunsch fällige Schwächen und wahrt dringende Fristen",()=>{
    const data=setup();
    data.topics=[["sicher","2027-01-09",4],["unsicher",day,2],["später","2027-01-12",0]].map(([id,due,level])=>
      ({id,title:id,moduleId:"a",practice:{due,level}}));
    expect(autoPlan(data,now).blocks[0].practiceId).toBe("sicher");
    data.settings.focusWeak=true;
    expect(autoPlan(data,now).blocks[0].practiceId).toBe("unsicher");
    data.homework.push({id:"h",moduleId:"a",title:"Blatt",due:day,dueTime:"11:00",status:"offen"});
    expect(autoPlan(data,now).blocks[0].homeworkId).toBe("h");
  });
  it("schützt manuelle, erledigte und bearbeitete Blöcke und gibt nur pausierte Plätze wieder frei",()=>{
    const data=setup();
    const planned=stampChanges(data,autoPlan(data,now));
    const [first,edited,done,deleted]=planned.blocks;
    const manual={id:"import",title:"Behalten",date:day,moduleId:"a",start:"13:00",end:"14:00"};
    const fixed=stampChanges(planned,{...planned,blocks:[first,{...edited,title:"Geändert"},{...done,done:true},...planned.blocks.slice(4),manual]});
    const paused=stampChanges(fixed,{...fixed,settings:{...fixed.settings,studyBreaks:planned.blocks.map(b=>b.date)}});
    const suspended=stampChanges(paused,autoPlan(paused,now),undefined,true);
    const synced=normalizeImport(mergeData(suspended,planned).data);
    expect(synced.blocks.map(b=>b.id).sort()).toEqual([edited.id,done.id,manual.id].sort());
    expect(autoPlan(synced,now)).toBe(synced);
    const off={...synced,settings:{...synced.settings,studyBreaks:[]}};
    const resumed=stampChanges(off,autoPlan(off,now),undefined,true);
    expect(resumed.blocks.some(b=>b.id===first.id)).toBe(true);
    expect(resumed.blocks.some(b=>b.id===deleted.id)).toBe(false);
    expect(resumed.blocks.find(b=>b.id===edited.id).title).toBe("Geändert");
  });
  it("erzeugt in den Ferien keine Lücken, Vorschläge oder Prüfungseinheiten",()=>{
    const data=setup();
    data.topics=[{id:"x",moduleId:"a",title:"Test"}];
    const exam={date:"2027-01-13",moduleId:"a"};
    data.settings.studyBreaks=[day];
    expect(nextGap(data,day,"08:00")).toBeNull();
    expect(studySlots(data,30,now)[0].date).toBe("2027-01-12");
    expect(suggestBlocks(data,[day],now)).toEqual([]);
    expect(buildPlan(data,exam,day)[1].topics).toHaveLength(1);
    data.settings.studyBreaks.push("2027-01-12");
    const plan=buildPlan(data,exam,day);
    expect(plan).toHaveLength(2);
    expect(plan.every(d=>d.free && !d.topics.length)).toBe(true);
    expect(plan[0].note).toMatch(/Kein Lerntag/);
  });
});
