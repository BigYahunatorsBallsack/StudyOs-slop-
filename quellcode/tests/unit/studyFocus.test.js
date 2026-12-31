import { describe, expect, it } from "vitest";
import { blockFocus, finishedBlock, focusCredits, resolveStudy, studyRef } from "../../src/lib/blockFocus.js";
import { autoPlan } from "../../src/lib/autoPlan.js";
import { studyWeek, workload } from "../../src/lib/agenda.js";
import { planSuggestion, whatNow } from "../../src/lib/now.js";
import { recordingBacklog } from "../../src/lib/study.js";
import { recordingFor, recordingKey } from "../../src/lib/recordings.js";
import { fromLive, toLive } from "../../src/lib/timer.js";
import { emptyData, normalizeImport } from "../../src/lib/data.js";
import { quickStart } from "../../src/lib/quickStart.js";
import { lessons } from "../../src/lib/blockTraining.js";
import { practiceUnits, titleFor } from "../../src/lib/uepa.js";

const day="2027-01-11", at=hm=>new Date(day+"T"+hm+":00");
const b={id:"b",title:"Wegsuche",moduleId:"m",date:day,start:"09:00",end:"10:00"};
const session={id:"s",moduleId:"m",room:"A",date:"2027-01-10",type:"Vorlesung",start:"08:00",end:"09:30"};
const data={...emptyData(),modules:[{id:"m",name:"Informatik"}],blocks:[b]};
const log={id:"l",minutes:10,moduleId:"m",date:day,studyRef:studyRef(b)};

describe("Teilzeiten",()=>{
  it("verknüpft den Einstieg über Timer, Cloud und Import ohne den Block abzuhaken",()=>{
    const init=blockFocus(b,0,10);
    expect(init).toMatchObject({blockId:null,minutes:10,studyRef:log.studyRef});
    expect(fromLive(toLive({...init,mode:"focus",remaining:600}),{}).studyRef).toBe(log.studyRef);
    const d=normalizeImport({...data,logs:[log]});
    const credit=focusCredits(d.logs);
    expect(credit(b)).toBe(10);
    expect(workload([b],credit)).toMatchObject({open:50,finished:10,done:0});
    expect(finishedBlock(data,log,b.id)).toBeNull();
    expect(blockFocus(b,credit(b),90)).toMatchObject({minutes:50,blockId:"b"});
    expect(finishedBlock(d,{...log,minutes:50,id:"r"},b.id)).toBe(d.blocks[0]);
    expect(finishedBlock(d,{...log,minutes:50},b.id)).toBeNull();
  });
  it("zählt nach Verschieben weiter, nie für getauschte Aufgaben oder andere Module",()=>{
    const credit=focusCredits([log,{...log,moduleId:"falsch"},{...log,minutes:-1}]);
    expect(credit({...b,date:"2027-01-20"})).toBe(10);
    const different={...b,title:"Anderes Ziel"};
    expect(credit(different)).toBe(0);
    expect(resolveStudy([different],log.studyRef)).toBeNull();
    expect(finishedBlock({...data,blocks:[different]},{...log,minutes:60},b.id)).toBeNull();
    expect(credit({...b,homeworkId:"z"})).toBe(0);
    expect(workload([{...b,done:true}],credit).finished).toBe(60);
    expect(workload([{...b,videoMinutes:40}],credit)).toMatchObject({open:50,video:30});
  });
  it("schützt einen begonnenen Automatikblock vor Neubelegung",()=>{
    const d={...data,blocks:[],settings:{autoBlocks:true,studyWindows:["09:00-10:00"]}};
    const a=autoPlan(d,at("07:00"));
    const old=a.blocks[0], homework=[{id:"h",moduleId:"m",title:"Blatt",due:day}];
    expect(autoPlan({...a,homework},at("08:00")).blocks[0].title).toBe("Blatt");
    expect(autoPlan({...a,homework,logs:[{...log,studyRef:studyRef(old)}]},at("08:00")).blocks[0]).toBe(old);
  });
});

