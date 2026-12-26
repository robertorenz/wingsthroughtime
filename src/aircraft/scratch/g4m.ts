import { camo, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, pane, radialPod, seams, spinner, tapered } from './parts';

/**
 * Mitsubishi G4M1 "Betty" (1941): 24.9 m span, 20 m long. Japan's flying cigar:
 * a fat round body with room to walk about, enormous range, and fuel tanks with
 * no protection at all.
 */
const POST = 18.6, ENG = 3.35, LE = 5.9, Y = -0.2, RISE = 0.07;
const GREEN = '#4a5b40', BROWN = '#75654a', GREY = '#aab0ac', WHITE = '#e8e5da';
const green = 0x4f6045, brown = 0x7a6a4e, grey = 0xaeb4b0, WINDOW = 0x8fa9b3;
const body = sections([
  oval(0, 0.16, 0.02, -0.3, -0.14), oval(0.4, 0.56, 0.42, -0.7, -0.14), oval(1.4, 0.92, 0.86, -1.06, -0.08), oval(3, 1.1, 1.18, -1.22, -0.02), oval(6, 1.16, 1.28, -1.26), oval(11, 1.12, 1.24, -1.18), oval(14.5, 0.86, 1.04, -0.82, 0.08), oval(17, 0.6, 0.84, -0.42, 0.2), oval(POST, 0.5, 0.74, -0.28, 0.23),
]);
const W = tapered({ root: 4.7, tipChord: 1.35, tip: 12.45, last: 11.5, sweep: 0.12, round: 0.4 });
const podY = Y + RISE * ENG - 0.05, podZ = 4.1;

