import * as THREE from 'three';
import type { PlaneModel } from '../aircraft/types';
import { Kit, pooled } from './kit';

/**
 * Buildings, vehicles and landmarks that belong to one age of flight, for the campaign that
 * flies through all of them. Everything stands on y = 0 and faces -z where it has a front.
 * A group's `userData.size` is what can be flown into: half-width and height. Its last child
 * slumps when it is damaged; a child named `barrel` turns towards the player.
 */

const R = Math.random;
const pick = <T>(a: readonly T[]): T => a[Math.floor(R() * a.length)];
const TYRE = 0x26272a, STEEL = 0x3a3f43, WHITE = 0xeef0ec, CONCRETE = 0xb4b2aa, RED = 0xb23a2e;
type Build = () => THREE.Group;

/** Body first, then the part that slumps; and how much air it takes up. */
const done = (r: number, h: number, body: Kit, top: Kit, y = 0, x = 0, z = 0): THREE.Group => {
  const g = body.build();
  g.add(top.build(x, y, z));
  g.userData.size = [r, h];
  return g;
};
/** The same, with a part that aims or spins. */
const armed = (r: number, h: number, body: Kit, barrel: Kit, at: [number, number, number], tilt = 0): THREE.Group => {
  const g = body.build(), b = barrel.build();
  b.name = 'barrel';
  b.position.set(...at);
  b.rotation.x = tilt;
  g.add(b);
  g.userData.size = [r, h];
  return g;
};
/** A lattice mast: four legs drawing together, with braces between. */
function lattice(k: Kit, w0: number, w1: number, h: number, color: number, x = 0, z = 0, y = 0, steps = 5): void {
  const beam = (a: THREE.Vector3, b: THREE.Vector3, t: number): void => {
    const d = b.clone().sub(a), g = new THREE.BoxGeometry(t, d.length(), t);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    k.add('plain', g, color, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  };
  const at = (i: number, t: number): THREE.Vector3 => {
    const w = (w0 + (w1 - w0) * t) / 2;
    return new THREE.Vector3(x + (i === 0 || i === 3 ? -w : w), y + h * t, z + (i < 2 ? -w : w));
  };
  for (let i = 0; i < 4; i++) {
    beam(at(i, 0), at(i, 1), 0.2);
    for (let s = 0; s < steps; s++) {
      beam(at(i, s / steps), at((i + 1) % 4, (s + 1) / steps), 0.1);
      beam(at(i, (s + 1) / steps), at((i + 1) % 4, (s + 1) / steps), 0.1);
    }
  }
}
/** A flag on a pole. */
const flag = (k: Kit, x: number, y: number, z: number, h: number, color: number): Kit => k.cyl('plain', 0.07, 0.05, h, 0xd8d4c8, x, y + h / 2, z, 'y', 6).box('plain', 1.5, 0.8, 0.05, color, x + 0.8, y + h - 0.9, z);
/** A dish aimed at the sky, on its own mount; the bowl opens towards -z before it is tilted. */
function dish(k: Kit, r: number, x: number, y: number, z: number, tilt: number): void {
  const prof = Array.from({ length: 9 }, (_, i) => new THREE.Vector2((i / 8) * r, (i / 8) ** 2 * r * 0.36));
  const bowl = new THREE.LatheGeometry(prof, 24), back = new THREE.LatheGeometry(prof.map((p) => new THREE.Vector2(p.x, p.y - 0.12)).reverse(), 24);
  k.add('plain', bowl, WHITE, x, y, z, -Math.PI / 2 + tilt).add('plain', back, 0xc7ccce, x, y, z, -Math.PI / 2 + tilt);
  const f = new THREE.Vector3(0, r * 0.7, 0).applyEuler(new THREE.Euler(-Math.PI / 2 + tilt, 0, 0));
  k.ball('plain', r * 0.09, r * 0.09, r * 0.09, STEEL, x + f.x, y + f.y, z + f.z, 8);
}

// ---------------------------------------------------------------- 1903–1914: the pioneers

/** Wooden flying shed with its doors open and an inventor's odds and ends outside. */
export const makeFlyingShed: Build = () => pooled('shed', 3, () => {
  const k = new Kit(), roof = new Kit(), wood = pick([0xa3835a, 0x8f7450, 0xb39468]);
  k.box('planks', 11, 3.4, 9, wood).gableWall('planks', 11, 9, 2.2, wood, 0, 3.4, 0).box('plain', 8.4, 3.2, 0.14, 0x241f1a, 0, 0, 4.5);
  for (const s of [-1, 1]) k.box('planks', 4.2, 3.2, 0.14, 0x8a6e4a, s * 5.9, 0, 5.9, s * -0.9).box('plain', 0.2, 3.4, 0.2, 0x6d5638, s * 5.4, 0, 4.6);
  k.cyl('planks', 0.45, 0.45, 1.1, 0x7c5f3d, 5, 0.55, 7.2, 'y', 12).cyl('planks', 0.45, 0.45, 1.1, 0x7c5f3d, 5.9, 0.55, 6.6, 'y', 12).box('planks', 1.5, 0.9, 1, 0x9c7a4e, -5.6, 0, 7.4, 0.4);
  roof.gable('planks', 11, 9, 2.2, 0x6f5b45, 0, 3.4, 0);
  flag(roof, 0, 5.6, 4.4, 2.6, pick([0x3f6b8d, RED, 0xe0b04a]));
  return done(6.4, 6, k, roof, 3.4);
});

/** Grandstand of an air meeting: striped awning, bunting and a scoreboard. */
export const makeGrandstand: Build = () => pooled('stand', 2, () => {
  const k = new Kit(), top = new Kit(), stripe = pick([0xb5473a, 0x3f6b8d]);
  for (let i = 0; i < 5; i++) {
    k.box('planks', 22, 0.7 + i * 0.75, 1.5, 0xa58a63, 0, 0, 3 - i * 1.5);
    k.box('planks', 21.6, 0.12, 0.5, 0xc9ac80, 0, 1.1 + i * 0.75, 3.2 - i * 1.5);
  }
  for (const x of [-10.8, -3.6, 3.6, 10.8]) k.cyl('plain', 0.12, 0.12, 7, WHITE, x, 3.5, 4, 'y', 8).cyl('plain', 0.12, 0.12, 7.8, WHITE, x, 3.9, -4, 'y', 8);
  for (let i = 0; i < 22; i++) top.box('plain', 1.02, 0.12, 9.4, i % 2 ? 0xf0e9d8 : stripe, -10.7 + i * 1.02, 7.3, 0, 0, 0, -0.09).box('plain', 1.02, 0.6, 0.06, i % 2 ? stripe : 0xf0e9d8, -10.7 + i * 1.02, 6.4, 4.7);
  for (const x of [-10.8, 0, 10.8]) flag(top, x, 7.7, -3, 3, pick([RED, 0x3f6b8d, 0xe0b04a, WHITE]));
  k.box('planks', 5, 3.4, 0.3, 0x3a4a40, 15, 1.6, 2).box('plain', 0.2, 2, 0.2, 0x6d5638, 13, 0, 2).box('plain', 0.2, 2, 0.2, 0x6d5638, 17, 0, 2);
  for (let i = 0; i < 4; i++) k.box('plain', 3.8, 0.24, 0.06, 0xe8e2cc, 14.9, 2.1 + i * 0.7, 2.18);
  return done(11, 9, k, top, 7);
});

/** Travelling circus: a big top with two poles and wagons round it. */
export const makeCircus: Build = () => pooled('circus', 2, () => {
  const k = new Kit(), top = new Kit(), a = pick([0xb5473a, 0x2f6a6a]), b = 0xf0e6cf, n = 24;
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, wall = new THREE.CylinderGeometry(8, 8, 2.8, 1, 1, true, t, (Math.PI * 2) / n), cone = new THREE.CylinderGeometry(1.2, 8.7, 4.8, 1, 1, true, t, (Math.PI * 2) / n);
    k.add('plain', wall, i % 2 ? a : b, 0, 1.4, 0);
    top.add('plain', cone, i % 2 ? b : a, 0, 5.2, 0);
  }
  top.cyl('plain', 1.25, 0.1, 1.4, a, 0, 8.3, 0, 'y', 16);
  flag(top, 0, 8.8, 0, 2.6, 0xe0b04a);
  for (const [x, z, c] of [[-11, 4, 0x3f6b8d], [-11.5, -2, 0xb5473a], [11, 3, 0x4d6b45]]) {
    k.box('planks', 2.2, 1.9, 4, c, x, 0.7, z).slab('plain', [[-1.3, 0], [0, 0.7], [1.3, 0]], 4.3, b, x, 2.6, z);
    for (const q of [-1.3, 1.3]) for (const s of [-1, 1]) k.cyl('plain', 0.45, 0.45, 0.14, 0xc9a24a, x + s * 1.15, 0.45, z + q, 'x', 12);
  }
  return done(8.6, 9, k, top, 3);
});

