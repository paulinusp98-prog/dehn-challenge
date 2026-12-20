// Strichfiguren im Raster 200×200. Pro Übung nur Gelenkpunkte, den Stil macht draw().
const line = (cls, pts) => `<polyline class="${cls}" points="${pts.map((p) => p.join(",")).join(" ")}"/>`;
const path = (cls, d) => `<path class="${cls}" d="${d}"/>`;
const floor = (y = 182) => path("floor", `M10 ${y}H190`);
const wall = (x, w = 10) => `<rect class="prop" x="${x}" y="12" width="${w}" height="170" rx="2"/>`;
// Gedehnter Muskel: [Mitte x, Mitte y, Radius x, Radius y, Drehung]
const muscle = ([x, y, rx, ry, rot = 0]) =>
  `<ellipse class="muscle" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x} ${y})"/>`;

function draw({ head, torso, far = [], near = [], muscles = [], back = "", front = "" }) {
  return back +
    far.map((l) => line("limb far", l)).join("") +
    path("torso", torso) +
    near.map((l) => line("limb", l)).join("") +
    muscles.map(muscle).join("") +
    `<circle class="head" cx="${head[0]}" cy="${head[1]}" r="13"/>` +
    front;
}

// Frontalansicht im Stehen: Beine und Schultern sind gleich, nur die Arme ändern sich.
const standLegs = [[[100, 116], [88, 148], [84, 180]], [[100, 116], [112, 148], [116, 180]]];
const shoulders = [[80, 70], [100, 62], [120, 70]];
const hangLeft = [[80, 70], [70, 98], [66, 126]];
const hangRight = [[120, 70], [130, 98], [134, 126]];
const standing = (arms, extra) => ({
  head: [100, 40], torso: "M100 56V116", near: [...standLegs, shoulders, ...arms], ...extra,
});

