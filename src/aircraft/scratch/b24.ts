import { belly, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { pane, radialPod, seams, tapered } from './parts';

/**
 * Consolidated B-24J Liberator (1943): 33.5 m span, 20.5 m long. A deep box of a
 * body hung under a long, thin, high-set wing, with an oval fin at each end of
 * the tailplane and a gun turret at both ends of the hull.
 */
const POST = 18.9, IN = 3.75, OUT = 7.85, LE = 6.0, Y = 0.98, RISE = 0.055, SWEEP = 0.055, FIN = 4.0;
const OLIVE = '#676c4c', GREY = '#8d959a', WHITE = '#e4e1d5', YELLOW = '#d6a92f';
const olive = 0x6b7050, moss = 0x5d6345, grey = 0x8d959a, WINDOW = 0x1b2329;
const body = sections([
  { z: 0.35, w: 0.5, top: 0.35, mid: -0.2, bot: -0.95, kt: 2.2, kb: 2.2 },
  { z: 1.0, w: 0.86, top: 0.78, mid: -0.14, bot: -1.22, kt: 2.3, kb: 2.4 },
  { z: 2.3, w: 1.08, top: 1.04, mid: 0, bot: -1.46, kt: 2.4, kb: 2.8 },
  { z: 3.1, w: 1.14, top: 1.68, mid: 0, bot: -1.52, kt: 2.5, kb: 3 },
  { z: 4.6, w: 1.16, top: 1.68, mid: 0, bot: -1.55, kt: 2.5, kb: 3.2 },
  { z: 6.4, w: 1.16, top: 1.5, mid: 0, bot: -1.56, kt: 2.6, kb: 3.4 },
  { z: 11.6, w: 1.16, top: 1.48, mid: 0, bot: -1.5, kt: 2.6, kb: 3.4 },
  { z: 15.0, w: 0.96, top: 1.4, mid: 0.1, bot: -0.86, kt: 2.6, kb: 3 },
  { z: POST, w: 0.52, top: 1.18, mid: 0.5, bot: -0.1, kt: 2.4, kb: 2.4 },
]);
const W = tapered({ root: 4.15, tipChord: 1.75, tip: 16.75, last: 15.7, sweep: SWEEP, round: 0.42 });
const wingY = (x: number): number => Y + x * RISE;
const engY = (x: number): number => wingY(x) - 0.2;
const noseOf = (x: number): number => LE + x * SWEEP - 2.2;

export const B24: Airframe = {
  key: 'b24', insignia: 'star43', scale: 0.45, offset: V(0, 0.9, -4.45), body, post: POST, metal: [0.35, 1.05], girth: 2.7, flex: true, sealed: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.17, camber: 0.014, spars: [0.26, 0.68], ribs: ribsAt(0, 15.7, 1.0), taut: true, split: true,
    aileron: { x0: 10.2, x1: 15.4, chord: 0.62 }, top: { x: 12.3, f: 0.45, r: 0.98 }, under: { x: 12.3, f: 0.45, r: 0.98 }, sheet: 2048,
  }],
  cockpit: { z: 3.6, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 18.1, y: 1.1, rudderY: 1.1, post: 18.4, twin: FIN, thick: 0.17,
    stab: [[0.05, 16.2, 1], [3.9, 16.3, 1], [3.95, 16.6], [3.95, 18.06, 1], [0.05, 18.06, 1]],
    elev: [[0.4, 18.14, 1], [3.8, 18.14, 1], [3.75, 18.8], [2.4, 18.95], [0.5, 18.95, 1]],
    fin: [[16.35, 1.1, 1], [16.5, 1.95], [17.0, 2.75], [17.7, 3.15], [18.36, 3.22, 1], [18.36, 1.1, 1]],
    keel: [[16.35, 1.1, 1], [18.36, 1.1, 1], [18.36, -0.9, 1], [17.6, -0.8], [16.9, -0.4], [16.45, 0.3]],
    rudder: [[18.42, -0.9, 1], [18.42, 3.22, 1], [18.95, 3.02], [19.35, 2.3], [19.5, 1.2], [19.4, 0.2], [19.0, -0.65]],
  },
  side: { z: 13.6, y: 0.2, r: 0.62 },
  retract: { x: IN, y: -2.0, z: 7.9, r: 0.7, top: 0.5, door: grey, leg: 0.12, third: { y: -2.15, z: 2.9, r: 0.42, top: -1.2 } },
  muzzles: [V(-0.24, 0.42, -0.7), V(0.24, 0.42, -0.7), V(-0.2, 2.0, 4.2), V(0.2, 2.0, 4.2)],
  prop: { radius: 1.77, z: noseOf(IN) - 0.32, x: IN, y: engY(IN), outer: { x: OUT, y: engY(OUT), z: noseOf(OUT) - 0.32 }, blades: 3, tip: 0xc9a227 },
  paint: {
    seed: 24, tape: [OLIVE, GREY],
    top: (r, w) => {
      r.base({ c: OLIVE, r: 0.72 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      r.line((c) => { for (let x = 1.2; x < 15.6; x += 1) c.lineTo(x, at(x, 0.014)); }, 0.24, { c: '#2c2f2e', r: 0.85 });
      for (const x of [IN, OUT]) r.stain(x, at(x, 0.5), 0, -2.0, 0.45, '26,24,20', 0.45);
    },
    under: (r) => r.base({ c: GREY, r: 0.7 }),
    flank: (r) => {
      r.base({ c: OLIVE, r: 0.72 });
      belly(r, body, GREY, 0.55);
      seams(r, [2.6, 5.2, 7.4, 9.4, 11.4, 13, 15.2, 17], [0.7, -0.7]);
      r.text('LIBERATOR', 2.35, -0.3, 0.36, YELLOW);
      r.text('EE', 11.0, -0.35, 0.85, '#b9b8a8'); r.text('K', 15.1, 0.0, 0.8, '#b9b8a8');
      for (let i = 0; i < 12; i++) r.fill((c) => c.ellipse(1.85 + (i % 6) * 0.19, -0.92 - Math.floor(i / 6) * 0.23, 0.05, 0.09, 0, 0, 7), { c: YELLOW });
    },
    metal: (r) => { r.base({ c: OLIVE, r: 0.72 }); belly(r, body, GREY, 0.55); },
    vert: (r) => {
      r.base({ c: OLIVE, r: 0.72 });
      r.fill((c) => c.arc(17.75, 2.0, 0.62, 0, 7), { c: WHITE, r: 0.7 });
      r.text('K', 17.52, 1.68, 0.66, '#23262a');
      r.text('440973', 16.75, 0.6, 0.36, YELLOW);
    },
    horiz: (r) => { r.base({ c: OLIVE, r: 0.72 }); seams(r, [1.4, 2.7], []); },
  },
  low: {
    hull: [[0.35, olive], [1.0, moss], [2.3, olive], [3.1, moss], [4.6, olive], [6.4, moss], [9, olive], [11.6, moss], [15, olive]], belly: grey,
    wing: [olive, moss], under: grey, tailplane: olive, fin: olive, rudder: [moss],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 2.45, 3.0, 0.05, 0.5), ...pane(body, 2.5, 3.05, 0.56, 0.95), ...pane(body, 3.2, 3.7, 0.86, 1.12), ...pane(body, 3.8, 4.4, 0.86, 1.12),
      ...pane(body, 12.0, 13.0, 0.98, 1.32), ...pane(body, 1.2, 1.7, 1.2, 1.5),
    ], WINDOW);
    b.blob(0.56, 0.6, 0.6, 'glass', 0, 0.32, 0.5); // nose turret
    b.box(0.86, 0.12, 0.9, olive, 0, 0.92, 0.75);
    b.blob(0.4, 0.22, 0.36, WINDOW, 0, -0.62, 0.46); // bomb-aimer's window
    b.blob(0.54, 0.44, 0.54, 'glass', 0, 1.74, 4.9); // top turret
    b.rod(0.56, 0.14, 'alu', 'y', 0, 1.62, 4.9);
    b.blob(0.54, 0.54, 0.54, grey, 0, -1.6, 12.2); // ball turret
    b.blob(0.5, 0.54, 0.56, 'glass', 0, 0.6, 19.4); // tail turret
    b.box(0.8, 0.12, 0.7, olive, 0, 1.12, 19.1);
    b.facets([[V(0.02, 1.4, 7.6), V(0.02, 2.0, 7.8), V(0.02, 2.0, 7.95), V(0.02, 1.4, 8.1)]], olive);
    for (const s of [-1, 1] as const) {
      b.rod(0.045, 1.1, 'gun', 'z', s * 0.24, 0.36, -0.35);
      b.rod(0.045, 1.2, 'gun', 'z', s * 0.2, 1.88, 4.2);
      b.rod(0.045, 1.0, 'gun', 'z', s * 0.2, -1.75, 11.4);
      b.rod(0.045, 1.0, 'gun', 'z', s * 0.22, 0.6, 20.2);
      b.strut(V(s * 0.95, 0.3, 12.5), V(s * 2.0, 0.2, 12.3), 0.05, 'gun');
      b.on(s);
      for (const x of [IN, OUT]) {
        const y = engY(x), z = noseOf(x);
        for (const q of [-1, 1]) b.fairing([ // intakes at each cheek make the cowl wider than it is tall
          { z: z + 0.12, w: 0.2, top: y + 0.32, mid: y, bot: y - 0.32, kt: 2, kb: 2 }, { z: z + 0.8, w: 0.3, top: y + 0.42, mid: y, bot: y - 0.42, kt: 2, kb: 2 }, { z: z + 2.4, w: 0.1, top: y + 0.2, mid: y, bot: y - 0.2, kt: 2, kb: 2 },
        ], olive, s * x + q * 0.6);
        radialPod(b, s * x, y, z, 0.94, olive, moss);
        for (const q of [-1, 1]) b.blob(0.13, 0.24, 0.02, 'inside', s * x + q * 0.64, y, z + 0.1);
        b.rod(0.26, 0.08, 'copper', 'y', s * x, y - 0.62, z + 3.1);
        b.flame(s * x, y - 0.68, z + 3.3, 0.8, 0.09);
      }
      b.on(0);
    }
    b.wire(V(0, 1.98, 7.9), V(FIN, 3.2, 18.2)); b.wire(V(0, 1.98, 7.9), V(-FIN, 3.2, 18.2));
  },
};
