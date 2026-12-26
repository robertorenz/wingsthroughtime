import { panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, ring, tapered, tipLight } from './parts';

/**
 * I.Ae. 22 DL (1944): 12.6 m span, 9.2 m long. Argentina's own Texan, in wood because
 * metal could not be had: white body, blue wings, a long glasshouse for two, and a
 * golden sun on the rudder.
 */
const POST = 8.4;
const WHITE = '#e9ebe6', BLUE = '#2f7391', INK = '#1d1f22', SUN = '#b8892e';
const white = 0xe9ebe6, shade = 0xd5d9d4, blue = 0x2f7391, deep = 0x286480;
const body = sections([
  ring(0.95, 0.6), oval(1.7, 0.58, 0.6, -0.66, 0, 2, 2.1), oval(2.7, 0.54, 0.66, -0.7, 0, 2.1, 2.4), oval(4.8, 0.5, 0.68, -0.62, 0, 2.1, 2.4), oval(6.3, 0.34, 0.56, -0.4, 0.06, 2, 2.2), oval(7.5, 0.17, 0.44, -0.14, 0.13), oval(POST, 0.05, 0.36, 0.02, 0.18),
]);
const W = tapered({ root: 2.6, tipChord: 1.2, tip: 6.3, last: 5.65, sweep: 0.15, round: 0.42 });

export const DL22: Airframe = {
  key: 'dl22', insignia: 'argentina', scale: 0.92, offset: V(0, 1.2, -3.3), body, post: POST, metal: [0.95, 1.8], girth: 1.35, flex: true,
  wings: [{ ...W, y: -0.46, le: 1.75, rise: 0.085, thick: 0.13, camber: 0.014, spars: [0.28, 0.68], ribs: ribsAt(0, 5.65, 0.42), taut: true, aileron: { x0: 3.4, x1: 5.55, chord: 0.38 }, top: { x: 4.6, f: 0.48, r: 0.48 }, under: { x: 4.6, f: 0.48, r: 0.48 }, sheet: 2048 }],
  cockpit: { z: 3.0, half: 0.44, width: 0.3, depth: 0.8 }, crew: [{ z: 4.5, half: 0.44, width: 0.3, depth: 0.8 }],
  canopy: {
    frame: white, frames: [2.42, 2.8, 3.4, 3.95, 4.5, 5.1],
    keys: [oval(2.05, 0.2, 0.66, 0.5, 0.54, 2.8, 2), oval(2.45, 0.34, 1.04, 0.48, 0.54, 2.8, 2), oval(3.0, 0.38, 1.2, 0.48, 0.54, 2.5, 2), oval(4.7, 0.37, 1.18, 0.48, 0.54, 2.4, 2), oval(5.3, 0.33, 1.02, 0.48, 0.54, 2.3, 2), oval(6.0, 0.14, 0.66, 0.48, 0.54)],
  },
  tail: {
    hingeZ: 7.95, y: 0.34, rudderY: 0.24, thick: 0.08,
    stab: [[0.03, 6.85, 1], [1.2, 7.0], [1.95, 7.35], [2.1, 7.94, 1], [0.03, 7.94, 1]],
    elev: [[0.05, 7.97, 1], [2.1, 7.97, 1], [1.98, 8.35], [1.4, 8.55], [0.5, 8.55], [0.14, 8.36, 1]],
    fin: [[6.7, 0.5, 1], [7.4, 0.9], [7.9, 1.5], [8.15, 1.66], [POST - 0.012, 1.7, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.012, 0, 1], [POST + 0.012, 1.7, 1], [POST + 0.35, 1.62], [POST + 0.66, 1.15], [POST + 0.78, 0.6], [POST + 0.62, 0.1]],
  },
  retract: { x: 1.4, y: -1.5, z: 2.3, r: 0.36, top: -0.5, door: blue, leg: 0.07, third: { y: -0.42, z: 7.8, r: 0.15, top: 0.05 } },
  muzzles: [V(-0.2, 0.66, 1.3), V(0.2, 0.66, 1.3)],
  prop: { radius: 1.37, z: 0.14, blades: 2, tip: 0xd9ae35 },
  paint: {
    seed: 701, tape: [BLUE, BLUE],
    top: (r) => { r.base({ c: BLUE, r: 0.4 }); panels(r, [1.4, 2.8], []); }, under: (r) => r.base({ c: BLUE, r: 0.42 }),
    flank: (r) => { r.base({ c: WHITE, r: 0.4 }); panels(r, [2.4, 3.7, 5.0, 6.7], [-0.3, 0.3]); r.text('E.a.-701', 5.75, 0.0, 0.4, INK); r.stain(1.9, -0.35, 2.4, -0.05, 0.14, '40,30,18', 0.35); },
    metal: (r) => { r.base({ c: WHITE, r: 0.34 }); r.rect(0, 0.32, 3, 2, { c: '#23282c', r: 0.7 }); r.screws(1.7, -1.2, 1.7, 1.2, 0.1); },
    vert: (r) => {
      r.base({ c: WHITE, r: 0.4 });
      r.fill((c) => { for (let i = 0; i < 64; i++) { const a = (i * Math.PI) / 32, q = i % 2 ? 0.17 : 0.34; c.lineTo(POST + 0.12 + q * Math.cos(a), 0.98 + q * Math.sin(a)); } }, { c: SUN });
      r.fill((c) => c.arc(POST + 0.12, 0.98, 0.13, 0, 7), { c: '#d6a83f' });
    },
    horiz: (r) => r.base({ c: BLUE, r: 0.4 }),
  },
  low: { hull: [[0.95, white], [1.7, shade], [2.7, white], [4.8, shade], [6.3, white], [7.5, shade]], wing: [blue, deep], under: deep, tailplane: blue, fin: white, rudder: [shade] },
  fit: (b) => {
    b.radial(0.5, 9, 0.6);
    b.turned([[0.45, 0.5], [0.47, 0.38], [0.54, 0.33], [0.6, 0.4], [0.635, 0.58], [0.635, 0.92], [0.6, 1.14]], white);
    b.rod(0.56, 0.02, 'inside', 'z', 0, 0, 0.92);
    b.turned([[0.02, -0.2], [0.09, -0.16], [0.13, -0.06], [0.14, 0.1]], 'steel', 0, b.props[0]);
    b.rod(0.075, 0.7, 0x4a3c32, 'z', 0.54, -0.3, 1.65); b.flame(0.55, -0.3, 2.01, 0.4, 0.055);
    b.box(0.22, 0.14, 0.5, white, 0, 0.64, 1.2); b.box(0.18, 0.09, 0.03, 'inside', 0, 0.66, 0.94);
    for (const s of [-1, 1]) b.rod(0.025, 0.6, 'gun', 'z', s * 0.2, 0.62, 1.55);
    b.strut(V(0, 0.6, 6.0), V(0, 1.2, 6.05), 0.014, 'steel'); b.wire(V(0, 1.2, 6.05), V(0, 1.68, 8.2));
    b.strut(V(-1.15, -0.42, 1.88), V(1.15, -0.42, 1.88), 0.14, blue, 1);
    for (const s of [-1, 1] as const) {
      for (const x of [2.4, 2.8]) { const p = b.at(0, s, x, 0.35, false); b.blob(0.1, 0.1, 0.4, 0x4b5648, p.x, p.y - 0.18, p.z); b.box(0.24, 0.015, 0.12, 0x4b5648, p.x, p.y - 0.18, p.z + 0.36); }
      tipLight(b, s, 6.1);
    }
  },
};
