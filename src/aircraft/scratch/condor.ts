import { belly, camo, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, pane, radialPod, seams, skinPoint, tapered } from './parts';

/**
 * Focke-Wulf Fw 200 C Condor (1940): 32.85 m span, 23.45 m long. An airliner that had
 * flown to New York without a stop, sent to sea with bombs, a tub under the belly and a
 * gun on the roof. The badge is the world with a yellow ring round it.
 */
const POST = 21.9, IN = 4.25, OUT = 8.5, LE = 6.9, Y = -0.75;
const DARK = '#39483f', GREEN = '#4d5b45', BLUE = '#93aeb8', YELLOW = '#d6a92e', WHITE = '#e6e4da', INK = '#1d2022';
const dark = 0x3f5046, green = 0x55654c, blue = 0x93aeb8, WINDOW = 0x2a3a45, GLASS = 0x9fbcc8;
const body = sections([
  oval(0, 0.16, -0.1, -0.5, -0.3), oval(0.5, 0.58, 0.32, -0.86, -0.26), oval(1.5, 0.94, 0.82, -1.16, -0.14), oval(3.0, 1.12, 1.24, -1.3, -0.04), oval(5.0, 1.16, 1.38, -1.34, 0.02, 2.1), oval(12.0, 1.16, 1.38, -1.3, 0.04, 2.1), oval(16.5, 0.86, 1.26, -0.72, 0.26), oval(20.0, 0.42, 1.06, 0.02, 0.54), oval(POST, 0.16, 0.92, 0.36, 0.64),
]);
const W = tapered({ root: 5.7, tipChord: 1.7, tip: 16.42, last: 15.2, sweep: 0.115, round: 0.4 });
const bend = (x: number): number => 0.03 * x + 0.055 * Math.max(0, x - 5.2);
const engineY = (x: number): number => Y + bend(x) + 0.02;
const front = (x: number): number => LE + x * 0.115 - 2.75;

