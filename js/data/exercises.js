const video = (name) =>
  "https://www.youtube.com/results?search_query=" + encodeURIComponent(`${name} dehnen Physiotherapie`);

export const REGIONS = [
  { id: "nacken", label: "Nacken & Schultern" },
  { id: "rumpf", label: "Rumpf" },
  { id: "huefte", label: "Hüfte" },
  { id: "beine", label: "Beine" },
];

const list = [
  {
    id: "schulterkreisen", region: "nacken", name: "Schulterkreisen & Armschwingen", target: "Schultern, Kreislauf",
    position: "Stehen", sided: false, seconds: 45, search: "Schulterkreisen Armschwingen Aufwärmen",
    steps: ["Stell dich hüftbreit hin, Knie locker.", "Kreise die Schultern groß nach hinten.", "Schwinge dann beide Arme locker vor und zurück."],
    mistakes: ["Zu schnell und ruckartig schwingen."],
    easier: "Nur die Schultern kreisen, Arme hängen lassen.",
  },
  {
    id: "nacken", region: "nacken", name: "Nacken seitlich dehnen", target: "Oberer Trapezmuskel",
    position: "Stehen", sided: true, seconds: 30,
    steps: ["Neige den Kopf zur einen Seite, Ohr Richtung Schulter.", "Zieh die andere Schulter aktiv nach unten.", "Leg die Hand auf den Kopf und zieh nur ganz sanft.", "Bei „Links“ spürst du die linke Nackenseite."],
    mistakes: ["Den Kopf drehen.", "Die Schulter hochziehen."],
    easier: "Ohne Hand, nur das Gewicht des Kopfes wirken lassen.",
  },
  {
    id: "brust", region: "nacken", name: "Brustdehnung an der Wand", target: "Brustmuskel, vordere Schulter",
    position: "Stehen", sided: true, seconds: 30, search: "Brustdehnung Türrahmen",
    steps: ["Leg Unterarm und Hand an Türrahmen oder Wand, Ellbogen auf Schulterhöhe.", "Geh mit dem Fuß derselben Seite einen kleinen Schritt vor.", "Dreh den Oberkörper sanft vom Arm weg."],
    mistakes: ["Ins Hohlkreuz fallen.", "Schulter Richtung Ohr ziehen."],
    easier: "Ellbogen etwas tiefer ansetzen und weniger weit drehen.",
  },
  {
    id: "schulter-hinten", region: "nacken", name: "Arm vor der Brust heranziehen", target: "Hintere Schulter",
    position: "Stehen", sided: true, seconds: 30,
    steps: ["Streck einen Arm quer vor die Brust.", "Zieh ihn mit dem anderen Unterarm sanft zu dir.", "Die Schultern bleiben tief und zeigen nach vorne."],
    mistakes: ["Den Oberkörper mitdrehen.", "Direkt am Ellbogengelenk ziehen."],
    easier: "Den gedehnten Arm leicht beugen.",
  },
  {
    id: "trizeps", region: "nacken", name: "Trizeps über Kopf", target: "Trizeps, Latissimus",
    position: "Stehen", sided: true, seconds: 30,
    steps: ["Heb einen Arm und lass die Hand hinter dem Kopf zwischen die Schulterblätter sinken.", "Greif mit der anderen Hand den Ellbogen.", "Zieh ihn sanft Richtung Kopfmitte, Bauch anspannen."],
    mistakes: ["Den Kopf nach vorne drücken.", "Ins Hohlkreuz gehen."],
    easier: "Den Ellbogen nur halten, ohne zu ziehen.",
  },
  {
    id: "quadrizeps", region: "beine", name: "Oberschenkel vorne im Stand", target: "Quadrizeps",
    position: "Stehen (festhalten)", sided: true, seconds: 30, search: "Quadrizeps im Stehen",
    steps: ["Halt dich an Wand oder Stuhl fest.", "Fass den Fuß und zieh die Ferse Richtung Po.", "Knie nebeneinander, Po anspannen, Becken aufrichten."],
    mistakes: ["Hohlkreuz machen.", "Das Knie zur Seite ausweichen lassen."],
    easier: "Ein Handtuch um den Knöchel legen, falls du den Fuß nicht erreichst.",
  },
  {
    id: "wade", region: "beine", name: "Wadendehnung an der Wand", target: "Wade",
    position: "Stehen", sided: true, seconds: 30,
    steps: ["Hände an die Wand, ein Bein weit nach hinten.", "Hinteres Bein gestreckt, Ferse bleibt am Boden.", "Fußspitzen zeigen nach vorne, vorderes Knie beugen."],
    mistakes: ["Die hintere Ferse hebt ab.", "Den hinteren Fuß nach außen drehen."],
    easier: "Den Schritt kleiner machen.",
  },
  {
    id: "hueftbeuger", region: "huefte", name: "Hüftbeuger im Halbknien", target: "Hüftbeuger",
    position: "Knien", sided: true, seconds: 45,
    steps: ["Knie auf ein Kissen, das andere Bein vorne aufstellen. Bei „Links“ ist das linke Knie unten.", "Spann den Po an und richte das Becken leicht auf.", "Schieb die Hüfte nur wenig nach vorne, bis es vorne an der Hüfte zieht."],
    mistakes: ["Ins Hohlkreuz fallen.", "Sich weit nach vorne lehnen, ohne den Po anzuspannen."],
    easier: "Weniger weit schieben und an einem Stuhl festhalten.",
  },
  {
    id: "katze-kuh", region: "rumpf", name: "Katze-Kuh", target: "Wirbelsäule (Mobilisation)",
    position: "Vierfüßler", sided: false, seconds: 45, search: "Katze Kuh Übung Wirbelsäule",
    steps: ["Hände unter die Schultern, Knie unter die Hüften.", "Ausatmen: Rücken rund machen, Kinn zur Brust.", "Einatmen: Bauch sinken lassen, Blick nach vorne. Ganz langsam."],
    mistakes: ["Hastig wechseln.", "Den Nacken weit überstrecken."],
    easier: "Bei empfindlichen Handgelenken auf die Unterarme stützen.",
  },
  {
    id: "kindhaltung", region: "rumpf", name: "Kindhaltung mit langen Armen", target: "Rücken, Latissimus",
    position: "Knien", sided: false, seconds: 45, search: "Kindhaltung Rücken",
    steps: ["Setz den Po Richtung Fersen.", "Schieb die Arme weit nach vorne.", "Stirn ablegen und in den Rücken atmen."],
    mistakes: ["Die Schultern zu den Ohren ziehen."],
    easier: "Kissen zwischen Po und Fersen oder unter die Stirn legen.",
  },
  {
    id: "schmetterling", region: "huefte", name: "Schmetterling", target: "Innenschenkel (Adduktoren)",
    position: "Sitzen", sided: false, seconds: 45, search: "Schmetterling Adduktoren",
    steps: ["Setz dich aufrecht hin, Fußsohlen aneinander.", "Halt die Füße fest und lass die Knie nach außen sinken.", "Für mehr Zug mit geradem Rücken leicht vorbeugen."],
    mistakes: ["Mit den Knien wippen.", "Den Rücken rund machen."],
    easier: "Füße weiter weg vom Körper oder auf ein Kissen setzen.",
  },
  {
    id: "beinrueckseite", region: "beine", name: "Beinrückseite mit Handtuch", target: "Beinrückseite (Hamstrings)",
    position: "Rückenlage", sided: true, seconds: 45, search: "Beinrückseite Handtuch Rückenlage",
    steps: ["Leg dich auf den Rücken, Handtuch um den Fuß.", "Heb das Bein, das Knie darf leicht gebeugt bleiben.", "Zieh die Fußspitze zu dir, Rücken und Kopf bleiben am Boden."],
    mistakes: ["Den Po vom Boden heben.", "Das Knie mit Gewalt durchdrücken."],
    easier: "Das andere Bein aufstellen.",
  },
  {
    id: "figur4", region: "huefte", name: "Figur 4 (Knöchel aufs Knie)", target: "Gesäß, Piriformis",
    position: "Rückenlage", sided: true, seconds: 45, search: "Piriformis Figur 4 Rückenlage",
    steps: ["Rückenlage, Füße aufgestellt. Bei „Links“ kommt der linke Knöchel aufs rechte Knie.", "Greif hinter den unteren Oberschenkel.", "Zieh beide Beine sanft zur Brust, Kopf bleibt liegen."],
    mistakes: ["Kopf und Schultern anheben.", "Gegen das obere Knie drücken, bis es wehtut."],
    easier: "Den unteren Fuß am Boden lassen.",
  },
  {
    id: "drehsitz", region: "rumpf", name: "Liegender Drehsitz", target: "Wirbelsäule, Brustkorb, Gesäß",
    position: "Rückenlage", sided: true, seconds: 30, search: "Drehdehnung Rückenlage",
    steps: ["Rückenlage, Arme zur Seite ausbreiten.", "Knie anziehen und zur Seite sinken lassen. Bei „Links“ gehen sie nach links.", "Beide Schultern bleiben am Boden, ruhig atmen."],
    mistakes: ["Die Gegenschulter abheben.", "Die Knie mit Schwung fallen lassen."],
    easier: "Ein Kissen unter die Knie legen.",
  },
];

export const exercises = list.map(({ search, ...e }) => ({ ...e, videoUrl: video(search || e.name) }));