/** Long shed for a small airship, with a great arched mouth. */
export const makeAirshipShed: Build = () => pooled('airshed', 1, () => {
  const k = new Kit(), roof = new Kit(), arc: [number, number][] = Array.from({ length: 13 }, (_, i) => [Math.cos((i / 12) * Math.PI) * 8, Math.sin((i / 12) * Math.PI) * 8.6]);
  k.slab('planks', arc, 25, 0x9c8a68, 0, 0.4, 0).slab('plain', arc.map(([x, y]): [number, number] => [x * 0.86, y * 0.88]), 0.2, 0x201d1a, 0, 0.3, 12.6);
  for (let i = 0; i < 6; i++) k.box('plain', 0.4, 5.6, 0.4, 0x6d5638, -8.3, 0, -11.5 + i * 4.6).box('plain', 0.4, 5.6, 0.4, 0x6d5638, 8.3, 0, -11.5 + i * 4.6);
  for (const s of [-1, 1]) k.box('planks', 5.4, 8, 0.3, 0x8a7553, s * 10, 0, 14.6, s * -0.7);
  for (let i = 0; i < 6; i++) roof.slab('plain', [...arc.map(([x, y]): [number, number] => [x * 1.03, y * 1.03]), ...arc.slice().reverse()], 0.4, 0x5f4c38, 0, 0.4, -12 + i * 4.8);
  flag(roof, 0, 9, 12, 3.4, RED);
  return done(9, 10, k, roof, 4);
});

/** Horse and cart. */
export const makeCart: Build = () => pooled('cart', 3, () => {
  const k = new Kit(), load = new Kit(), coat = pick([0x5b3f2a, 0x7a5a3c, 0x3b332c]);
  k.box('planks', 1.7, 0.6, 2.9, 0x8d6c44, 0, 0.85, 1.4);
  for (const s of [-1, 1]) for (const z of [0.6, 2.3]) k.cyl('plain', 0.6, 0.6, 0.12, 0x5f4630, s * 0.95, 0.6, z, 'x', 14).cyl('plain', 0.45, 0.45, 0.14, 0xb99a62, s * 0.95, 0.6, z, 'x', 14);
  k.ball('plain', 0.42, 0.5, 1.05, coat, 0, 1.35, -1.7, 10).box('plain', 0.3, 1, 0.42, coat, 0, 1.5, -2.7, 0, 0, 0.5).box('plain', 0.28, 0.34, 0.8, coat, 0, 2.25, -3.1, 0, 0, 0.35);
  for (const x of [-0.25, 0.25]) for (const z of [-2.4, -1]) k.box('plain', 0.16, 1.1, 0.16, coat, x, 0, z);
  for (const s of [-1, 1]) k.box('plain', 0.07, 0.07, 3, 0x6d5638, s * 0.5, 1.15, -1.1);
  k.box('plain', 0.5, 0.8, 0.4, 0x39434c, 0, 1.45, 0.3).ball('plain', 0.2, 0.24, 0.2, 0xd9b48f, 0, 2.45, 0.3, 8);
  load.ball('plain', 0.95, 0.75, 1.3, pick([0xc9a950, 0x8a7a52, 0x6f8a4a]), 0, 1.5, 1.6, 9);
  return done(1.6, 2.4, k, load, 1.4);
});

/** Open motor car of about 1910, brass lamps and all. */
export const makeVeteranCar: Build = () => pooled('veteran', 3, () => {
  const k = new Kit(), hood = new Kit(), c = pick([0x7a2b26, 0x27506b, 0x3d5a3a]), brass = 0xc9a24a;
  k.box('plain', 1.3, 0.3, 3.6, 0x2b2d2f, 0, 0.6, 0).box('plain', 1, 0.6, 1.1, c, 0, 0.9, -1.4).box('plain', 1, 0.7, 0.1, brass, 0, 0.85, -2);
  k.box('plain', 1.4, 0.55, 1.9, c, 0, 0.9, 0.7).box('plain', 1.2, 0.7, 0.25, 0x4a2f22, 0, 1.3, 0.35).box('plain', 1.2, 0.7, 0.25, 0x4a2f22, 0, 1.3, 1.5);
  for (const s of [-1, 1]) {
    for (const z of [-1.35, 1.3]) k.cyl('plain', 0.48, 0.48, 0.14, TYRE, s * 0.8, 0.48, z, 'x', 16).cyl('plain', 0.36, 0.36, 0.16, 0xd9cfa8, s * 0.8, 0.48, z, 'x', 12);
    k.ball('lit', 0.17, 0.17, 0.12, 0xffffff, s * 0.5, 1.2, -2.05, 8).box('plain', 0.45, 0.5, 0.35, s < 0 ? 0x39434c : 0xd8cdb4, s * 0.32, 1.5, 0.2).ball('plain', 0.18, 0.22, 0.18, 0xd9b48f, s * 0.32, 2.2, 0.2, 7);
  }
  hood.slab('plain', [[-0.75, 0], [-0.7, 0.5], [0.1, 0.6], [0.5, 0.1]], 1.4, 0x3a3128, 0, 1.5, 1.7, Math.PI / 2);
  return done(1.6, 2.4, k, hood, 1.5);
});

// ---------------------------------------------------------------- 1914–1918: the Great War

/** A stretch of the front: a zigzag trench with sandbags, stakes and wire, among shell holes. */
export const makeTrench: Build = () => pooled('trench', 3, () => {
  const k = new Kit(), top = new Kit(), mud = 0x6e5b41, dark = 0x2e261c, pts: [number, number][] = [];
  for (let i = 0; i <= 7; i++) pts.push([-31.5 + i * 9, (i % 2 ? 2.6 : -2.6) + (R() - 0.5)]);
  for (let i = 0; i < 7; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz), ry = -Math.atan2(dz, dx), x = (x0 + x1) / 2, z = (z0 + z1) / 2;
    k.box('plain', l + 1.4, 0.1, 2.4, dark, x, 0.03, z, ry);
    for (const s of [-1, 1]) {
      const ox = Math.sin(ry) * s * 2, oz = Math.cos(ry) * s * 2;
      k.box('plain', l + 1, 0.55, 1.7, mud, x + ox, -0.05, z + oz, ry).box('planks', l, 0.5, 0.12, 0x7a6243, x + ox * 0.6, 0.05, z + oz * 0.6, ry);
      for (let j = 0; j < 7; j++) {
        const t = (j + 0.5) / 7 - 0.5;
        k.ball('plain', 0.72, 0.26, 0.42, pick([0xa8976d, 0xb5a47a, 0x9a8a62]), x + Math.cos(ry) * t * l + ox * 0.85, 0.62, z - Math.sin(ry) * t * l + oz * 0.85, 6);
      }
    }
  }
  for (const row of [-9, 8.5]) for (let i = 0; i < 14; i++) {
    const x = -31 + i * 4.7, z = row + Math.sin(i * 1.7) * 0.8;
    top.box('plain', 0.12, 1.3, 0.12, 0x4d3d2b, x, 0, z, 0, (R() - 0.5) * 0.4);
    if (i < 13) for (const y of [0.45, 0.95]) top.box('plain', 4.8, 0.05, 0.05, 0x34322f, x + 2.35, y, z, 0, (R() - 0.5) * 0.12).add('plain', new THREE.TorusGeometry(0.42, 0.03, 4, 9), 0x34322f, x + 1.2 + y, 0.5, z, 0, Math.PI / 2);
  }
  for (let i = 0; i < 18; i++) {
    const x = (R() - 0.5) * 80, z = (R() < 0.5 ? -1 : 1) * (12 + R() * 16), r = 1.6 + R() * 2.4;
    k.add('plain', new THREE.TorusGeometry(r, r * 0.26, 5, 12).scale(1, 1, 0.55), 0x7b674a, x, 0, z, -Math.PI / 2).cyl('plain', r * 0.95, r * 0.95, 0.06, i % 3 ? 0x3a2f22 : 0x51605f, x, 0.05, z, 'y', 14);
  }
  return done(0, 0, k, top);
});

/** What the guns have left of a village house or a church. */
export const makeRuin: Build = () => pooled('ruin', 5, () => {
  const k = new Kit(), top = new Kit(), c = pick([0xb7ab93, 0xa8694f, 0xc9bda3]), s = c === 0xa8694f ? 'brick' : 'stone', w = 6 + R() * 2.5, d = 7 + R() * 2;
  const wall = (x: number, z: number, len: number, along: 'x' | 'z'): void => {
    for (let i = 0; i < 5; i++) {
      const o = ((i + 0.5) / 5 - 0.5) * len, h = 1 + R() * 3.6;
      k.box(s, along === 'x' ? len / 5 : 0.5, h, along === 'x' ? 0.5 : len / 5, c, x + (along === 'x' ? o : 0), 0, z + (along === 'x' ? 0 : o));
    }
  };
  wall(0, d / 2, w, 'x'); wall(0, -d / 2, w, 'x'); wall(w / 2, 0, d, 'z'); wall(-w / 2, 0, d, 'z');
  k.box('plain', w, 0.2, d, 0x4b4238);
  for (let i = 0; i < 12; i++) k.box(s, 0.5 + R(), 0.4 + R() * 0.7, 0.5 + R(), pick([c, 0x6b5a48, 0x50483e]), (R() - 0.5) * (w + 4), 0, (R() - 0.5) * (d + 4), R() * 3, R() * 0.4);
  top.box(s, 1.6, 6 + R() * 2, 0.6, c, w * 0.3, 0, -d / 2).box('plain', 0.18, 0.18, d * 0.8, 0x2f271f, -w * 0.2, 2.8, 0, 0.3, 0.1, 0.3).box('plain', 0.18, 0.18, d * 0.6, 0x2f271f, w * 0.15, 2.2, 0.6, -0.3, 0, -0.35);
  return done(4.6, 6, k, top, 2);
});

