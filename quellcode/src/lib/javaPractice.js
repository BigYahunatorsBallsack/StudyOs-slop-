// Kleiner, absichtlich begrenzter Interpreter für Methodenrümpfe im Training.
// Nur die unten definierten Ausdrücke erzeugen Operationen. Kein eval, kein Objektzugriff.
const priority = new Map([
  ["||",1],["&&",2],["==",3],["!=",3],["<",4],[">",4],["<=",4],[">=",4],
  ["+",5],["-",5],["*",6],["/",6],["%",6],
]);
const keywords = new Set("true false if else for while return int boolean class static break continue public void this new null do switch final private double long float case try catch throws throw var assert super interface import package protected byte char short abstract default extends implements finally native synchronized volatile transient enum instanceof strictfp const goto _".split(" "));

function tokensOf(code) {
  if (code.length > 6000) throw Error("Maximal 6 000 Zeichen pro Methode.");
  const re = /\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|[a-zA-Z_]\w*|\d+|\+\+|--|&&|\|\||[=!<>+*/%-]=|[(){}[\];.,!%+*/=<>-]/y;
  const tokens = [];
  let i = 0, line = 1;
  while (i < code.length) {
    re.lastIndex = i;
    const value = re.exec(code)?.[0];
    if (!value) throw Error("Zeile "+line+" · Unbekanntes Zeichen „"+code[i]+"“.");
    if (!/^(?:\s|\/\/|\/\*)/.test(value)) tokens.push({value,line});
    line += value.split("\n").length-1;
    i += value.length;
  }
  tokens.push({value:"",line});
  return tokens;
}

