// Eigenständige Übungsprogramme. Jeder Test ruft nur den bearbeiteten Teil auf.
// Aufgabenbeschreibung, Musterlösung und Testdaten stammen aus derselben Definition.
const grid=`static final int[][] map = {
    {2, 0, 3, 0},
    {0, 4, 0, 0},
    {1, 0, 1, 5}
};`;
const routes=`// Gerichtete Kanten mit positiven Kosten. 0 bedeutet keine Kante.
static final int[][] roads = {
    {0, 1, 4, 12, 0},
    {1, 0, 0,  0, 0},
    {0, 0, 0,  3, 0},
    {0, 0, 0,  0, 0},
    {0, 0, 0,  0, 0}
};`;
const bfsTips="Das Netz hat n Knoten, nummeriert ab 0. Indizes sind gültig. Die Matrix bleibt unverändert.";
const bases=`interface Printable { String label(); }
static class Item {
    String preview() { return "Objekt"; }
}
static class Poster extends Item implements Printable {
    public String label() { return "Bild"; }
}
static class Ticket extends Item implements Printable {
    final int number;
    Ticket(int n) { number = n; }
    public String label() { return "Nr. " + number; }
    // EXTRA
}
record Revision(int number, Revision previous) {}`;

export const sheets={
  feld:{setup:grid, tasks:[
    {prompt:"Liegt (y,x) im Quadrat um (r,c) mit Radius k? Auch Mitte, Rand und Ecken zählen. Alle Koordinaten liegen zwischen 0 und 1000, k ist nicht negativ.",
      signature:"static boolean inside(int r, int c, int y, int x, int k)",
      solution:`return Math.abs(y-r) <= k && Math.abs(x-c) <= k;`,
      tests:[["innen","true","inside(2,2,1,3,3)"],["Ecke","true","inside(1,1,3,3,2)"],["zu weit","false","inside(0,1,3,1,2)"],["andere Achse","false","inside(5,5,5,1,3)"],["Mitte","true","inside(3,1,3,1,0)"]]},
    {prompt:"Zähle alle anderen positiven Felder im Quadrat um (r,c) mit Radius k von 0 bis 1000. Das rechteckige Raster ist nicht leer, die Mitte ist gültig und darf 0 sein. Ändere das Raster nicht.",
      signature:"static int neighbours(int[][] a, int r, int c, int k)",
      solution:`int count = 0;
for (int i = Math.max(0, r-k); i <= Math.min(a.length-1, r+k); i++) {
    for (int j = Math.max(0, c-k); j <= Math.min(a[i].length-1, c+k); j++) {
        if ((i != r || j != c) && a[i][j] > 0) count++;
    }
}
return count;`,
      tests:[["Innenfeld","4","neighbours(map,1,1,1)"],["Ecke","1","neighbours(map,0,0,1)"],["Rand rechts","1","neighbours(map,2,3,1)"],["leere Mitte","3","neighbours(map,0,1,1)"],["großer Radius","5","neighbours(map,0,0,9)"],["Radius 0","0","neighbours(map,1,1,0)"]]},
  ]},
  wege:{setup:`// Positionen als {x,y}, Knoten ab 0.
static final int[][] pos = {{0,0},{3,4},{3,8},{6,8}};
static final boolean[][] links = {
    {false,true,false,false},
    {false,false,true,false},
    {false,false,false,true},
    {false,false,false,false}
};`,tasks:[
    {prompt:"Berechne den Luftlinienabstand zweier Punkte. Verwende double für Differenzen und vermeide Überlauf bei großen Koordinaten.",
      signature:"static double distance(int[] a, int[] b)",
      solution:`return Math.hypot((double)a[0]-b[0], (double)a[1]-b[1]);`,
      tests:[["Dreieck","5.0","distance(pos[0],pos[1])"],["unabhängig von Kanten","10.0","distance(pos[3],pos[0])"],["gleicher Ort","0.0","distance(pos[1],pos[1])"],["großer Abstand","4000000000.0","distance(new int[]{-2000000000,1},new int[]{2000000000,1})"]]},
    {prompt:"Summiere die Luftlinienabstände entlang der angegebenen Folge gültiger Indizes. Nur direkte gerichtete Kanten sind erlaubt. Fehlt eine, liefere positive Unendlichkeit. Bei weniger als zwei Stationen gilt 0. Die vorgegebene Funktion length liefert den Abstand unabhängig von Aufgabe 1.",
      signature:"static double route(boolean[][] edge, int[][] points, int... path)",
      solution:`double sum = 0;
for (int i=1; i<path.length; i++) {
    int a=path[i-1], b=path[i];
    if (!edge[a][b]) return Double.POSITIVE_INFINITY;
    sum += length(points[a], points[b]);
}
return sum;`,
      tests:[["leer","0.0","route(links,pos)"],["Start","0.0","route(links,pos,2)"],["drei Abschnitte","12.0","route(links,pos,0,1,2,3)"],["Lücke am Ende","Double.POSITIVE_INFINITY","route(links,pos,0,1,3)"],["Rückweg fehlt","Double.POSITIVE_INFINITY","route(links,pos,1,0)"]]},
  ],helper:`static double length(int[] p, int[] q) {
    return Math.hypot((double)p[0]-q[0], (double)p[1]-q[1]);
}`},
  suche:{setup:routes,tasks:[
    {prompt:"Ist das Ziel erreichbar? Nutze die anfangs leere Menge seen gegen Zyklen. Ein Knoten erreicht sich selbst. "+bfsTips,
      signature:"static boolean found(int[][] g, int v, int goal, Set<Integer> seen)",
      solution:`if (v == goal) return true;
if (!seen.add(v)) return false;
for (int w=0; w<g.length; w++) {
    if (g[v][w] > 0 && found(g,w,goal,seen)) return true;
}
return false;`,
      tests:[["Start ist Ziel","true","found(roads,4,4,new HashSet<>())"],["zweiter Zweig","true","found(roads,1,2,new HashSet<>())"],["nach Sackgasse","true","found(roads,0,2,new HashSet<>())"],["Zyklus ohne Ziel","false","found(roads,0,4,new HashSet<>())"]]},
    {prompt:"Finde durch Rekursion die kleinste Summe der Kantengewichte. Bei Start gleich Ziel gilt 0, ohne Weg positive Unendlichkeit. Überspringe Knoten im aktuellen Pfad und hinterlasse path wie vor dem Aufruf. "+bfsTips,
      signature:"static double best(int[][] g, int v, int goal, Set<Integer> path)",
      solution:`if (!path.add(v)) return Double.POSITIVE_INFINITY;
double min = v == goal ? 0 : Double.POSITIVE_INFINITY;
if (v != goal) {
    for (int w=0; w<g.length; w++) {
        if (g[v][w] > 0) min = Math.min(min, g[v][w]+best(g,w,goal,path));
    }
}
path.remove(v);
return min;`,
      tests:[["selbst","0.0","best(roads,0,0,new HashSet<>())"],["Umweg günstiger","7.0","best(roads,0,3,new HashSet<>())"],["Insel","Double.POSITIVE_INFINITY","best(roads,1,4,new HashSet<>())"],["zweiter Weg über gemeinsamen Knoten","3.0","best(new int[][]{{0,8,1,0},{0,0,0,1},{0,1,0,0},{0,0,0,0}},0,3,new HashSet<>())"],["Pfad bereinigt","true","clean()"]]},
  ],helper:`static boolean clean() {
    Set<Integer> p = new HashSet<>(Set.of(1));
    return best(roads,0,3,p) == 7 && p.equals(Set.of(1));
}`},
  typen:{setup:bases,tasks:[
    {prompt:"Ergänze nur in Ticket eine Überschreibung von preview(). Für Nummer 7 soll sie [Nr. 7] liefern. Verwende label().",
      signature:"@Override String preview()",
      nested:true,solution:`return "[" + label() + "]";`,
      tests:[["Basistyp",JSON.stringify("[Nr. 7]"),"((Item)new Ticket(7)).preview()"],["andere Nummer",JSON.stringify("[Nr. 31]"),"new Ticket(31).preview()"]]},
    {prompt:"Gib die Beschriftung jedes Printable in Eingabereihenfolge in einer neuen Liste zurück. Überspringe null. Auch zukünftige Implementierungen müssen funktionieren.",
      signature:"static List<String> labels(List<?> elements)",
      solution:`List<String> result = new ArrayList<>();
for (Object e : elements) {
    if (e instanceof Printable p) result.add(p.label());
}
return result;`,
      tests:[["leer","List.of()","labels(List.of())"],["Filter und Reihenfolge",'List.of("Nr. 4","Bild","Nr. 4")',"labels(Arrays.asList(new Item(),new Ticket(4),null,new Poster(),new Ticket(4)))"],["neuer Typ",'List.of("Plan")','labels(List.of((Printable) () -> "Plan"))']]},
    {prompt:"Gib das erste Objekt einer endlichen, nicht leeren Revisionskette zurück. Das älteste Objekt hat previous() == null. Gib genau dieses Objekt zurück.",
      signature:"static Revision first(Revision current)",
      solution:`while (current.previous() != null) current = current.previous();
return current;`,
      tests:[["Einzelelement","true","first(root) == root"],["mehrere Schritte","true","first(new Revision(3,new Revision(2,root))) == root"]]},
  ],helper:"static final Revision root = new Revision(1,null);"},
  probe:{setup:grid+"\n"+routes+`
interface Measured { int size(); }
record Folder(int size) implements Measured {}
record Note(String text) {}`,tasks:[
    {prompt:"Summiere nur die Werte auf dem äußeren Rand eines Quadrats mit Radius k um (r,c), ohne doppelte Ecken. Ignoriere Bereiche außerhalb des rechteckigen Rasters. Bei k=0 zählt die Mitte. Koordinaten sind gültig, 0 ≤ k ≤ 1000.",
      signature:"static int ring(int[][] a, int r, int c, int k)",
      solution:`int sum = 0;
for (int i=0; i<a.length; i++)
    for (int j=0; j<a[i].length; j++)
        if (Math.max(Math.abs(i-r),Math.abs(j-c)) == k) sum += a[i][j];
return sum;`,
      tests:[["Mitte","4","ring(map,1,1,0)"],["Ring","7","ring(map,1,1,1)"],["Ecke","4","ring(map,0,0,1)"],["außerhalb","0","ring(map,1,1,9)"]]},
    {prompt:"Liefere die wenigsten Kanten zwischen Start und Ziel im gerichteten Netz, unabhängig vom Gewicht. Gib -1 zurück, wenn kein Weg existiert. "+bfsTips,
      signature:"static int hops(int[][] g, int start, int goal)",
      solution:`int[] depth = new int[g.length];
Arrays.fill(depth,-1);
Queue<Integer> queue = new ArrayDeque<>();
queue.add(start);
depth[start] = 0;
while (!queue.isEmpty()) {
    int v = queue.remove();
    if (v == goal) return depth[v];
    for (int i=0; i<g.length; i++) {
        if (g[v][i]>0 && depth[i]<0) {
            depth[i] = depth[v]+1;
            queue.add(i);
        }
    }
}
return -1;`,
      tests:[["direkt","1","hops(roads,0,3)"],["über zwei Kanten","2","hops(roads,1,2)"],["abgetrennt","-1","hops(roads,0,4)"],["selbst","0","hops(roads,4,4)"]]},
    {prompt:"Liefere das erste Measured-Objekt mit der größten size(). Überspringe null und andere Typen. Gibt es keinen Treffer, liefere null. Alle Größen sind nichtnegativ.",
      signature:"static Measured largest(List<?> xs)",
      solution:`Measured max = null;
for (Object x : xs)
    if (x instanceof Measured m && (max == null || m.size() > max.size())) max = m;
return max;`,
      tests:[["leer","null","largest(List.of())"],["kein Treffer","null",'largest(Arrays.asList(null,new Note("A")))'],["Gleichstand","true","largest(List.of(new Folder(2),special,new Folder(8))) == special"],["Nullgröße","new Folder(0)","largest(List.of(new Folder(0)))"]]},
  ],helper:"static final Measured special = () -> 8;"},
};
const indent=s=>s.split("\n").map(line=>"    "+line).join("\n");
export const javaName=u=>"Uepa"+u.id[0].toUpperCase()+u.id.slice(1);
export function program(u,solved=false) {
  const {setup,tasks,helper=""}=sheets[u.id];
  const methods=[],checks=[];
  let types=setup;
  tasks.forEach((task,i)=>{
    const code=solved ? task.solution : 'throw new UnsupportedOperationException("TODO '+(i+1)+'");';
    const method="// "+(i+1)+". "+task.prompt+"\n"+task.signature+" {\n"+indent(code)+"\n}";
    if (task.nested) types=types.replace("    // EXTRA",indent(method));
    else methods.push(method);
    checks.push('System.out.println("'+(i+1)+'. '+u.parts[i]+'");');
    for (const [label,expected,call] of task.tests) {
      checks.push('check('+i+', "'+label+'", '+expected+', () -> '+call+');');
    }
  });
  return "import java.util.*;\nimport java.util.function.Supplier;\n\n// Java 17+ · Speichern und mit java "+javaName(u)+".java starten.\n"+
    "public class "+javaName(u)+" {\n"+indent([types,...methods,helper].filter(Boolean).join("\n\n"))+
    `

    // Ab hier stehen die Selbsttests. Bearbeite nur die Methoden oben.
    static final boolean[] failed = new boolean[`+tasks.length+`];
    static void check(int part, String label, Object expected, Supplier<Object> test) {
        try {
            Object actual = test.get();
            if (Objects.equals(expected,actual)) {
                System.out.println("  OK  " + label);
                return;
            }
            System.out.println("  FEHLER  " + label + " | erwartet " + expected + " | erhalten " + actual);
        } catch (RuntimeException | StackOverflowError e) {
            System.out.println("  OFFEN  " + label + " | " + e);
        }
        failed[part] = true;
    }

    public static void main(String[] args) {
`+indent(indent(checks.join("\n")))+`
        String result = "U1-`+u.id+`-";
        for (boolean error : failed) result += error ? "0" : "1";
        System.out.println("Ergebnis für StudyOS");
        System.out.println(result);
    }
}
`;
}