/** Rows of bell tents, stacked shells and a flag. */
export const makeCamp: Build = () => pooled('camp', 3, () => {
  const k = new Kit(), top = new Kit();
  for (let i = 0; i < 6; i++) {
    const x = (i % 3 - 1) * 5.2, z = i < 3 ? -3 : 3.2;
    k.cyl('plain', 2.05, 2, 0.8, 0xc9bd98, x, 0.4, z, 'y', 14).cyl('plain', 2.1, 0.08, 2.3, 0xd6cba8, x, 1.95, z, 'y', 14).box('plain', 0.9, 1.3, 0.1, 0x3b3426, x, 0, z + 2);
  }
  for (let i = 0; i < 14; i++) k.cyl('plain', 0.2, 0.2, 0.9, 0x9a7b3a, 8.2 + (i % 5) * 0.45, 0.3 + Math.floor(i / 5) * 0.38, -1 + Math.floor(i / 5) * 0.1, 'z', 8);
  k.box('planks', 2, 0.9, 1.4, 0x86694a, 9, 0, 2, 0.3);
  flag(top, 0, 0, 0, 6, pick([RED, 0x3f6b8d]));
  return done(7, 3.4, k, top);
});

/** Light tank of 1918 with a little round turret and a tail. */
export const makeLightTank: Build = () => pooled('ft', 1, () => {
  const k = new Kit(), t = new Kit(), c = 0x6f6a45, d = 0x57543a;
  for (const s of [-1, 1]) {
    k.slab('plain', [[-2.4, 0.9], [-2.1, 1.75], [-1.3, 1.8], [2, 0.75], [2.1, 0.2], [1.6, 0], [-1.4, 0]], 0.45, 0x2e2f2b, s * 1, 0, 0, -Math.PI / 2).slab('plain', [[-1.9, 0.8], [-1.6, 1.4], [1.6, 0.6], [1.5, 0.25], [-1.2, 0.25]], 0.55, d, s * 1, 0, 0, -Math.PI / 2);
    k.cyl('plain', 0.62, 0.62, 0.6, 0x7a6243, s * 1, 1.02, -1.65, 'x', 16);
  }
  k.slab('plain', [[-1.9, 0.7], [-1.5, 1.6], [-0.6, 2], [1, 2], [2.2, 1.3], [2.3, 0.6]], 1.4, c, 0, 0, 0, -Math.PI / 2).box('plain', 1, 0.12, 1.3, d, 0, 0.5, 3, 0, 0, -0.3);
  t.cyl('plain', 0.72, 0.6, 0.85, c, 0, 0.2, 0, 'y', 8).cyl('plain', 0.3, 0.3, 0.3, d, 0, 0.75, 0, 'y', 10).cyl('plain', 0.09, 0.07, 1.3, STEEL, 0, 0.25, -1.2, 'z', 8);
  return armed(2.6, 3, k, t, [0, 2.15, -0.2]);
});

// ---------------------------------------------------------------- 1919–1938: between the wars

/** City block in the style of the thirties: setbacks, fins and a spire. */
export const makeDecoTower: Build = () => pooled('deco', 4, () => {
  const k = new Kit(), top = new Kit(), c = pick([0xd8c7a4, 0xc7b391, 0xb98c6b, 0xcfd0c8]), trim = pick([0x8a6f4a, 0x5f7a78, 0x9c5a3f]), w = 7 + R() * 1.6, h = 7 + R() * 3;
  let y = 0;
  for (const [f, t] of [[1, h], [0.76, h * 0.55], [0.5, h * 0.4]]) {
    const s = w * f, body = y ? top : k;
    body.box('plaster', s, t, s, c, 0, y, 0).box('plain', s + 0.25, 0.3, s + 0.25, trim, 0, y + t - 0.3, 0);
    const n = Math.max(2, Math.round(s / 1.7));
    for (let i = 0; i < n; i++) for (const q of [-1, 1]) {
      const o = ((i + 0.5) / n - 0.5) * s;
      body.box('lit', 0.7, t - 1.2, 0.08, 0xffffff, o, y + 0.5, (q * s) / 2).box('lit', 0.08, t - 1.2, 0.7, 0xffffff, (q * s) / 2, y + 0.5, o);
      if (i) body.box('plain', 0.22, t + 0.3, 0.3, trim, o - s / n / 2, y, (q * s) / 2).box('plain', 0.3, t + 0.3, 0.22, trim, (q * s) / 2, y, o - s / n / 2);
    }
    for (let z = 1.9; z < t - 1; z += 1.7) body.box('plaster', s + 0.12, 0.5, s + 0.12, c, 0, y + z, 0);
    y += t;
  }
  top.cyl('metal', w * 0.16, 0.05, 4, 0xb9bec2, 0, y + 2, 0, 'y', 8);
  return done(w / 2 + 0.6, y + 2, k, top, h);
});

/** White airport terminal with rounded ends, a glazed tower and flags. */
export const makeTerminal: Build = () => pooled('terminal', 1, () => {
  const k = new Kit(), top = new Kit(), w = 0xf0ece0, line = 0x3f6b8d;
  k.box('plaster', 18, 3.4, 7, w).cyl('plaster', 3.5, 3.5, 3.4, w, -9, 1.7, 0, 'y', 20).cyl('plaster', 3.5, 3.5, 3.4, w, 9, 1.7, 0, 'y', 20);
  k.box('lit', 17.6, 1.1, 7.12, 0xffffff, 0, 1.2, 0).box('plain', 18, 0.3, 7.3, line, 0, 2.7, 0).box('plaster', 10, 2.4, 5.6, w, 0, 3.4, 0).box('lit', 9.6, 0.9, 5.7, 0xffffff, 0, 4.1, 0).box('plain', 20, 0.25, 2, w, 0, 2.5, 4.4);
  for (const x of [-8, -4, 4, 8]) k.cyl('plain', 0.14, 0.14, 2.5, line, x, 1.25, 5.1, 'y', 8);
  top.cyl('plaster', 2.1, 2.1, 3, w, 0, 7.3, 0, 'y', 18).cyl('lit', 2.3, 2.3, 1.2, 0xffffff, 0, 9.4, 0, 'y', 18).cyl('plain', 2.7, 2.7, 0.3, line, 0, 10.1, 0, 'y', 18);
  flag(top, 0, 10.2, 0, 3, 0xe8651a);
  return done(9, 11, k, top, 5.8);
});

/** Water tower on legs. */
export const makeWaterTower: Build = () => pooled('watertower', 2, () => {
  const k = new Kit(), top = new Kit(), c = pick([0xc9cdd0, 0x9c5a3f]);
  lattice(k, 5, 3.6, 7.5, 0x5f6a72);
  k.cyl('plain', 0.22, 0.22, 7.5, 0x5f6a72, 0, 3.75, 0, 'y', 8);
  top.cyl('metal', 2.7, 2.7, 3.2, c, 0, 9.1, 0, 'y', 20).cyl('metal', 2.9, 0.1, 1.5, 0x7a4a38, 0, 11.45, 0, 'y', 20).ball('metal', 2.7, 1, 2.7, c, 0, 7.5, 0, 18).cyl('plain', 3, 3, 0.12, 0x5f6a72, 0, 7.6, 0, 'y', 20);
  return done(2.8, 12, k, top, 7.5);
});

/** Wooden oil derrick with its engine house and a tank. */
export const makeDerrick: Build = () => pooled('derrick', 2, () => {
  const k = new Kit(), top = new Kit();
  lattice(top, 5.4, 1.3, 14, 0x6b5539, 0, 0, 0, 7);
  top.box('planks', 1.8, 0.8, 1.8, 0x5a4730, 0, 14, 0);
  k.box('planks', 6.4, 0.5, 6.4, 0x7a6243).box('planks', 3.6, 2.6, 4.4, 0x8a7050, 6, 0, 1).gable('metal', 3.6, 4.4, 1.2, 0x7d5a45, 6, 2.6, 1).cyl('plain', 0.12, 0.12, 14, STEEL, 0, 7, 0, 'y', 6);
  k.cyl('metal', 1.9, 1.9, 2.4, 0x8f8474, -6, 1.2, -2, 'y', 18).cyl('plain', 0.1, 0.1, 4, STEEL, -3, 0.3, -1.4, 'x', 6).box('plain', 1.5, 1.1, 1.5, STEEL, 2.6, 0.5, 1.4);
  return done(3.6, 14, k, top);
});

/** Roadside filling station with a canopy and two globes. */
export const makeFillingStation: Build = () => pooled('filling', 2, () => {
  const k = new Kit(), top = new Kit(), c = pick([0xb5473a, 0x2f6a6a, 0x3f6b8d]);
  k.box('plaster', 7, 3, 5, 0xf0e8d6, 0, 0, -2).box('lit', 3, 1.7, 0.1, 0xffffff, -1.5, 0.7, 0.52).box('plain', 1.1, 2.2, 0.1, c, 2, 0, 0.52).box('plain', 7.2, 0.5, 5.2, c, 0, 2.7, -2);
  for (const s of [-1, 1]) k.box('plaster', 0.5, 3.4, 0.5, 0xf0e8d6, s * 2.6, 0, 4.4).box('plain', 0.6, 1.5, 0.5, c, s * 0.9, 0.2, 3.6).ball('lit', 0.32, 0.32, 0.32, 0xffffff, s * 0.9, 2, 3.6, 10);
  k.box('plain', 3, 0.2, 1.4, CONCRETE, 0, 0, 3.6);
  top.box('plaster', 6.6, 0.45, 5.6, 0xf0e8d6, 0, 3.3, 2.6).box('plain', 6.8, 0.2, 5.8, c, 0, 3.5, 2.6).box('plain', 3.4, 1, 0.2, c, 0, 3.8, 5);
  return done(4, 4.6, k, top, 3.2);
});

