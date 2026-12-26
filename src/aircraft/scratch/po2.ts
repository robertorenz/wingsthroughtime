import { belly, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, straight } from './parts';

/**
 * Polikarpov Po-2 (1928, as in 1942): 11.4 m span, 8.2 m long. A slow little
 * trainer of wood and cloth. At night the women of the 588th Regiment, the
 * Night Witches, cut the engine and glided in with their bombs.
 */
const POST = 7.55, BAY = 3.75;
const GREEN = '#4d5b3d', BLUE = '#8fa9b6', WHITE = '#e8e5da', RED = '#b02c22';
const green = 0x516041, dark = 0x445137, blue = 0x93adba;
const body = sections([
  oval(0.28, 0.2, 0.2, -0.24, 0, 2.2), oval(0.6, 0.34, 0.32, -0.42, -0.03, 2.6, 3), oval(1.6, 0.38, 0.38, -0.5, -0.02, 2.6, 4), oval(3.0, 0.38, 0.44, -0.5, 0, 2.3, 4.4), oval(4.2, 0.34, 0.44, -0.44, 0.02, 2.2, 4.4), oval(5.8, 0.19, 0.36, -0.22, 0.06, 2.2, 4), oval(POST, 0.04, 0.28, 0.02, 0.14, 2, 3),
]);
const wing = { ...straight(1.62, 5.2, 5.7, 0.35, 0.35), ribs: ribsAt(0, 5.2, 0.36), thick: 0.085, camber: 0.03, spars: [0.14, 0.64], sheet: 2048 };

