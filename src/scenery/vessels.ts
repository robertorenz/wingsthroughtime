import * as THREE from 'three';
import { Mason, townMat } from './mason';

/** Ships and trains that somebody has to cover. Their bows are at -z, and the water line of a ship is at 0. */

const { abs, max, PI, sin, cos } = Math;
type P3 = [number, number, number];

const mesh = (m: Mason): THREE.Mesh => { const q = new THREE.Mesh(m.geometry(), townMat()); q.castShadow = q.receiveShadow = true; return q; };
/** A hull from stem to stern, `half` its length, with a deck on it. */
function hull(m: Mason, half: number, beam: number, deck: number, color: number, wood: number, band?: number): (z: number) => number {
  const side = (z: number): number => (beam / 2) * (1 - max(0, (abs(z) - half * 0.34) / (half * 0.66)) ** (z < 0 ? 2 : 3)), n = 26, rise = (z: number): number => deck + 2.4 * max(0, -z / half - 0.5) ** 2 * 4;
  for (let i = 0; i < n; i++) {
    const a = -half + (i / n) * half * 2, b = -half + ((i + 1) / n) * half * 2, wa = side(a), wb = side(b), ya = rise(a), yb = rise(b);
    for (const e of [-1, 1]) for (const [lo, hi, c] of [[-4, 1.2, band ?? color], [1.2, 1, color]] as const) {
      const top = hi === 1, l0: P3 = [e * wa * (top ? 0.9 : 0.78), lo, a], l1: P3 = [e * wb * (top ? 0.9 : 0.78), lo, b], h0: P3 = [e * wa * (top ? 1 : 0.9), top ? ya : hi, a], h1: P3 = [e * wb * (top ? 1 : 0.9), top ? yb : hi, b];
      m.coat('iron', c); if (e > 0) m.quad(l1, l0, h0, h1); else m.quad(l0, l1, h1, h0);
    }
    m.coat('wood', wood).quad([-wb, yb, b], [wb, yb, b], [wa, ya, a], [-wa, ya, a]);
  }
  return side;
}

/** A liner with three red funnels, 190 metres of her. */
export function liner(): THREE.Group {
  const m = new Mason(), g = new THREE.Group(); hull(m, 95, 24, 11, 0x1b1e22, 0x8a7452, 0x7a2c22);
  for (const [y, w, l, z] of [[11, 20, 142, 2], [14.4, 18, 122, 4], [17.8, 16, 96, 4]] as const) m.coat('plaster', 0xddd6c6).box(0, y, z, w, 3.4, l).coat('plain', 0xe9e4d6).box(0, y + 3.2, z, w + 1.4, 0.4, l + 2);
  m.coat('plain', 0xe9e4d6).box(0, 21, -36, 20, 3.2, 9, { top: 0.9 });
  for (const z of [-22, 8, 38]) m.coat('plain', 0xa8352a).cyl(0, 20, z, 4.6, 15, 16, 4.3).coat('plain', 0x1c1c1e).cyl(0, 35, z, 4.5, 3, 16, 4.4);
  m.coat('wood', 0xb89a62).cyl(0, 14, -62, 0.5, 34, 6, 0.2).cyl(0, 16, 62, 0.5, 26, 6, 0.2); for (const e of [-1, 1]) for (let z = -40; z < 56; z += 12) m.coat('plain', 0xf0ece0).ball(e * 9.6, 22.4, z, 1.3, 1, 6);
  for (const e of [-1, 1]) for (let z = -76; z < 80; z += 4) m.coat('lamp', 0xffd28a).box(e * 12 * (abs(z) < 40 ? 0.985 : 0.985 * (1 - max(0, (abs(z) - 32) / 63) ** (z < 0 ? 2 : 3))), 7, z, 0.5, 1, 1);
  g.add(mesh(m)); return g;
}