export function compileBody(code) {
  const tokens = tokensOf(code);
  let p = 0, count = 2, depth = 0;
  const vars = new Map([["a",{type:"array",slot:0}],["ziel",{type:"int",slot:1}]]);
  const peek = () => tokens[p].value;
  const fail = (why, line = tokens[p].line) => { throw Error("Zeile "+line+" · "+why); };
  function accept(t) {
    if (peek() !== t) return false;
    p++;
    return true;
  }
  function take(t) {
    if (!accept(t)) fail("Erwartet wurde „"+t+"“. Gefunden wurde "+(peek() ? "„"+peek()+"“." : "das Ende der Eingabe."));
  }
  function variable(name) {
    const v = vars.get(name);
    if (!v) fail("„"+name+"“ ist hier unbekannt. Schreibe nur den Methodenrumpf.");
    return v;
  }
  function check(expr, type) {
    if (expr.type !== type) fail("Hier muss ein Ausdruck vom Typ "+type+" stehen.");
    return expr;
  }
  function combine(a, op, b, line) {
    const logical = op === "&&" || op === "||";
    const equality = op === "==" || op === "!=";
    const type = logical ? "boolean" : equality ? a.type : "int";
    check(a,type); check(b,type);
    return { type:priority.get(op) <= 4 ? "boolean" : "int", read(env) {
      const x = a.read(env);
      if (op === "&&") return x && b.read(env);
      if (op === "||") return x || b.read(env);
      const y = b.read(env);
      switch (op) {
        case "+": return (x+y)|0;
        case "-": return (x-y)|0;
        case "*": return Math.imul(x,y);
        case "/": case "%":
          if (y === 0) fail("Division durch null.",line);
          return (op === "/" ? x/y : x%y)|0;
        case "==": return x === y;
        case "!=": return x !== y;
        case "<": return x < y;
        case ">": return x > y;
        case "<=": return x <= y;
        case ">=": return x >= y;
      }
    }};
  }
  function atom() {
    const name=peek(), line=tokens[p].line;
    if (accept("(")) { const x=expr(); take(")"); return x; }
    if (accept("!") || accept("-") || accept("+")) {
      const type = name === "!" ? "boolean" : "int";
      const arg = check(expr(7),type);
      return {type,read: e => name === "!" ? !arg.read(e) : name === "-" ? (-arg.read(e))|0 : arg.read(e)};
    }
    if (accept("true") || accept("false")) return {type:"boolean", read:()=>name === "true"};
    if (/^\d/.test(name)) {
      if (/^0\d/.test(name) || +name > 2147483647) fail("Nutze dezimale int-Literale ohne führende Nullen bis 2147483647.");
      p++;
      return {type:"int",read:()=>Number(name)};
    }
    if (accept("Math")) {
      take(".");
      const fn = peek();
      if (!["max","min","abs"].includes(fn)) fail("Erlaubt sind Math.min, Math.max und Math.abs.");
      p++; take("(");
      const x=check(expr(),"int");
      if (fn === "abs") { take(")"); return {type:"int",read:e=>Math.abs(x.read(e))|0}; }
      take(","); const y=check(expr(),"int"); take(")");
      return {type:"int",read:e=>fn==="max"?Math.max(x.read(e),y.read(e)):Math.min(x.read(e),y.read(e))};
    }
    if (!name) fail("Ein Wert fehlt.");
    const v=variable(name); p++;
    if (v.type !== "array") return {type:v.type,read:e=>e[v.slot]};
    if (accept(".")) { take("length"); return {type:"int",read:e=>e[0].length}; }
    take("["); const idx=check(expr(),"int"); take("]");
    return {type:"int",read(e) {
      const i=idx.read(e);
      if (i<0 || i>=e[0].length) fail("Index "+i+" bei Länge "+e[0].length+". Prüfe die Schleifengrenze.",line);
      return e[0][i];
    }};
  }
  function expr(min=1) {
    if (++depth>64) fail("Zu tief verschachtelt.");
    let x=atom();
    while (priority.get(peek()) >= min) {
      const {value:op,line}=tokens[p++];
      x=combine(x,op,expr(priority.get(op)+1),line);
    }
    depth--;
    return x;
  }
  function simple(declare) {
    const type=peek();
    if (declare && (accept("int") || accept("boolean"))) {
      const name=peek();
      if (!/^[a-zA-Z_]\w*$/.test(name) || keywords.has(name) || name==="Math" || vars.has(name))
        fail("Wähle einen neuen Variablennamen.");
      p++; take("=");
      const rhs=check(expr(),type);
      const slot=count++;
      vars.set(name,{slot,type});
      return e=>{ e[slot]=rhs.read(e); };
    }
    const prefix=accept("++") || accept("--");
    const v=variable(peek());p++;
    if (v.type==="array") fail("Das Eingabearray ist im Kurztest schreibgeschützt.");
    const left={type:v.type,read:e=>e[v.slot]};
    const {value:op,line}=prefix ? tokens[p-2] : tokens[p];
    if (!["++","--","=","+=","-=","*=","/=","%="].includes(op)) fail("Zuweisung oder Zähleränderung erwartet.");
    if (!prefix) p++;
    const right=op==="++" || op==="--" ? {type:"int",read:()=>1} : expr();
    const result=op==="=" ? check(right,v.type) : combine(left,op[0],right,line);
    return e=>{ e[v.slot]=result.read(e); };
  }
  function block(n) {
    const scope=new Set(vars.keys()), statements=[];
    while (peek() && peek()!=="}") statements.push(statement(n+1,true));
    for (const k of vars.keys()) if (!scope.has(k)) vars.delete(k);
    return e=>{
      for (const f of statements) {
        const value=f(e);
        if (value!==undefined) return value;
      }
    };
  }
  function statement(n,declare=false) {
    const line=tokens[p].line;
    if (n>48) fail("Zu viele verschachtelte Blöcke.");
    if (accept("{")) { const f=block(n); take("}");return f; }
    if (accept("return")) {
      const v=check(expr(),"int"); take(";");
      return e=>v.read(e);
    }
    if (accept("if")) {
      take("(");const cond=check(expr(),"boolean");take(")");
      const yes=statement(n+1),no=accept("else")?statement(n+1):()=>undefined;
      return e=>cond.read(e)?yes(e):no(e);
    }
    const loop=accept("for");
    if (loop || accept("while")) {
      const scope=new Set(vars.keys());
      take("(");
      const init=loop && peek()!==";" ? simple(true) : null;
      if (loop) take(";");
      const cond=loop && peek()===";" ? {read:()=>true} : check(expr(),"boolean");
      if (loop) take(";");
      const update=loop && peek()!==")" ? simple(false) : null;
      take(")");
      const body=statement(n+1);
      for (const k of vars.keys()) if (!scope.has(k)) vars.delete(k);
      return e=>{
        init?.(e);
        while (cond.read(e)) {
          if (--e.budget<0) fail("Schrittlimit erreicht. Ändert sich dein Zähler?",line);
          const value=body(e);
          if (value!==undefined) return value;
          update?.(e);
        }
      };
    }
    const f=simple(declare); take(";"); return f;
  }
  const run=block(0);
  if (peek()) fail("Überzählige Klammer.");
  return (a,ziel) => {
    const env=Object.assign([a,ziel],{budget:3000});
    const result=run(env);
    if (result===undefined) fail("Auf diesem Pfad fehlt return.");
    return result;
  };
}
