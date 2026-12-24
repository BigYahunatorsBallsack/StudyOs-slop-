import { describe, it, expect } from "vitest";
import { blockLesson, lessons, linkedBlock } from "../../src/lib/blockTraining.js";
import { restore, enterTraining } from "../../src/lib/training.js";
import { question } from "../../src/lib/variants.js";
import { skills, readLab, reviewQueue, addResult } from "../../src/lib/lab.js";
import { books } from "../../src/views/workbooks.js";
import { javaTasks } from "../../src/views/javaTasks.js";

const block={id:"p",date:"2027-01-11",moduleId:"DS",title:"Vollständige Induktion"};
const data={modules:["DS","EIDIP","ERA"].map(code=>({id:code,code})),topics:[],blocks:[block]};
const blank=()=>restore("{}",[]);
const open=(state=blank(),b=block)=>enterTraining(state,{practiceBlock:b.id},{...data,blocks:[b]});

describe("Übungen aus dem Kalender",()=>{
  it("findet zu jedem Heft und jedem Einstieg das richtige Fach",()=>{
    expect(lessons).toHaveLength(books.length);
    for(const book of books) {
      const row={...block,moduleId:book.subject,title:book.title+" · Aufgaben und Selbsttest"};
      const l=blockLesson(data,row);
      expect(l.id).toBe(book.id);
      for(const id of l.skills) {
        if(id==="processor") expect(book.id).toBe("register");
        else expect(skills.find(s=>s.id===id).subject).toBe(book.subject);
      }
      const state=open(blank(),row);
      expect(state.subject).toBe(book.subject);
      expect(l.skills).toContain(state.skill || state.view);
      const topic={id:"x",moduleId:book.subject,workbookId:book.id};
      expect(blockLesson({...data,topics:[topic]},{...row,title:"Abruf",practiceId:"x"}).id).toBe(book.id);
    }
    for (const [name,id] of [["Sum of Two Values","pair"],["Distinct Numbers","distinct"]]) {
      expect(javaTasks.some(t=>t.name===name)).toBe(true);
      const b={...block,moduleId:"EIDIP",title:"Java-Training · 01 "+name+" · Vorübung und Tests"};
      expect(open(blank(),b)).toMatchObject({view:"javaLab",skill:id});
    }
  });
  it("nimmt keinen sachfremden, umgeplanten oder nicht mehr vorhandenen Block",()=>{
    for(const action of [{title:"Unbekannt"},{moduleId:"ERA"},{homeworkId:"a"},{videoKey:"v"}])
      expect(blockLesson(data,{...block,...action})).toBeNull();
    const saved=open();
    const link=restore(JSON.stringify(saved),[]).blockLink;
    expect(link).toEqual({id:"p",moduleId:"DS",lesson:"induktion"});
    expect(linkedBlock(data,link).block).toBe(block);
    expect(linkedBlock({...data,blocks:[]},link)).toBeNull();
    expect(linkedBlock({...data,blocks:[{...block,title:"Kombinatorik und Doppelzählung"}]},link)).toBeNull();
    expect(enterTraining(saved,{view:"home"},data).blockLink).toBeNull();
  });
  it("lässt ältere Klausuren und angefangene Runden intakt",()=>{
    const draft={...blank(),round:{id:"a",step:2},exam:{subject:"ERA",drafts:{a:"Mein Text"}}};
    const b={...block,title:"DS-Probeklausur"};
    expect(open(blank(),b).view).toBe("setup");
    const result=open(draft,b);
    expect(result.view).toBe("occupied");
    expect(result.exam).toBe(draft.exam);
    expect(open(draft).round).toBe(draft.round);
    expect(open(draft,{...b,moduleId:"ERA",title:"ERA-Probeklausur"}).view).toBe("exam");
  });
  it("bringt angefangene Varianten zuerst und prüft geladene Zwischenstände",()=>{
    const pendingLab={divide:{seed:26,step:2,misses:[1,5,7,1],draft:"A",help:true},sets:{seed:-1}};
    const state=restore(JSON.stringify({pendingLab,cpu:{values:[1,2],n:11}}),[]);
    expect(state.pendingLab.divide.misses).toEqual([1]);
    expect(state.pendingLab.sets).toBeUndefined();
    expect(open(state).skill).toBe("divide");
    expect(state.cpu.n).toBe(11);
    expect(readLab({cpu:{values:[0,31],n:16}}).cpu).toBeNull();
  });
  it("trennt Wiederholung nach Hilfe, eigenem Erfolg und Festigung über zwei Tage",()=>{
    let log=addResult({},"odd","help","2027-01-11");
    expect(reviewQueue(log,"DS","2027-01-11")).toHaveLength(0);
    expect(reviewQueue(log,"ERA","2027-01-12")).toHaveLength(0);
    expect(reviewQueue(log,"DS","2027-01-12")[0].id).toBe("odd");
    log=addResult(log,"odd","solo","2027-01-12");
    expect(reviewQueue(log,"DS","2027-01-14")).toHaveLength(0);
    expect(reviewQueue(log,"DS","2027-01-15")[0].id).toBe("odd");
    log=addResult(log,"odd","solo","2027-01-15");
    expect(reviewQueue(log,"DS","2027-01-21")).toHaveLength(0);
    expect(reviewQueue(log,"Gemischt","2027-01-22")[0].id).toBe("odd");
  });
});

describe("Zusätzliche Aufgabentypen",()=>{
  it("zählt bei Mustern auch Überschneidungen und berücksichtigt Zugriffsadressen",()=>{
    const results=new Set();
    for(let i=1;i<=180;i++) {
      const seed=i*137791;
      const bits=question("bits",seed);
      const word=bits.prompt.match(/erkennt (\d+)/)[1];
      expect(bits.answer).toBe([...bits.code.matchAll(new RegExp("(?="+word+")","g"))].length);
      expect(bits.answer).toBeGreaterThanOrEqual(2);
      const load=question("load",seed);
      const code=load.code.split("\n");
      expect(code).toHaveLength(4);
      const [a,b]=[...load.prompt.matchAll(/enthält (\d+)/g)].slice(1).map(m=>Number(m[1]));
      const offset=s=>s.split(", ")[1];
      const same=offset(code[1])===offset(code[3]);
      results.add(same);
      expect(load.answer).toBe(same?a+b:0);
    }
    expect(results.size).toBe(2);
  });
  it("prüft doppelte Mengen und Java-Schleifen mit und ohne übersprungene Nachfolger",()=>{
    for(let i=0;i<100;i++) {
      const q=question("union",i*7919);
      const [n,a,b,ab]=q.prompt.match(/\d+/g).map(Number);
      expect(q.answer).toBe(n-a-b+ab);
      const edit=question("listEdit",i*8111);
      const numbers=edit.code.split("\n")[0].match(/\d+/g).map(Number);
      const first=numbers.indexOf(numbers[0],1);
      const skips=edit.code.includes("size(); i++");
      expect(edit.answer).toBe(skips?Math.floor((first-1)/2)+Math.floor((numbers.length-first-1)/2):0);
    }
  });
});