/** Saloon car: rounded in the thirties, finned in the fifties, or plain and modern. */
const saloon = (key: string, paints: number[], shape: 'round' | 'fins' | 'modern'): Build => () => pooled(key, paints.length, () => {
  const k = new Kit(), top = new Kit(), c = pick(paints), chrome = 0xc9cfd2, w = shape === 'fins' ? 1.9 : 1.7;
  const body: [number, number][] = shape === 'round' ? [[-2.2, 0.35], [-2.1, 0.95], [-0.8, 1.05], [1.9, 1.05], [2.2, 0.8], [2.2, 0.35]] : shape === 'fins' ? [[-2.7, 0.35], [-2.7, 0.85], [-0.9, 0.95], [1.4, 0.95], [2.9, 1.25], [2.7, 0.35]] : [[-2.3, 0.3], [-2.25, 0.75], [-0.9, 0.95], [2, 1], [2.25, 0.85], [2.2, 0.3]];
  k.slab('plain', body, w, c, 0, 0, 0, -Math.PI / 2);
  if (shape === 'round') for (const s of [-1, 1]) k.ball('plain', 0.3, 0.42, 0.75, c, s * 0.85, 0.62, -1.4, 10).ball('plain', 0.3, 0.42, 0.7, c, s * 0.85, 0.62, 1.4, 10).ball('lit', 0.15, 0.15, 0.14, 0xffffff, s * 0.55, 0.95, -2.05, 8);
  else for (const s of [-1, 1]) k.box('lit', 0.42, 0.2, 0.08, 0xffffff, s * 0.6, 0.55, shape === 'fins' ? -2.7 : -2.3).box('plain', 0.36, 0.2, 0.08, RED, s * 0.62, 0.65, shape === 'fins' ? 2.82 : 2.25);
  if (shape !== 'modern') k.box('plain', w + 0.1, 0.16, 0.16, chrome, 0, 0.35, shape === 'fins' ? -2.78 : -2.28).box('plain', w + 0.1, 0.16, 0.16, chrome, 0, 0.35, shape === 'fins' ? 2.8 : 2.28);
  for (const s of [-1, 1]) for (const z of [-1.4, 1.45]) k.cyl('plain', 0.36, 0.36, 0.22, TYRE, s * (w / 2 - 0.06), 0.36, z, 'x', 14).cyl('plain', 0.2, 0.2, 0.26, chrome, s * (w / 2 - 0.06), 0.36, z, 'x', 10);
  const cab: [number, number][] = shape === 'round' ? [[-0.9, 0], [-0.55, 0.65], [0.9, 0.68], [1.7, 0]] : [[-1.1, 0], [-0.4, 0.55], [1, 0.58], [1.7, 0]];
  top.slab('glass', cab, w - 0.2, 0xffffff, 0, 0.98, 0, -Math.PI / 2).slab('plain', cab.map(([x, y]): [number, number] => [x * 0.75 + 0.1, y + 0.05]).slice(1, 3).concat([[0.72, 0.5], [-0.3, 0.5]]), w - 0.16, shape === 'fins' ? 0xf0ece0 : c, 0, 1, 0, -Math.PI / 2);
  return done(1.6, 1.8, k, top, 1);
});
export const makeSaloon = saloon('saloon30', [0x27343f, 0x5a2b27, 0x3d4a35, 0x6e6250], 'round');
export const makeFinCar = saloon('saloon50', [0x5fa3a0, 0xc96f5a, 0xe8d9a8, 0x44617d], 'fins');
export const makeModernCar = saloon('saloon90', [0xc7ccd0, 0x27343f, 0xa5342b, 0x3d5f86, 0xf0f0ec], 'modern');

// ---------------------------------------------------------------- 1939–1945: World War II

/** Concrete bunker with a slit and a camouflaged roof. */
export const makeBunker: Build = () => pooled('bunker', 3, () => {
  const k = new Kit(), top = new Kit(), c = pick([0xa19d92, 0x8f8c80]);
  k.slab('plaster', [[-5.4, 0], [-4.2, 3], [4.2, 3], [5.4, 0]], 8, c).box('plain', 6, 0.55, 0.3, 0x15171a, 0, 1.7, 4.02).box('plain', 6.8, 0.3, 0.9, c, 0, 2.3, 4.2);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.ball('plain', 0.7, 0.3, 0.45, 0xa8976d, -2.6 + i, 0.3 + (s > 0 ? 0.45 : 0), 4.9, 6);
  top.box('plaster', 9.4, 0.8, 8.8, c, 0, 3, 0).ball('plain', 3.6, 0.7, 3, 0x5d6b3f, -0.6, 3.7, 0, 12).cyl('metal', 0.9, 0.8, 0.7, 0x5b6166, 2.6, 4.1, 1.6, 'y', 14).cyl('plain', 0.12, 0.09, 1.7, STEEL, 2.6, 4.15, 3, 'z', 8);
  return done(5, 4.6, k, top, 3);
});

/** A pair of round-backed corrugated huts. */
export const makeNissen: Build = () => pooled('nissen', 3, () => {
  const k = new Kit(), top = new Kit(), arc: [number, number][] = Array.from({ length: 13 }, (_, i) => [Math.cos((i / 12) * Math.PI) * 2.6, Math.sin((i / 12) * Math.PI) * 2.7]), c = pick([0x6d7a5a, 0x7d8285]);
  for (const x of [-3.6, 3.6]) {
    const b = x < 0 ? k : top;
    b.slab('metal', arc, 10, c, x, 0, 0).slab('brick', arc.map(([a, h]): [number, number] => [a * 0.96, h * 0.96]), 10.2, 0xa8634a, x, 0, 0).box('planks', 1, 2, 0.14, 0x5b7282, x, 0, 5.12);
    for (const s of [-1, 1]) b.box('lit', 0.7, 0.8, 0.14, 0xffffff, x + s * 1.3, 1, 5.12);
    for (let i = 0; i < 9; i++) b.add('plain', new THREE.TorusGeometry(2.64, 0.05, 4, 14, Math.PI), 0x565f4a, x, 0, -4.6 + i * 1.15);
    b.cyl('plain', 0.12, 0.12, 1.4, STEEL, x + 0.9, 3, -2, 'y', 8);
  }
  return done(5.4, 3.4, k, top);
});

/** Early-warning radar: two tall lattice masts with aerials strung between. */
export const makeRadarMasts: Build = () => pooled('radar', 1, () => {
  const k = new Kit(), top = new Kit();
  lattice(k, 4, 0.9, 21, 0x7d858b, -8, 0, 0, 8);
  lattice(top, 4, 0.9, 21, 0x7d858b, 8, 0, 0, 8);
  for (const y of [8, 14, 20]) { k.box('planks', 3.4, 0.2, 1.4, 0x6d6a62, -8, y, 0); top.box('planks', 3.4, 0.2, 1.4, 0x6d6a62, 8, y, 0); }
  for (const y of [9, 12, 15, 18]) k.box('plain', 13.6, 0.05, 0.05, 0x2f353a, 0, y, 0);
  for (let x = -5; x <= 5; x += 2.5) k.box('plain', 0.05, 9, 0.05, 0x2f353a, x, 9, 0);
  k.box('brick', 5, 2.6, 4, 0xa8634a, 0, 0, 1).box('plaster', 5.4, 0.3, 4.4, CONCRETE, 0, 2.6, 1).box('planks', 0.9, 2, 0.1, 0x4d6b45, 0, 0, 3.05);
  return done(9, 20, k, top);
});

/** Flak tower: a concrete keep with gun nests at its corners. */
export const makeFlakTower: Build = () => pooled('flaktower', 1, () => {
  const k = new Kit(), top = new Kit(), c = 0x9a978c, d = 0x827f75;
  k.box('plaster', 11, 12, 11, c).box('plaster', 13.6, 1.2, 13.6, d, 0, 9.4, 0);
  for (const y of [2.4, 5.4, 8]) for (const o of [-3.4, 0, 3.4]) for (const s of [-1, 1]) k.box('plain', 0.8, 0.9, 0.1, 0x1a1c1f, o, y, s * 5.52).box('plain', 0.1, 0.9, 0.8, 0x1a1c1f, s * 5.52, y, o);
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    k.cyl('plaster', 2.2, 2.2, 1.6, c, x * 6.2, 11, z * 6.2, 'y', 16);
    top.cyl('plain', 0.8, 0.6, 0.9, 0x5b6150, x * 6.2, 12.2, z * 6.2, 'y', 12);
    for (const s of [-0.25, 0.25]) top.add('plain', new THREE.CylinderGeometry(0.09, 0.12, 3.2, 8), STEEL, x * 6.2 + s, 13.4, z * 6.2 + 0.9, 0.7);
  }
  top.box('plaster', 5, 2, 5, d, 0, 12, 0);
  return done(8, 14, k, top, 12);
});

// ---------------------------------------------------------------- 1947–1973: Korea to Vietnam

