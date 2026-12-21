import { javaTasks } from "../../src/views/javaTasks.js";
import { describe, it, expect } from "vitest";
import { books } from "../../src/views/workbooks.js";
import { fromBlock, recordAttempt, subjectOf } from "../../src/lib/workbooks.js";
import { autoPlan } from "../../src/lib/autoPlan.js";

const data = {
  modules: [{ id: "ds", name: "Diskrete Strukturen" }], topics: [], blocks: [],
  notes: [], sessions: [], homework: [], exams: [], logs: [],
  settings: { autoBlocks: true, studyWindows: Array(7).fill("09:00-11:00") }
};

describe("Lernhefte", () => {
  it("hat getrennte Hilfen und Lösungen für jedes Heft", () => {
    expect(new Set(books.map(b => b.id)).size).toBe(books.length);
    for (const book of books) {
      expect(book.id).toMatch(/^[a-z-]+$/);
      expect(book.lessons).toHaveLength(4);
      for (const lesson of book.lessons) {
        expect(lesson.grid.every(row => row.length === lesson.grid[0].length)).toBe(true);
        expect(lesson.answer).toBeTruthy();
      }
      expect(book.tasks).toHaveLength(3);
      for (const task of book.tasks) expect(task.slice(0,4).filter(Boolean)).toHaveLength(4);
      expect(book.table.every(row => row.length === book.table[0].length)).toBe(true);
    }
  });
  it("erkennt Kürzel und Modulcodes, ohne fremde Themen zu verändern", () => {
    expect(subjectOf({code:"IN0004"})).toBe("ERA");
    expect(subjectOf({name:"Einführung in die Informatik und Programmierung"})).toBe("EIDIP");
    expect(subjectOf({name:"EidIP"})).toBe("EIDIP");
    expect(recordAttempt(data,books[2],"ds","Mit Lösung")).toBe(data);
    expect(recordAttempt(data,books[0],"fremd","Mit Lösung")).toBe(data);
  });
  it("führt Versuche am selben Thema fort und sucht den passenden Wiederholungsblock", () => {
    const first = recordAttempt(data,books[1],"ds","Mit Hinweis","2026-03-01");
    expect(first.topics[0].practice.due).toBe("2026-03-02");
    const planned = autoPlan(first,new Date(2026,2,2,7));
    const block = planned.blocks.find(b => b.practiceId === first.topics[0].id);
    expect(block).toBeDefined();
    expect(fromBlock(planned,books,block)).toBe(books[1]);
    const second = recordAttempt(first,books[1],"ds","Selbst gelöst","2026-03-02");
    expect(second.topics).toHaveLength(1);
    expect(second.topics[0].practice.history).toHaveLength(2);
    expect(second.topics[0].practice.due).toBe("2026-03-09");
    expect(data.topics).toHaveLength(0);
  });
});

it("enthält 22 verschiedene Java-Aufgaben mit Vorübung und Original", () => {
  expect(javaTasks).toHaveLength(22);
  expect(new Set(javaTasks.map(t => t.url)).size).toBe(22);
  for (const t of javaTasks) {
    expect(["cses.fi","usaco.org"]).toContain(new URL(t.url).hostname);
    expect([t.q,t.hint,t.answer].every(Boolean)).toBe(true);
  }
});
