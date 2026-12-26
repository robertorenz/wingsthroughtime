import { belly, panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, tapered } from './parts';

/**
 * Douglas A-1H Skyraider (1946, as in 1966): 15.5 m span, 11.8 m long. A big
 * propeller in the age of jets. It carried its own weight in weapons, stayed all
 * day, and soldiers on the ground were always glad to see it.
 */
const POST = 11.0, LE = 2.75, Y = -0.62, RISE = 0.09;
const GULL = '#aab0b1', WHITE = '#ebe9e1', INK = '#1f2226', GREEN = '#2c5b45', YELLOW = '#dcb33c';
const gull = 0xb0b6b7, shade = 0x9fa6a8, white = 0xebe9e1, green = 0x2c5b45, OLIVE = 0x5c6445;
const body = sections([
  oval(0, 0.6, 0.6, -0.6), oval(0.2, 0.72, 0.7, -0.74), oval(1.6, 0.76, 0.76, -0.86), oval(2.4, 0.7, 0.8, -0.9, 0, 2, 2.2), oval(4.2, 0.62, 0.86, -0.88, 0, 2, 2.3), oval(6.2, 0.5, 0.8, -0.68, 0.05, 2, 2.2), oval(8.8, 0.3, 0.6, -0.28, 0.14), oval(POST, 0.08, 0.46, 0.06, 0.25),
]);
const W = tapered({ root: 3.25, tipChord: 1.75, tip: 7.74, last: 7.35, sweep: 0.09, round: 0.22 });

