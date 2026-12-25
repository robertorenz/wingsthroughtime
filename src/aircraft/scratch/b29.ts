import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { pane, radialPod, seams, tapered } from './parts';

/**
 * Boeing B-29 Superfortress (1944): 43.1 m span, 30.2 m long. A smooth tube with
 * a round glass nose and no step for the windscreen, long narrow wings, and
 * four gun turrets with nobody inside them.
 */
const POST = 28.4, IN = 4.75, OUT = 9.95, LE = 8.6, Y = -0.42, RISE = 0.08, SWEEP = 0.125, CORE = 0.16;
const METAL = { c: '#c2c8cb', r: 0.34, m: 0.58 }, DARK = '#25282c', GOLD = '#d3a335';
const silver = 0xc3c9cd, shade = 0xb3babf, WINDOW = 0x1b2329;
const body = sections([
  { z: 0, w: 0.2, top: 0.12, mid: -0.08, bot: -0.28, kt: 2, kb: 2 },
  { z: 0.25, w: 0.72, top: 0.66, mid: -0.06, bot: -0.8, kt: 2, kb: 2 },
  { z: 0.8, w: 1.14, top: 1.1, mid: -0.03, bot: -1.18, kt: 2, kb: 2 },
  { z: 1.8, w: 1.4, top: 1.38, mid: 0, bot: -1.42, kt: 2, kb: 2 },
  { z: 3.0, w: 1.45, top: 1.45, mid: 0, bot: -1.45, kt: 2, kb: 2 },
  { z: 17.0, w: 1.45, top: 1.45, mid: 0, bot: -1.45, kt: 2, kb: 2 },
  { z: 22.0, w: 1.12, top: 1.36, mid: 0.18, bot: -0.96, kt: 2, kb: 2 },
  { z: 26.0, w: 0.64, top: 1.14, mid: 0.4, bot: -0.34, kt: 2, kb: 2 },
  { z: POST, w: 0.46, top: 1.0, mid: 0.48, bot: -0.04, kt: 2, kb: 2 },
]);
const W = tapered({ root: 5.3, tipChord: 2.2, tip: 21.5, last: 20.2, sweep: SWEEP, round: 0.42 });
const wingY = (x: number): number => Y + x * RISE;
const noseOf = (x: number): number => LE + x * SWEEP - 3.0;