export const PO2: Airframe = {
  key: 'po2', insignia: 'soviet', scale: 0.98, offset: V(0, 1.3, -2.9), body, post: POST, metal: [0.28, 1.5], girth: 0.95,
  crew: [{ z: 2.75, half: 0.38, width: 0.26, depth: 0.75 }],
  wings: [
    { ...wing, y: 1.35, le: 0.95, rise: 0.035, aileron: { x0: 3.2, x1: 5.15, chord: 0.36 } },
    { ...wing, y: -0.46, le: 1.7, rise: 0.045, aileron: { x0: 3.2, x1: 5.15, chord: 0.36 }, under: { x: 4.5, f: 0.48, r: 0.52 } },
  ],
  cockpit: { z: 3.75, half: 0.38, width: 0.26, depth: 0.75 },
  tail: {
    hingeZ: 7.1, y: 0.28, rudderY: 0.22,
    stab: [[0.03, 6.2, 1], [1.1, 6.3], [1.7, 6.6], [1.76, 7.088, 1], [0.03, 7.088, 1]],
    elev: [[0.05, 7.112, 1], [1.76, 7.112, 1], [1.7, 7.45], [1.3, 7.66], [0.5, 7.68], [0.14, 7.5, 1]],
    fin: [[6.45, 0.32, 1], [6.95, 0.7], [7.3, 1.0], [POST - 0.012, 1.1, 1], [POST - 0.012, 0.08, 1]],
    rudder: [[POST + 0.012, -0.08, 1], [POST + 0.012, 1.1, 1], [POST + 0.25, 1.22], [POST + 0.55, 1.0], [POST + 0.66, 0.55], [POST + 0.55, 0.12], [POST + 0.3, -0.08]],
  },
  gear: { y: -1.42, z: 1.35, track: 0.85, r: 0.34, legs: [V(0.32, -0.48, 1.05), V(0.34, -0.5, 2.15)], leg: green, cover: green },
  muzzles: [V(0, 0.95, 4.4)],
  side: { z: 5.55, y: 0.05, r: 0.27 },
  rudderMark: { z: POST + 0.28, y: 0.62, r: 0.24 },
  prop: { radius: 1.18, z: 0.0 },
  paint: {
    seed: 588, tape: ['#5a694a', '#9ab2bd'],
    top: (r) => r.base({ c: GREEN, r: 0.74 }), under: (r) => r.base({ c: BLUE, r: 0.74 }),
    flank: (r) => {
      r.base({ c: GREEN, r: 0.72 }); belly(r, body, BLUE, 0.1);
      r.text('10', 4.55, -0.1, 0.42, WHITE);
      for (const z of [2.3, 3.25, 4.2]) r.line((c) => { c.moveTo(z, -0.2); c.lineTo(z, 0.5); }, 0.012, { c: 'rgba(18,20,16,0.5)' });
      r.fill((c) => { c.moveTo(1.75, -0.02); c.lineTo(2.45, -0.02); c.lineTo(2.35, 0.03); c.lineTo(1.75, 0.03); }, { c: WHITE }); r.fill((c) => c.ellipse(1.95, 0.05, 0.1, 0.045, 0.2, 0, 7), { c: WHITE }); r.fill((c) => { c.moveTo(1.98, 0.08); c.lineTo(2.1, 0.2); c.lineTo(2.08, 0.05); }, { c: WHITE }); // a witch on her broom
      r.rect(1.62, -0.03, 1.8, 0.04, { c: '#c9a24a' });
    },
    metal: (r) => { r.base({ c: GREEN, r: 0.6 }); belly(r, body, BLUE, 0.1); r.screws(1.44, -0.8, 1.44, 0.8); },
    vert: (r) => { r.base({ c: GREEN, r: 0.72 }); r.rect(6, 0.98, 9, 1.05, { c: RED }); }, horiz: (r) => r.base({ c: GREEN, r: 0.74 }),
  },
  low: {
    hull: [[0.28, dark], [0.6, green], [1.6, dark], [3.0, green], [4.2, dark], [5.8, green]], belly: blue,
    wing: [green, dark], under: blue, tailplane: green, fin: green, rudder: [dark],
  },
  fit: (b) => {
    b.radial(0.5, 5, 0.36);
    b.blob(0.13, 0.13, 0.16, 'steel', 0, 0, 0.04);
    b.strut(V(0.26, -0.42, 0.55), V(0.42, -0.5, 1.7), 0.035, 0x4a3c32); b.flame(0.43, -0.5, 1.78, 0.3, 0.04);
    b.box(0.95, 0.12, 0.85, green, 0, 1.38, 1.6);
    // ---- the navigator's machine gun
    b.strut(V(0, 0.44, 4.2), V(0, 0.76, 4.25), 0.02, 'steel'); b.strut(V(0, 0.74, 4.1), V(0, 0.95, 4.95), 0.028, 'gun');
    b.strut(V(0, -0.02, 6.9), V(0, -0.36, 7.5), 0.03, 'ash', 1.6);
    for (const s of [-1, 1] as const) {
      for (const f of [0.14, 0.64]) {
        const cab = b.at(0, s, 0.5, f, false);
        b.strut(V(s * 0.32, 0.36, 1.2 + f * 0.9), cab, 0.02, green, 2.4);
        b.strut(b.at(1, s, BAY, f, true), b.at(0, s, BAY, f, false), 0.024, green, 2.6);
        b.wire(V(s * 0.35, -0.44, 1.7 + 1.62 * f), b.at(0, s, BAY, f, false)); b.wire(cab, b.at(1, s, BAY, f, true));
      }
      b.wire(b.at(1, s, BAY, 0.14, true), b.at(0, s, BAY, 0.64, false)); b.wire(b.at(1, s, BAY, 0.64, true), b.at(0, s, BAY, 0.14, false));
      b.strut(V(s * 0.1, 0.0, 6.6), V(s * 1.1, 0.26, 6.65), 0.016, green, 2);
      for (const x of [0.85, 1.5]) { // a bomb of fifty kilos, twice
        const p = b.at(1, s, x, 0.4, false);
        b.box(0.05, 0.12, 0.6, 'steel', p.x, p.y - 0.05, p.z);
        b.blob(0.13, 0.13, 0.42, 0x3a403d, p.x, p.y - 0.22, p.z); b.box(0.3, 0.02, 0.18, 0x3a403d, p.x, p.y - 0.22, p.z + 0.42); b.box(0.02, 0.3, 0.18, 0x3a403d, p.x, p.y - 0.22, p.z + 0.42);
      }
    }
  },
};
