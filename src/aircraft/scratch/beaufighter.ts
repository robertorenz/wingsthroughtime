import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, radialPod, ring, seams, spinner, tapered } from './parts';

/**
 * Bristol Beaufighter TF.X (1940; this mark 1943): 17.6 m span, 12.7 m long. All
 * engines and no nose: two big radials reach out ahead of a blunt face, with
 * four cannon under its chin, eight rockets, and a bubble for the navigator.
 */
const POST = 11.6, ENG = 2.5, LE = 2.35, Y = -0.12, RISE = 0.045, COWL = 0.05;
const SEA = '#5a666f', SKY = '#c2cdc0', INK = '#24282b', RED = '#a5302a';
const sea = 0x606c75, deep = 0x55616a, sky = 0xc6d1c4;
const body = sections([
  oval(0, 0.3, 0.12, -0.46, -0.16), oval(0.22, 0.46, 0.3, -0.62, -0.14), oval(1.1, 0.6, 0.6, -0.8, -0.08), oval(2.4, 0.66, 0.8, -0.88, -0.02), oval(4.2, 0.66, 0.84, -0.86, 0), oval(6.4, 0.55, 0.78, -0.68, 0.03),
  oval(8.8, 0.36, 0.64, -0.38, 0.1), oval(10.6, 0.18, 0.5, -0.1, 0.2), oval(POST, 0.07, 0.42, 0.08, 0.25),
]);
const W = tapered({ root: 3.75, tipChord: 1.6, tip: 8.82, last: 7.7, sweep: 0.075, round: 0.42 });
const wingY = (x: number): number => Y + x * RISE;

