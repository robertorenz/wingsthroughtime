import { camo, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, spat } from './parts';

/**
 * Westland Lysander Mk III (SD) (1941): 15.2 m span, 9.3 m long. It could land in
 * a field by moonlight, and it did: with a ladder on its side and a tank under
 * its belly it carried secret agents in and out of occupied France.
 */
const POST = 8.55, HIGH = 1.18, FOOT = 1.38;
const GREY = '#6f7b81', GREEN = '#4f5f45', BLACK = '#25272a', DULL = '#a53a30';
const grey = 0x75818a, green = 0x54644a, black = 0x2b2e31;
const body = sections([
  oval(0.25, 0.56, 0.56, -0.56), oval(0.6, 0.6, 0.6, -0.62), oval(1.6, 0.54, 0.6, -0.68, 0, 2.2, 2.4), oval(3.2, 0.52, 0.6, -0.74, 0, 2.6, 2.8), oval(5.0, 0.42, 0.56, -0.6, 0.02, 2.4, 2.6), oval(6.8, 0.24, 0.46, -0.26, 0.08, 2.2), oval(POST, 0.05, 0.36, 0.04, 0.2),
]);
const W = cranked([[0.2, 2.35], [3.1, 1.95], [7.1, 2.85], [7.6, 3.4]], [[0.2, 3.7], [3.1, 4.15], [7.1, 3.95], [7.6, 3.8]], 0.4);