export const G4M: Airframe = {
  key: 'g4m', insignia: 'hinomaru', scale: 0.54, offset: V(0, 1.2, -5.0), body, post: POST, metal: [0, 1.7], girth: 2.2, flex: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.15, camber: 0.012, spars: [0.28, 0.68], ribs: ribsAt(0, 11.5, 0.8), taut: true,
    aileron: { x0: 7.2, x1: 11.4, chord: 0.5 }, top: { x: 9.2, f: 0.46, r: 0.86 }, under: { x: 9.2, f: 0.46, r: 0.86 }, sheet: 2048,
  }],
  cockpit: { z: 3.3, half: 0.5, width: 0.42, depth: 0.9, abreast: 0.3 },
  canopy: {
    frame: green, frames: [2.6, 3.1, 3.7, 4.3, 5.0],
    keys: [oval(2.0, 0.3, 1.0, 0.72, 0.8, 2.6, 2), oval(2.6, 0.62, 1.6, 0.8, 0.95, 2.6, 2), oval(3.4, 0.68, 1.8, 0.9, 1.05, 2.5, 2), oval(5.0, 0.62, 1.76, 0.96, 1.1, 2.4, 2), oval(6.4, 0.24, 1.36, 1.1, 1.2, 2, 2)],
  },
  tail: {
    hingeZ: 17.5, y: 0.5, rudderY: 0.8, post: 17.7, thick: 0.17,
    stab: [[0.2, 15.2, 1], [2.6, 15.7], [4.1, 16.2], [4.6, 16.7], [4.65, 17.47, 1], [0.2, 17.47, 1]],
    elev: [[0.5, 17.53, 1], [4.65, 17.53, 1], [4.4, 18.0], [3.2, 18.3], [0.6, 18.4, 1]],
    fin: [[13.2, 0.9, 1], [15.2, 1.6], [16.3, 3.1], [16.9, 3.75], [17.67, 3.95, 1], [17.67, 0.6, 1]],
    rudder: [[17.73, 0.82, 1], [17.73, 3.95, 1], [18.3, 3.7], [18.75, 2.8], [18.8, 1.7], [18.6, 1.0], [18.3, 0.82]],
  },
  side: { z: 11.7, y: 0.05, r: 0.72 },
  retract: { x: ENG, y: -2.6, z: 6.7, r: 0.62, top: -0.3, door: grey, leg: 0.1, third: { y: -0.95, z: 16.2, r: 0.24, top: -0.3 } },
  muzzles: [V(0, -0.14, -0.6), V(0, 0.3, 19.6)],
  prop: { radius: 1.72, z: podZ - 0.3, x: ENG, y: podY, blades: 3, tip: 0xb3261e },
  paint: {
    seed: 41, tape: [GREEN, GREY],
    top: (r) => { camo(r, [GREEN, GREEN, BROWN], 1.7, 0.6, 1, 0.66); r.line((c) => { for (const x of [4.6, 8]) c.lineTo(x, -W.lead(x) - 0.12); }, 0.24, { c: '#d3a92f', r: 0.6 }); }, under: (r) => r.base({ c: GREY, r: 0.6 }),
    flank: (r) => {
      camo(r, [GREEN, GREEN, BROWN], 1.7, 0.6, 1, 0.66);
      r.rect(0, -4, 20, -0.42, { c: GREY, r: 0.6 });
      seams(r, [3, 5.2, 7.6, 10.2, 13], [-0.42]);
      r.rect(14.4, -4, 14.95, 4, { c: WHITE, r: 0.6 });
    },
    metal: (r) => { // glazed nose
      r.base({ c: '#8ea7b0', r: 0.12, m: 0.2 });
      const bar = { c: GREEN, r: 0.6 };
      for (const u of [0.3, 0.75, 1.2]) r.line((c) => { c.moveTo(u, -3); c.lineTo(u, 3); }, 0.05, bar);
      for (const v of [-0.9, -0.45, 0, 0.45]) r.line((c) => { c.moveTo(0, v * 0.3); c.lineTo(0.6, v * 0.9); c.lineTo(1.6, v * 1.3); }, 0.05, bar);
      r.rect(1.42, -4, 2, 4, bar); r.rect(0.6, 0.72, 2, 4, bar);
    },
    vert: (r) => { camo(r, [GREEN, GREEN, BROWN], 1.7, 0.6, 1, 0.66); r.rect(12, 3.1, 19.5, 3.35, { c: WHITE }); r.text('K-310', 16.35, 2.05, 0.46, WHITE); },
    horiz: (r) => camo(r, [GREEN, GREEN, BROWN], 1.7, 0.6, 1, 0.66),
  },
  low: {
    hull: [[0, 0x8ea7b0], [0.4, 0x9ab3bc], [1.4, green], [3, brown], [6, green], [8.5, brown], [11, green], [14.4, 0xe8e5da], [14.95, green], [17, brown]], belly: grey,
    wing: [green, brown, green], under: grey, tailplane: green, fin: green, rudder: [brown],
  },
  fit: (b) => {
    b.facets([...pane(body, 9.2, 10.2, 1.1, 1.5, 2), ...pane(body, 7.0, 7.5, 1.05, 1.3, 2)], WINDOW);
    b.blob(0.52, 0.5, 0.8, 'glass', 0, 0.23, 18.8); // the tail gunner's cone
    for (const a of [0.4, 1.2, 2.0, 2.8]) for (const s of [-1, 1]) b.strut(V(s * 0.5 * Math.sin(a), 0.23 + 0.5 * Math.cos(a), 18.7), V(0, 0.23, 19.6), 0.022, green);
    b.blob(0.46, 0.5, 0.7, 'glass', 0, 1.22, 7.6); // back gunner
    b.rod(0.035, 1.0, 'gun', 'z', 0, 0.3, 19.7); b.rod(0.03, 0.9, 'gun', 'z', 0, -0.14, -0.3); b.strut(V(0, 1.4, 7.7), V(0, 1.75, 8.9), 0.035, 'gun');
    b.strut(V(0, 1.7, 5.0), V(0, 2.5, 5.2), 0.03, green, 2); b.wire(V(0, 2.48, 5.2), V(0, 3.9, 17.4));
    // ---- a torpedo half inside the belly
    b.rod(0.24, 4.4, 'steel', 'z', 0, -1.36, 8.0); b.blob(0.24, 0.24, 0.4, 0x8d3a2c, 0, -1.36, 5.8); b.blob(0.23, 0.23, 0.5, 'steel', 0, -1.36, 10.2); b.box(0.6, 0.03, 0.3, 'steel', 0, -1.36, 10.5); b.box(0.03, 0.6, 0.3, 'steel', 0, -1.36, 10.5);
    for (const p of b.props) b.turned(spinner(0.32, 0.58, 0.2), brown, 0, p);
    for (const s of [-1, 1] as const) {
      b.on(s);
      radialPod(b, s * ENG, podY, podZ, 1.12, green, 0x2b2e31);
      for (const q of [-1, 1]) b.flame(s * ENG + q * 0.84, podY - 0.25, podZ + 1.6, 0.5, 0.055);
      const p = b.at(0, s, 11.7, 0.22, true); b.blob(0.1, 0.08, 0.18, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
