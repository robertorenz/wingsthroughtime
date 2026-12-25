import { belly, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { pane, radialPod, seams, shark, sharkArt, tapered } from './parts';

/**
 * North American B-25J Mitchell (1943): 20.6 m span, 16.1 m long. The bomber
 * Doolittle flew off a carrier: a gull wing bent at the engines, twin square
 * fins, and here the solid "strafer" nose of the Pacific squadrons, with
 * eight machine guns in it and four more in packs on its cheeks.
 */
const POST = 15.3, ENG = 2.9, LE = 4.75, Y = 0.02, FIN = 3.3;
const OD = '#63684a', GREY = '#8f9698', YELLOW = '#d8b23c';
const olive = 0x696e50, shade = 0x5e6346, grey = 0x969d9f, WINDOW = 0x1b2329;
const body = sections([
  { z: 0, w: 0.2, top: 0.12, mid: -0.12, bot: -0.36, kt: 2, kb: 2 },
  { z: 0.4, w: 0.48, top: 0.34, mid: -0.1, bot: -0.62, kt: 2, kb: 2 },
  { z: 1.4, w: 0.66, top: 0.62, mid: -0.04, bot: -0.86, kt: 2.2, kb: 2.4 },
  { z: 2.5, w: 0.72, top: 0.84, mid: 0, bot: -0.98, kt: 2.4, kb: 2.8 },
  { z: 3.3, w: 0.74, top: 1.32, mid: 0, bot: -1.02, kt: 2.5, kb: 3 },
  { z: 4.5, w: 0.74, top: 1.34, mid: 0, bot: -1.04, kt: 2.5, kb: 3 },
  { z: 5.8, w: 0.74, top: 1.12, mid: 0, bot: -1.04, kt: 2.5, kb: 3 },
  { z: 10.2, w: 0.7, top: 1.05, mid: 0.02, bot: -0.92, kt: 2.5, kb: 3 },
  { z: 13.2, w: 0.5, top: 0.94, mid: 0.16, bot: -0.3, kt: 2.3, kb: 2.5 },
  { z: POST, w: 0.36, top: 0.86, mid: 0.36, bot: -0.02, kt: 2.2, kb: 2.2 },
]);
const W = tapered({ root: 3.75, tipChord: 1.55, tip: 10.3, last: 9.5, sweep: 0.055, round: 0.42 });
const RISE = 0.085;
const bend = (x: number): number => -0.1 * Math.max(0, x - ENG); // up to the engines, then level
const wingY = (x: number): number => Y + x * RISE + bend(x);
const podY = wingY(ENG) - 0.22, podZ = 3.05;

export const B25: Airframe = {
  key: 'b25', insignia: 'star43', scale: 0.63, offset: V(0, 1.28, -4.5), body, post: POST, metal: [0, 1.4], girth: 2.05, flex: true, sealed: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, bend, thick: 0.15, camber: 0.012, spars: [0.28, 0.68], ribs: ribsAt(0, 9.5, 0.65), taut: true, split: true, cuts: [ENG],
    aileron: { x0: 6.2, x1: 9.4, chord: 0.5 }, top: { x: 7.4, f: 0.46, r: 0.62 }, under: { x: 7.4, f: 0.46, r: 0.62 }, sheet: 2048,
  }],
  cockpit: { z: 3.8, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 14.55, y: 0.78, rudderY: 0.95, post: 14.75, twin: FIN, thick: 0.15,
    stab: [[0.05, 13.0, 1], [3.2, 13.1, 1], [3.25, 13.3], [3.25, 14.52, 1], [0.05, 14.52, 1]],
    elev: [[0.4, 14.58, 1], [3.12, 14.58, 1], [3.1, 15.0], [2.9, 15.12], [0.6, 15.2, 1]],
    fin: [[13.05, 0.78, 1], [13.35, 1.7], [13.75, 2.15], [14.2, 2.3], [14.72, 2.32, 1], [14.72, 0.78, 1]],
    keel: [[13.05, 0.78, 1], [14.72, 0.78, 1], [14.72, -0.12, 1], [14.2, -0.12], [13.5, 0.18]],
    rudder: [[14.78, -0.12, 1], [14.78, 2.32, 1], [15.1, 2.26], [15.45, 1.85], [15.55, 1.0], [15.45, 0.25], [15.15, -0.1]],
  },
  side: { z: 11.1, y: 0.12, r: 0.42 },
  retract: { x: ENG, y: -2.35, z: 5.2, r: 0.56, top: -0.4, door: grey, leg: 0.1, third: { y: -2.35, z: 1.9, r: 0.38, top: -0.7 } },
  muzzles: [V(-0.16, 0.05, -0.75), V(0.16, 0.05, -0.75), V(-0.16, -0.32, -0.75), V(0.16, -0.32, -0.75), V(-0.88, -0.35, 1.9), V(0.88, -0.35, 1.9)],
  prop: { radius: 1.92, z: podZ - 0.28, x: ENG, y: podY, blades: 3, tip: 0xd8b23c },
  paint: {
    seed: 345, tape: [OD, GREY],
    top: (r) => { r.base({ c: OD, r: 0.68 }); r.rect(9.2, -9, 11, 2, { c: YELLOW, r: 0.6 }); }, under: (r) => r.base({ c: GREY, r: 0.62 }),
    flank: (r) => {
      r.base({ c: OD, r: 0.68 });
      belly(r, body, GREY, 0.36);
      seams(r, [2.6, 5.0, 7.0, 9.4, 12.2, 13.6], [0.62]);
      shark(r, 1.5, 0.05, 0.12);
      r.text('MITCHELL', 5.6, 0.12, 0.5, YELLOW);
      r.rect(12.55, -1.4, 13.0, 2, { c: YELLOW, r: 0.6 });
      for (let i = 0; i < 14; i++) r.fill((c) => c.ellipse(3.25 + (i % 7) * 0.17, 0.5 - Math.floor(i / 7) * 0.2, 0.04, 0.075, 0, 0, 7), { c: YELLOW });
    },
    metal: (r) => { r.base({ c: OD, r: 0.6 }); belly(r, body, GREY, 0.36); shark(r, 1.5, 0.05, 0.12); seams(r, [1.36], []); },
    vert: (r) => { r.base({ c: OD, r: 0.68 }); r.rect(12.5, 1.72, 16, 2.05, { c: YELLOW, r: 0.6 }); r.text('430', 14.2, 1.0, 0.42, YELLOW); },
    horiz: (r) => { r.base({ c: OD, r: 0.68 }); seams(r, [1.6], []); },
  },
  low: {
    hull: [[0, olive], [0.4, olive], [2.5, shade], [3.3, olive], [4.5, shade], [5.8, olive], [8.0, shade], [10.2, olive], [12.5, 0xd8b23c], [13.0, shade]], belly: grey,
    art: sharkArt([0.4, 2.5], 1.35, 0.45, 0.1),
    wing: [olive, shade], under: grey, tailplane: olive, fin: shade, rudder: [olive],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 2.62, 3.25, 0.05, 0.5), ...pane(body, 2.68, 3.28, 0.56, 0.98), ...pane(body, 3.4, 3.95, 0.74, 1.06), ...pane(body, 4.05, 4.6, 0.74, 1.06),
      ...pane(body, 3.45, 4.2, 0.1, 0.5), ...pane(body, 9.5, 10.3, 0.9, 1.3),
    ], WINDOW);
    // Eight fifties in the nose.
    for (const y of [0.16, 0.0, -0.18, -0.36]) for (const x of [-0.16, 0.16]) b.rod(0.04, 1.1, 'gun', 'z', x, y, -0.2);
    b.blob(0.42, 0.4, 0.5, 'glass', 0, 1.35, 5.15); // top turret
    b.rod(0.46, 0.2, olive, 'y', 0, 1.18, 5.15);
    b.fairing([ // tail gunner
      { z: 14.9, w: 0.34, top: 1.0, mid: 0.4, bot: 0, kt: 2.4, kb: 2.2 }, { z: 15.6, w: 0.32, top: 1.1, mid: 0.42, bot: 0.06, kt: 2.4, kb: 2.2 }, { z: 16.0, w: 0.2, top: 0.8, mid: 0.42, bot: 0.16, kt: 2.2, kb: 2.2 },
    ], shade);
    b.box(0.46, 0.26, 0.3, WINDOW, 0, 0.92, 15.72);
    b.strut(V(0, 1.1, 6.6), V(0, 1.7, 6.7), 0.03, olive, 2);
    b.wire(V(0, 1.68, 6.7), V(0, 0.95, 14.2));
    for (const s of [-1, 1] as const) {
      b.rod(0.04, 1.1, 'gun', 'z', s * 0.16, 1.45, 4.5);
      b.rod(0.04, 0.9, 'gun', 'z', s * 0.12, 0.45, 16.3);
      b.strut(V(s * 0.66, 0.35, 9.9), V(s * 1.5, 0.3, 9.6), 0.04, 'gun');
      for (const y of [-0.2, -0.52]) { // cheek packs
        b.fairing([
          { z: 2.2, w: 0.06, top: y + 0.07, mid: y, bot: y - 0.07, kt: 2, kb: 2 }, { z: 2.5, w: 0.13, top: y + 0.13, mid: y, bot: y - 0.13, kt: 2, kb: 2 }, { z: 3.7, w: 0.03, top: y + 0.05, mid: y, bot: y - 0.05, kt: 2, kb: 2 },
        ], olive, s * 0.78);
        b.rod(0.035, 0.6, 'gun', 'z', s * 0.83, y, 2.05);
      }
      b.on(s);
      radialPod(b, s * ENG, podY, podZ, 1.08, olive, 0x8c2f26);
      for (const q of [-1, 1]) { b.rod(0.07, 0.7, 0x4a3c32, 'z', s * ENG + q * 0.68, podY + 0.3, podZ + 1.5); b.flame(s * ENG + q * 0.7, podY + 0.3, podZ + 1.9, 0.5, 0.06); }
      const p = b.at(0, s, 9.6, 0.2, true);
      b.blob(0.09, 0.07, 0.15, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
