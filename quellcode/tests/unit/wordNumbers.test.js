import { describe, expect, it } from "vitest";
import { maxLetters, lastNumber, numberOf, numberSteps, readWordInput, wordAt, wordFeedback } from "../../src/lib/wordNumbers.js";
import { question, nextSeed } from "../../src/lib/variants.js";
import { enterTraining, restore } from "../../src/lib/training.js";
import { findMaterial } from "../../src/views/materialSearch.js";

describe("Wortnummern",()=>{
  it("stimmt in beiden Richtungen mit dem Aufzählen nach Länge und Alphabet überein",()=>{
    let words=[""], n=0;
    for (let k=0;k<=maxLetters;k++) {
      const start=n;
      for (const [position,word] of words.entries()) {
        const bits=word.replaceAll("a","0").replaceAll("b","1");
        expect(wordAt(n)).toEqual({word,number:n,length:k,bits,position,start,end:start+words.length-1});
        expect(numberOf(word)).toBe(n);
        expect(readWordInput(word || "ε")).toEqual(readWordInput(String(n)));
        n++;
      }
      words=words.flatMap(w=>[w+"a",w+"b"]);
    }
    expect(n).toBe(511);
    expect(lastNumber).toBe(n-1);
  });

  it("behält alle führenden Nullen und unterscheidet leere Eingabe von ε",()=>{
    expect(readWordInput(" ABA ")).toMatchObject({number:9,bits:"010",position:2,start:7});
    expect(readWordInput("7")).toMatchObject({word:"aaa",bits:"000",position:0});
    expect(readWordInput("0")).toMatchObject({word:"",bits:"",length:0});
    expect(numberSteps(wordAt(0),true)[0]).toContain("ε");
    expect(numberSteps(wordAt(9),true).join(" ")).toContain("010 → aba");
    expect(numberSteps(wordAt(9),true)[2]).toContain("links eine Null");
    expect(numberSteps(wordAt(7),true)[2]).toContain("links 2 Nullen");
    expect(numberSteps(wordAt(14),true)[2]).not.toContain("ergänzt");
    for (const input of ["", " ", "A B", "abbx", "0a", "-1", "3.0", "1e2", "511", "aaaaaaaaa"]) {
      expect(readWordInput(input)).toBeNull();
    }
    for (const n of [-1,0.5,NaN,null,undefined,511,Infinity]) expect(wordAt(n)).toBeNull();
  });

  it("erkennt den fehlenden Blockstart, Zählbeginn bei 1 und eine verlorene führende Null",()=>{
    const item=wordAt(9);
    expect(wordFeedback(item,2)).toContain("kürzeren Wörter");
    expect(wordFeedback(item,10)).toContain("bei 1");
    expect(wordFeedback(item,"ba")).toContain("führende 0");
    expect(wordFeedback(item,"ab")).toContain("Wortlänge");
  });

  it("wechselt die Aufgabenrichtung und liefert eine nachprüfbare Lösung",()=>{
    let seed=4294967295;
    for (let i=0;i<200;i++) {
      const q=question("wordIndex",seed);
      const reverse=i%2===0;
      expect(q.answer).toBe(reverse?q.wordInfo.word:q.wordInfo.number);
      expect(q.steps).toHaveLength(3);
      expect(q.prompt).toContain(String(reverse?q.wordInfo.number:q.wordInfo.word));
      expect(q.steps[2]).toContain(String(q.answer));
      seed=nextSeed("wordIndex",seed);
    }
  });

  it("führt über Suche und angefangenen Lernblock zum passenden Beispiel und Entwurf",()=>{
    expect(findMaterial("DS Wortnummern")[0]?.item).toEqual({id:"bijektionen",step:2});
    const pendingLab={wordIndex:{seed:15,input:"aba",help:true}};
    const state=restore(JSON.stringify({skill:"wordIndex",pendingLab,subject:"DS"}),[]);
    const data={blocks:[{id:"b",date:"2027-01-03",moduleId:"m",title:"Bijektionen und Mächtigkeit"}],modules:[{id:"m",name:"Diskrete Strukturen"}]};
    expect(enterTraining(state,{practiceBlock:"b"},data)).toMatchObject({view:"generator",skill:"wordIndex",pendingLab});
  });
});