export const LYSANDER: Airframe = {
  key: 'lysander', insignia: 'rafB', scale: 0.8, offset: V(0, 1.4, -2.8), body, post: POST, metal: [0.25, 0.9], girth: 1.25,
  wings: [{
    ...W, y: HIGH, rise: 0.045, thick: 0.12, camber: 0.024, spars: [0.2, 0.66], aileron: { x0: 4.2, x1: 7.0, chord: 0.42 }, top: { x: 5.7, f: 0.48, r: 0.62 }, sheet: 2048,
  }],
  cockpit: { z: 2.35, half: 0.42, width: 0.32, depth: 0.7 }, crew: [{ z: 4.05, half: 0.42, width: 0.32, depth: 0.7 }],
  canopy: {
    frame: green, frames: [1.95, 2.5, 3.0, 3.6, 4.3, 4.8],
    keys: [oval(1.35, 0.26, 0.64, 0.4, 0.46, 2.8, 2), oval(1.95, 0.42, 1.14, 0.42, 0.56, 2.8, 2), oval(2.6, 0.46, 1.3, 0.42, 0.6, 2.7, 2), oval(4.2, 0.45, 1.24, 0.44, 0.6, 2.6, 2), oval(5.2, 0.34, 0.86, 0.46, 0.54, 2.2, 2)],
  },
  tail: {
    hingeZ: 7.75, y: 0.32, rudderY: 0.3, post: 8.0, thick: 0.1,
    stab: [[0.03, 6.5, 1], [1.2, 6.6], [1.9, 6.95], [1.96, 7.738, 1], [0.03, 7.738, 1]],
    elev: [[0.05, 7.762, 1], [1.96, 7.762, 1], [1.9, 8.2], [1.5, 8.5], [0.5, 8.55], [0.15, 8.4, 1]],
    fin: [[6.0, 0.46, 1], [6.9, 0.9], [7.45, 1.6], [7.8, 1.86], [7.988, 1.9, 1], [7.988, 0.2, 1]],
    rudder: [[8.012, 0.1, 1], [8.012, 1.9, 1], [8.4, 1.85], [8.85, 1.4], [9.0, 0.8], [8.9, 0.3], [8.5, 0.05]],
  },
  muzzles: [V(-FOOT, -1.35, 0.8), V(FOOT, -1.35, 0.8)],
  side: { z: 6.05, y: 0.12, r: 0.32, kind: 'rafA1' },
  prop: { radius: 1.66, z: -0.12, blades: 3, tip: 0xd8b23c },
  paint: {
    seed: 161, tape: ['#7b868b', '#34373a'],
    top: (r) => camo(r, [GREY, GREEN], 1.5, 0.7, 1, 0.72), under: (r) => r.base({ c: BLACK, r: 0.76 }),
    flank: (r) => {
      camo(r, [GREY, GREEN], 1.5, 0.6, 1, 0.72);
      r.rect(0, -3, 10, 0.12, { c: BLACK, r: 0.76 });
      r.text('MA', 4.85, -0.14, 0.42, DULL); r.text('J', 6.62, -0.08, 0.38, DULL);
    },
    metal: (r) => { r.base({ c: BLACK, r: 0.6 }); r.rect(0.25, -2, 0.42, 2, { c: '#7a5a3c', r: 0.35, m: 0.6 }); },
    vert: (r) => { camo(r, [GREEN, GREY], 1.2, 0.5, 1, 0.72); ['#9c3226', '#e9e4d6', '#24365f'].forEach((c, i) => r.rect(7.1 + i * 0.22, 0.6, 7.32 + i * 0.22, 1.15, { c })); },
    horiz: (r) => camo(r, [GREY, GREEN], 1.2, 0.5, 1, 0.72),
  },
  low: {
    hull: [[0.25, 0x7a5a3c], [0.42, black], [1.6, black], [3.2, green], [5.0, black], [6.8, green]], belly: black,
    wing: [grey, green], under: black, tailplane: grey, fin: green, rudder: [grey],
  },
  fit: (b) => {
    b.radial(0.46, 9, 0.35);
    b.blob(0.17, 0.17, 0.2, 'steel', 0, 0, -0.06);
    b.rod(0.05, 0.9, 0x4a3c32, 'z', 0.5, -0.52, 1.35); b.flame(0.5, -0.52, 1.85, 0.4, 0.05);
    b.fairing([oval(1.5, 0.04, -0.92, -1.0), oval(2.0, 0.27, -0.7, -1.22), oval(3.5, 0.3, -0.68, -1.26), oval(4.7, 0.05, -0.86, -0.96)], black); // long-range tank
    b.box(0.06, 0.2, 1.0, black, 0, -0.68, 2.9);
    // ---- the ladder on the port side, up to the rear cockpit
    const A = [V(-0.55, -1.05, 4.05), V(-0.5, 0.5, 3.95)], B = [V(-0.52, -1.05, 4.4), V(-0.47, 0.5, 4.3)];
    b.strut(A[0], A[1], 0.022, 'alu'); b.strut(B[0], B[1], 0.022, 'alu');
    for (let i = 0; i < 6; i++) b.strut(A[0].clone().lerp(A[1], i / 5.5 + 0.02), B[0].clone().lerp(B[1], i / 5.5 + 0.02), 0.017, 'alu');
    for (const s of [-1, 1] as const) {
      b.on(s);
      b.strut(b.at(0, s, 0.5, 0, true).add(V(0, 0.03, -0.05)), b.at(0, s, 3.0, 0, true).add(V(0, 0.03, -0.05)), 0.03, grey, 2.6); b.strut(b.at(0, s, 3.2, 0, true).add(V(0, 0.03, -0.05)), b.at(0, s, 7.0, 0, true).add(V(0, 0.03, -0.05)), 0.03, grey, 2.6); // slats that open by themselves
      const foot = V(s * FOOT, -1.35, 1.6);
      b.strut(foot.clone().add(V(-s * 0.05, 0.25, 0.2)), b.at(0, s, 3.15, 0.18, false), 0.036, green, 2.8); b.strut(foot.clone().add(V(-s * 0.05, 0.25, 0.5)), b.at(0, s, 3.15, 0.66, false), 0.034, green, 2.8);
      b.on(0);
      b.strut(V(s * 0.45, -0.5, 1.8), foot.clone().add(V(0, 0.05, 0.1)), 0.11, black, 2.6); // one bent beam holds both wheels
      b.wheel(s * FOOT, -1.55, 1.55, 0.36, black); spat(b, s * FOOT, -1.42, 1.55, 0.44, black);
      b.blob(0.12, 0.12, 0.05, 'glass', s * FOOT, -1.3, 0.92); // landing lamp
      b.strut(V(s * 0.15, 0.05, 7.2), V(s * 1.2, 0.3, 7.2), 0.02, black, 2);
    }
    b.blob(0.13, 0.2, 0.3, black, 0, -0.18, 7.9); b.wheel(0, -0.38, 8.0, 0.16, black);
    b.wire(V(0, 1.3, 4.0), V(0, 1.85, 7.9));
  },
};