export const B29: Airframe = {
  key: 'b29', insignia: 'star43', scale: 0.355, offset: V(0, 1.07, -4.75), body, post: POST, metal: [0, 1.75], girth: 2.6, flex: true, sealed: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.15, camber: 0.012, spars: [0.24, 0.66], ribs: ribsAt(0, 20.2, 1.2), taut: true, split: true,
    aileron: { x0: 13.4, x1: 20.0, chord: 0.8 }, top: { x: 15.6, f: 0.46, r: 1.05 }, under: { x: 15.6, f: 0.46, r: 1.05 }, sheet: 2048,
  }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 26.7, y: 0.7, rudderY: 1.05, post: 27.6, thick: 0.26, rake: 0.05,
    stab: [[0.05, 22.6, 1], [3.6, 23.7], [5.6, 24.4], [6.45, 25.1], [6.55, 26.66, 1], [0.05, 26.66, 1]],
    elev: [[0.6, 26.74, 1], [6.55, 26.74, 1], [6.3, 27.5], [4.4, 28.0], [1.6, 28.3], [0.8, 28.2, 1]],
    fin: [[18.2, 1.3, 1], [21.4, 1.85], [23.3, 2.9], [24.7, 4.7], [25.7, 5.9], [26.6, 6.25], [27.8, 6.28, 1], [27.55, 0.8, 1], [22, 0.8, 1]],
    rudder: [[27.62, 1.1, 1], [27.87, 6.28, 1], [28.6, 6.1], [29.2, 5.4], [29.5, 4.0], [29.5, 2.4], [29.3, 1.15, 1]],
  },
  side: { z: 20.2, y: 0.2, r: 0.72 },
  retract: {
    x: IN - 0.42, y: -3.3, z: 11.6, r: 0.72, top: -0.7, door: shade, leg: 0.14, third: { y: -3.45, z: 3.6, r: 0.46, top: -1.2 },
    more: [{ x: IN + 0.42, y: -3.3, z: 11.6, r: 0.72, top: -0.7 }],
  },
  muzzles: [V(-0.2, 1.75, 3.6), V(0.2, 1.75, 3.6), V(-0.2, -1.75, 5.6), V(0.2, -1.75, 5.6)],
  prop: { radius: 2.5, z: noseOf(IN) - 0.42, x: IN, y: wingY(IN), outer: { x: OUT, y: wingY(OUT), z: noseOf(OUT) - 0.42 }, blades: 4, tip: 0xc9a227 },
  paint: {
    seed: 2944, tape: ['#c2c8cb', '#c2c8cb'],
    top: (r, w) => {
      r.base(METAL);
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      r.line((c) => { for (let x = 1.5; x < 20; x += 1) c.lineTo(x, at(x, 0.012)); }, 0.3, { c: '#33363a', r: 0.8, m: 0 }); // de-icing boots
      r.line((c) => { c.moveTo(1.6, at(1.6, 0.74)); c.lineTo(13.2, at(13.2, 0.74)); }, 0.05, { c: 'rgba(20,24,28,0.5)' });
      for (const x of [IN, OUT]) r.stain(x, at(x, 0.55), 0, -2.6, 0.5, '30,26,22', 0.4);
    },
    under: (r) => r.base(METAL),
    flank: (r) => {
      r.base(METAL);
      seams(r, [3.4, 5.8, 8.4, 11, 13.6, 16.2, 18.6, 21.4, 24, 26.4], [0.72, -0.8]);
      r.text('29', 15.9, -0.05, 1.0, DARK);
      r.text('SUPERFORTRESS', 4.6, 0.3, 0.42, DARK);
      for (let i = 0; i < 14; i++) r.fill((c) => c.ellipse(3.5 + (i % 7) * 0.2, -1.0 - Math.floor(i / 7) * 0.22, 0.05, 0.09, 0, 0, 7), { c: DARK });
    },
    metal: (r) => { // the glass nose and its frames
      r.base({ c: '#8fb0bd', r: 0.12, m: 0.2 });
      for (const v of [-1.5, -0.95, -0.4, 0.2, 0.75, 1.3]) r.line((c) => { c.moveTo(0, v); c.lineTo(1.75, v); }, 0.05, { c: '#d3d7da' });
      for (const z of [0.28, 0.85]) r.line((c) => { c.moveTo(z, -4); c.lineTo(z, 4); }, 0.05, { c: '#d3d7da' });
      r.rect(1.6, -4, 2, 4, METAL); r.rect(0.86, -4, 2, -0.62, METAL);
    },
    vert: (r) => {
      r.base(METAL);
      r.fill((c) => { c.moveTo(24.55, 2.3); c.lineTo(27.35, 2.3); c.lineTo(25.95, 4.6); c.closePath(); }, { c: DARK, r: 0.5, m: 0 });
      r.text('R', 25.55, 2.5, 1.0, '#e9e6dc');
      r.rect(20, 5.55, 31, 6.4, { c: GOLD, r: 0.5, m: 0 });
      r.text('224700', 24.4, 1.55, 0.5, DARK);
    },
    horiz: (r) => { r.base(METAL); seams(r, [2, 4.2], []); },
  },
  low: {
    hull: [[0, 0x9dbcc8], [0.25, 0x9dbcc8], [0.8, 0x8fb0bd], [1.8, silver], [3, shade], [6, silver], [10, shade], [14, silver], [17, shade], [19.5, silver], [22, shade], [26, silver]], belly: shade,
    wing: [silver, 0xb9c0c4], under: shade, tailplane: silver, fin: silver, rudder: [0xd3a335],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 1.9, 2.4, 0.1, 0.5), ...pane(body, 1.9, 2.5, 0.62, 1.02), ...pane(body, 1.95, 2.6, 1.12, 1.42),
      ...pane(body, 17.6, 18.0, 1.05, 1.35), ...pane(body, 4.6, 4.9, 1.2, 1.38),
    ], WINDOW);
    const turret = (z: number, up: 1 | -1, guns: number, back = false): void => { // aimed from a sighting station elsewhere
      const y = up * 1.45, d = back ? 1 : -1;
      b.rod(0.62, 0.14, 'alu', 'y', 0, y, z);
      b.blob(0.56, 0.36, 0.56, shade, 0, y + up * 0.06, z);
      for (let i = 0; i < guns; i++) b.rod(0.04, 1.1, 'gun', 'z', (i - (guns - 1) / 2) * 0.2, y + up * 0.22, z + d * 0.85);
    };
    turret(4.6, 1, 4); turret(6.6, -1, 2); turret(16.0, 1, 2, true); turret(19.0, -1, 2, true);
    b.blob(0.34, 0.34, 0.42, 'glass', 0, 1.5, 17.4); // top gunner's sighting dome
    b.blob(0.4, 0.3, 1.2, 0x3a3f44, 0, -1.5, 11.4); // radar between the bomb bays
    b.fairing([ // tail gunner
      { z: 28.0, w: 0.46, top: 1.3, mid: 0.6, bot: -0.06, kt: 2.4, kb: 2.2 }, { z: 29.2, w: 0.42, top: 1.2, mid: 0.56, bot: 0.04, kt: 2.4, kb: 2.2 }, { z: 29.9, w: 0.26, top: 0.86, mid: 0.5, bot: 0.16, kt: 2.2, kb: 2.2 },
    ], shade);
    b.box(0.56, 0.3, 0.5, WINDOW, 0, 1.0, 29.3);
    for (const s of [-1, 1] as const) {
      b.blob(0.18, 0.3, 0.36, 'glass', s * 1.38, 0.35, 17.4); // side gunners' blisters
      b.rod(0.045, 1.0, 'gun', 'z', s * 0.12, 0.44, 30.3);
      b.on(s);
      for (const x of [IN, OUT]) {
        const y = wingY(x), z = noseOf(x);
        radialPod(b, s * x, y, z, 1.22, silver, shade);
        b.fairing([ // the oval chin with the oil cooler and intercooler in it
          { z: z + 0.1, w: 0.5, top: y - 0.3, mid: y - 0.75, bot: y - 1.12, kt: 2.4, kb: 2.4 }, { z: z + 1.0, w: 0.6, top: y - 0.3, mid: y - 0.75, bot: y - 1.2, kt: 2.4, kb: 2.4 }, { z: z + 3.4, w: 0.52, top: y - 0.3, mid: y - 0.7, bot: y - 1.06, kt: 2.4, kb: 2.4 }, { z: z + 6.8, w: 0.1, top: y - 0.2, mid: y - 0.35, bot: y - 0.5, kt: 2, kb: 2 },
        ], silver, s * x);
        b.box(0.72, 0.34, 0.03, 'inside', s * x, y - 0.84, z + 0.1);
        for (const q of [-1, 1]) {
          b.rod(0.2, 0.08, 'copper', 'x', s * x + q * 0.66, y - 0.42, z + 3.6);
          b.flame(s * x + q * 0.72, y - 0.46, z + 3.8, 0.8, CORE * 0.6);
        }
      }
      b.on(0);
    }
    b.wire(V(0, 1.75, 8.6), V(0, 6.1, 26.4));
    b.strut(V(0, 1.42, 8.4), V(0, 1.9, 8.6), 0.04, shade, 2);
  },
};