/** Slab of flats in panels, with balconies and aerials. */
export const makeFlats: Build = () => pooled('flats', 4, () => {
  const k = new Kit(), top = new Kit(), c = pick([0xc7c4b8, 0xb9b6ac, 0xcfc3ab]), accent = pick([0x5f8a94, 0xb5764a, 0x7a8a5a]), w = 12 + R() * 4, floors = 5 + Math.floor(R() * 4), h = floors * 1.7;
  k.box('plaster', w, h, 5.4, c);
  const n = Math.round(w / 2);
  for (let f = 0; f < floors; f++) {
    k.box('plain', w + 0.08, 0.14, 5.5, 0x8f8d85, 0, f * 1.7 + 1.62, 0);
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
      const x = ((i + 0.5) / n - 0.5) * w;
      k.box(R() < 0.7 ? 'lit' : 'glass', 1.1, 0.8, 0.08, 0xffffff, x, f * 1.7 + 0.6, s * 2.72);
      if (i % 2 === 0) k.box('plain', 1.7, 0.55, 0.6, accent, x, f * 1.7 + 0.1, s * 2.95);
    }
  }
  top.box('plaster', 3, 1.4, 3, 0x9c998f, w * 0.2, h, 0).box('plain', w + 0.3, 0.3, 5.8, 0x8f8d85, 0, h, 0);
  for (let i = 0; i < 4; i++) top.cyl('plain', 0.04, 0.04, 1.6, STEEL, -w * 0.4 + i * 1.8, h + 1, (i % 2 - 0.5) * 3, 'y', 5).box('plain', 0.9, 0.05, 0.05, STEEL, -w * 0.4 + i * 1.8, h + 1.6, (i % 2 - 0.5) * 3);
  return done(w / 2, h + 0.6, k, top, h);
});

/** Radar station: white golf balls on concrete drums. */
export const makeRadomes: Build = () => pooled('radomes', 2, () => {
  const k = new Kit(), top = new Kit();
  for (const [x, z, r] of [[-5, 0, 3.4], [4.6, -2.4, 2.7]]) {
    k.cyl('plaster', r * 0.95, r * 0.95, 2.4, CONCRETE, x, 1.2, z, 'y', 20);
    const ball = new THREE.IcosahedronGeometry(r, 2);
    (x < 0 ? k : top).add('plain', ball, WHITE, x, 2.4 + r * 0.72, z);
    (x < 0 ? k : top).cyl('plain', r * 0.74, r * 0.74, 0.3, 0x9aa3a8, x, 2.55, z, 'y', 20);
  }
  k.box('plaster', 6, 2.4, 3.4, 0xc7c4b8, 1.6, 0, 4).box('lit', 5.4, 0.7, 3.5, 0xffffff, 1.6, 1.1, 4);
  lattice(k, 1.6, 0.4, 9, 0xb5473a, 8.6, 3, 0, 5);
  return done(8, 8.6, k, top, 2.4);
});

/** Missile launcher: three on rails that turn and rise, by a radar van. */
const samSite = (key: string, body: number, fins: number, n: number): Build => () => pooled(key, 1, () => {
  const k = new Kit(), b = new Kit(), olive = 0x65704e;
  k.cyl('plaster', 4.2, 4.2, 0.2, CONCRETE, 0, 0.1, 0, 'y', 24).cyl('plain', 1.3, 0.9, 1.2, olive, 0, 0.7, 0, 'y', 14);
  for (let i = 0; i < 4; i++) k.box('plain', 0.5, 0.3, 2.4, olive, Math.sin(i * 1.571) * 1.8, 0.2, Math.cos(i * 1.571) * 1.8, i * 1.571);
  for (let i = 0; i < 12; i++) if (i % 6) k.box('plain', 2, 0.8, 0.8, 0x7c6b4a, Math.sin(i * 0.5236) * 5, 0, Math.cos(i * 0.5236) * 5, i * 0.5236);
  b.box('plain', 0.8, 0.7, 2.4, olive, 0, -0.5, 0.4);
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 1.15;
    b.box('plain', 0.22, 0.24, 4.6, STEEL, x, 0, -0.4).cyl('plain', 0.27, 0.27, 4.4, body, x, 0.5, -0.6, 'z', 12).cyl('plain', 0.27, 0.02, 1, fins, x, 0.5, -3.3, 'z', 12);
    for (const z of [-1.4, 1.3]) b.box('plain', 1, 0.05, 0.6, fins, x, 0.48, z).box('plain', 0.05, 1, 0.6, fins, x, 0, z);
  }
  return armed(3.2, 4, k, b, [0, 2, 0], 0.5);
});
export const makeSam = samSite('sam', 0xe8e9e6, 0xb23a2e, 3);
export const makeSamModern = samSite('sam2', 0x7d8a6a, 0x4a5540, 2);

/** Power station: two cooling towers and a reactor dome. */
export const makePowerStation: Build = () => pooled('cooling', 1, () => {
  const k = new Kit(), top = new Kit();
  const tower = (b: Kit, x: number, z: number): void => {
    const prof = Array.from({ length: 11 }, (_, i) => new THREE.Vector2(4.2 + 2.3 * ((i / 10 - 0.72) / 0.72) ** 2, 0.8 + i * 1.7));
    b.add('plaster', new THREE.LatheGeometry(prof, 26), 0xc9c6bd, x, 0, z).add('plaster', new THREE.LatheGeometry(prof.map((p) => new THREE.Vector2(p.x - 0.25, p.y)).reverse(), 26), 0x8f8d86, x, 0, z);
    for (let i = 0; i < 16; i++) b.box('plain', 0.25, 1, 0.25, 0x8f8d85, x + Math.sin(i * 0.3927) * 6.3, 0, z + Math.cos(i * 0.3927) * 6.3);
    for (const y of [15.4, 17.2]) b.add('plain', new THREE.TorusGeometry(y > 16 ? 4.55 : 4.35, 0.16, 5, 26), RED, x, y, z, Math.PI / 2);
  };
  tower(k, -8, -3);
  tower(top, 8, -5);
  k.cyl('plaster', 2.8, 2.8, 4, 0xd3d1c8, 0, 2, 7, 'y', 22).ball('plaster', 2.8, 2.4, 2.8, 0xd3d1c8, 0, 4, 7, 20).box('plaster', 10, 3.6, 5, 0xb9b6ac, 8, 0, 6.6).box('lit', 9.4, 0.7, 5.1, 0xffffff, 8, 2.3, 6.6).cyl('plain', 0.6, 0.45, 13, 0xd9d6cc, -6.6, 6.5, 8, 'y', 14);
  for (const y of [9, 11, 12.7]) k.cyl('plain', 0.52, 0.52, 0.7, RED, -6.6, y, 8, 'y', 14);
  return done(13, 17, k, top);
});

/** Battle tank with a low rounded turret and a long gun. */
export const makeBattleTank: Build = () => pooled('mbt', 2, () => {
  const k = new Kit(), t = new Kit(), c = pick([0x5f6a48, 0x9a8a62]), d = 0x3d4236;
  for (const s of [-1, 1]) {
    k.slab('plain', [[-3, 0.6], [-2.5, 0.05], [2.4, 0.05], [3, 0.6], [2.8, 1], [-2.9, 1]], 0.7, 0x26282a, s * 1.6, 0, 0, Math.PI / 2).box('plain', 0.12, 0.6, 5.6, c, s * 2, 0.55, 0);
    for (let i = 0; i < 6; i++) k.cyl('plain', 0.36, 0.36, 0.76, d, s * 1.6, 0.4, -2.1 + i * 0.84, 'x', 12);
  }
  k.slab('plain', [[-3.1, 0.85], [-1.9, 1.35], [3, 1.4], [3, 0.6], [-2.5, 0.5]], 3.6, c, 0, 0, 0, -Math.PI / 2);
  t.slab('plain', [[-1.9, 0], [-1.3, 0.62], [1.3, 0.7], [1.9, 0.3], [1.8, 0]], 2.4, c, 0, 0, 0.1, -Math.PI / 2).cyl('plain', 0.14, 0.11, 4.4, d, 0, 0.32, -3.6, 'z', 12).cyl('plain', 0.2, 0.2, 0.6, d, 0, 0.32, -4, 'z', 12);
  t.cyl('plain', 0.4, 0.36, 0.3, d, 0.55, 0.8, 0.4, 'y', 12).cyl('plain', 0.03, 0.03, 2.2, STEEL, -0.8, 1.6, 1.3, 'y', 5).box('plain', 2.5, 0.4, 0.5, d, 0, 0.1, 2.1);
  return armed(2.9, 2.8, k, t, [0, 1.4, 0.1]);
});