/** A heavy cruiser with guns in three turrets; the foremost is the one that turns. */
export function cruiser(): { ship: THREE.Group; gun: THREE.Group } {
  const m = new Mason(), g = new THREE.Group(), gun = new THREE.Group(), G = 0x5c6a72; hull(m, 64, 17, 6, G, 0x6d6652, 0x5a2c26);
  const turret = (q: Mason, y: number): Mason => { q.coat('iron', 0x6a7880).box(0, y, 0, 8, 3, 9, { top: 0.86 }); for (const x of [-1.9, 0, 1.9]) q.bar([x, y + 1.8, -4], [x, y + 3.4, -15], 0.42, 7); return q; };
  m.coat('iron', G).box(0, 6, 0, 12, 4, 44).box(0, 10, -12, 9, 9, 10, { top: 0.9 }).box(0, 19, -12, 11, 1.2, 7).coat('glow', 0x222a2e).box(0, 17, -17.3, 8, 1.1, 0.3).coat('iron', G).cyl(0, 19, -11, 1.6, 9, 8, 1).box(0, 28, -11, 4, 2, 4).box(0, 10, 16, 8, 6, 9);
  for (const z of [-1, 9]) m.coat('iron', 0x66747c).cyl(0, 10, z, 2.5, 10, 12, 2.3).coat('plain', 0x24272a).cyl(0, 20, z, 2.6, 1.8, 12);
  for (const [z, y] of [[-26, 9.4], [34, 6.4]] as const) { m.coat('iron', G).cyl(0, 6, z, 4, y - 6, 12); m.at(0, 0, z, z > 0 ? PI : 0); turret(m, y); m.at(0, 0, 0, 0); }
  for (const e of [-1, 1]) for (const z of [-4, 6, 16]) m.coat('iron', 0x6a7880).box(e * 7, 7.5, z, 2.6, 2, 3).bar([e * 7.6, 8.8, z], [e * 11, 9.8, z - 2], 0.24, 5);
  m.coat('glow', 0xffffff).box(0, 24, 18, 0.1, 2.6, 4.4).coat('plain', 0xa82c24).box(0, 24, 18, 0.16, 0.5, 4.4).box(0, 25.4, 18, 0.16, 0.5, 4.4).coat('plain', 0x1f3a6a).box(0, 25.3, 16.6, 0.2, 1.3, 1.7);
  m.coat('iron', G).cyl(0, 16, 16, 0.3, 14, 5, 0.15);
  const t = mesh(turret(new Mason().coat('iron', G).cyl(0, 0, 0, 4, 0.6, 12), 0.4)); gun.add(t); gun.position.set(0, 7.4, -40); g.add(mesh(m), gun);
  return { ship: g, gun };
}