export const CONDOR: Airframe = {
  key: 'condor', insignia: 'balken', scale: 0.45, offset: V(0, 1.25, -5.1), body, post: POST, metal: [0, 1.2], girth: 2.5, flex: true, sealed: true,
  wings: [{
    ...W, y: Y, le: LE, bend, thick: 0.16, camber: 0.014, spars: [0.28, 0.68], ribs: ribsAt(0, 15.2, 0.95), taut: true, cuts: [IN, 5.2, OUT],
    aileron: { x0: 9.8, x1: 15.0, chord: 0.62 }, top: { x: 12.4, f: 0.47, r: 0.8 }, under: { x: 12.4, f: 0.47, r: 1.0 }, sheet: 2048,
  }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 20.7, y: 0.86, rudderY: 0.8, thick: 0.2,
    stab: [[0.05, 18.2, 1], [3.2, 18.75], [5.1, 19.45], [5.5, 20.0], [5.52, 20.66, 1], [0.05, 20.66, 1]],
    elev: [[0.4, 20.74, 1], [5.52, 20.74, 1], [5.2, 21.35], [3.8, 21.75], [0.8, 21.95, 1]],
    fin: [[17.3, 1.16, 1], [18.9, 1.75], [19.9, 3.3], [20.7, 4.05], [21.4, 4.25], [POST - 0.03, 4.3, 1], [POST - 0.03, 0.5, 1]],
    rudder: [[POST + 0.03, 0.4, 1], [POST + 0.03, 4.3, 1], [POST + 0.6, 4.15], [POST + 1.25, 3.1], [POST + 1.5, 2.1], [POST + 1.35, 1.0], [POST + 0.8, 0.45]],
  },
  side: { z: 14.6, y: 0.1, r: 0.72 },
  retract: { x: IN, y: -2.75, z: 6.9, r: 0.55, top: -0.9, door: blue, leg: 0.12, third: { y: -0.8, z: 19.6, r: 0.32, top: 0.2 }, more: [{ x: IN + 0.62, y: -2.75, z: 6.9, r: 0.55, top: -0.9 }] },
  muzzles: [V(0.2, -1.75, 3.9), V(-0.12, 1.75, 4.7), V(0.12, 1.75, 4.7)],
  prop: { radius: 1.65, z: front(IN) - 0.28, x: IN, y: engineY(IN), outer: { x: OUT, y: engineY(OUT), z: front(OUT) - 0.28 }, blades: 3, tip: 0x3f5046 },
  paint: {
    seed: 200, tape: [DARK, BLUE],
    top: (r) => camo(r, [DARK, GREEN], 3.4, 1.2, 1), under: (r) => r.base({ c: BLUE, r: 0.6 }),
    flank: (r) => {
      camo(r, [DARK, GREEN], 3.4, 1.2, 1); belly(r, body, BLUE, 0.72); seams(r, [5.2, 8.6, 12.0, 16.5, 19.4], [0.75]);
      r.text('F8', 11.8, -0.32, 0.95, INK); r.text('DH', 16.1, -0.1, 0.85, INK);
      r.fill((c) => c.arc(2.5, -0.12, 0.42, 0, 7), { c: WHITE }); r.line((c) => c.ellipse(2.5, -0.12, 0.56, 0.2, 0.5, 0, 7), 0.1, { c: YELLOW }); // the world in a ring
      for (const x of [[2.3, -0.02], [2.6, -0.26]]) r.fill((c) => c.ellipse(x[0], x[1], 0.13, 0.1, 0.4, 0, 7), { c: '#6b8a94' });
    },
    metal: (r) => { camo(r, [DARK, GREEN], 3.4, 1.2, 1); belly(r, body, BLUE, 0.72); },
    vert: (r) => camo(r, [DARK, GREEN], 2.6, 0.9, 1), horiz: (r) => camo(r, [DARK, GREEN], 2.6, 0.9, 1),
  },
  low: {
    hull: [[0, dark], [1.5, green], [3.0, dark], [5.0, green], [8.6, dark], [12.0, green], [16.5, dark]], belly: blue,
    wing: [dark, green], under: blue, tailplane: green, fin: dark, rudder: [green],
  },
  fit: (b) => {
    for (const p of b.props) b.turned([[0.02, -0.36], [0.16, -0.28], [0.25, -0.08], [0.27, 0.1]], dark, 0, p);
    b.facets([...pane(body, 1.62, 2.4, 0.03, 0.42), ...pane(body, 1.68, 2.5, 0.5, 0.86), ...pane(body, 1.85, 2.75, 0.92, 1.22), ...pane(body, 0.32, 0.8, 0.3, 1.0)], GLASS);
    b.fairing([oval(3.9, 0.3, 1.36, 1.1), oval(4.6, 0.56, 1.66, 1.1, 1.3), oval(5.4, 0.5, 1.6, 1.1, 1.3), oval(6.6, 0.14, 1.4, 1.2)], dark); b.blob(0.4, 0.34, 0.5, 'glass', 0, 1.66, 5.1); // roof turret
    b.fairing([oval(11.4, 0.2, 1.46, 1.2), oval(12.2, 0.44, 1.68, 1.2, 1.4), oval(13.6, 0.36, 1.58, 1.1, 1.3), oval(14.4, 0.1, 1.34, 1.1)], 'glass'); b.strut(V(0, 1.6, 13.6), V(0, 1.95, 14.7), 0.035, 'gun');
    const tub = 0.22; // the gondola, a little to the right of the middle
    b.fairing([oval(3.4, 0.2, -1.2, -1.52), oval(4.3, 0.44, -1.0, -1.98, -1.45, 2.4, 2.8), oval(9.6, 0.44, -1.0, -1.96, -1.45, 2.4, 2.8), oval(11.0, 0.12, -1.1, -1.4)], blue, tub);
    b.blob(0.36, 0.36, 0.44, 'glass', tub, -1.56, 4.0); b.rod(0.035, 1.3, 'gun', 'z', tub, -1.72, 3.5); b.blob(0.3, 0.26, 0.4, 'glass', tub, -1.6, 10.2); b.strut(V(tub, -1.7, 10.3), V(tub, -1.95, 11.3), 0.03, 'gun');
    b.strut(V(0, 1.36, 7.4), V(0, 2.25, 7.6), 0.035, dark, 2.4); b.wire(V(0, 2.22, 7.6), V(0, 4.2, 21.4));
    for (const s of [-1, 1] as const) {
      for (let i = 0; i < 7; i++) if (i !== 4) { const p = skinPoint(body, 6.4 + i * 1.05, 1.24 * s); b.blob(0.04, 0.2, 0.2, WINDOW, p.x, p.y, p.z); }
      b.on(s);
      for (const x of [IN, OUT]) {
        radialPod(b, s * x, engineY(x), front(x), x === IN ? 0.98 : 0.9, dark, green);
        for (const q of [-1, 1]) b.rod(0.09, 0.9, 0x5b4636, 'z', s * x + q * 0.5, engineY(x) - 0.42, front(x) + 1.5);
        b.flame(s * x + 0.5, engineY(x) - 0.42, front(x) + 2.0, 0.6, 0.06);
      }
      for (const x of [6.2, 10.0]) { const p = b.at(0, s, x, 0.32, false); b.box(0.08, 0.2, 0.9, blue, p.x, p.y - 0.06, p.z); b.blob(0.2, 0.2, 0.95, 0x4a5148, p.x, p.y - 0.34, p.z); b.box(0.44, 0.03, 0.3, 0x4a5148, p.x, p.y - 0.34, p.z + 0.85); b.box(0.03, 0.44, 0.3, 0x4a5148, p.x, p.y - 0.34, p.z + 0.85); }
      const p = b.at(0, s, 15.7, 0.25, true); b.blob(0.1, 0.07, 0.18, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
