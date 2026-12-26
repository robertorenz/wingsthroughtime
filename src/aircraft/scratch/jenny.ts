import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, straight } from './parts';

/**
 * Curtiss JN-4D Jenny (1917): 13.3 m span, 8.3 m long. A trainer sold off
 * cheap after the war: two open seats, a V-8 with its elbows out, posts on top
 * of the wings, and somebody's name painted down the side.
 */
const POST = 7.4, HIGH = 1.32, LOW = -0.42;
const BLUE = '#24507c', blue = 0x24507c, deep = 0x1d4269, CLOTH = '#e0d3ac', cloth = 0xe0d3ac, shade = 0xcdbf97, CREAM = '#f0e6cb', red = 0xb3352a;
const body = sections([
  oval(0, 0.3, 0.3, -0.42, -0.06, 5, 4), oval(0.7, 0.34, 0.3, -0.48, -0.08, 4, 5), oval(1.6, 0.38, 0.4, -0.52, -0.04, 2.4, 6), oval(3.6, 0.38, 0.44, -0.5, -0.02, 2.4, 6), oval(5.4, 0.22, 0.34, -0.3, 0.02, 2.6, 6), oval(POST, 0.035, 0.24, -0.06, 0.08, 3, 5),
]);
const rig = { ribs: [] as number[], thick: 0.06, camber: 0.042, spars: [0.12, 0.66], sheet: 2048 };
const BAYS = [2.2, 4.75];