describe("Später anfangen",()=>{
  it("beachtet Restzeit und gibt die Aufgabe beim nächsten Minutenwechsel frei",()=>{
    expect(whatNow(data,60,at("09:42"))[0]).toMatchObject({block:b,minutes:18,why:"Lernblock bis 10:00"});
    expect(planSuggestion(data,60,at("09:57"))).toBeNull();
    expect(planSuggestion({...data,logs:[log]},90,at("10:00"))).toMatchObject({minutes:50,why:"Heute angefangen"});
    expect(planSuggestion({...data,blocks:[{...b,done:true}]},30,at("11:00"))).toBeNull();
  });
  it("füllt keine freien Tage, Reserven oder laufenden Termine auf",()=>{
    expect(planSuggestion({...data,settings:{studyBreaks:[day]}},30,at("10:30"))).toBeNull();
    expect(planSuggestion({...data,blocks:[{...b,reserve:true}]},30,at("09:10"))).toBeNull();
    expect(planSuggestion({...data,sessions:[{...session,date:day}]},30,at("09:10"))).toBeNull();
    expect(planSuggestion({...data,exams:[{date:day,time:"09:15"}]},30,at("09:10")).minutes).toBe(5);
    expect(planSuggestion({...data,exams:[{date:day,time:"09:15"}]},30,at("10:10"))).toBeNull();
    expect(planSuggestion({...data,blocks:[b,{...b,id:"next",start:"11:00",end:"12:00"}]},30,at("10:48")).minutes).toBe(12);
  });
  it("achtet auf Abgaben, erledigte Aufgaben und Zeitgrenzen",()=>{
    const hw={id:"h",moduleId:"m",due:day,title:"Blatt",dueTime:"10:30"};
    const d={...data,homework:[hw],blocks:[{...b,homeworkId:"h"}]};
    expect(whatNow(d,30,at("10:20"))).toHaveLength(1);
    expect(planSuggestion(d,30,at("10:20")).minutes).toBe(10);
    expect(planSuggestion(d,30,at("10:35"))).toBeNull();
    expect(planSuggestion({...d,homework:[{...hw,status:"abgegeben"}]},30,at("10:20"))).toBeNull();
    expect(whatNow({...d,blocks:[b]},30,at("10:00"))[0].title).toBe("Blatt");
  });
});

describe("Aufzeichnungen",()=>{
  it("nutzt bei mehreren Räumen den längsten Stand desselben Termins",()=>{
    const more={...session,id:"s2",room:"B",watchedTo:"47:12"};
    const sessions=[session,more,{...session,attended:true,cancelled:true}];
    expect(recordingBacklog({...data,sessions},"m",()=>true).minutes).toBe(43);
    expect(recordingFor(sessions,{...b,videoKey:recordingKey(session)})).toBe(more);
    expect(recordingBacklog({...data,sessions:[...sessions,{...session,attended:true}]},"m",()=>true).minutes).toBe(0);
    expect(recordingBacklog({...data,sessions:[session,{...session,date:day}]},"m",()=>true).list).toHaveLength(2);
  });
  it("zeigt alte Automatiktermine nur im Verlauf, ohne etwas zu löschen",()=>{
    const a=autoPlan({...data,blocks:[],sessions:[session],settings:{autoBlocks:true,studyWindows:["09:00-10:30"]}},at("08:00"));
    const orig=a.blocks[0];
    const moved={...orig,date:"2027-01-19",id:"neu"};
    const user={...orig,id:"selbst"};
    const week=studyWeek([orig,moved,user],[day],"m","2027-01-18","08:00");
    expect(week.replaced.get(orig.id)).toBe(moved);
    expect(week.counts).toEqual({all:2,missed:1,open:1,reserve:0});
    expect(week.totals.open).toBe(90);
    expect(week.daily[0].list).toEqual([orig,user]);
    expect(week.filters.missed(user)).toBe(true);
    expect(studyWeek([orig],[day],"m",day,"11:00").counts.missed).toBe(1);
    expect(studyWeek([orig,{...moved,done:true}],[day],"m",day,"11:00").totals.open).toBe(0);
  });
});


describe("Einstiegsfragen",()=>{
  it("gibt für jedes Lernheft und alle ÜPA-Übungseinheiten eine eigene Aufgabe mit Lösung",()=>{
    const d={...data,modules:["DS","EIDIP","ERA"].map(code=>({id:code,code}))};
    const blocks=[
      ...lessons.map(l=>({...b,moduleId:l.subject,title:l.title+" · Aufgaben und Selbsttest"})),
      ...practiceUnits.map(u=>({...b,moduleId:"EIDIP",title:titleFor(u)}))
    ];
    const prompts=blocks.map(x=>quickStart(d,x));
    expect(new Set(prompts.map(p=>p.question)).size).toBe(blocks.length);
    for(const prompt of prompts) expect(prompt.answer).toBeTruthy();
    expect(quickStart(d,{...blocks[0],videoKey:"v"}).answer).toBeUndefined();
    expect(quickStart(d,{...blocks[0],homeworkId:"h"}).answer).toBeUndefined();
  });
});