/** Diesel locomotive in two colours. */
const engine = (key: string, a: number, b: number, sleek: boolean): Build => () => pooled(key, 1, () => {
  const k = new Kit(), top = new Kit();
  k.box('plain', 2.1, 0.5, 8.4, STEEL, 0, 0.6, 0);
  for (const s of [-1, 1]) for (const z of [-3, -2, 2, 3]) k.cyl('plain', 0.42, 0.42, 0.16, 0x4a4d50, s * 0.95, 0.42, z, 'x', 14);
  const side: [number, number][] = sleek ? [[-5.4, 0], [-4.9, 0.7], [-3.2, 1.9], [4.2, 2], [4.2, 0]] : [[-4.2, 0], [-4.2, 1.2], [-3.2, 1.4], [-2.8, 2.2], [4.2, 2.2], [4.2, 0]];
  k.slab('plain', side, 2.2, a, 0, 1, 0, -Math.PI / 2).box('plain', 2.26, 0.4, 8, b, 0, 1.45, sleek ? 0.4 : 0);
  k.box('glass', 2.24, 0.5, 1.2, 0xffffff, 0, 2.3, sleek ? -2.2 : -2.1).box('glass', 1.7, 0.6, 0.1, 0xffffff, 0, sleek ? 2 : 2.45, sleek ? -4 : -3.02, 0, 0, sleek ? 0.95 : 0.25);
  for (const s of [-1, 1]) k.ball('lit', 0.16, 0.16, 0.12, 0xffffff, s * 0.7, 1.5, sleek ? -5.15 : -4.22, 8);
  top.box('plain', 1.4, 0.3, 5, 0x5b6166, 0, sleek ? 2.95 : 3.15, 1);
  if (sleek) top.box('plain', 1.6, 0.06, 0.06, STEEL, 0, 4.3, 2.2).box('plain', 0.07, 1.4, 0.07, STEEL, 0, 3.1, 2.4, 0, 0, 0.5);
  return done(2.4, 3.6, k, top, 3);
});
export const makeDiesel = engine('diesel', 0x3d5f86, 0xe8c25a, false);
export const makeExpress = engine('express', 0xe8ebec, 0x27506b, true);
/** Passenger coach to go behind either. */
const coach = (key: string, a: number, b: number): Build => () => pooled(key, 1, () => {
  const k = new Kit(), top = new Kit();
  k.box('plain', 2, 0.4, 6.8, STEEL, 0, 0.6, 0).box('plain', 2.2, 1.9, 6.9, a, 0, 1, 0).box('lit', 2.26, 0.7, 6.2, 0xffffff, 0, 1.85, 0).box('plain', 2.27, 0.25, 6.9, b, 0, 1.35, 0);
  for (const s of [-1, 1]) for (const z of [-2.5, -1.7, 1.7, 2.5]) k.cyl('plain', 0.4, 0.4, 0.16, 0x4a4d50, s * 0.95, 0.4, z, 'x', 14);
  top.slab('plain', Array.from({ length: 9 }, (_, i): [number, number] => [Math.cos((i / 8) * Math.PI) * 1.15, Math.sin((i / 8) * Math.PI) * 0.4]), 6.9, 0x9aa3a8, 0, 2.9, 0);
  return done(2.4, 3.6, k, top, 2.9);
});
export const makeCoach = coach('coach', 0x3d5f86, 0xe8c25a);
export const makeExpressCoach = coach('coach2', 0xe8ebec, 0x27506b);

// ---------------------------------------------------------------- 1974 on: modern times

/** Office tower of glass, square, stepped or round. */
export const makeGlassTower: Build = () => pooled('glasstower', 5, () => {
  const k = new Kit(), top = new Kit(), h = 12 + R() * 9, w = 6 + R() * 2, form = Math.floor(R() * 3), c = pick([0x6f94a8, 0x5b7f8c, 0x8fa6b0, 0x4d6a80]), rib = pick([0xd9dee0, 0x9aa7ae]);
  const block = (b: Kit, s: number, y: number, t: number, x = 0, z = 0): void => {
    b.box('plain', s, t, s, c, x, y, z).box('plain', s + 0.12, 0.4, s + 0.12, rib, x, y + t - 0.2, z);
    for (let q = y + 1.1; q < y + t - 0.6; q += 1.35) b.box('lit', s + 0.08, 0.62, s + 0.08, 0xffffff, x, q, z);
    const n = Math.round(s / 1.5);
    for (let i = 0; i <= n; i++) for (const o of [-1, 1]) b.box('plain', 0.12, t, 0.14, rib, x + (i / n - 0.5) * s, y, z + (o * s) / 2).box('plain', 0.14, t, 0.12, rib, x + (o * s) / 2, y, z + (i / n - 0.5) * s);
  };
  if (form === 0) { block(k, w, 0, h * 0.6); block(top, w * 0.74, h * 0.6, h * 0.4, w * 0.1, -w * 0.1); }
  else if (form === 1) { block(k, w * 0.8, 0, h, -w * 0.25, 0); block(top, w * 0.7, 0, h * 0.72, w * 0.5, w * 0.15); }
  else {
    k.cyl('plain', w * 0.52, w * 0.52, h * 0.9, c, 0, h * 0.45, 0, 'y', 24);
    for (let q = 1.1; q < h * 0.9; q += 1.35) k.cyl('lit', w * 0.53, w * 0.53, 0.62, 0xffffff, 0, q, 0, 'y', 24);
    top.cyl('plain', w * 0.52, w * 0.12, h * 0.14, rib, 0, h * 0.97, 0, 'y', 24);
  }
  k.box('plaster', w + 5, 0.4, w + 5, 0xc4c6c4).box('plain', w * 0.6, 1.3, 1.6, rib, 0, 0.2, w * 0.62);
  top.cyl('plain', 0.1, 0.04, 4, 0xd9dee0, 0, h + 1.6, 0, 'y', 6);
  return done(w * 0.72, h, k, top, h * 0.6);
});

/** Wind turbine; its rotor is the part that spins. */
export const makeTurbine: Build = () => pooled('turbine', 1, () => {
  const k = new Kit(), b = new Kit();
  k.cyl('plain', 0.75, 0.4, 16, WHITE, 0, 8, 0, 'y', 16).box('plain', 1.1, 1.1, 3, WHITE, 0, 15.6, 0.2).cyl('plaster', 1.6, 1.6, 0.4, CONCRETE, 0, 0.2, 0, 'y', 18);
  b.ball('plain', 0.55, 0.55, 0.7, WHITE, 0, 0, 0, 12);
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3, g = new THREE.BoxGeometry(0.75, 7.4, 0.12);
    const p = g.getAttribute('position');
    for (let j = 0; j < p.count; j++) if (p.getY(j) > 0) p.setX(j, p.getX(j) * 0.3);
    g.translate(0.1, 3.9, 0);
    b.add('plain', g, WHITE, 0, 0, 0, 0, 0, a);
  }
  return armed(1.6, 17, k, b, [0, 16.1, 2.2]);
});

/** Stacks of shipping containers under a gantry crane. */
export const makeContainers: Build = () => pooled('containers', 3, () => {
  const k = new Kit(), top = new Kit(), cols = [0xb5473a, 0x3d5f86, 0x4d7a5a, 0xd08a3a, 0x8a9298, 0xe0dcd0];
  for (let i = 0; i < 4; i++) for (const z of [-3.4, 3.4]) for (let y = 0; y < 1 + Math.floor(R() * 3); y++) k.box('metal', 2.4, 2.2, 6, pick(cols), -5.4 + i * 2.7, y * 2.25, z);
  for (const s of [-1, 1]) for (const z of [-4.6, 4.6]) top.box('plain', 0.5, 10, 0.5, 0xd99a2e, s * 7.4 - 1.3, 0, z);
  for (const z of [-4.6, 4.6]) top.box('plain', 18, 0.7, 0.6, 0xd99a2e, 0, 10, z);
  top.box('plain', 1.4, 0.7, 9.8, 0xb57d22, 2, 10.6, 0).box('lit', 1.6, 1.3, 1.6, 0xffffff, 2, 8.6, 2).box('plain', 0.06, 5, 0.06, STEEL, 2, 4.6, 0);
  return done(8, 11, k, top);
});

/** Field of solar panels. */
export const makeSolar: Build = () => pooled('solar', 1, () => {
  const k = new Kit(), top = new Kit();
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) (r + i === 6 ? top : k).box('plain', 3.8, 0.1, 2.2, 0x1f3a5a, -6.3 + i * 4.2, 1, -5 + r * 3.4, 0, 0, 0.5).box('plain', 3.8, 0.12, 0.08, 0xaeb9c0, -6.3 + i * 4.2, 1.02, -5 + r * 3.4, 0, 0, 0.5).box('plain', 0.14, 1.2, 0.14, 0x8b9298, -6.3 + i * 4.2, 0, -5 + r * 3.4);
  k.box('plain', 1.8, 1.8, 1.4, WHITE, 9.2, 0, 0);
  return done(6, 2.2, k, top);
});

/** Stadium with a floating white roof. */
export const makeStadium: Build = () => pooled('stadium', 1, () => {
  const k = new Kit(), top = new Kit(), oval = (g: THREE.BufferGeometry): THREE.BufferGeometry => g.scale(1.35, 1, 1);
  k.add('plaster', oval(new THREE.CylinderGeometry(12, 10.4, 5, 36, 1, true)), 0xc7ccd0, 0, 2.5, 0).add('plain', oval(new THREE.CylinderGeometry(11.6, 7, 4.4, 36, 1, true).scale(-1, 1, 1)), 0x3d5f86, 0, 2.8, 0).add('plain', oval(new THREE.CircleGeometry(7.1, 32)).rotateX(-Math.PI / 2), 0x5d9a48, 0, 0.6, 0);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2, x = Math.cos(a), z = Math.sin(a);
    k.box('plain', 0.35, 6.4, 0.35, WHITE, x * 16.4, 0, z * 12.2);
  }
  top.add('plain', oval(new THREE.RingGeometry(8.4, 12.8, 36, 1)).rotateX(-Math.PI / 2), 0xeef0ec, 0, 0, 0).add('plain', oval(new THREE.RingGeometry(8.4, 12.8, 36, 1)).rotateX(Math.PI / 2), 0xc7ccd0, 0, 6.3, 0);
  const g = k.build(), r = top.build();
  r.position.y = 6.6;
  g.add(r);
  g.userData.size = [14, 7];
  return g;
});

// ---------------------------------------------------------------- the space age