/** USS Wolverine: a lake steamer with a flight deck on top and a paddle wheel on each side. The wheels turn. */
export function paddler(): { ship: THREE.Group; wheels: THREE.Group } {
  const m = new Mason(), g = new THREE.Group(), wheels = new THREE.Group(); hull(m, 76, 18, 6, 0x5f6c73, 0x6d6652, 0x5a2c26);
  m.coat('plaster', 0x66747b).box(0, 6, 4, 16, 5.4, 118); for (let z = -66; z < 72; z += 9) for (const e of [-1, 1]) m.coat('iron', 0x4d5a60).bar([e * 8, 6, z], [e * 10.4, 12, z], 0.3, 4);
  m.coat('wood', 0x5b5644).box(0, 12, 0, 22, 1, 156).coat('iron', 0x59666d).box(0, 11.2, 0, 22.6, 0.9, 157).coat('plain', 0xd8d4c4).box(0, 13.02, 0, 0.5, 0.06, 150); for (let z = -60; z < 66; z += 14) m.box(0, 13.03, z, 14, 0.05, 0.3);
  m.coat('iron', 0x66747b).box(12.6, 13, -14, 4, 7, 12).box(12.6, 20, -16, 5, 1, 7); for (const z of [-4, 2, 8, 14]) m.coat('iron', 0x66747b).cyl(13, 13, z, 1.3, 10, 9).coat('plain', 0x222426).cyl(13, 23, z, 1.35, 1.2, 9);
  m.coat('iron', 0x59666d).cyl(12.6, 21, -16, 0.35, 15, 5, 0.15); for (const e of [-1, 1]) m.coat('iron', 0x59666d).turned(e * 11, 0, 6, [], 3).box(e * 11.4, 8.4, 6, 5, 2.4, 20).box(e * 11.4, 3, -4.5, 5, 7, 1).box(e * 11.4, 3, 16.5, 5, 7, 1);
  m.coat('glow', 0xffffff).box(12.6, 31, -13.6, 0.1, 2.8, 4.6).coat('plain', 0xa82c24).box(12.6, 31, -13.6, 0.16, 0.5, 4.6).box(12.6, 32.6, -13.6, 0.16, 0.5, 4.6).coat('plain', 0x1f3a6a).box(12.6, 32.4, -15, 0.2, 1.4, 1.8);
  // Two Wildcats on deck, folded up small.
  for (const z of [30, 44]) m.coat('iron', 0x3f5a70).bar([-3, 14.6, z - 3.6], [-3, 15, z + 4], 1, 8, 0.35).box(-3, 14.4, z - 1.4, 11, 0.3, 2.4).box(-3, 15, z + 3.6, 0.3, 1.8, 1.4).coat('plain', 0x1f2226).cyl(-3, 13, z - 3, 0.5, 1, 6);
  for (const e of [-1, 1]) { const w = new Mason(), q = new THREE.Group(); for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2; w.coat('wood', 0x7a3a2c).bar([-2, sin(a) * 6.4, cos(a) * 6.4], [2, sin(a) * 6.4, cos(a) * 6.4], 0.8, 4).coat('iron', 0x59666d).bar([-2, 0, 0], [-2, sin(a) * 6.8, cos(a) * 6.8], 0.18, 3).bar([2, 0, 0], [2, sin(a) * 6.8, cos(a) * 6.8], 0.18, 3); } q.add(mesh(w)); q.position.set(e * 11.4, 3, 6); wheels.add(q); }
  g.add(mesh(m), wheels); return { ship: g, wheels };
}

/** An express with a steam engine in front, and carriages full of people. Rails at 0. */
export function express(): THREE.Group {
  const m = new Mason(), g = new THREE.Group(), K = 0x1f2624;
  m.coat('iron', K).bar([0, 3.4, -66], [0, 3.4, -51], 1.7, 12).box(0, 1.2, -58, 2.6, 1, 17).box(0, 2, -49, 3.4, 4.4, 4).coat('slate', 0x3a2a22).box(0, 6.3, -49, 3.8, 0.5, 5).coat('iron', K).cyl(0, 5, -64, 0.8, 2.2, 10, 1.1).dome(0, 5, -60, 0.8, 1, 10).dome(0, 5, -56, 0.7, 0.9, 10).coat('lamp', 0xffe2a0).ball(0, 5.6, -66.4, 0.6, 0.6, 7).coat('plain', 0xa8352a).box(0, 0.6, -67.4, 3, 1.4, 1, { top: 0.6 });
  for (const e of [-1, 1]) for (const z of [-64, -61, -58, -55, -52]) m.coat('plain', 0xa8352a).bar([e * 1.3, 1.3, z], [e * 1.6, 1.3, z], 1.3, 12);
  m.coat('iron', K).box(0, 1.4, -43, 3, 3.4, 8);
  const C = [0x2f6b52, 0x9c3b2c, 0x2f6b52, 0xb9812e, 0x2f6b52, 0x9c3b2c];
  C.forEach((c, i) => { const z = -28 + i * 19; m.coat('plain', c).box(0, 1.1, z, 3.1, 1.7, 17.6).coat('lamp', 0xffd28a).box(0, 2.8, z, 3, 1.1, 16.6).coat('plain', c).box(0, 3.9, z, 3.1, 0.5, 17.6).coat('slate', 0x4a4238).gable(0, 4.4, z, 17.6, 0.8, 3.2, ['plain', c], PI / 2); for (const q of [-6, 6]) m.coat('iron', K).box(0, 0.3, z + q, 2.6, 0.9, 3); });
  const q = mesh(m); q.scale.setScalar(1.7); g.add(q); return g;
}

