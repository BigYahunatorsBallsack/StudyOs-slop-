import React, { useState } from "react";
import { bitTerms, lastNumber, maxLetters, numberOf, numberSteps, readWordInput, wordAt } from "../lib/wordNumbers.js";

const display = item => item.word || "ε";

export function WordNumbers({book, train}) {
  const [sets,setSets] = useState(false);
  const [selection,setSelection] = useState("10");
  const [item,setItem] = useState(() => wordAt(9));
  const [edit,setEdit] = useState(null);
  function show(next) {
    setItem(next);
    setEdit(null);
    setSets(false);
  }
  function change(field,raw) {
    const value = raw.trim().toLowerCase();
    const valid = field === "word" ? /^[ab]+$|^ε$/.test(value) : /^\d+$/.test(value);
    const next = valid && readWordInput(value);
    setEdit({field,raw,invalid:!next});
    if (next) setItem(next);
  }
  const input = (field,label) => {
    const word = field === "word";
    const editing = edit?.field === field;
    return <label>{label}
      <input className="field" type="text" inputMode={word ? "text" : "numeric"}
        autoCapitalize="none" spellCheck={false} autoComplete="off"
        value={editing ? edit.raw : edit?.invalid ? "" : word ? display(item) : item.number}
        aria-invalid={editing && edit.invalid} onFocus={e=>e.target.select()}
        onChange={e=>change(field,e.target.value)} onBlur={()=>{ if (!edit?.invalid) setEdit(null); }}/>
    </label>;
  };
  return <section className="word-lab" aria-label="Bijektionen ausprobieren">
    <div className="word-modes" role="group" aria-label="Zuordnung auswählen">
      <button aria-pressed={!sets} onClick={()=>setSets(false)}>Wort ↔ Nummer</button>
      <button aria-pressed={sets} onClick={()=>setSets(true)}>Teilmenge ↔ Bits</button>
    </div>
    {sets ? <Subsets book={book} bits={selection} choose={setSelection}
      compare={()=>show(wordAt(2 ** selection.length - 1 + parseInt(selection,2)))} /> : <>
      <h3>Wie kommt das Wort zu seiner Nummer?</h3>
      <p>Wir beginnen beim leeren Wort ε mit 0. Kürzere Wörter kommen zuerst. Bei gleicher Länge gilt die alphabetische Reihenfolge mit a vor b.</p>
      <div className="word-layout">
        <div>
          <div className="word-inputs">
            {input("word","Wort")}<span aria-hidden="true">↔</span>{input("number","Nummer")}
          </div>
          <p className="word-guide">Ändere eines der Felder oder tippe auf einen Buchstaben.</p>
          {edit?.invalid ? <div>
            <p role="alert">{edit.field === "word" ? "Gib bis zu "+maxLetters+" Zeichen aus a und b oder ε ein." : "Gib eine ganze Zahl von 0 bis "+lastNumber+" ein."}</p>
            <button className="link-btn" onClick={()=>show(item)}>Letzte Eingabe wiederherstellen</button>
          </div> : <Calculation item={item} show={show} />}
        </div>
        {!edit?.invalid && <WordList item={item} show={show} />}
      </div>
      <div className="word-actions">
        <button className="link-btn" onClick={()=>show(wordAt(9))}>Zurück zu aba</button>
        <button className="btn btn-primary" onClick={train}>Wortnummern üben →</button>
      </div>
    </>}
  </section>;
}

