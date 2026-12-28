// Shortlex über {a,b}: erst die Länge, dann a vor b. Die Grenze gilt nur
// für die interaktive Ansicht, damit jede Stelle einzeln bedienbar bleibt.
export const maxLetters = 8;
export const lastNumber = 2 ** (maxLetters + 1) - 2;

export function wordAt(number) {
  if (!Number.isInteger(number) || number < 0 || number > lastNumber) return null;
  const length = Math.floor(Math.log2(number + 1));
  const size = 2 ** length;
  const start = size - 1;
  const position = number - start;
  const bits = length ? position.toString(2).padStart(length, "0") : "";
  const word = bits.replaceAll("0", "a").replaceAll("1", "b");
  return { word, number, length, bits, position, start, end:start + size - 1 };
}

export function numberOf(word) {
  if (typeof word !== "string" || word.length > maxLetters || /[^ab]/.test(word)) return null;
  const bits = word.replaceAll("a", "0").replaceAll("b", "1");
  return 2 ** word.length - 1 + parseInt(bits || "0", 2);
}

export function readWordInput(input) {
  const value = input.trim().toLowerCase();
  if (!value) return null;
  if (value === "ε") return wordAt(0);
  return wordAt(/^\d+$/.test(value) ? Number(value) : numberOf(value));
}

export function bitTerms(bits) {
  return [...bits].map((bit,i) => bit + " · " + 2 ** (bits.length - 1 - i));
}

export function numberSteps({word, length, start, position, number, bits, end}, reverse) {
  if (!length) return ["Das leere Wort ε steht an erster Stelle. Wir zählen ab 0, also bekommt es die Nummer 0."];
  if (reverse) {
    const binary = position.toString(2);
    const missing = length - binary.length;
    const pad = missing ? "Für Länge " + length + " ergänzt du links " +
      (missing === 1 ? "eine Null" : missing + " Nullen") + ". " : "";
    return [
      "Die Nummern " + start + " bis " + end + " gehören zu Länge " + length + ".",
      "Ziehe den Blockstart ab. " + number + " − " + start + " = " + position + ".",
      "Die Position " + position + " ist binär " + binary + ". " + pad + bits + " → " + word + " (0 → a, 1 → b).",
    ];
  }
  const shorter = Array.from({length}, (_,i) => 2 ** i);
  return [
    "Vor Länge " + length + " liegen " + shorter.join(" + ") + (length > 1 ? " = " + start + " kürzere Wörter." : " kürzeres Wort, nämlich ε."),
    word + " → " + bits + ". Die Position ab 0 ergibt sich aus " + bitTerms(bits).join(" + ") + " = " + position + ".",
    "Blockstart + Position ergibt die Nummer. " + start + " + " + position + " = " + number + ".",
  ];
}

export function wordQuestion(number, reverse) {
  const item = wordAt(number);
  const order = "Zähle ab ε = 0 nach Länge und innerhalb jeder Länge alphabetisch (a vor b). ";
  return {
    prompt:order + (reverse ? "Welches Wort hat die Nummer " + number + "?" : "Welche Nummer hat das Wort " + item.word + "?"),
    answer:reverse ? item.word : number,
    hint:reverse ? "Finde den Block, in dem die Nummer liegt. Für Länge k beginnt er bei 2ᵏ − 1. Ziehe den Start ab und fülle das Ergebnis links auf k Bits auf."
      : "Zähle zuerst die kürzeren Wörter, auch ε. Dann lies a als 0 und b als 1, um die Position im Block zu bestimmen.",
    steps:numberSteps(item,reverse), wordInfo:item,
  };
}

// Typische Fehler bei der Zählung und beim Auffüllen auf die richtige Länge.
export function wordFeedback(item, response) {
  if (typeof response === "number") {
    if (response === item.position) return "Du hast die Position im Block gefunden. Die kürzeren Wörter fehlen noch.";
    if (response === item.start) return "Das ist der Anfang des Blocks. Addiere noch die Position des Wortes.";
    if (response === item.number + 1) return "Prüfe, ob du bei 1 angefangen hast. Schon ε hat die Nummer 0.";
  } else if (response.length < item.length && response.padStart(item.length,"a") === item.word) {
    return "Links fehlen Nullen. Jede führende 0 steht für ein a und gehört zum Wort.";
  } else if (response.length !== item.length) {
    return "Prüfe zuerst die Wortlänge. Die Nummer liegt im Block der Länge " + item.length + ".";
  }
  return "Vergleiche deine Stellen von rechts nach links. Ganz rechts beginnt der Stellenwert bei 1.";
}
