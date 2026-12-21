import React, { useState } from "react";

// One row describes a cycle, with A and B shown after its closing edge.
const fetchRow = ["Fetch", "frei", "–", "–", "Der Befehl liegt jetzt vor. Der PC geht von 100 auf 104."];
const decodeRow = ["Decode", "00 · x2 lesen", 16, "–", "A übernimmt die 16. Der Port ist für diesen Takt belegt."];
const addressRow = ["MemAddr", "01 · x3 lesen", 16, 7, "Die ALU rechnet 16 + 4 = 20. Gleichzeitig lädt B die 7 für den Store."];
const traces = {
  add: ["add x5, x2, x3",
    ["ReadB", "01 · x3 lesen", 16, 7, "A bleibt erhalten. Erst nach dieser Flanke stehen beide Zahlen bereit."],
    ["ExecuteR", "frei", 16, 7, "Die ALU addiert 16 und 7. ALUOut hält die 23."],
    ["ALUWB", "10 · x5 schreiben", 16, 7, "RegWrite ist aktiv. x5 enthält jetzt 23."]],
  sw: ["sw x3, 4(x2)", addressRow,
    ["MemWrite", "frei", 16, 7, "MemWrite ist aktiv. An Byteadresse 20 steht jetzt die 7. Kein Register wird geschrieben."]],
  lw: ["lw x5, 4(x2)",
    ["MemAddr", "01 · rs2-Feld lesen", 16, "egal", "Die ALU bildet Adresse 20. Das Feld für rs2 enthält hier Offsetbits. B wird für lw ignoriert."],
    ["MemRead", "frei", 16, "egal", "Im Beispiel liegt an Adresse 20 das Wort 42. Das Datenregister übernimmt es."],
    ["MemWB", "10 · x5 schreiben", 16, "egal", "RegWrite ist aktiv. x5 enthält jetzt 42."]],
  beq: ["beq x2, x3, ziel",
    ["ReadB", "01 · x3 lesen", 16, 7, "B bekommt die 7. Die ALU erneuert gleichzeitig das Ziel 100 + 12 = 112."],
    ["BEQ", "frei", 16, 7, "16 − 7 ist ungleich null. Der PC bleibt bei 104."]],
  gleich: ["beq x2, x3, ziel",
    ["ReadB", "01 · x3 lesen", 16, 16, "B bekommt diesmal 16. Die ALU erneuert das Ziel 100 + 12 = 112."],
    ["BEQ", "frei", 16, 16, "16 − 16 ergibt null. Der PC übernimmt 112 aus ALUOut."]],
};

export function PortLab() {
  const [mode, setMode] = useState("add");
  const [tick, setTick] = useState(0);
  const [instruction, ...tail] = traces[mode];
  const rows = [fetchRow, decodeRow, ...tail];
  const [state, port, a, b, note] = rows[tick];
  return <section className="wb-lab">
    <h3>Ein Port im Takt</h3>
    <p>Wähle ein Beispiel. Überlege vor jedem Schritt, wer den Port benötigt. Jeder Befehl startet unabhängig.</p>
    <div className="wb-choices">
      {Object.keys(traces).map(key => <button key={key} aria-pressed={mode === key}
        onClick={() => {setMode(key); setTick(0);}}>{key === "gleich" ? "beq · gleich" : key === "beq" ? "beq · ungleich" : key}</button>)}
    </div>
    <p><strong>{instruction}</strong> · x2 = 16 · x3 = {mode === "gleich" ? 16 : 7}</p>
    <div role="status" aria-atomic="true">
      <strong className="wb-label">Takt {tick+1} von {rows.length} · {state}</strong>
      <dl>
        {[["Port", port], ["A", a], ["B", b]].map(([label, value]) =>
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <p>{note}</p>
    </div>
    <div className="wb-choices">
      <button disabled={!tick} onClick={() => setTick(tick-1)}>Takt zurück</button>
      <button onClick={() => setTick(tick+1 === rows.length ? 0 : tick+1)}>{tick+1 === rows.length ? "Von vorn" : "Nächster Takt"}</button>
    </div>
    <small>A und B nach der Flanke · „–“ steht für einen alten, hier ungenutzten Wert.</small>
  </section>;
}