function Calculation({item,show}) {
  const {word,number,length,bits,start,position} = item;
  const shorter = Array.from({length},(_,i)=>2**i);
  const weights = [...bits].map((bit,i)=>Number(bit)*2**(length-1-i));
  const first = position > 0 && position <= 3 ?
    Array.from({length:position},(_,i)=>wordAt(start+i).word).join(", ") : "";
  function flip(i) {
    const replaced = word.slice(0,i) + (word[i]==="a" ? "b" : "a") + word.slice(i+1);
    show(wordAt(numberOf(replaced)));
  }
  return <>
    <div className="word-sum" role="status" aria-atomic="true">
      <span><b>{start}</b>Blockstart</span> + <span><b>{position}</b>Position</span> = <span><b>{number}</b>Nummer</span>
    </div>
    {length===0 ? <p>ε hat keine Buchstaben. Es gibt genau ein Wort der Länge 0. Es steht ganz am Anfang und bekommt die Nummer 0.</p> : <>
      <h4>1 · Wie viele Wörter sind kürzer?</h4>
      <p>{length===1 ? "Nur das leere Wort ε ist kürzer. Der Block beginnt bei 1." :
        <>Bei Länge 0 gibt es nur ε. Jede weitere Stelle verdoppelt die Anzahl, weil du a oder b anhängen kannst. Für die Längen 0 bis {length-1} sind das <strong>{shorter.join(" + ")} = {start}</strong> Wörter.</>}</p>
      {length>1 && length<=3 && <p className="word-guide">{Array.from({length:start},(_,i)=>display(wordAt(i))).join(", ")} → Nummern 0 bis {start-1}</p>}
      <h4>2 · Wo steht {word} im Block?</h4>
      <p>{!position ? "Das ist das erste Wort dieser Länge. Seine Position ist 0." :
        first ? <>Bei Länge {length} {position===1?"steht vor":"stehen vor"} <strong>{word}</strong> {position===1?"genau ein Wort":"genau "+position+" Wörter"} ({first}). Du zählst ab 0, also hat {word} die Position {position}.</> :
          <>Es gibt {position} Wörter gleicher Länge vor <strong>{word}</strong>. Du kannst die Position auch binär ablesen.</>}</p>
      <div className="word-bits" role="group" aria-label="Buchstaben umschalten">
        {bitTerms(bits).map((term,i)=><button key={i} aria-pressed={word[i]==="b"} onClick={()=>flip(i)}>
          <b>{word[i]}</b> <span>{term}</span>
          <span className="sr-only">Stelle {i+1} wechseln</span>
        </button>)}
      </div>
      <p className="word-guide">a = 0, b = 1. Von rechts nach links verdoppelt sich der Stellenwert.</p>
      <p className="word-binary">{bits}₂ = {weights.join(" + ")}{length>1 && " = "+position}</p>
      <details>
        <summary>Wie wird aus {number} wieder {word}?</summary>
        {numberSteps(item,true).map(s=><p key={s}>{s}</p>)}
      </details>
    </>}
  </>;
}

function WordList({item,show}) {
  const {length,start,end,number}=item;
  const low=Math.max(start,Math.min(end-7,number-3));
  const rows=Array.from({length:Math.min(8,end-low+1)},(_,i)=>wordAt(low+i));
  return <div className="word-list">
    <div className="word-pager">
      <button aria-label="Vorheriges Wort" disabled={number===0} onClick={()=>show(wordAt(number-1))}>‹</button>
      <strong>Länge {length}<small>{start===end ? "Nummer 0" : "Nummern "+start+" – "+end}</small></strong>
      <button aria-label="Nächstes Wort" disabled={number===lastNumber} onClick={()=>show(wordAt(number+1))}>›</button>
    </div>
    <div className="word-head" aria-hidden="true"><span>Wort</span><span>Bits</span><span>Pos.</span><span>Nr.</span></div>
    {low>start && <small>{low-start} davor</small>}
    {rows.map(row=><button key={row.number} aria-current={row.number===number ? "true":undefined} onClick={()=>show(row)}>
      <b>{display(row)}</b>
      <span>{row.bits || <><span className="sr-only">keine Bits</span><span aria-hidden="true">–</span></>}</span>
      <span><span className="sr-only">Position </span>{row.position}</span>
      <b><span className="sr-only">Nummer </span>{row.number}</b>
    </button>)}
    {end>rows.at(-1).number && <small>{end-rows.at(-1).number} danach</small>}
    <p className="word-guide">Die Position beginnt bei jeder Länge neu bei 0. Die Nummer zählt weiter.</p>
  </div>;
}

function Subsets({book,bits,choose,compare}) {
  const letters=["a","b"];
  const selected=letters.filter((_,i)=>bits[i]==="1");
  const set=selected.length ? "{"+selected.join(",")+"}" : "∅";
  return <>
    <h3>Welche Elemente sind dabei?</h3>
    <p>{book.warm}</p>
    <p>Die linke Stelle gehört zu a, die rechte zu b. Mit 1 nimmst du das Element auf, mit 0 lässt du es weg.</p>
    <div className="word-bits" role="group" aria-label="Teilmenge auswählen">
      {letters.map((letter,i)=><button key={letter} aria-pressed={bits[i]==="1"}
        onClick={()=>choose(bits.slice(0,i)+(bits[i]==="1" ? "0":"1")+bits.slice(i+1))}>
        <b>{letter}</b><span>{bits[i]==="1"?"1 · dabei":"0 · fehlt"}</span>
      </button>)}
    </div>
    <p className="word-pair" role="status">{set} ↔ {bits}</p>
    <details><summary>Alle vier Paare vergleichen</summary><p>{book.recall}</p></details>
    <p>Beim Nummerieren liest du dieselben Bits anders. Jede 0 ergibt den Buchstaben a und jede 1 den Buchstaben b.</p>
    <button className="btn btn-primary" onClick={compare}>{bits} als Wort ansehen →</button>
  </>;
}