/** Rocket on its pad beside a red gantry. */
export const makeLaunchPad: Build = () => pooled('launchpad', 2, () => {
  const k = new Kit(), top = new Kit(), stripe = pick([0x22272b, 0xb23a2e]);
  k.slab('plaster', [[-9, 0], [-7, 1.6], [7, 1.6], [9, 0]], 13, CONCRETE).box('plain', 3, 0.1, 13.1, 0x2b2d2f, 0, 1.58, 0);
  lattice(k, 3.4, 3, 20, 0xb5473a, -5, 0, 1.6, 9);
  for (const y of [7, 11.5, 16]) k.box('plain', 3.6, 0.35, 0.8, 0xb5473a, -2.4, y + 1.6, 0);
  top.cyl('plain', 1.5, 1.5, 9, WHITE, 0, 7.4, 0, 'y', 22).cyl('plain', 1.52, 1.52, 1, stripe, 0, 6, 0, 'y', 22).cyl('plain', 1.52, 1.52, 0.8, stripe, 0, 11.4, 0, 'y', 22).cyl('plain', 1.5, 1.1, 1.2, 0xc9cfd2, 0, 12.5, 0, 'y', 22).cyl('plain', 1.1, 1.1, 4.4, WHITE, 0, 15.3, 0, 'y', 22).cyl('plain', 1.1, 0.15, 2.6, WHITE, 0, 18.8, 0, 'y', 22).cyl('plain', 0.12, 0.04, 2.6, stripe, 0, 21.3, 0, 'y', 8);
  for (let i = 0; i < 4; i++) {
    const a = i * 1.5708 + 0.785;
    top.box('plain', 0.12, 2.6, 1.6, stripe, Math.sin(a) * 1.9, 2.6, Math.cos(a) * 1.9, a).cyl('plain', 0.35, 0.6, 1, STEEL, Math.sin(a) * 0.8, 2.4, Math.cos(a) * 0.8, 'y', 12);
  }
  for (const s of [-1, 1]) k.ball('plain', 2, 2, 2, WHITE, s * 12, 2.4, -3, 18).cyl('plain', 0.12, 0.12, 5, 0x9aa3a8, s * 8.8, 0.9, -3, 'x', 8);
  return done(4.4, 21, k, top, 1.6);
});

/** Assembly hall big enough for a rocket standing up. */
export const makeAssemblyHall: Build = () => pooled('assembly', 1, () => {
  const k = new Kit(), top = new Kit();
  k.box('metal', 17, 17, 13, 0xdfe2e2).box('plain', 4.4, 14, 0.2, 0x59636b, -3.6, 0, 6.5).box('plain', 4.4, 14, 0.2, 0x59636b, 3.6, 0, 6.5).box('metal', 8, 7, 11, 0xc7ccd0, 12, 0, -0.6);
  for (let i = 0; i < 9; i++) for (const x of [-3.6, 3.6]) k.box('plain', 4.2, 0.12, 0.1, 0x8b959c, x, 1 + i * 1.5, 6.65);
  for (const s of [-1, 1]) k.box('plain', 0.12, 15, 3, 0x27506b, s * 8.52, 1, -2);
  k.box('lit', 8.1, 0.8, 10, 0xffffff, 12, 5, -0.6);
  top.box('plain', 17.6, 0.8, 13.6, 0x8b959c, 0, 17, 0).box('plain', 3, 1.4, 3, 0xaab2b7, -4, 17.8, -2).cyl('plain', 0.1, 0.05, 5, WHITE, 5, 20, 0, 'y', 6).ball('lit', 0.25, 0.25, 0.25, 0xffffff, 5, 22.5, 0, 8);
  return done(9.4, 18, k, top, 17);
});

/** Deep-space dish as wide as a house. */
export const makeGreatDish: Build = () => pooled('greatdish', 1, () => {
  const k = new Kit(), top = new Kit();
  k.cyl('plaster', 3, 2.6, 3, CONCRETE, 0, 1.5, 0, 'y', 20).box('plaster', 6, 2.6, 4, 0xdfe2e2, 6.4, 0, 1).box('lit', 5.4, 0.8, 4.1, 0xffffff, 6.4, 1.2, 1);
  lattice(k, 4, 2.4, 4.5, 0xc7ccd0, 0, 0, 3, 2);
  dish(top, 7.4, 0, 8.6, 0, 0.75);
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3, tilt = new THREE.Euler(-Math.PI / 2 + 0.75, 0, 0), p = new THREE.Vector3(Math.sin(a) * 5, 1.2, Math.cos(a) * 5).applyEuler(tilt), q = new THREE.Vector3(0, 5.2, 0).applyEuler(tilt), d = q.clone().sub(p), g = new THREE.CylinderGeometry(0.08, 0.08, d.length(), 6);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
    top.add('plain', g, 0x9aa3a8, (p.x + q.x) / 2, 8.6 + (p.y + q.y) / 2, (p.z + q.z) / 2);
  }
  return done(5, 14, k, top, 7.5);
});

/** Laboratory domes joined by tunnels. */
export const makeDomes: Build = () => pooled('domes', 3, () => {
  const k = new Kit(), top = new Kit(), glow = R() < 0.5;
  for (const [x, z, r, last] of [[-4.6, 0, 3.4, 0], [3.8, -2.4, 2.6, 0], [2.6, 4.4, 2, 1]]) {
    const b = last ? top : k;
    b.add('plain', new THREE.SphereGeometry(r, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), WHITE, x, 0.5, z).cyl('plaster', r + 0.15, r + 0.15, 0.6, CONCRETE, x, 0.3, z, 'y', 22);
    for (let i = 0; i < 8; i++) { const a = i * 0.7854; b.box(glow || i % 2 ? 'lit' : 'glass', 0.9, 0.6, 0.14, 0xffffff, x + Math.sin(a) * r * 0.965, 1, z + Math.cos(a) * r * 0.965, a); }
    b.cyl('plain', 0.3, 0.3, 0.6, 0xe8651a, x, r + 0.7, z, 'y', 10);
  }
  k.cyl('plain', 0.9, 0.9, 6, 0xc7ccd0, -0.4, 0.9, -1.2, 'x', 14).cyl('plain', 0.8, 0.8, 5, 0xc7ccd0, 3.1, 0.8, 1.4, 'z', 14);
  return done(5, 4.6, k, top);
});

/** White fuel spheres on legs, misting with cold. */
export const makeSpheres: Build = () => pooled('spheres', 2, () => {
  const k = new Kit(), top = new Kit();
  for (const [i, x] of [-4.4, 0, 4.4].entries()) {
    const b = i === 2 ? top : k;
    b.ball('plain', 2, 2, 2, WHITE, x, 3, 0, 18).cyl('plain', 2.03, 2.03, 0.3, i === 1 ? RED : 0x27506b, x, 3, 0, 'y', 22);
    for (let j = 0; j < 6; j++) b.cyl('plain', 0.12, 0.12, 2.8, 0x9aa3a8, x + Math.sin(j * 1.047) * 1.75, 1.4, Math.cos(j * 1.047) * 1.75, 'y', 6);
  }
  k.cyl('plain', 0.14, 0.14, 11, 0x9aa3a8, 0, 0.5, 2.6, 'x', 8).box('plaster', 13.4, 0.15, 6.6, CONCRETE);
  return done(5.6, 5.2, k, top);
});

/** Laser turret on a white drum. */
export const makeLaser: Build = () => pooled('laser', 1, () => {
  const k = new Kit(), b = new Kit();
  k.cyl('plaster', 3, 3, 0.3, CONCRETE, 0, 0.15, 0, 'y', 24).cyl('plain', 1.7, 1.2, 1.5, WHITE, 0, 0.9, 0, 'y', 18).cyl('plain', 1.72, 1.72, 0.25, 0xe8651a, 0, 0.6, 0, 'y', 18);
  for (let i = 0; i < 6; i++) k.box('lit', 0.5, 0.3, 0.1, 0xffffff, Math.sin(i * 1.047) * 1.5, 0.95, Math.cos(i * 1.047) * 1.5, i * 1.047);
  b.ball('plain', 1.05, 1, 1.05, 0xc7ccd0, 0, 0, 0, 16);
  for (const s of [-1, 1]) b.cyl('plain', 0.2, 0.16, 3, 0x59636b, s * 0.45, 0.1, -1.9, 'z', 10).ball('lit', 0.2, 0.2, 0.2, 0xffffff, s * 0.45, 0.1, -3.4, 8);
  return armed(2.6, 3.4, k, b, [0, 2.2, 0], 0.4);
});

/** Six-wheeled rover, armed. */
export const makeRover: Build = () => pooled('rover', 1, () => {
  const k = new Kit(), t = new Kit();
  k.box('plain', 2.2, 0.7, 4.6, WHITE, 0, 0.9, 0).box('plain', 2.3, 0.2, 4.7, 0xe8651a, 0, 1.05, 0).slab('glass', [[-2.6, 0], [-2, 0.9], [-0.4, 1], [-0.4, 0]], 2, 0xffffff, 0, 1.55, 0, -Math.PI / 2);
  for (const s of [-1, 1]) for (const z of [-1.8, 0, 1.8]) k.cyl('plain', 0.62, 0.62, 0.5, TYRE, s * 1.35, 0.62, z, 'x', 16).cyl('plain', 0.3, 0.3, 0.56, 0xc7ccd0, s * 1.35, 0.62, z, 'x', 10);
  t.cyl('plain', 0.8, 0.6, 0.6, 0xc7ccd0, 0, 0.1, 0, 'y', 14).cyl('plain', 0.12, 0.09, 2.4, 0x59636b, 0, 0.2, -1.6, 'z', 10);
  return armed(2.6, 3, k, t, [0, 1.95, 1.1]);
});

