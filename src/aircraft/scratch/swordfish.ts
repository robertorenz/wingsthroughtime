import { camo, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { straight } from './parts';

/**
 * Fairey Swordfish Mk I (1936): 13.87 m span, 10.9 m long. The "Stringbag":
 * a big two-bay biplane on fixed legs, a Pegasus in a ring cowl, three men in
 * open cockpits, and an 18-inch torpedo slung between the wheels.
 */
const POST = 9.7, OUT = 5.1, MID = 2.15;
const SEA = '#5a646b', SLATE = '#5d6853', SKY = '#aebdb8', CODE = '#27303a';
const sea = 0x606b73, slate = 0x64705a, sky = 0xb3c1bc;
const body = sections([
  { z: 0.85, w: 0.58, top: 0.58, mid: 0, bot: -0.6, kt: 2, kb: 2 },
  { z: 1.6, w: 0.56, top: 0.64, mid: 0, bot: -0.72, kt: 2.1, kb: 2.5 },
  { z: 2.8, w: 0.54, top: 0.8, mid: 0.02, bot: -0.8, kt: 2.2, kb: 3.2 },
  { z: 4.1, w: 0.53, top: 0.98, mid: 0.05, bot: -0.76, kt: 2.2, kb: 3.4 },
  { z: 5.8, w: 0.47, top: 0.92, mid: 0.07, bot: -0.6, kt: 2.1, kb: 3.4 },
  { z: 7.4, w: 0.31, top: 0.68, mid: 0.12, bot: -0.34, kt: 2, kb: 3 },
  { z: POST, w: 0.05, top: 0.42, mid: 0.2, bot: 0.02, kt: 2, kb: 2.5 },
]);
const wing = (last: number, tip: number) => {
  const w = straight(1.92, last, tip, 0.42, 0.34);
  return { ...w, lead: (x: number) => w.lead(x) + x * 0.035, trail: (x: number) => w.trail(x) + x * 0.035, ribs: ribsAt(0, last, 0.42), thick: 0.08, camber: 0.03, spars: [0.14, 0.64], sheet: 2048, aileron: { x0: 4.0, x1: last, chord: 0.42 } };
};

export const SWORDFISH: Airframe = {
  key: 'swordfish', insignia: 'rafB', scale: 0.86, offset: V(0, 1.5, -4.05), body, post: POST, metal: [0.85, 1.7], girth: 1.45,
  crew: [{ z: 5.35, half: 0.42, width: 0.31 }, { z: 6.4, half: 0.36, width: 0.26 }],
  wings: [
    { ...wing(6.15, 6.94), y: 1.72, le: 1.85, rise: 0.035, top: { x: 5.2, f: 0.5, r: 0.74 } },
    { ...wing(5.9, 6.65), y: -0.6, le: 2.35, rise: 0.035, under: { x: 5.0, f: 0.5, r: 0.62, kind: 'rafA' } },
  ],
  cockpit: { z: 4.3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 9.15, y: 0.45, rudderY: 0.25, thick: 0.1,
    stab: [[0.03, 7.9, 1], [1.0, 8.0], [1.9, 8.35], [2.25, 8.75], [2.3, 9.138, 1], [0.03, 9.138, 1]],
    elev: [[0.05, 9.162, 1], [2.3, 9.162, 1], [2.2, 9.55], [1.8, 9.8], [0.8, 9.88], [0.16, 9.7, 1]],
    fin: [[8.1, 0.55, 1], [8.45, 1.15], [8.9, 1.65], [9.35, 1.88], [POST - 0.012, 1.92, 1], [POST - 0.012, 0.2, 1]],
    rudder: [[POST + 0.012, 0, 1], [POST + 0.012, 1.92, 1], [POST + 0.4, 1.82], [POST + 0.76, 1.4], [POST + 0.9, 0.8], [POST + 0.76, 0.22], [POST + 0.35, -0.04]],
  },
  side: { z: 6.75, y: 0.1, r: 0.36, kind: 'rafA1' },
  muzzles: [V(0.6, 0.35, 0.75), V(-0.1, 1.5, 6.9)],
  prop: { radius: 1.65, z: 0.02, blades: 3, tip: 0xc9a227 },
  paint: {
    seed: 1936, tape: ['#747e76', '#c6d2cc'],
    top: (r) => camo(r, [SEA, SLATE], 1.7, 0.6, 1), under: (r) => r.base({ c: SKY, r: 0.7 }),
    flank: (r) => {
      r.base({ c: SKY, r: 0.7 });
      r.fill((c) => { for (let i = 0; i <= 30; i++) { const z = 1.5 + i * 0.28; c.lineTo(z, 0.5 - Math.max(0, z - 5) * 0.075 + 0.05 * Math.sin(z * 2.1)); } c.lineTo(10, 3); c.lineTo(1.5, 3); }, { c: SEA, r: 0.68 });
      for (const [z0, z1] of [[2.4, 3.9], [5.4, 6.9], [8.4, 9.9]]) r.fill((c) => { c.moveTo(z0, 3); c.lineTo(z0 - 0.35, 0.5 - Math.max(0, z0 - 5.3) * 0.075); c.lineTo(z1 - 0.35, 0.5 - Math.max(0, z1 - 5.3) * 0.075); c.lineTo(z1, 3); }, { c: SLATE, r: 0.68 });
      for (const z of [3.1, 3.6, 4.9, 5.9, 7.5, 8.2, 8.9]) r.rect(z - 0.012, -1.2, z + 0.012, 1.4, { c: '#1d2326', a: 0.2, h: 0.57 });
      r.text('2', 5.45, -0.25, 0.52, CODE); r.text('P', 7.35, -0.08, 0.44, CODE);
      r.text('ROYAL NAVY', 8.1, -0.02, 0.12, CODE); r.text('L9726', 8.25, -0.17, 0.12, CODE);
    },
    metal: (r) => { r.base({ c: SKY, r: 0.5 }); r.rect(0, 0.42, 3, 3, { c: SEA, r: 0.5 }); r.screws(0.95, -1.3, 0.95, 1.3); r.screws(1.64, -1.3, 1.64, 1.3); },
    vert: (r) => { r.base({ c: SKY, r: 0.7 }); r.rect(7.5, 1.35, 11, 3, { c: SLATE }); ['#9c3226', '#e9e4d6', '#24365f'].forEach((c, i) => r.rect(8.86 + i * 0.2, 0.75, 9.06 + i * 0.2, 1.35, { c })); },
    horiz: (r) => camo(r, [SEA, SLATE], 1.4, 0.5, 2),
  },
  low: {
    hull: [[0.85, sea], [1.7, sky], [2.8, 0xa7b6b1], [4.4, sky], [5.8, 0xa7b6b1], [7.4, sky], [8.6, 0xa7b6b1]], belly: 0xbccac5,
    wing: [sea, slate], under: sky, tailplane: sea, fin: sky, rudder: [slate],
  },
  fit: (b) => {
    b.radial(0.64, 9, 0.45);
    b.turned([[0.6, 0.18], [0.63, 0.08], [0.68, 0.05], [0.725, 0.12], [0.745, 0.3], [0.735, 0.6], [0.7, 0.8]], 0x7a5a34);
    b.rod(0.56, 0.01, 'inside', 'z', 0, 0, 0.84);
    b.rod(0.16, 0.5, 'steel', 'z', 0, 0, 0.2);
    b.turned([[0.02, -0.28], [0.1, -0.24], [0.15, -0.13], [0.16, 0.05]], 'steel', 0, b.props[0]);
    b.rod(0.06, 1.5, 0x5b4636, 'z', 0.6, -0.36, 1.6);
    b.flame(0.6, -0.36, 2.4, 0.5, 0.06);
    // Torpedo in its crutches.
    b.rod(0.225, 4.2, 0x8b9196, 'z', 0, -1.17, 3.75);
    b.blob(0.225, 0.225, 0.42, 0x3a4046, 0, -1.17, 1.66);
    b.rod(0.225, 0.75, 0x6d7378, 'z', 0, -1.17, 6.2, 0.06);
    b.box(0.72, 0.02, 0.3, 0x6d7378, 0, -1.17, 6.42); b.box(0.02, 0.72, 0.3, 0x6d7378, 0, -1.17, 6.42);
    for (const z of [2.9, 4.6]) for (const s of [-1, 1]) b.strut(V(s * 0.3, -0.7, z), V(s * 0.16, -1.02, z), 0.03, 'steel');
    // Rear gunner's Lewis, and the aerial wire.
    b.strut(V(0, 1.0, 6.75), V(-0.1, 1.42, 7.55), 0.03, 'gun');
    b.wire(b.at(0, 1, 0.1, 0.9, true), V(0, 1.9, POST));
    for (const s of [-1, 1] as const) {
      for (const f of [0.14, 0.64]) {
        const cab = b.at(0, s, 0.62, f, false), root = V(s * 0.52, -0.52, 2.35 + 1.92 * f);
        b.strut(V(s * 0.44, 0.62, cab.z + 0.35), cab, 0.026, 0x68747a, 2.2);
        for (const x of [MID, OUT]) b.strut(b.at(1, s, x, f, true), b.at(0, s, x, f, false), 0.027, 0x68747a, 2.4);
        b.wire(root, b.at(0, s, MID, f, false));
        b.wire(cab, b.at(1, s, MID, f, true));
        b.wire(b.at(1, s, MID, f, true), b.at(0, s, OUT, f, false));
        b.wire(b.at(0, s, MID, f, false), b.at(1, s, OUT, f, true));
      }
      for (const x of [MID, OUT]) { b.wire(b.at(1, s, x, 0.14, true), b.at(0, s, x, 0.64, false)); b.wire(b.at(1, s, x, 0.64, true), b.at(0, s, x, 0.14, false)); }
      // Undercarriage on three struts a side.
      const hub = V(s * 1.05, -1.95, 2.3);
      b.strut(V(s * 0.95, -0.62, 2.45), hub, 0.06, 0x68747a, 1.8);
      b.strut(V(s * 0.42, -0.72, 1.75), hub, 0.034, 0x68747a, 2);
      b.strut(V(s * 0.42, -0.72, 3.3), hub, 0.034, 0x68747a, 2);
      b.wheel(s * 1.22, -1.98, 2.3, 0.42, slate);
      for (const z of [8.3, 9.0]) b.strut(V(s * 0.12, -0.02, z), V(s * 1.45, 0.42, z + 0.05), 0.02, 0x68747a, 2.2);
      const light = b.at(1, s, 3.2, 0.3, false);
      for (const dx of [0, 0.55]) b.blob(0.09, 0.09, 0.42, 0x4b5648, light.x + s * dx, light.y - 0.2, light.z + 0.15); // flares under the wing
    }
    b.strut(V(0, -0.05, 8.7), V(0, -0.34, 9.1), 0.03, 'steel');
    b.wheel(0, -0.4, 9.15, 0.16, slate);
    b.strut(V(0, -0.45, 7.1), V(0, -0.36, 8.6), 0.025, 'gun', 1.5); // arrestor hook
  },
};