/** An airliner with four engines, as the President had; the propellers turn. */
export function airliner(): { ship: THREE.Group; props: THREE.Group } {
  const m = new Mason(), g = new THREE.Group(), props = new THREE.Group(), S = 0xd4d8da, B = 0x2c5f8a;
  m.coat('metal', S).bar([0, 0, -15], [0, 0, 9], 2.1, 16).bar([0, 0, 9], [0, 1, 20], 2.1, 16, 0.4).bar([0, -0.1, -15], [0, -0.3, -19], 2.1, 16, 0.5).coat('plain', B).bar([0, 0.35, -15.4], [0, 0.35, 8.8], 2.12, 16).coat('metal', S).bar([0, 0.62, -15.2], [0, 0.62, 9], 2, 16).bar([0, -0.3, -15.3], [0, -0.3, 9], 2.12, 16);
  for (const e of [-1, 1]) {
    const q = (x: number, y: number, z: number): P3 => [e * x, y, z], wing = (a: P3, b: P3, c: P3, d: P3, t: number): void => { const up = (p: P3, k: number): P3 => [p[0], p[1] + k, p[2]]; if (e > 0) m.quad(up(a, t), up(b, t), up(c, t), up(d, t)).quad(up(d, -t), up(c, -t), up(b, -t), up(a, -t)).quad(up(c, -t), up(d, -t), up(d, t), up(c, t)).quad(up(a, -t), up(b, -t), up(b, t), up(a, t)); else m.quad(up(d, t), up(c, t), up(b, t), up(a, t)).quad(up(a, -t), up(b, -t), up(c, -t), up(d, -t)).quad(up(d, -t), up(c, -t), up(c, t), up(d, t)).quad(up(b, -t), up(a, -t), up(a, t), up(b, t)); };
    m.coat('metal', S); wing(q(1, -1, 2.6), q(18, 0.6, 0.6), q(18, 0.6, -1.4), q(1, -1, -4), 0.28); wing(q(0.4, 1.2, 19.5), q(7, 1.8, 19), q(7, 1.8, 17.4), q(0.4, 1.2, 16), 0.14);
    for (const x of [5.6, 10.8]) { m.coat('metal', 0xb9bfc2).bar([e * x, -0.5 + x * 0.05, -6.4], [e * x, -0.5 + x * 0.05, 1], 0.95, 12, 0.4); const p = new THREE.Group(), b = new Mason().coat('plain', 0x2a2c2e); for (let i = 0; i < 3; i++) { const a = (i / 3) * PI * 2; b.bar([0, 0, 0], [sin(a) * 2.2, cos(a) * 2.2, 0], 0.16, 4, 0.1); } b.coat('plain', 0xd8a02a).bar([0, 0, 0.3], [0, 0, -0.7], 0.3, 8, 0.05); p.add(mesh(b)); p.position.set(e * x, -0.5 + x * 0.05, -6.7); props.add(p); }
    for (let z = -12; z < 9; z += 1.5) m.coat('lamp', 0x5a6a72).box(e * 2.06, 0.3, z, 0.12, 0.6, 0.6);
  }
  m.coat('metal', S).quad([0.14, 1.4, 19.6], [0.14, 1.4, 15], [0.14, 6.6, 18.4], [0.14, 6.6, 20.2]).quad([-0.14, 1.4, 15], [-0.14, 1.4, 19.6], [-0.14, 6.6, 20.2], [-0.14, 6.6, 18.4]).coat('glow', 0x24303a).box(0, 0.9, -16.1, 2.4, 0.8, 1.4);
  const whole = mesh(m); g.add(whole, props); g.scale.setScalar(1.5); const out = new THREE.Group(); out.add(g); return { ship: out, props };
}
