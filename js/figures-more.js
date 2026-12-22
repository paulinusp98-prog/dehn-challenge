// Figuren der weiteren Varianten. Gleicher Stil wie figures.js, gebaut aus wenigen Grundhaltungen.
export function morePoses({ limb, arrow, floor, wall, glass, standing, hangRight }) {
  const post = 'stroke="rgba(200,210,255,.24)" stroke-width="3" stroke-linecap="round"';

  // Stuhl von vorn: Sitzfläche, Lehne, Beine.
  const chairBack = `<rect x="66" y="66" width="68" height="62" rx="8" ${glass}/><rect x="60" y="124" width="80" height="9" rx="4" ${glass}/>` +
    `<path d="M66 133V180M134 133V180" ${post}/>`;
  const sitLegs = [[[92, 122], [76, 134], [74, 180]], [[108, 122], [124, 134], [126, 180]]];
  // Sitzend von vorn: Kopf, Arme (ab Schulter), Muskeln, Zusatz
  const chair = (arms, muscles, extra = "", { head = [100, 42], torso = "M100 62V122", sh = [[80, 72], [100, 64], [120, 72]], legs = sitLegs, top = "" } = {}) => ({
    head, torso, near: [...legs, sh, ...arms], muscles, back: floor() + chairBack, front: extra + top,
  });

  // Sitz am Boden von vorn
  const longLeg = [[104, 146], [150, 162], [186, 176]];

  // Von oben: liegt auf der Matte, Kopf oben
  const mat = `<rect x="14" y="8" width="172" height="184" rx="22" fill="rgba(160,175,255,.06)" stroke="rgba(200,210,255,.14)"/>`;

  // Seitlage: Kopf links
  const sideHead = [30, 150];
  const sideTorso = "M50 158L104 164";

  // Halbknien, Blick nach rechts
  const cushion = (x) => `<rect x="${x}" y="176" width="38" height="8" rx="4" ${glass}/>`;
  const kneel = ({ arms, farArms = [], muscles, extra = "", head = [99, 58], torso = "M98 79Q94 105 99 132" }) => ({
    head, torso, far: [[[99, 132], [141, 134], [141, 180], [156, 180]], ...farArms],
    near: [[[99, 132], [72, 174], [32, 178]], ...arms], muscles,
    back: floor() + cushion(54), front: extra,
  });

  // Stuhl von der Seite: rechts von der Person (Lehne rechts) oder links von ihr
  const chairRight = `<rect x="152" y="112" width="34" height="8" rx="4" ${glass}/><rect x="180" y="70" width="8" height="112" rx="4" ${glass}/><path d="M156 120V180" ${post}/>`;
  const chairLeft = `<rect x="20" y="130" width="34" height="8" rx="4" ${glass}/><rect x="14" y="80" width="8" height="102" rx="4" ${glass}/><path d="M50 138V180" ${post}/>`;

  const up = (x, y) => arrow(`M${x} ${y}v-20M${x - 6} ${y - 13}l6-8 6 8`);
  const down = (x, y) => arrow(`M${x} ${y}v20M${x - 6} ${y + 13}l6 8 6-8`);
  const right = (x, y) => arrow(`M${x} ${y}h22M${x + 15} ${y - 6}l8 6-8 6`);
  const left = (x, y) => arrow(`M${x} ${y}h-22M${x - 15} ${y - 6}l-8 6 8 6`);

  return {
    marschieren: {
      head: [100, 38], torso: "M100 58V112",
      far: [[[100, 112], [96, 146], [92, 180]], [[100, 66], [76, 84], [92, 100]]],
      near: [[[100, 112], [134, 122], [130, 156], [140, 160]], [[100, 66], [122, 88], [140, 70]]],
      back: floor(), front: up(156, 156) + up(52, 120),
    },
    kniehebe: {
      head: [100, 38], torso: "M100 58V112",
      near: [[[100, 112], [112, 148], [116, 180]], [[100, 112], [66, 112], [78, 148]], [[80, 68], [100, 60], [120, 68]],
        [[80, 68], [48, 74], [40, 50]], [[120, 68], [100, 96], [74, 106]]],
      muscles: [[100, 108, 10, 9]], back: floor(), front: up(44, 140),
    },
    "kniebeugen-klein": {
      head: [96, 46], torso: "M94 66L84 116",
      far: [[[84, 116], [116, 142], [104, 180], [118, 180]], [[94, 74], [126, 84], [156, 80]]],
      near: [[[84, 116], [112, 148], [94, 180], [110, 180]], [[94, 74], [124, 90], [156, 90]]],
      muscles: [[100, 132, 14, 7, 40]], back: floor(), front: down(58, 96),
    },
    "trapezius-sitz": chair([[[80, 72], [70, 100], [80, 124]], [[120, 72], [130, 100], [120, 124]]], [[110, 62, 13, 6, 30]],
      arrow("M62 30q-12 14-6 32M48 56l8 8 6-10"), { head: [86, 52], torso: "M97 66Q100 68 100 80V122" }),
    levator: chair([[[120, 72], [132, 100], [128, 132]]], [[109, 66, 8, 14, 35]], down(146, 40),
      { head: [84, 52], torso: "M97 66Q100 68 100 80V122", top: limb([[80, 72], [58, 40], [86, 36]]) }),
    "quad-seite": {
      head: sideHead, torso: sideTorso, far: [[[104, 164], [144, 170], [184, 172]]],
      near: [[[104, 164], [146, 154], [116, 126]], [[60, 158], [86, 132], [116, 126]], [[56, 162], [30, 176], [16, 158]]],
      muscles: [[126, 156, 20, 7, -12]], back: floor(176), front: arrow("M140 112q-18-10-36-4M104 108l9-7M104 108l8 7"),
    },
    "quad-bauch": {
      head: [30, 146], torso: "M50 160L104 168", far: [[[104, 168], [144, 172], [184, 174]]],
      near: [[[104, 168], [148, 170], [122, 128]], [[62, 158], [92, 126], [122, 128]], [[58, 164], [46, 178], [20, 176]]],
      muscles: [[126, 171, 20, 7]], back: floor(178), front: arrow("M146 118q-10-12-28-10M118 108l9-6M118 108l7 8"),
    },
    "wade-knie": {
      head: [132, 58], torso: "M122 76L96 118",
      far: [[[96, 118], [136, 142], [128, 180], [142, 180]]],
      near: [[[96, 118], [98, 152], [62, 180], [78, 180]], [[122, 78], [142, 100], [167, 82]]],
      muscles: [[76, 169, 14, 6, -38]], back: floor() + wall(170), front: down(56, 112),
    },
    ausfallschritt: {
      head: [106, 56], torso: "M105 76Q100 102 100 130",
      far: [[[100, 130], [146, 134], [148, 180], [163, 180]]],
      near: [[[100, 130], [62, 166], [20, 176]], [[105, 84], [120, 112], [140, 130]]],
      muscles: [[88, 143, 7, 15, 48]], back: floor(), front: right(108, 156),
    },
    "hueftbeuger-arm": kneel({
      arms: [[[97, 86], [112, 50], [96, 16]]], farArms: [[[99, 86], [118, 112], [130, 132]]],
      muscles: [[92, 147, 8, 15, 33], [96, 104, 6, 18]], extra: right(114, 154),
    }),
    "sitz-bein": {
      head: [104, 100], torso: "M90 112Q70 132 62 164",
      far: [[[62, 164], [96, 142], [108, 172]]],
      near: [[[62, 164], [116, 170], [168, 172], [168, 154]], [[90, 118], [122, 144], [160, 160]]],
      muscles: [[104, 172, 24, 6]], back: floor(178), front: arrow("M128 90q22 6 28 28M156 118l-9-6M156 118l2-11"),
    },
    "piriformis-sitz": {
      head: [66, 66], torso: "M68 86L76 162",
      far: [[[76, 164], [130, 170], [184, 174]]],
      near: [[[76, 162], [112, 114], [130, 174], [144, 174]], [[70, 94], [92, 134], [112, 120]], [[66, 96], [46, 132], [36, 174]]],
      muscles: [[80, 158, 12, 10]], back: floor(178), front: left(140, 98),
    },
    "sitz-rotation": {
      head: [92, 52], torso: "M94 72Q100 110 96 156",
      far: [longLeg.map(([x, y]) => [x - 8, y + 8])],
      near: [[[92, 160], [128, 114], [120, 174], [134, 174]], [[76, 88], [96, 80], [116, 90]],
        [[116, 90], [152, 128], [146, 174]], [[76, 88], [88, 128], [132, 124]]],
      muscles: [[94, 154, 12, 10]], back: floor(180), front: arrow("M68 26q24-18 50-2M68 26l11-1M68 26l3-11"),
    },
    neunzig: {
      head: [104, 60], torso: "M101 80L92 148",
      near: [[[92, 150], [148, 166], [96, 180]], [[92, 150], [46, 164], [30, 134]], [[100, 88], [130, 120], [132, 164]], [[100, 88], [84, 126], [112, 170]]],
      muscles: [[92, 150, 13, 10], [120, 158, 18, 6, 16]], back: floor(182), front: arrow("M140 62q14 8 18 24M158 86l-8-6M158 86l3-10"),
    },

    // Wade: auf der Stufe, Ferse ragt über die Kante nach unten
    "wade-stufe": {
      head: [112, 34], torso: "M108 54L104 104",
      far: [[[104, 104], [114, 132], [114, 158], [130, 158]]],
      near: [[[104, 104], [96, 136], [90, 168], [108, 157]], [[108, 62], [122, 92], [156, 92]]],
      muscles: [[95, 141, 7, 15, 11]],
      back: floor() + `<rect x="103" y="162" width="83" height="20" rx="3" ${glass}/><rect x="162" y="142" width="24" height="20" rx="3" ${glass}/>` +
        `<path d="M158 93V162M138 98L190 84" stroke="rgba(200,210,255,.45)" stroke-width="4" stroke-linecap="round"/>`,
      front: down(68, 160),
    },

    // Brust
    "brust-hoch": standing(
      [[[80, 70], [49, 52], [47, 18]], hangRight],
      { muscles: [[82, 80, 12, 7, 35]], back: floor() + wall(34), front: arrow("M118 44q14 4 18 18M130 60l6 4 3-8") },
    ),
    "brust-tuer": {
      head: [100, 40], torso: "M100 60V116",
      near: [[[100, 116], [114, 144], [118, 172]], [[100, 116], [84, 148], [88, 184]],
        [[80, 70], [100, 62], [120, 70]], [[80, 70], [48, 70], [47, 36]], [[120, 70], [152, 70], [153, 36]]],
      muscles: [[87, 79, 10, 8, -10], [113, 79, 10, 8, 10]],
      back: floor() + wall(32) + wall(158) + `<rect x="32" y="6" width="136" height="9" rx="3" ${glass}/>`,
    },

    // Latissimus
    "lat-tisch": {
      head: [132, 112], torso: "M70 100Q94 108 118 105",
      far: [[[70, 100], [86, 140], [84, 180], [98, 180]], [[118, 100], [146, 94], [172, 93]]],
      near: [[[70, 102], [68, 141], [66, 180], [80, 180]]],
      muscles: [[110, 106, 13, 8, -5]],
      back: floor() + `<rect x="144" y="99" width="46" height="8" rx="4" ${glass}/><path d="M150 107V180M184 107V180" ${post}/>`,
      front: limb([[118, 105], [144, 100], [170, 95]]) + down(108, 124),
    },
    "lat-stuhl": {
      head: [140, 145], torso: "M68 122Q92 134 122 136",
      far: [[[68, 122], [92, 174], [58, 178]], [[122, 132], [156, 106], [160, 74]]],
      near: [[[68, 122], [76, 176], [40, 178]], [[122, 136], [162, 108], [168, 76]]],
      muscles: [[106, 133, 17, 8, 10]], back: floor() + chairRight,
      front: down(106, 152),
    },
    "kindhaltung-seit": {
      head: [145, 62], torso: "M98 148Q82 104 128 76",
      near: [[[94, 150], [58, 124], [95, 178]], [[106, 150], [144, 128], [107, 178]],
        [[118, 64], [128, 76], [138, 88]], [[118, 64], [136, 43], [157, 25]], [[138, 88], [163, 73], [182, 50]]],
      muscles: [[94, 106, 9, 24, 18]], back: mat,
      front: arrow("M82 46q14-24 48-22M130 24l-9-7M130 24l-8 8"),
    },

    // Oberschenkel vorne: hinterer Fuß auf dem Stuhl
    "quad-sofa": {
      head: [103, 52], torso: "M101 73Q97 100 98 130",
      far: [[[98, 130], [140, 134], [140, 180], [155, 180]]],
      near: [[[98, 130], [70, 174], [54, 126], [34, 127]], [[100, 82], [112, 110], [134, 130]]],
      muscles: [[88, 150, 8, 17, 34]], back: floor() + cushion(52) + chairLeft,
      front: up(128, 74),
    },

    // Beinrückseite: Ferse an der Wand neben der Tür
    "bein-wand": {
      head: [28, 157], torso: "M47 163L102 164",
      far: [[[102, 166], [146, 172], [184, 174]]],
      near: [[[102, 164], [108, 118], [112, 70], [96, 66]], [[52, 162], [76, 174], [94, 175]]],
      muscles: [[110, 134, 7, 20, 7]], back: floor(176) + wall(117, 11),
      front: up(142, 82),
    },

    // Hüfte innen
    "wand-graetsche": {
      head: [100, 174], torso: "M100 152V114",
      near: [[[94, 112], [62, 78], [30, 42]], [[106, 112], [138, 78], [170, 42]],
        [[79, 148], [100, 154], [121, 148]], [[79, 148], [56, 160], [34, 174]], [[121, 148], [144, 160], [166, 174]]],
      muscles: [[84, 95, 7, 18, -45], [116, 95, 7, 18, 45]],
      back: `<rect x="10" y="8" width="180" height="108" rx="6" ${glass}/>`,
      front: arrow("M22 62q-8 18 2 36M24 98l-8-7M24 98l2-11M178 62q8 18-2 36M176 98l8-7M176 98l-2-11"),
    },
    "adduktor-knien": {
      head: [94, 92], torso: "M95 112V124",
      near: [[[92, 126], [94, 176]], [[108, 126], [146, 148], [180, 176], [192, 178]],
        [[70, 122], [95, 114], [120, 122]], [[70, 122], [66, 152], [68, 180], [58, 180]], [[120, 122], [124, 152], [122, 180], [132, 180]]],
      muscles: [[145, 151, 23, 7, 38]],
      back: floor(182) + `<rect x="76" y="176" width="36" height="9" rx="4" ${glass}/>`,
      front: right(158, 126),
    },

    // Wirbelsäule: offenes Buch
    buch: {
      head: [112, 40], torso: "M100 62Q96 92 100 120",
      far: [[[96, 120], [96, 154], [96, 186]]],
      near: [[[104, 120], [54, 134], [68, 172]], [[78, 72], [100, 66], [122, 72]], [[78, 72], [52, 72], [26, 72]], [[122, 72], [148, 70], [174, 66]]],
      muscles: [[101, 80, 18, 9]],
      back: mat + `<rect x="34" y="124" width="42" height="24" rx="9" ${glass}/>`,
      front: `<path d="M28 62Q100 -22 170 56" fill="none" stroke="#ffc46e" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="3 7" opacity=".9"/>` +
        arrow("M170 56l-11-4M170 56l1-12"),
    },
  };
}