export const BEAUFIGHTER: Airframe = {
  key: 'beaufighter', insignia: 'rafB', scale: 0.78, offset: V(0, 1.3, -3.7), body, post: POST, metal: [0, 0.5], girth: 1.5, flex: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.15, camber: 0.012, spars: [0.27, 0.66], ribs: ribsAt(0, 7.7, 0.55), taut: true,
    aileron: { x0: 5.0, x1: 7.6, chord: 0.46 }, top: { x: 6.2, f: 0.47, r: 0.8 }, under: { x: 6.7, f: 0.47, r: 0.6, kind: 'rafA' }, sheet: 2048,
  }],
  cockpit: { z: 1.55, half: 0.5, width: 0.36, depth: 0.85 },
  canopy: {
    frame: sea, frames: [0.95, 1.15, 1.6, 2.05],
    keys: [
      { z: 0.6, w: 0.24, top: 0.52, mid: 0.36, bot: 0.3, kt: 3, kb: 2 }, { z: 0.95, w: 0.4, top: 0.98, mid: 0.42, bot: 0.36, kt: 3, kb: 2 },
      { z: 1.5, w: 0.45, top: 1.13, mid: 0.5, bot: 0.42, kt: 2.5, kb: 2 }, { z: 2.1, w: 0.43, top: 1.11, mid: 0.58, bot: 0.5, kt: 2.2, kb: 2 }, { z: 3.0, w: 0.22, top: 0.9, mid: 0.68, bot: 0.6, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 11.0, y: 0.42, rudderY: 0.3, droop: -0.19, thick: 0.12,
    stab: [[0.03, 9.5, 1], [1.5, 9.75], [2.6, 10.1], [3.0, 10.5], [3.05, 10.988, 1], [0.03, 10.988, 1]],
    elev: [[0.05, 11.012, 1], [3.05, 11.012, 1], [2.9, 11.45], [2.1, 11.7], [0.8, 11.85], [0.2, 11.65, 1]],
    fin: [[5.9, 0.7, 1], [8.8, 1.02, 1], [9.8, 1.5], [10.5, 2.35], [11.0, 2.75], [POST - 0.012, 2.85, 1], [POST - 0.012, 0.15, 1]],
    rudder: [[POST + 0.012, 0.1, 1], [POST + 0.012, 2.85, 1], [POST + 0.42, 2.7], [POST + 0.85, 2.1], [POST + 0.98, 1.3], [POST + 0.85, 0.5], [POST + 0.4, 0.1]],
  },
  side: { z: 7.4, y: 0.06, r: 0.42, kind: 'rafA1' },
  retract: { x: ENG, y: -1.78, z: 3.3, r: 0.48, top: -0.4, door: sky, leg: 0.08, third: { y: -0.72, z: 10.2, r: 0.2, top: 0 } },
  muzzles: [V(-0.3, -0.72, 0.2), V(0.3, -0.72, 0.2), V(3.9, 0.05, 2.2), V(-3.9, 0.05, 2.2)],
  prop: { radius: 1.95, z: COWL - 0.28, x: ENG, y: wingY(ENG), blades: 3, tip: 0xc9a227 },
  paint: {
    seed: 236, tape: [SEA, SKY],
    top: (r) => r.base({ c: SEA, r: 0.62 }), under: (r) => r.base({ c: SKY, r: 0.6 }),
    flank: (r) => {
      r.base({ c: SKY, r: 0.6 });
      r.fill((c) => { for (const [z, v] of [[0.3, 0.2], [2, 0.42], [6, 0.42], [9, 0.36], [12, 0.12]]) c.lineTo(z, v); c.lineTo(12, 3); c.lineTo(0.3, 3); }, { c: SEA, r: 0.62 });
      seams(r, [1.7, 3.2, 4.8, 6.6, 8.8, 10.4], []);
      r.text('QM', 6.3, 0, 0.5, INK); r.text('J', 8.15, 0, 0.56, INK);
      r.stain(1.5, -0.7, 2.4, 0.05, 0.3, '30,26,20', 0.45); // gun smoke
    },
    metal: (r) => r.base({ c: '#d9d6c8', r: 0.5 }), // plastic nose over the radar
    vert: (r) => { r.base({ c: SEA, r: 0.62 }); [RED, '#e6e3d8', '#24365f'].forEach((c, i) => r.rect(10.35 + i * 0.2, 1.1, 10.55 + i * 0.2, 1.72, { c })); r.text('NE829', 9.2, 0.82, 0.22, INK); },
    horiz: (r) => r.base({ c: SEA, r: 0.62 }),
  },
  low: {
    hull: [[0, 0xd9d6c8], [0.5, sea], [1.1, deep], [2.4, sea], [4.2, deep], [6.4, sea], [8.8, deep]], belly: sky,
    wing: [sea, deep], under: sky, tailplane: sea, fin: sea, rudder: [deep],
  },
  fit: (b) => {
    b.blob(0.3, 0.29, 0.13, 0xd9d6c8, 0, -0.17, 0.01); // rounds off the nose
    b.blob(0.27, 0.3, 0.72, 'glass', 0, 0.78, 6.1); // the navigator's bubble
    b.strut(V(-0.24, 0.84, 6.1), V(0.24, 0.84, 6.1), 0.02, sea);
    b.strut(V(0, 1.05, 6.4), V(0, 1.12, 7.3), 0.024, 'gun');
    b.strut(V(0, 0.8, 4.1), V(0, 1.5, 4.2), 0.022, sea, 2);
    b.wire(V(0, 1.48, 4.2), V(0, 2.8, 11.3));
    for (const p of b.props) b.turned(spinner(0.2, 0.4, 0.12), 0x2b2e31, 0, p);
    for (const s of [-1, 1] as const) {
      for (const [x, y] of [[0.22, -0.74], [0.42, -0.64]]) { // four cannon, set back under the nose
        b.fairing([oval(0.5, 0.06, y + 0.06, y - 0.05), oval(1.4, 0.07, y + 0.08, y - 0.08), oval(2.6, 0.02, y + 0.06, y)], sky, s * x);
        b.rod(0.03, 0.5, 'gun', 'z', s * x, y, 0.4);
      }
      b.on(s);
      const x = s * ENG, y = wingY(ENG);
      radialPod(b, x, y, COWL, 1.02, sea, 0x6d5a45);
      b.box(0.26, 0.2, 0.7, sea, x, y + 0.78, 0.9); // carburettor intake
      b.rod(0.09, 0.9, 0x4a3c32, 'z', x + s * 0.68, y - 0.28, 1.6); // exhaust, muffled for the night
      b.flame(x + s * 0.68, y - 0.28, 2.1, 0.5, 0.06);
      for (const X of [3.85, 4.3, 4.75, 5.2]) { // rockets
        const p = b.at(0, s, X, 0.1, false), v = p.y - 0.24;
        b.box(0.04, 0.16, 0.5, 'steel', p.x, p.y - 0.07, p.z + 0.4);
        b.rod(0.045, 1.5, 0x4c5450, 'z', p.x, v, p.z + 0.4);
        b.fairing([ring(p.z - 0.72, 0.03, v), ring(p.z - 0.58, 0.085, v), ring(p.z - 0.3, 0.085, v)], 0x59604f, p.x);
        for (const [w, h] of [[0.3, 0.015], [0.015, 0.3]]) b.box(w, h, 0.22, 0x4c5450, p.x, v, p.z + 1.02);
      }
      const q = b.at(0, s, 8.4, 0.12, true);
      b.blob(0.07, 0.05, 0.14, s < 0 ? 0xb0202a : 0x2f8f56, q.x, q.y, q.z);
      b.on(0);
    }
  },
};
