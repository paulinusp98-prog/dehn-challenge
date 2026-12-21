import { morePoses } from "./figures-more.js";

// Figuren im Raster 200×200. Pro Übung nur Gelenkpunkte, den Stil macht draw().
// Die Verläufe liegen einmal im Dokument (DEFS), jede Figur verweist darauf.
const grad = (id, stops, attrs = "") =>
  `<linearGradient id="${id}" ${attrs}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</linearGradient>`;
const radial = (id, stops, attrs = "") =>
  `<radialGradient id="${id}" ${attrs}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</radialGradient>`;
// userSpaceOnUse: sonst verschwinden exakt senkrechte oder waagrechte Linien.
const space = 'gradientUnits="userSpaceOnUse" x1="0" y1="20" x2="30" y2="190"';
const diag = 'gradientUnits="userSpaceOnUse" x1="20" y1="20" x2="220" y2="220"';

export const DEFS = `<svg class="defs" aria-hidden="true" focusable="false"><defs>
  ${grad("gA", [[0, "#ff6f66"], [1, "#ffb45c"]], diag)}
  ${grad("gA2", [[0, "#ffc2a8"], [1, "#ffe7bd"]], diag)}
  ${grad("gB", [[0, "#6fd6ff"], [1, "#9d84ff"]], diag)}
  ${grad("gB2", [[0, "#cdf1ff"], [1, "#ddd2ff"]], diag)}
  ${grad("fLimb", [[0, "#ffffff"], [1, "#a9b2da"]], space)}
  ${grad("fFar", [[0, "#6d76a3"], [1, "#454c74"]], space)}
  ${radial("fHead", [[0, "#ffffff"], [0.55, "#e2e6fb"], [1, "#9aa3cf"]], 'cx="0.38" cy="0.34" r="0.7"')}
  ${radial("fMuscle", [[0, "#ffb45c", 1], [0.45, "#ff6f66", 0.75], [1, "#ff6f66", 0]])}
  ${radial("fFloor", [[0, "#8d97ff", 0.34], [1, "#8d97ff", 0]])}
</defs></svg>`;

const points = (pts) => pts.map((p) => p.join(",")).join(" ");
const stroke = (pts, paint, width, extra = "") =>
  `<polyline points="${points(pts)}" fill="none" stroke="${paint}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const limb = (pts) => stroke(pts, "rgba(7,9,15,.55)", 13) + stroke(pts, "url(#fLimb)", 9.5);
const far = (pts) => stroke(pts, "url(#fFar)", 8.5);
const arrow = (d) => `<path class="arrow" d="${d}" fill="none" stroke="#ffc46e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>`;
const floor = (y = 182, cx = 100, rx = 88) =>
  `<ellipse cx="${cx}" cy="${y}" rx="${rx}" ry="11" fill="url(#fFloor)"/>`;
const glass = 'fill="rgba(160,175,255,.09)" stroke="rgba(200,210,255,.24)" stroke-width="1.2"';
const wall = (x, w = 10) => `<rect x="${x}" y="12" width="${w}" height="170" rx="3" ${glass}/>`;
// Gedehnter Muskel: [Mitte x, Mitte y, Radius x, Radius y, Drehung] – weiter Schein plus heller Kern.
const muscle = ([x, y, rx, ry, rot = 0]) =>
  `<g transform="rotate(${rot} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="${rx * 2}" ry="${ry * 1.6}" fill="url(#fMuscle)" opacity=".6"/>` +
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#fMuscle)"/></g>`;

function draw({ head, torso, far: farLimbs = [], near = [], muscles = [], back = "", front = "" }) {
  return back +
    farLimbs.map(far).join("") +
    `<path d="${torso}" fill="none" stroke="url(#fLimb)" stroke-width="16" stroke-linecap="round"/>` +
    near.map(limb).join("") +
    muscles.map(muscle).join("") +
    `<circle cx="${head[0]}" cy="${head[1]}" r="13.5" fill="url(#fHead)"/>` +
    front;
}