const poses = {
  schulterkreisen: standing(
    [[[80, 70], [62, 96], [52, 120]], [[120, 70], [138, 96], [148, 120]]],
    {
      muscles: [[80, 70, 11, 11], [120, 70, 11, 11]],
      back: floor(),
      front: path("arrow", "M62 72a19 19 0 0 1 14-22M70 45l7 5-6 7") +
        path("arrow", "M138 72a19 19 0 0 0-14-22M130 45l-7 5 6 7") +
        path("arrow", "M36 104q-8 14 0 30M30 126l6 9 6-8M164 104q8 14 0 30M170 126l-6 9-6-8"),
    },
  ),

  nacken: {
    head: [82, 44], torso: "M93 57Q100 62 100 76V116",
    near: [...standLegs, [[78, 66], [100, 62], [122, 74]], [[122, 74], [132, 102], [136, 130]]],
    muscles: [[108, 62, 15, 6, 28]],
    back: floor(),
    // Arm liegt vor dem Kopf, damit die Hand oben sichtbar ist
    front: line("limb", [[78, 66], [46, 44], [72, 28], [88, 32]]) + path("arrow", "M146 120v22M140 136l6 8 6-8"),
  },

  brust: standing(
    [[[80, 70], [48, 70], [47, 36]], hangRight],
    { muscles: [[89, 80, 13, 9, 10]], back: floor() + wall(34), front: path("arrow", "M118 44q14 4 18 18M130 60l6 4 3-8") },
  ),

  "schulter-hinten": standing(
    [[[80, 70], [114, 78], [154, 78]], [[120, 70], [128, 108], [108, 66]]],
    { muscles: [[80, 71, 12, 10]], back: floor(), front: path("arrow", "M158 96h-22M143 90l-8 6 8 6") },
  ),

  trizeps: standing(
    [[[80, 70], [86, 12], [108, 58]], [[120, 70], [134, 40], [90, 13]]],
    { muscles: [[82, 44, 7, 20, 6]], back: floor(), front: path("arrow", "M102 8h22M117 2l8 6-8 6") },
  ),

  quadrizeps: {
    head: [110, 36], torso: "M107 52L101 108",
    far: [[[101, 108], [107, 144], [105, 180], [118, 180]], [[106, 62], [134, 82], [163, 72]]],
    near: [[[101, 108], [99, 148], [74, 114], [69, 104]], [[106, 62], [82, 86], [75, 112]]],
    muscles: [[106, 128, 7, 20, 4]],
    back: floor() + wall(166),
  },

  wade: {
    head: [134, 50], torso: "M125 65L96 112",
    far: [[[96, 112], [134, 138], [128, 180], [142, 180]]],
    near: [[[96, 112], [72, 146], [48, 180], [64, 180]], [[123, 70], [142, 94], [167, 74]]],
    muscles: [[61, 157, 17, 8, -55]],
    back: floor() + wall(170),
  },

  hueftbeuger: {
    head: [99, 60], torso: "M98 77Q94 105 99 132",
    far: [[[99, 132], [141, 134], [141, 180], [156, 180]]],
    near: [[[99, 132], [72, 174], [32, 178]], [[97, 86], [108, 114], [137, 130]]],
    muscles: [[93, 147, 8, 17, 33]],
    back: floor() + `<rect class="prop" x="56" y="176" width="34" height="7" rx="3"/>`,
    front: path("arrow", "M108 150h18M120 144l7 6-7 6"),
  },

  "katze-kuh": {
    head: [153, 140], torso: "M138 120Q102 66 62 128",
    far: [[[62, 128], [74, 176], [44, 178]], [[138, 120], [154, 150], [154, 178]]],
    near: [[[62, 128], [60, 176], [28, 178]], [[138, 120], [138, 150], [140, 178]]],
    muscles: [[100, 97, 31, 9]],
    back: floor() + path("ghost", "M138 120Q102 158 62 128") + `<circle class="ghost" cx="160" cy="100" r="13"/>`,
    front: path("arrow", "M100 80V56M93 63l7-8 7 8M100 148v20M93 161l7 8 7-8"),
  },

  kindhaltung: {
    head: [142, 167], torso: "M128 162Q102 126 58 158",
    near: [[[58, 158], [110, 176], [58, 178], [42, 173]], [[128, 162], [155, 176], [186, 178]]],
    muscles: [[96, 143, 28, 9, 1]],
    back: floor(),
    front: path("arrow", "M162 160h24M180 154l7 6-7 6"),
  },

  schmetterling: {
    head: [100, 42], torso: "M100 58V140",
    near: [[[96, 140], [34, 148], [97, 174]], [[104, 140], [166, 148], [103, 174]],
      [[78, 72], [100, 64], [122, 72]], [[78, 72], [66, 116], [94, 170]], [[122, 72], [134, 116], [106, 170]]],
    muscles: [[62, 144, 24, 8, -7], [138, 144, 24, 8, 7]],
    back: floor(),
    front: path("arrow", "M30 122v16M24 132l6 7 6-7M170 122v16M164 132l6 7 6-7"),
  },

  beinrueckseite: {
    head: [30, 155], torso: "M45 161L102 163",
    far: [[[102, 163], [142, 167], [180, 170], [182, 155]]],
    near: [[[102, 163], [112, 118], [123, 70], [108, 66]], [[52, 161], [74, 142], [97, 121]]],
    muscles: [[113, 140, 8, 22, 12]],
    back: floor(174),
    front: path("towel", "M94 122L111 63q7-5 9 4L101 122"),
  },

  figur4: {
    head: [30, 155], torso: "M45 161L100 160",
    far: [[[100, 160], [112, 98], [160, 102], [168, 90]]],
    near: [[[100, 160], [156, 128], [116, 101], [106, 90]], [[52, 160], [80, 150], [106, 129]]],
    muscles: [[103, 158, 14, 11]],
    back: floor(174),
    front: path("arrow", "M94 76H70M77 70l-8 6 8 6"),
  },

  // Von oben gesehen: auf der Matte liegend, Arme ausgebreitet, Knie zur Seite
  drehsitz: {
    head: [96, 34], torso: "M100 50Q94 84 102 112",
    far: [[[102, 112], [148, 122], [134, 162]]],
    near: [[[28, 62], [100, 60], [172, 62]], [[102, 112], [146, 100], [160, 144]]],
    muscles: [[92, 105, 12, 17, -15], [84, 70, 14, 9]],
    back: `<rect class="prop" x="14" y="10" width="172" height="180" rx="14" opacity=".35"/>`,
    front: path("arrow", "M122 84q28-6 42 12M157 95l8 2 1-10") + path("arrow", "M76 34H62M68 29l-7 5 7 5"),
  },
};

export const hasFigure = (id) => id in poses;

export function figure(id) {
  return `<svg class="figure" viewBox="0 0 200 200" role="img" aria-label="Strichfigur zur Übung">${draw(poses[id])}</svg>`;
}
