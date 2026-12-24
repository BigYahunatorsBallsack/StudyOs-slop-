import { describe, expect, it } from "vitest";
import { assess, catalog, expire, makeExam, rankTasks, restore, summary, trainingKey } from "../../src/lib/training.js";
import { books } from "../../src/views/workbooks.js";
import { cases } from "../../src/views/trainingMaterial.js";

const tasks = catalog(books);
const data = { modules: [{id:"ds",code:"DS"}], topics:[] };
const today = "2026-03-20";
const ranked = (s, results={}, d=data) => rankTasks(tasks,s,d,results,today);
const time = Date.parse(today+"T12:00:00Z");
describe("Training", () => {
  it("beginnt ohne Module, bevorzugt Fälliges und schließt archivierte Themen aus", () => {
    expect(ranked("Gemischt", {}, {modules:[],topics:[]})).toHaveLength(30);
    const d = {...data,topics:[{moduleId:"ds",workbookId:"zaehlen",practice:{due:today,level:2}}]};
    expect(ranked("DS",{},d)[0].book.id).toBe("zaehlen");
    expect(ranked("ERA",{},d).every(t => t.book.subject === "ERA")).toBe(true);
    expect(ranked("DS",{},{...d,modules:[{...data.modules[0],archived:true}]})[0].book.id).not.toBe("zaehlen");
  });
  it("zieht konkrete schwierige Aufgaben vor und berücksichtigt einen späteren Erfolg", () => {
    const id = "graphen-2";
    const results = assess({},id,"Mit Hinweis",time);
    expect(ranked("DS",results)[0].id).toBe(id);
    const solved = assess(results,id,"Selbst gelöst",time+100);
    expect(ranked("DS",solved)[0].id).not.toBe(id);
    expect(rankTasks(tasks,"DS",data,solved,"2026-03-27")[0].id).toBe(id);
  });
  it("trennt Konten, wartet beim Start und übernimmt nur bekannte Aufgaben", () => {
    const key = id => trainingKey({phase:"ready",user:{id}});
    expect(key("a")).not.toBe(key("b"));
    expect(trainingKey({phase:"loading"})).toBeNull();
    expect(trainingKey({phase:"signed-out"})).not.toBe(key("a"));
    expect(trainingKey({phase:"ready",foreign:true,user:{id:"b"}})).toBeNull();
    expect(restore("{",tasks).view).toBe("home");
    expect(restore('{"view":"task","task":"veraltet"}',tasks).view).toBe("home");
  });
  it("mischt die Fächer, hält drei verschiedene Aufgaben auch für EIDIP bereit", () => {
    const exam = makeExam(ranked("Gemischt"),"Gemischt");
    expect(new Set(exam.ids.map(id => tasks.find(t => t.id === id).book.subject)).size).toBe(3);
    const java = makeExam(ranked("EIDIP"),"EIDIP");
    expect(new Set(java.ids).size).toBe(3);
    expect(java.ids.every(id => /^(listen|rekursion)-/.test(id))).toBe(true);
  });
  it("rekonstruiert Position, Entwurf und Markierung, ohne den Timer neu zu starten", () => {
    const exam = makeExam(ranked("DS"),"DS",time);
    const id = exam.ids[1];
    exam.index = 1;
    exam.drafts[id] = "Skizze";
    exam.flags[id] = true;
    const raw = JSON.stringify({view:"exam",exam});
    expect(restore(raw,tasks,time+60000).exam).toEqual(exam);
    expect(expire(exam,time+45*60000-1).phase).toBe("write");
    expect(restore(raw,tasks,time+45*60000).exam).toMatchObject({phase:"review",expired:true,drafts:{[id]:"Skizze"}});
  });
  it("wertet ausschließlich die eigene Einschätzung aus, unabhängig von Sternen und Text", () => {
    const e = makeExam(ranked("DS"),"DS");
    const [a,b,c] = e.ids;
    e.flags[a] = true;
    e.grades = {[a]:"Sicher",[b]:"Unsicher"};
    expect(summary(e).complete).toBe(false);
    e.grades[c] = "Offen";
    expect(summary(e)).toEqual({complete:true,secure:1,retry:[b,c]});
  });
  it("verknüpft je drei überprüfbare Fehler mit den passenden Heften", () => {
    for (const subject of ["DS","ERA","EIDIP"]) {
      expect(cases.filter(c => books.find(b => b.id === c.book).subject === subject)).toHaveLength(3);
    }
    expect(new Set(cases.map(c => c.id)).size).toBe(9);
    expect(cases.map(c => c.lines[c.wrong])).toEqual([
      expect.stringContaining("+ k."),expect.stringContaining("zwei Codes"),expect.stringContaining("x = y,"),
      expect.stringContaining("selben Takt"),expect.stringContaining("3,5"),expect.stringContaining("2(a0)"),
      expect.stringContaining("i = xs.size();"),expect.stringContaining("s == ziel"),expect.stringContaining("gib suche")
    ]);
    for (const c of cases) expect(c.trace && c.fix).toBeTruthy();
  });
});