// Frontalansicht im Stehen: Beine und Schultern sind gleich, nur die Arme ändern sich.
const standLegs = [[[100, 116], [88, 148], [84, 180]], [[100, 116], [112, 148], [116, 180]]];
const shoulders = [[80, 70], [100, 62], [120, 70]];
const hangRight = [[120, 70], [130, 98], [134, 126]];
const standing = (arms, extra) => ({
  head: [100, 40], torso: "M100 60V116", near: [...standLegs, shoulders, ...arms], ...extra,
});

const poses = {
  schulterkreisen: standing(
    [[[80, 70], [62, 96], [52, 120]], [[120, 70], [138, 96], [148, 120]]],
    {
      muscles: [[80, 70, 10, 10], [120, 70, 10, 10]],
      back: floor(),
      front: arrow("M62 72a19 19 0 0 1 14-22M70 45l7 5-6 7") +
        arrow("M138 72a19 19 0 0 0-14-22M130 45l-7 5 6 7") +
        arrow("M36 104q-8 14 0 30M30 126l6 9 6-8M164 104q8 14 0 30M170 126l-6 9-6-8"),
    },
  ),

  nacken: {
    head: [82, 44], torso: "M95 62Q100 66 100 78V116",
    near: [...standLegs, [[78, 68], [100, 63], [122, 74]], [[122, 74], [132, 102], [136, 130]]],
    muscles: [[108, 62, 13, 6, 28]],
    back: floor(),
    // Arm liegt vor dem Kopf, damit die Hand oben sichtbar ist
    front: limb([[78, 68], [46, 44], [70, 28], [87, 31]]) + arrow("M146 116v24M140 134l6 8 6-8"),
  },

  brust: standing(
    [[[80, 70], [48, 70], [47, 36]], hangRight],
    { muscles: [[90, 78, 11, 8, 10]], back: floor() + wall(34), front: arrow("M118 44q14 4 18 18M130 60l6 4 3-8") },
  ),

  "schulter-hinten": standing(
    [[[80, 70], [114, 80], [154, 80]], [[120, 70], [128, 110], [108, 66]]],
    { muscles: [[80, 72, 11, 9]], back: floor(), front: arrow("M160 96h-24M143 90l-8 6 8 6") },
  ),

  trizeps: standing(
    [[[80, 70], [84, 16], [108, 56]], [[120, 70], [134, 38], [88, 16]]],
    { muscles: [[81, 44, 6, 17, 4]], back: floor(), front: arrow("M106 10h22M121 4l8 6-8 6") },
  ),

  quadrizeps: {
    head: [110, 36], torso: "M107 56L101 108",
    far: [[[101, 108], [107, 144], [105, 180], [118, 180]], [[106, 62], [134, 82], [163, 72]]],
    near: [[[101, 108], [99, 148], [72, 114], [68, 104]], [[106, 62], [78, 84], [72, 110]]],
    muscles: [[101, 130, 6, 17, 4]],
    back: floor() + wall(166),
  },

  wade: {
    head: [134, 50], torso: "M123 68L96 112",
    far: [[[96, 112], [134, 138], [128, 180], [142, 180]]],
    near: [[[96, 112], [72, 146], [48, 180], [64, 180]], [[123, 70], [142, 94], [167, 74]]],
    muscles: [[61, 160, 15, 7, -53]],
    back: floor() + wall(170),
  },

  hueftbeuger: {
    head: [99, 58], torso: "M98 79Q94 105 99 132",
    far: [[[99, 132], [141, 134], [141, 180], [156, 180]]],
    near: [[[99, 132], [72, 174], [32, 178]], [[97, 86], [108, 114], [137, 130]]],
    muscles: [[92, 147, 8, 15, 33]],
    back: floor() + `<rect x="54" y="176" width="38" height="8" rx="4" ${glass}/>`,
    front: arrow("M108 154h20M121 148l7 6-7 6"),
  },

  "katze-kuh": {
    head: [155, 138], torso: "M136 118Q102 68 62 128",
    far: [[[62, 128], [74, 176], [44, 178]], [[138, 120], [156, 150], [156, 178]]],
    near: [[[62, 128], [60, 176], [28, 178]], [[138, 120], [138, 150], [140, 178]]],
    muscles: [[100, 97, 28, 8]],
    back: floor() + `<path d="M138 120Q102 158 62 128" fill="none" stroke="#7e88b8" stroke-width="3" stroke-dasharray="3 7" stroke-linecap="round"/>` +
      `<circle cx="160" cy="100" r="13" fill="none" stroke="#7e88b8" stroke-width="2.5" stroke-dasharray="3 6"/>`,
    front: arrow("M100 80V56M93 63l7-8 7 8M100 148v20M93 161l7 8 7-8"),
  },

  kindhaltung: {
    head: [145, 166], torso: "M126 160Q102 126 60 156",
    near: [[[58, 158], [110, 176], [58, 178], [42, 173]], [[128, 162], [158, 176], [188, 178]]],
    muscles: [[96, 142, 26, 8, 1]],
    back: floor(),
    front: arrow("M164 158h24M182 152l7 6-7 6"),
  },

  schmetterling: {
    head: [100, 46], torso: "M100 66V140",
    near: [[[96, 144], [30, 146], [95, 176]], [[104, 144], [170, 146], [105, 176]],
      [[78, 82], [100, 72], [122, 82]], [[78, 82], [60, 126], [93, 171]], [[122, 82], [140, 126], [107, 171]]],
    muscles: [[62, 158, 24, 7, -25], [138, 158, 24, 7, 25]],
    back: floor(182),
    front: arrow("M30 112v20M24 125l6 7 6-7M170 112v20M164 125l6 7 6-7"),
  },

  beinrueckseite: {
    head: [28, 155], torso: "M47 161L102 163",
    far: [[[102, 163], [142, 167], [180, 170], [182, 155]]],
    near: [[[102, 163], [112, 118], [123, 70], [108, 66]], [[52, 161], [74, 142], [97, 121]]],
    muscles: [[112, 141, 7, 19, 12]],
    back: floor(174),
    front: `<path d="M94 122L111 63q7-5 9 4L101 122" fill="none" stroke="#8fdcff" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>`,
  },

  figur4: {
    head: [28, 155], torso: "M47 161L100 160",
    far: [[[100, 160], [112, 98], [160, 102], [168, 90]]],
    near: [[[100, 160], [156, 128], [116, 101], [106, 90]], [[52, 160], [80, 150], [106, 129]]],
    muscles: [[102, 158, 12, 10]],
    back: floor(174),
    front: arrow("M94 76H70M77 70l-8 6 8 6"),
  },

  // Von oben gesehen: auf der Matte liegend, Arme ausgebreitet, Knie zur Seite
  drehsitz: {
    head: [96, 32], torso: "M99 54Q94 84 102 112",
    far: [[[102, 112], [148, 122], [134, 162]]],
    near: [[[28, 62], [100, 60], [172, 62]], [[102, 112], [146, 100], [160, 144]]],
    muscles: [[94, 104, 10, 14, -15], [84, 68, 12, 8]],
    back: `<rect x="14" y="10" width="172" height="180" rx="22" fill="rgba(160,175,255,.06)" stroke="rgba(200,210,255,.14)"/>`,
    front: arrow("M122 84q28-6 42 12M157 95l8 2 1-10") + arrow("M74 32H60M66 26l-7 6 7 6"),
  },
};

Object.assign(poses, morePoses({ limb, arrow, floor, wall, glass, standing, standLegs, shoulders, hangRight }));

export const hasFigure = (id) => id in poses;

export function figure(id, { mirror = false } = {}) {
  return `<svg class="figure${mirror ? " mirror" : ""}" viewBox="0 0 200 200" role="img" aria-label="Figur zur Übung">${draw(poses[id])}</svg>`;
}