export const JENNY: Airframe = {
  key: 'jenny', insignia: 'star43', scale: 0.8, offset: V(0, 0.98, -2.6), body, post: POST, metal: [0, 1.55], girth: 1.0,
  crew: [{ z: 2.6, half: 0.36, width: 0.27 }],
  wings: [
    { ...straight(1.5, 6.2, 6.64, 0.3, 0.12), ...rig, ribs: ribsAt(0, 6.2, 0.36), y: HIGH, le: 0.95, rise: 0.018, aileron: { x0: 4.0, x1: 6.15, chord: 0.45 }, split: true },
    { ...straight(1.5, 4.75, 5.17, 0.3, 0.12), ...rig, ribs: ribsAt(0, 4.75, 0.36), y: LOW, le: 1.3, rise: 0.03 },
  ],
  cockpit: { z: 3.75, half: 0.38, width: 0.27 },
  tail: {
    hingeZ: 6.95, y: 0.2, rudderY: 0.12,
    stab: [[0.03, 5.7, 1], [0.8, 5.95], [1.5, 6.5], [1.6, 6.93, 1], [0.03, 6.93, 1]],
    elev: [[0.06, 6.97, 1], [1.6, 6.97, 1], [1.62, 7.4], [1.35, 7.72], [0.75, 7.7], [0.18, 7.35, 1]],
    fin: [[6.0, 0.28, 1], [6.9, 0.85], [POST - 0.012, 1.0, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.012, -0.1, 1], [POST + 0.012, 1.0, 1], [POST + 0.3, 1.12], [POST + 0.68, 0.98], [POST + 0.82, 0.5], [POST + 0.72, 0.02], [POST + 0.4, -0.16]],
  },
  gear: { y: -1.28, z: 1.5, track: 0.8, r: 0.35, legs: [V(0.33, -0.46, 1.05), V(0.36, -0.48, 2.25)], leg: 0x8f673c, cover: red },
  muzzles: [V(-1.4, 0.1, 1.0), V(1.4, 0.1, 1.0)],
  prop: { radius: 1.27, z: -0.2 },
  paint: {
    seed: 1919, tape: ['#eee4c4', '#e8dcb8'],
    top: (r, w, side) => { r.base({ c: CLOTH, r: 0.75 }); if (side > 0 && w.y > 1) r.text('FLY $5', 3.2, -0.8, 0.8, BLUE); },
    under: (r, w, side) => { r.base({ c: '#d5c79f', r: 0.78 }); if (side < 0 && w.y < 0) r.text('RIDES $5', 2.7, -0.8, 0.8, BLUE); },
    flank: (r) => { r.base({ c: BLUE, r: 0.45 }); r.text('SKY CIRCUS', 5.0, -0.06, 0.34, CREAM); r.rect(1, -0.42, 8, -0.36, { c: CREAM }); },
    metal: (r) => { r.base({ c: BLUE, r: 0.4 }); r.rect(0, -0.42, 2, -0.36, { c: CREAM }); r.screws(1.48, -0.9, 1.48, 0.9); for (let i = 0; i < 6; i++) r.fill((c) => c.ellipse(0.55 + i * 0.14, -0.2, 0.022, 0.1, 0.2, 0, 7), { c: '#0f1a26', h: 0.3 }); },
    vert: (r) => { r.base({ c: CREAM, r: 0.6 }); for (const [a, c] of [[0, '#24507c'], [0.28, '#efe6cf'], [0.56, '#b3352a']] as const) r.rect(POST + a, -0.3, POST + a + 0.3, 1.3, { c }); },
    horiz: (r) => r.base({ c: CLOTH, r: 0.75 }),
  },
  low: {
    hull: [[0, deep], [0.7, blue], [1.6, deep], [2.8, blue], [4.0, deep], [5.4, blue]], wing: [cloth, shade], under: shade, tailplane: cloth, fin: 0xefe6cf, rudder: [blue, 0xefe6cf, red],
  },
  fit: (b) => {
    b.box(0.56, 0.62, 0.05, 'brass', 0, -0.05, -0.01); // radiator
    for (let i = 0; i < 6; i++) b.box(0.5, 0.02, 0.02, 'inside', 0, -0.28 + i * 0.09, -0.04);
    b.rod(0.05, 0.3, 'steel', 'z', 0, 0, -0.1);
    for (const s of [-1, 1] as const) { // OX-5: two banks of four
      for (let i = 0; i < 4; i++) { const z = 0.35 + i * 0.27; b.strut(V(s * 0.1, 0.2, z), V(s * 0.29, 0.56, z), 0.07, 'cylinder'); b.blob(0.04, 0.03, 0.04, 'brass', s * 0.31, 0.6, z); }
      b.strut(V(s * 0.36, 0.42, 0.3), V(s * 0.4, 0.42, 1.55), 0.035, 0x5b4636); b.flame(s * 0.41, 0.42, 1.58, 0.3, 0.04);
      const lo = (x: number, f: number) => b.at(1, s, x, f, true), hi = (x: number, f: number) => b.at(0, s, x, f, false);
      for (const f of [0.12, 0.66]) {
        b.strut(V(s * 0.34, 0.34, 1.1 + f * 1.5), hi(0.5, f), 0.022, 'spruce', 2);
        for (const x of BAYS) b.strut(lo(x, f), hi(x, f), 0.026, 'spruce', 2.2);
        b.wire(lo(0.5, f), hi(BAYS[0], f)); b.wire(hi(0.5, f), lo(BAYS[0], f)); b.wire(lo(BAYS[0], f), hi(BAYS[1], f)); b.wire(hi(BAYS[0], f), lo(BAYS[1], f));
        // ---- king posts hold up the long tips
        const foot = b.at(0, s, BAYS[1], f, true), head = foot.clone().add(V(0, 0.58, 0));
        b.strut(foot, head, 0.018, 'spruce', 1.8);
        b.wire(head, b.at(0, s, 6.2, f, true)); b.wire(head, b.at(0, s, 3.2, f, true));
        b.wire(lo(BAYS[1], f), hi(6.2, f));
      }
      for (const x of BAYS) { b.wire(lo(x, 0.12), hi(x, 0.66)); b.wire(lo(x, 0.66), hi(x, 0.12)); }
      b.strut(lo(BAYS[1], 0.4).add(V(0, -0.02, 0)), lo(BAYS[1], 0.4).add(V(s * 0.25, -0.38, 0.1)), 0.016, 'ash'); // wing-tip skid
      b.wire(V(s * 1.1, 0.22, 6.85), V(0, 0.95, 7.3)); b.wire(V(s * 1.1, 0.18, 6.85), V(0, -0.05, 7.3));
    }
    b.strut(V(0, -0.16, 6.6), V(0, -0.55, 7.0), 0.026, 'ash', 1.5);
    if (!b.low) { // the wing walker, holding on to the kingposts
      const p = b.at(0, -1, 2.2, 0.35, true);
      b.strut(p.clone().add(V(-0.09, 0, 0)), p.clone().add(V(-0.04, 0.8, 0)), 0.065, 0xe9e2cf); b.strut(p.clone().add(V(0.12, 0, 0)), p.clone().add(V(0.04, 0.8, 0)), 0.065, 0xe9e2cf);
      b.blob(0.16, 0.3, 0.12, 0xb3352a, p.x, p.y + 1.05, p.z);
      b.blob(0.095, 0.12, 0.1, 0xd3a07c, p.x, p.y + 1.47, p.z); b.blob(0.105, 0.09, 0.11, 0x5a3820, p.x, p.y + 1.52, p.z + 0.02);
      for (const s of [-1, 1]) b.strut(V(p.x + s * 0.14, p.y + 1.24, p.z), V(p.x + s * 0.55, p.y + 1.62, p.z), 0.04, 0xb3352a);
    }
  },
};