// ---------------------------------------------------------------- in the air

/** An airship of about 1910: a cloth envelope in a net, and an open girder slung below with the crew on it. 76 m long. */
export function makeSkyWhale(): THREE.Group {
  const k = new Kit(), CLOTH = 0xe0d2a8, SEAM = 0xb8a675, WOOD = 0x8a6a42, RIB = 0x5f4a30;
  const outline: [number, number][] = [[0, -38], [2.4, -36.6], [4.8, -32], [6.6, -24], [7.6, -12], [7.7, 0], [7.2, 12], [5.8, 23], [3.6, 32], [1.4, 37], [0, 38]];
  k.add('plain', new THREE.LatheGeometry(outline.map(([r, z]) => new THREE.Vector2(r, z)), 28), CLOTH, 0, 0, 0, Math.PI / 2);
  for (const [r, z] of outline.slice(1, 10)) k.add('plain', new THREE.TorusGeometry(r + 0.05, 0.09, 4, 32), SEAM, 0, 0, z);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { // the lines that carry the car
    const z = -24 + i * 6, g = new THREE.CylinderGeometry(0.05, 0.05, 8.8, 4);
    k.add('plain', g, 0x4a4035, s * 3.6, -8.6, z, 0, 0, s * -0.52);
  }
  for (const s of [-1, 1]) for (const y of [-11.6, -13.4]) k.box('plain', 0.24, 0.24, 46, RIB, s * 1.1, y, 0);
  for (let i = 0; i < 16; i++) {
    const z = -22.5 + i * 3;
    for (const s of [-1, 1]) k.box('plain', 0.14, 1.9, 0.14, RIB, s * 1.1, -13.3, z).box('plain', 0.1, 3.4, 0.1, RIB, s * 1.1, -14, z + 1.5, 0, 0, i % 2 ? 1 : -1);
    k.box('plain', 2.3, 0.14, 0.14, RIB, 0, -11.6, z).box('plain', 2.3, 0.14, 0.14, RIB, 0, -13.4, z);
  }
  for (const z of [-14, 10]) k.box('planks', 3.4, 0.9, 6, WOOD, 0, -13.2, z).box('plain', 1.2, 1.2, 1.8, 0x59626a, 0, -12.4, z + 1.6);
  for (const s of [-1, 1]) {
    for (const z of [-14, 10]) k.box('plain', 0.18, 6.4, 0.5, WOOD, s * 5, -15.2, z, 0, s * 0.3).box('plain', 8.4, 0.16, 0.16, RIB, 0, -12, z);
    k.box('plain', 6.4, 0.3, 7, CLOTH, s * 6.4, -0.2, 29).box('plain', 6.4, 0.3, 7, CLOTH, s * 6.4, 2.6, 29).box('plain', 0.3, 3, 7, SEAM, s * 9.4, -0.1, 29);
  }
  k.box('plain', 0.3, 7, 8, CLOTH, 0, -10.4, 30).box('plain', 0.36, 2, 8.1, RED, 0, -8, 30).box('plain', 0.12, 2.4, 5, RED, 0, 9, 20).cyl('plain', 0.1, 0.1, 4, 0xd8d4c8, 0, 8.6, 17.4, 'y', 6);
  return k.build();
}

const GLOW = (color: number, opacity = 1): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 });

/** The hub of the last boss: a flying fortress of the space age, 60 m across. Its `core` glows. */
export function makeMothership(): THREE.Group {
  const k = new Kit(), HULL = 0xb9c0c4, DARK = 0x4a545c, PANEL = 0x8f989e, AMBER = 0xe8651a;
  const prof: [number, number][] = [[0, -7], [9, -6.4], [17, -4], [26, -1.4], [30, 0], [27, 1.8], [18, 4.4], [11, 6.6], [10, 9.4], [6.5, 12], [0, 13]];
  k.add('plain', new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 48), HULL);
  for (const [r, y] of [[26.4, -1.4], [18.3, 4.3], [27.3, 1.7], [17.2, -4]]) k.add('plain', new THREE.TorusGeometry(r, 0.28, 5, 56), DARK, 0, y, 0, Math.PI / 2);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
    k.box('plain', 0.3, 0.3, 9.5, PANEL, s * 22.6, 2.95, c * 22.6, a, 0, 0.29).box('plain', 0.3, 0.3, 9.2, PANEL, s * 21.6, -3.05, c * 21.6, a, 0, -0.29);
    k.box('lit', 1.5, 0.8, 0.3, 0xffffff, s * 10.4, 7.4, c * 10.4, a).box('lit', 1.1, 0.5, 0.3, 0xffffff, s * 29, 0.35, c * 29, a);
    if (i % 3 === 0) k.box('plain', 3.2, 0.3, 4, AMBER, s * 14.6, 5.45, c * 14.6, a, 0, 0.31).ball('plain', 1.5, 0.8, 1.5, DARK, s * 13, -5.4, c * 13, 10);
  }
  k.cyl('plain', 1.2, 0.8, 5, DARK, 0, 15, 0, 'y', 14).ball('plain', 1.7, 0.7, 1.7, PANEL, 0, 17.4, 0, 14).cyl('plain', 0.14, 0.05, 6, 0xd9dee0, 0, 20.6, 0, 'y', 6);
  k.cyl('plain', 6.4, 7.6, 1.6, DARK, 0, -7.2, 0, 'y', 32);
  const g = k.build(), core = new THREE.Mesh(new THREE.SphereGeometry(5.6, 28, 14), GLOW(0xff8a3a));
  core.scale.y = 0.62;
  core.position.y = -8;
  core.name = 'core';
  const rim = new THREE.Mesh(new THREE.TorusGeometry(24.4, 0.34, 6, 72), GLOW(0x7fd4ff));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = -2.35;
  g.add(core, rim);
  return g;
}

/** The gun ring that turns round it: 98 m across, on six spokes. */
export function makeRing(): THREE.Group {
  const k = new Kit(), HULL = 0xa7afb4, DARK = 0x4a545c, n = 48;
  k.add('plain', new THREE.TorusGeometry(46, 2.1, 10, 72).scale(1, 1, 0.8), HULL, 0, 0, 0, Math.PI / 2);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
    k.box('lit', 1.6, 0.5, 0.2, 0xffffff, s * 48.05, -0.2, c * 48.05, a);
    if (i % 2) k.box('plain', 0.5, 3.6, 4.6, DARK, s * 46, -1.8, c * 46, a);
    if (i % 8 === 0) k.box('plain', 3.6, 3.7, 4.7, 0xe8651a, s * 46, -1.85, c * 46, a).box('plain', 5, 0.6, 5, DARK, s * 46, 1.7, c * 46, a);
    if (i % 8 === 4) k.box('plain', 1.3, 1, 17, DARK, s * 36.6, -0.6, c * 36.6, a).box('plain', 2.4, 0.3, 16, HULL, s * 36.6, 0.4, c * 36.6, a);
  }
  return k.build();
}

/** Robot fighter: a small disc with a cockpitless hump and two guns. */
function disc(r: number, hull: number, light: number, lights: number): THREE.Group {
  const k = new Kit();
  k.add('plain', new THREE.LatheGeometry([[0, -0.5], [0.5, -0.46], [0.86, -0.16], [1, 0], [0.84, 0.14], [0.42, 0.3], [0.34, 0.5], [0, 0.6]].map(([x, y]) => new THREE.Vector2(x * r, y * r * 0.72)), 28), hull);
  k.add('plain', new THREE.TorusGeometry(r * 0.98, r * 0.045, 6, 30), 0x3d464d, 0, 0, 0, Math.PI / 2);
  for (const s of [-1, 1]) k.cyl('plain', r * 0.05, r * 0.04, r * 0.9, 0x23292e, s * r * 0.4, -r * 0.12, -r * 0.85, 'z', 8).slab('plain', [[-0.05, 0], [0.5, 0], [0.72, 0.42], [0.5, 0.42]].map(([x, y]): [number, number] => [x * r, y * r]), r * 0.06, hull, s * r * 0.6, r * 0.04, r * 0.35, -Math.PI / 2).box('plain', r * 0.08, r * 0.1, r * 0.24, light, s * r * 0.6, r * 0.42, r * 0.96);
  const g = k.build(), eye = new THREE.Mesh(new THREE.SphereGeometry(r * 0.2, 12, 8), GLOW(light));
  eye.position.y = r * 0.42;
  g.add(eye);
  for (let i = 0; i < lights; i++) {
    const a = (i / lights) * Math.PI * 2, lamp = new THREE.Mesh(eye.geometry, eye.material);
    lamp.scale.setScalar(0.4);
    lamp.position.set(Math.sin(a) * r * 0.78, -r * 0.16, Math.cos(a) * r * 0.78);
    g.add(lamp);
  }
  g.userData.metre = 1;
  return g;
}
const flying = (key: string, make: Build): PlaneModel => {
  const group = pooled(key, 1, () => {
    const g = make();
    g.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.userData.shared = true; });
    return g;
  });
  return { group, prop: new THREE.Object3D() };
};
export const makeDrone = (ace = false): PlaneModel => (ace ? flying('drone-ace', () => disc(3.9, 0x2b3238, 0xff5a3a, 8)) : flying('drone', () => disc(3.3, 0xc7ccd0, 0x7fd4ff, 6)));
/** The big one that drones escort. */
export const makeSaucer = (): PlaneModel => flying('saucer', () => disc(7.5, 0x9aa3a8, 0xffb04d, 12));