export const SKYRAIDER: Airframe = {
  key: 'skyraider', insignia: 'star47', scale: 0.8, offset: V(0, 1.45, -4.0), body, post: POST, metal: [0, 1.6], girth: 1.6, flex: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.15, camber: 0.014, spars: [0.26, 0.68], ribs: ribsAt(0, 7.35, 0.5), taut: true, split: true,
    aileron: { x0: 4.4, x1: 7.2, chord: 0.46 }, top: { x: 5.7, f: 0.47, r: 0.56 }, under: { x: 5.7, f: 0.47, r: 0.56 }, sheet: 2048,
  }],
  cockpit: { z: 3.5, half: 0.5, width: 0.34, depth: 0.85 },
  canopy: {
    frame: gull, frames: [2.98, 3.2], blown: true,
    keys: [oval(2.5, 0.2, 0.84, 0.68, 0.74, 2.8, 2), oval(3.0, 0.38, 1.34, 0.7, 0.78, 2.5, 2), oval(3.6, 0.43, 1.55, 0.72, 0.82, 2.1, 2), oval(4.3, 0.38, 1.46, 0.74, 0.84, 2, 2), oval(5.2, 0.14, 1.0, 0.74, 0.82, 2, 2)],
  },
  tail: {
    hingeZ: 10.1, y: 0.42, rudderY: 0.36, post: 10.6, thick: 0.13,
    stab: [[0.05, 8.7, 1], [1.6, 8.95], [2.7, 9.3], [2.86, 9.5], [2.88, 10.085, 1], [0.05, 10.085, 1]],
    elev: [[0.1, 10.115, 1], [2.88, 10.115, 1], [2.8, 10.6], [1.8, 10.8], [0.5, 10.88], [0.16, 10.7, 1]],
    fin: [[7.2, 0.62, 1], [8.6, 0.95], [9.5, 2.3], [9.95, 2.75], [10.585, 2.82, 1], [10.585, 0.3, 1]],
    rudder: [[10.615, 0.12, 1], [10.615, 2.82, 1], [11.05, 2.75], [11.4, 2.2], [11.5, 1.3], [11.4, 0.6], [11.0, 0.15]],
  },
  side: { z: 6.75, y: 0.12, r: 0.32 },
  retract: { x: 2.1, y: -1.9, z: 3.1, r: 0.42, top: -0.55, door: white, leg: 0.07, third: { y: -0.55, z: 9.7, r: 0.17, top: 0 } },
  muzzles: [2.75, 3.3].flatMap((x) => [V(-x, Y + RISE * x, 1.9), V(x, Y + RISE * x, 1.9)]),
  prop: { radius: 2.02, z: -0.2, blades: 4, tip: 0xdcb33c },
  paint: {
    seed: 176, tape: [GULL, WHITE],
    top: (r, w, side) => {
      r.base({ c: GULL, r: 0.55 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      r.fill((c) => { for (const [x, f] of [[4.4, 0.78], [7.3, 0.74], [7.3, 1], [4.4, 1]]) c.lineTo(x, at(x, f)); }, { c: WHITE, r: 0.5 });
      r.line((c) => { c.moveTo(3.9, 1); c.lineTo(3.9, -5); }, 0.03, { c: 'rgba(20,24,28,0.6)' }); // where it folds
      if (side > 0) r.text('NAVY', 4.7, at(5.4, 0.62), 0.6, INK);
    },
    under: (r) => r.base({ c: WHITE, r: 0.5 }),
    flank: (r) => {
      r.base({ c: GULL, r: 0.55 }); belly(r, body, WHITE, 0.72);
      r.fill((c) => { c.moveTo(1.5, 0.5); c.lineTo(2.7, 0.5); c.lineTo(2.7, 3); c.lineTo(1.5, 3); }, { c: '#2b2f33', r: 0.85 });
      panels(r, [2.3, 3.4, 5.4, 6.4, 8.6], [-0.3, 0.42]);
      r.text('NAVY', 8.15, 0.2, 0.34, INK); r.text('VA-176', 8.15, -0.06, 0.16, INK); r.text('409', 2.8, 0.26, 0.36, INK);
      r.fill((c) => { c.moveTo(1.75, 0.02); c.lineTo(4.4, -0.42); c.lineTo(4.4, -0.62); c.lineTo(1.75, -0.44); }, { c: '#3a332c', a: 0.55, r: 0.8 }); // years of exhaust
    },
    metal: (r) => {
      r.base({ c: GULL, r: 0.5 }); belly(r, body, WHITE, 0.6);
      r.fill((c) => { c.moveTo(0.1, 0.6); c.lineTo(1.7, 0.5); c.lineTo(1.7, 3); c.lineTo(0.1, 3); }, { c: '#2b2f33', r: 0.85 });
      panels(r, [0.3, 1.52], [-0.05]);
    },
    vert: (r) => {
      r.base({ c: GULL, r: 0.5 }); r.rect(6, 2.36, 12, 3, { c: GREEN, r: 0.5 });
      r.text('AK', 9.6, 1.35, 0.72, INK); r.text('135300', 9.5, 0.86, 0.2, INK);
      r.rect(10.61, 0.1, 12, 2.36, { c: WHITE, r: 0.5 }); r.fill((c) => { c.moveTo(10.63, 1.9); c.lineTo(11.6, 1.5); c.lineTo(11.6, 1.2); c.lineTo(10.63, 1.6); }, { c: YELLOW, r: 0.5 });
    },
    horiz: (r) => r.base({ c: GULL, r: 0.55 }),
  },
  low: {
    hull: [[0, 0x8c9294], [0.2, gull], [1.6, shade], [2.4, gull], [4.2, shade], [6.2, gull], [8.8, shade]], belly: white,
    wing: [gull, shade], under: white, tailplane: gull, fin: gull, rudder: [green],
  },
  fit: (b) => {
    b.radial(0.55, 9, 0.12);
    b.blob(0.2, 0.2, 0.3, 'steel', 0, 0, -0.14);
    b.turned([[0.6, 0.0], [0.53, 0.04], [0.5, 0.14]], shade);
    b.fairing([oval(0.1, 0.18, 0.84, 0.6, 0.68, 3), oval(0.7, 0.24, 0.92, 0.6, 0.7, 3), oval(2.0, 0.1, 0.84, 0.66, 0.72)], gull); b.box(0.28, 0.16, 0.02, 'inside', 0, 0.74, 0.09);
    b.strut(V(0, 0.8, 5.4), V(0, 1.5, 5.55), 0.018, 'steel'); b.wire(V(0, 1.48, 5.55), V(0, 2.8, 10.4));
    b.strut(V(0, -0.3, 8.6), V(0, -0.24, 10.7), 0.035, 'gun'); // arrester hook
    b.box(0.1, 0.24, 1.5, white, 0, -0.98, 3.7); b.fairing([oval(1.9, 0.03, -1.27, -1.33), oval(2.7, 0.27, -1.03, -1.57), oval(4.6, 0.27, -1.03, -1.57), oval(5.8, 0.03, -1.27, -1.33)], white); // tank
    for (const s of [-1, 1] as const) {
      for (let i = 0; i < 6; i++) b.strut(V(s * 0.72, 0.22 - i * 0.11, 1.55), V(s * 0.82, 0.2 - i * 0.11, 1.82), 0.04, 0x4a3c32, 1.4);
      b.flame(s * 0.85, 0.0, 1.95, 0.55, 0.06);
      b.on(s);
      for (const x of [2.75, 3.3]) b.rod(0.035, 0.9, 'gun', 'z', s * x, Y + RISE * x, 2.5);
      const p = b.at(0, s, 1.55, 0.25, false); // a big bomb inboard
      b.box(0.1, 0.24, 1.2, white, p.x, p.y - 0.06, p.z + 0.2);
      b.blob(0.24, 0.24, 0.95, OLIVE, p.x, p.y - 0.4, p.z + 0.1); b.box(0.62, 0.02, 0.36, OLIVE, p.x, p.y - 0.4, p.z + 0.95); b.box(0.02, 0.62, 0.36, OLIVE, p.x, p.y - 0.4, p.z + 0.95);
      for (let i = 0; i < 6; i++) { // and six small ones outboard
        const q = b.at(0, s, 4.0 + i * 0.52, 0.3, false);
        b.box(0.05, 0.12, 0.5, white, q.x, q.y - 0.03, q.z);
        b.blob(0.12, 0.12, 0.5, OLIVE, q.x, q.y - 0.2, q.z - 0.05); b.box(0.3, 0.015, 0.2, OLIVE, q.x, q.y - 0.2, q.z + 0.42); b.box(0.015, 0.3, 0.2, OLIVE, q.x, q.y - 0.2, q.z + 0.42);
      }
      const t = b.at(0, s, 7.5, 0.2, true); b.blob(0.06, 0.05, 0.12, s < 0 ? 0xb0202a : 0x2f8f56, t.x, t.y, t.z);
      b.on(0);
    }
  },
};
