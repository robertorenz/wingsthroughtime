import * as THREE from 'three';
import { Kit, pooled } from './kit';
import { lavaMat, world } from './materials';
import { CEILING, WALL_X } from './oddland';

/**
 * What stands about in the strange levels. `userData.solids` lists the boxes that can be flown into, as
 * [x, y, z, half-width, half-height, half-depth] from the foot of the thing; `userData.tick` moves it.
 */
export type Solid = [number, number, number, number, number, number];

const CREAM = 0xf0e9da, RED = 0xc0392b, BLUE = 0x2f6f9f, TEAL = 0x3f8f86, GOLD = 0xf2b544, GREEN = 0x5c9450, OAK = 0xa87446, WALNUT = 0x6b4329, PINE = 0xd0a066, STEEL = 0xb4bdc2, DARK = 0x2c3236, WHITE = 0xf6f4ee;

/** A kit that remembers what is solid. */
export class Things extends Kit {
  readonly solids: Solid[] = [];
  /** A box, standing on y, that can be hit. */
  hard(...a: Parameters<Kit['box']>): this {
    const [, w, h, d, , x = 0, y = 0, z = 0] = a;
    this.solids.push([x, y + h / 2, z, w / 2, h / 2, d / 2]);
    return this.box(...a);
  }
  note(x: number, y: number, z: number, hw: number, hh: number, hd: number): this {
    this.solids.push([x, y, z, hw, hh, hd]);
    return this;
  }
  done(tall = false): THREE.Group {
    const g = new THREE.Group().add(this.build());
    g.userData.tall = tall;
    g.userData.solids = this.solids;
    return g;
  }
}
const pick = <T>(a: readonly T[], i: number): T => a[((i % a.length) + a.length) % a.length];
export const glow = (color: number, opacity = 1): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity === 1, side: THREE.DoubleSide });

// ---------------------------------------------------------------- seeing through things

const ghosts = new Map<THREE.Material, THREE.Material>();
/** Draw something so that the aircraft shows through it, once it has come between the aircraft and the camera. */
export function ghost(o: THREE.Object3D): void {
  o.traverse((m) => {
    if (!(m instanceof THREE.Mesh) || Array.isArray(m.material) || m.material instanceof THREE.MeshBasicMaterial || m.material.userData.ghost) return;
    let g = ghosts.get(m.material);
    if (!g) {
      g = m.material.clone() as THREE.Material;
      g.transparent = true;
      g.opacity = 0.16;
      g.depthWrite = false;
      g.userData = { shared: true, ghost: true };
      ghosts.set(m.material, g);
    }
    m.material = g;
    m.castShadow = false;
  });
}

// ---------------------------------------------------------------- the house

/** The wall between two rooms, with a doorway to fly through. */
export function makeDoorway(at: number, color: number, wide = 66, high = 68): THREE.Group {
  const k = new Things(), l = at - wide / 2, r = at + wide / 2, w = WALL_X;
  k.hard('plain', l + w, CEILING, 4, color, (l - w) / 2, 0, 0).hard('plain', w - r, CEILING, 4, color, (r + w) / 2, 0, 0).box('plain', wide, CEILING - high, 4, color, at, high, 0);
  for (const x of [l, r]) k.hard('plain', 5, high + 5, 6, CREAM, x, 0, 0);
  k.box('plain', wide + 5, 5, 6, CREAM, at, high, 0);
  k.box('plain', l + w, 5, 5.4, 0xf3efe4, (l - w) / 2, 0, 0).box('plain', w - r, 5, 5.4, 0xf3efe4, (r + w) / 2, 0, 0);
  // A picture or two on the wall that is left.
  for (const [a, b, i] of [[-w, l, 0], [r, w, 1]] as const) if (b - a > 44) {
    const x = (a + b) / 2;
    k.box('planks', 30, 24, 1.2, WALNUT, x, 40, 2.4).box('plain', 26, 20, 1.2, [0x9fc3d8, 0xe6c98f][i], x, 42, 2.8).box('plain', 26, 7, 1.2, [0x6f9a5e, 0xb0643f][i], x, 42, 3).ball('plain', 3, 3, 0.8, [0xf7e3a0, 0xe2574a][i], x + 6, 55, 3.2);
  }
  const g = k.done();
  g.userData.tall = true;
  return g;
}

export type TableStyle = 'kitchen' | 'dining' | 'coffee' | 'desk';
/** A table to fly under, or over if there is room between what stands on it. */
export function makeTable(style: TableStyle): THREE.Group {
  const k = new Things(), [w, h, d, c] = { kitchen: [92, 26, 62, PINE], dining: [84, 27, 130, WALNUT], coffee: [70, 14, 44, OAK], desk: [86, 26, 48, OAK] }[style] as [number, number, number, number];
  k.hard('planks', w, 2.2, d, c, 0, h - 2.2, 0).box('planks', w - 8, 2.6, d - 8, c, 0, h - 4.6, 0);
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const lx = x * (w / 2 - 4.5), lz = z * (d / 2 - 4.5);
    k.cyl('planks', 1.4, 2.2, h - 2, c, lx, h / 2 - 1, lz, 'y', 12).ball('planks', 2.7, 2, 2.7, c, lx, h * 0.55, lz).note(lx, h / 2, lz, 2.2, h / 2, 2.2);
  }
  const top = h;
  if (style === 'kitchen') {
    k.cyl('plain', 13, 15, 1, WHITE, 0, top + 0.5, 6, 'y', 28).cyl('plain', 9, 9, 0.3, BLUE, 0, top + 1.1, 6, 'y', 28);
    k.cyl('plain', 4.4, 4.4, 9, RED, 27, top + 4.5, -8, 'y', 20).cyl('plain', 3.9, 3.9, 0.2, 0x4a2c18, 27, top + 9.05, -8, 'y', 20).add('plain', new THREE.TorusGeometry(2.6, 0.7, 8, 20), RED, 32, top + 4.6, -8).note(27, top + 4.5, -8, 5, 5, 5);
    k.hard('plain', 19, 28, 6, GOLD, -28, top, -10, 0.2).box('plain', 13, 9, 6.3, RED, -28, top + 15, -10, 0.2).ball('plain', 4.5, 2.4, 3.6, CREAM, -28, top + 7, -7, 14);
  } else if (style === 'dining') {
    k.box('plain', 26, 0.3, d + 0.6, CREAM, 0, top, 0);
    for (const z of [-42, 0, 42]) for (const s of [-1, 1]) k.cyl('plain', 9, 10.5, 0.8, WHITE, s * 27, top + 0.5, z, 'y', 24).cyl('plain', 6.5, 6.5, 0.3, TEAL, s * 27, top + 1, z, 'y', 24).box('metal', 1, 0.4, 14, STEEL, s * 27 - 13, top + 0.1, z).box('metal', 1, 0.4, 14, STEEL, s * 27 + 13, top + 0.1, z);
    for (const z of [-24, 24]) k.cyl('metal', 4, 2, 2, GOLD, 0, top + 1, z, 'y', 18).cyl('plain', 1.3, 1.2, 15, CREAM, 0, top + 9, z, 'y', 14).ball('lit', 1, 2.3, 1, 0xffffff, 0, top + 18.5, z).note(0, top + 9, z, 2.4, 10, 2.4);
  } else if (style === 'coffee') {
    for (let i = 0; i < 3; i++) k.box('plain', 22 - i * 2, 1.6, 15, pick([BLUE, RED, GOLD], i), -16, top + i * 1.6, 0, i * 0.24);
    k.cyl('plain', 3.6, 4.4, 7, TEAL, 17, top + 3.5, 3, 'y', 20);
  } else {
    k.hard('plain', 34, 3, 24, BLUE, -14, top, 2).box('plain', 32, 2.4, 22.6, CREAM, -14, top + 0.3, 2.6).hard('plain', 28, 3, 22, RED, -14, top + 3, 2, 0.2);
    k.cyl('metal', 7, 7, 1.4, DARK, 26, top + 0.7, -8, 'y', 20).cyl('metal', 0.8, 0.8, 26, STEEL, 26, top + 13, -8).cyl('metal', 9, 3.4, 10, GREEN, 20, top + 25, -3, 'y', 22).ball('lit', 4, 3, 4, 0xffffff, 20, top + 20.5, -3).note(24, top + 15, -6, 7, 15, 7);
  }
  const g = k.done();
  g.userData.tall = h > 20;
  return g;
}

export function makeChair(color: number, turn = 0): THREE.Group {
  const k = new Things();
  k.hard('planks', 24, 2, 23, color, 0, 15, 0);
  for (const x of [-10, 10]) for (const z of [-9.5, 9.5]) k.hard('planks', 2.2, 15, 2.2, color, x, 0, z);
  const b = -10;
  for (const x of [-10, 10]) k.box('planks', 2.2, 25, 2.2, color, x, 17, b);
  for (const y of [22, 29, 36]) k.box('planks', 20, 3.6, 1.2, color, 0, y, b);
  k.note(0, 29, b, 11, 12, 1.6).box('plain', 21, 1.8, 20, RED, 0, 17, 0.6);
  const g = k.done();
  if (turn) {
    // Quarter turns only, so that the boxes stay true.
    g.children[0].rotation.y = turn * Math.PI / 2;
    const s = Math.round(Math.sin(turn * Math.PI / 2)), c = Math.round(Math.cos(turn * Math.PI / 2));
    g.userData.solids = k.solids.map(([x, y, z, a, h, d]): Solid => [x * c + z * s, y, z * c - x * s, s ? d : a, h, s ? a : d]);
  }
  g.userData.tall = true;
  return g;
}

/** The kitchen units along one wall, with a hob, a sink and somebody's supper on. */
export function makeCounter(side: -1 | 1): THREE.Group {
  const k = new Things(), x = side * (WALL_X - 16);
  k.hard('plain', 32, 31, 230, 0xe9efe8, x, 0, 0).hard('stone', 35, 2.4, 232, 0x59636a, x - side, 31, 0);
  for (let i = -5; i <= 4; i++) k.box('plain', 0.8, 24, 20, TEAL, x - side * 16.2, 3, i * 23 + 11).box('metal', 1.4, 1, 8, STEEL, x - side * 17, 24, i * 23 + 11);
  k.hard('plain', 18, 26, 90, 0xe9efe8, x + side * 6, 62, -60).box('plain', 0.8, 23, 42, TEAL, x - side * 3.3, 63.5, -82).box('plain', 0.8, 23, 42, TEAL, x - side * 3.3, 63.5, -38);
  k.box('metal', 26, 0.8, 36, DARK, x, 33.3, 40);
  for (const z of [32, 48]) k.cyl('metal', 6, 6, 0.5, 0x4a5359, x, 34.3, z, 'y', 20);
  k.cyl('metal', 6.2, 6.2, 9, RED, x, 39, 48, 'y', 24).cyl('metal', 6.4, 6.4, 0.8, STEEL, x, 43.8, 48, 'y', 24).ball('plain', 1.2, 1.2, 1.2, DARK, x, 45, 48).box('planks', 13, 1.2, 1.8, WALNUT, x - side * 11, 41, 48);
  k.ball('metal', 6, 5.4, 6, STEEL, x, 39, 32, 18).cyl('metal', 1.4, 0.8, 7, STEEL, x - side * 7, 40, 32, 'x', 10).add('plain', new THREE.TorusGeometry(4, 0.6, 8, 20, Math.PI), DARK, x, 43, 32, 0, Math.PI / 2);
  k.cyl('metal', 0.9, 0.9, 13, STEEL, x + side * 9, 40, 92).add('metal', new THREE.TorusGeometry(4, 0.9, 8, 16, Math.PI), STEEL, x + side * 5, 46.5, 92);
  return k.done(true);
}

export function makeFridge(side: -1 | 1): THREE.Group {
  const k = new Things(), x = side * (WALL_X - 24);
  k.hard('plain', 46, 74, 44, 0xdfe6e6, x, 0, 0).box('plain', 1, 45, 42, 0xeaf0f0, x - side * 23.2, 2, 0).box('plain', 1, 24, 42, 0xeaf0f0, x - side * 23.2, 48.5, 0);
  k.box('metal', 1.6, 18, 1.6, STEEL, x - side * 24.6, 24, 16).box('metal', 1.6, 12, 1.6, STEEL, x - side * 24.6, 52, 16);
  for (const [y, z, c] of [[32, -8, GOLD], [36, 2, RED], [58, -6, BLUE], [62, 6, GREEN]]) k.box('plain', 0.8, 3.4, 3.4, c, x - side * 24, y, z);
  k.box('plain', 0.5, 10, 13, WHITE, x - side * 23.9, 22, -7);
  return k.done(true);
}

/** Lamps or pans hanging from the ceiling, low enough to matter. */
export function makeHanging(what: 'pans' | 'lamp' | 'plane'): THREE.Group {
  const k = new Things();
  if (what === 'pans') {
    k.box('metal', 70, 1, 1, DARK, 0, 44, 0);
    for (const x of [-34, 34]) k.cyl('metal', 0.4, 0.4, CEILING - 44, DARK, x, (CEILING + 44) / 2, 0, 'y', 6);
    [[-26, 8, 0xb5653a], [-2, 6.5, STEEL], [22, 9, DARK]].forEach(([x, r, c]) => k.cyl('metal', r, r, 2.4, c, x, 29 - r * 0.2, 0, 'z', 26).box('metal', 1.4, 12, 1, c, x, 32, 0).note(x, 29, 0, r, r, 2));
  } else if (what === 'lamp') {
    k.cyl('plain', 0.4, 0.4, CEILING - 40, DARK, 0, (CEILING + 40) / 2, 0, 'y', 6).cyl('metal', 15, 4, 11, TEAL, 0, 35, 0, 'y', 28).ball('lit', 5, 5, 5, 0xffffff, 0, 30, 0, 16).note(0, 33, 0, 12, 7, 12);
  } else {
    // A model aeroplane on a thread.
    k.cyl('plain', 0.12, 0.12, CEILING - 31, DARK, 0, (CEILING + 31) / 2, 0, 'y', 4).ball('plain', 2.6, 2.6, 13, GOLD, 0, 29, 0, 14).box('plain', 38, 0.9, 7, RED, 0, 30.6, -3).box('plain', 14, 0.7, 4, RED, 0, 29.8, 11).box('plain', 0.7, 6, 4, RED, 0, 30, 11).note(0, 30, 0, 19, 2.6, 5);
  }
  const g = k.done();
  g.userData.tall = true;
  return g;
}

/** A ceiling fan, turning. The blades can be seen between, but not for long. */
export function makeFan(): THREE.Group {
  const k = new Things(), b = new Kit(), y = 31;
  k.cyl('metal', 0.9, 0.9, CEILING - y, GOLD, 0, (CEILING + y) / 2, 0, 'y', 10).cyl('metal', 5.4, 4.4, 5, GOLD, 0, y + 2, 0, 'y', 22).ball('lit', 4.2, 3.6, 4.2, 0xffffff, 0, y - 2.6, 0, 16).note(0, y, 0, 5, 5, 5);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    b.box('planks', 34, 0.8, 9, WALNUT, Math.cos(a) * 23, -0.4, -Math.sin(a) * 23, a);
  }
  const g = k.done(), blades = b.build();
  blades.position.y = y;
  g.add(blades);
  g.userData.tall = true;
  g.userData.fan = blades;
  g.userData.tick = (dt: number): void => { blades.rotation.y += 1.5 * dt; };
  return g;
}

export function makeSofa(side: -1 | 1, color = TEAL): THREE.Group {
  const k = new Things(), x = side * (WALL_X - 26);
  k.hard('plain', 46, 15, 110, color, x, 3, 0).hard('plain', 14, 36, 110, color, x + side * 17, 3, 0);
  for (const z of [-56, 56]) k.hard('plain', 46, 25, 13, color, x, 3, z).cyl('plain', 6.5, 6.5, 46, color, x, 28, z, 'x', 18);
  for (const z of [-25, 25]) k.box('plain', 34, 5, 47, 0x55a89e, x - side * 6, 17.5, z).ball('plain', 5, 11, 12, pick([GOLD, RED], z), x + side * 5, 32, z, 16);
  for (const z of [-50, 50]) k.box('planks', 5, 3, 5, WALNUT, x - side * 18, 0, z);
  return k.done(true);
}

export function makeFloorLamp(): THREE.Group {
  const k = new Things();
  k.cyl('metal', 9, 9, 1.4, DARK, 0, 0.7, 0, 'y', 24).cyl('metal', 0.9, 0.9, 52, DARK, 0, 26, 0).cyl('plain', 14, 9, 18, CREAM, 0, 58, 0, 'y', 28).ball('lit', 4, 4, 4, 0xffffff, 0, 50, 0).note(0, 26, 0, 1.4, 26, 1.4);
  return k.done(true);
}

export function makeTelly(side: -1 | 1): THREE.Group {
  const k = new Things(), x = side * (WALL_X - 18);
  k.hard('planks', 32, 16, 84, OAK, x, 0, 0).hard('plain', 6, 40, 68, DARK, x + side * 4, 18, 0).box('lit', 0.8, 35, 62, 0xffffff, x + side * 0.8, 20.5, 0);
  return k.done();
}

export function makePlant(): THREE.Group {
  const k = new Things();
  k.cyl('plain', 7, 10, 15, 0xb5653a, 0, 7.5, 0, 'y', 22).cyl('plain', 9.4, 9.4, 0.6, 0x3b2a1c, 0, 15, 0, 'y', 22).note(0, 8, 0, 9, 8, 9);
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4, l = 15 + (i % 4) * 4, up = 0.55 + (i % 3) * 0.22, g = new THREE.SphereGeometry(1, 10, 7);
    g.scale(3.4, 0.5, l / 2);
    g.translate(0, 0, l / 2);
    k.add('plain', g, i % 2 ? 0x3f7d43 : GREEN, Math.sin(a) * 2, 15 + (i % 3) * 5, Math.cos(a) * 2, -up, a);
  }
  return k.done(true);
}

/** The cat. It watches, and when something small flies past it hits out with a paw. */
export function makeCat(): THREE.Group {
  const FUR = 0xd98a3d, PALE = 0xf6e7cf, STRIPE = 0xa85f22, k = new Things(), h = new Kit(), pawKit = new Kit(), t = new Kit();
  k.ball('plain', 12, 15, 15, FUR, 0, 14, -8, 24).ball('plain', 9.5, 15, 9, FUR, 0, 19, 2, 22).ball('plain', 6.4, 10, 4, PALE, 0, 18, 8.6, 18);
  for (const s of [-1, 1]) k.ball('plain', 6, 8, 10, FUR, s * 10, 8, -6, 18).ball('plain', 3.6, 2.4, 6, PALE, s * 10, 2.2, 6, 14);
  k.cyl('plain', 3.4, 3.8, 20, FUR, -4.6, 11, 9, 'y', 16).ball('plain', 3.8, 2.4, 5, PALE, -4.6, 2.2, 11, 14);
  for (const y of [20, 25]) k.add('plain', new THREE.TorusGeometry(10.6, 1, 6, 26, Math.PI), STRIPE, 0, y - 6, -4, -0.4, Math.PI);
  k.note(0, 17, -4, 12, 17, 16);
  h.ball('plain', 9.6, 8.4, 8.6, FUR, 0, 0, 0, 24).ball('plain', 4.6, 3.2, 3, PALE, 0, -3, 7.2, 16).ball('plain', 1.2, 0.8, 0.8, 0xd77a78, 0, -1.2, 10, 10);
  for (const s of [-1, 1]) {
    h.cyl('plain', 3.6, 0.3, 7.5, FUR, s * 6, 9, -1, 'y', 4).cyl('plain', 2.2, 0.2, 5, 0xd98f86, s * 6, 8.8, 0.8, 'y', 4);
    h.ball('plain', 2.3, 2.3, 1.2, 0xcfe07a, s * 3.9, 1.6, 7.6, 16).ball('plain', 0.7, 1.9, 0.7, 0x10140f, s * 3.9, 1.6, 8.6, 10);
    for (let i = -1; i <= 1; i++) h.box('plain', 9, 0.16, 0.16, WHITE, s * 8.6, -3 + i * 1.2, 7.4, 0, s * i * 0.16);
    h.box('plain', 1.2, 0.5, 6, STRIPE, s * 2.6, 8.1, 0, 0, s * -0.3);
  }
  for (let i = 0; i < 9; i++) t.ball('plain', 2.5, 2.5, 3.2, i % 3 === 2 ? STRIPE : FUR, 0, Math.sin(i * 0.5) * 2 + i * 0.7, i * -3.4, 12);
  // The paw hangs from the shoulder, so that it swings out sideways.
  pawKit.cyl('plain', 3.8, 3.2, 26, FUR, 0, -12, 0, 'y', 16).ball('plain', 4.8, 3.8, 5.4, PALE, 0, -26, 1, 16);
  for (let i = -1; i <= 1; i++) pawKit.cyl('plain', 0.7, 0.1, 3.4, WHITE, i * 2.6, -29, 4, 'z', 6);
  const g = k.done(), head = h.build(), tail = t.build(), paw = pawKit.build();
  head.position.set(0, 39, 6);
  tail.position.set(8, 5, -20);
  paw.position.set(4.6, 24, 8);
  g.add(head, tail, paw);
  Object.assign(g.userData, { head, tail, paw, tall: true });
  return g;
}

/** Wooden blocks: a gate to fly through. */
export function makeBlockGate(i: number): THREE.Group {
  const k = new Things(), hue = [RED, BLUE, GOLD, GREEN, TEAL], s = 13;
  for (const x of [-26, 26]) for (let n = 0; n < 2; n++) k.hard('plain', s, s, s, pick(hue, i + n + (x > 0 ? 2 : 0)), x, n * s, 0, 0).box('plain', s - 3.5, s - 3.5, s + 0.5, CREAM, x, n * s + 1.75, 0).box('plain', s - 6.5, s - 6.5, s + 0.9, pick(hue, i + n + 3), x, n * s + 3.25, 0);
  k.hard('planks', 68, 5, s, pick(hue, i + 4), 0, 26, 0);
  k.slab('plain', [[-13, 0], [13, 0], [0, 11]], s, pick(hue, i + 1), 0, 31, 0).note(0, 34, 0, 9, 3, 6);
  const g = k.done();
  g.userData.tall = true;
  return g;
}

export function makeTeddy(): THREE.Group {
  const k = new Things(), FUR = 0xa9763f, PALE = 0xe2c08c;
  k.ball('plain', 13, 15, 11, FUR, 0, 15, 0, 22).ball('plain', 8.5, 10, 4, PALE, 0, 14, 8.6, 18).ball('plain', 11, 10, 10, FUR, 0, 37, 1, 22).ball('plain', 5, 4, 4, PALE, 0, 34, 9.6, 16).ball('plain', 1.8, 1.3, 1.2, DARK, 0, 35.6, 13, 10);
  for (const s of [-1, 1]) k.ball('plain', 4.4, 4.4, 2.6, FUR, s * 8.6, 45.5, 0, 14).ball('plain', 1.3, 1.5, 1, DARK, s * 4, 39.4, 10, 10).ball('plain', 4.6, 11, 4.6, FUR, s * 14, 17, 4, 14).ball('plain', 6, 6, 12, FUR, s * 9, 6, 13, 16).ball('plain', 4.4, 4.4, 1.6, PALE, s * 9, 6, 24.4, 14);
  k.box('plain', 9, 3.4, 2, RED, 0, 26.5, 9).note(0, 23, 2, 15, 23, 12);
  return k.done(true);
}

/** A toy train that crosses the room. */
export function makeToyTrain(): THREE.Group {
  const k = new Things();
  k.box('plain', 22, 3, 10, DARK, 0, 3, 0).cyl('plain', 5, 5, 15, RED, -4, 11, 0, 'x', 22).box('plain', 8, 14, 10, BLUE, 8, 6, 0).box('plain', 10, 1.6, 12, GOLD, 8, 20, 0).cyl('plain', 1.6, 2.6, 7, GOLD, -9, 18, 0, 'y', 16).note(0, 11, 0, 12, 11, 6);
  for (const [i, c] of [GREEN, GOLD].entries()) k.box('plain', 19, 9, 10, c, 24 + i * 22, 5, 0).box('plain', 16, 4, 7, pick([RED, TEAL], i), 24 + i * 22, 14, 0).note(24 + i * 22, 11, 0, 10, 8, 6);
  for (const x of [-8, 0, 8, 18, 30, 40, 52]) for (const z of [-5.4, 5.4]) k.cyl('plain', 3, 3, 1.2, DARK, x, 3, z, 'z', 16);
  return k.done();
}

/** The track it runs on. */
export function makeToyTrack(): THREE.Group {
  const k = new Kit();
  for (let i = -16; i <= 16; i++) k.box('planks', 2.4, 0.5, 13, PINE, i * 6, 0, 0);
  for (const z of [-5.4, 5.4]) k.box('metal', WALL_X * 2, 0.7, 0.8, STEEL, 0, 0.5, z);
  return k.build();
}

export function makeGlobe(): THREE.Group {
  const k = new Things();
  k.cyl('planks', 10, 8, 3, WALNUT, 0, 1.5, 0, 'y', 24).cyl('planks', 1.4, 1.4, 12, WALNUT, 0, 8, 0).ball('plain', 14, 14, 14, 0x4d94bb, 0, 27, 0, 26).add('metal', new THREE.TorusGeometry(15.4, 0.7, 8, 36), GOLD, 0, 27, 0, 0, 0, 0.4).note(0, 24, 0, 13, 17, 13);
  for (const [a, b, r] of [[0.3, 0.5, 5.4], [0.1, -0.4, 4.6], [1.7, 0.4, 7], [2.9, -0.2, 4], [4.2, 0.6, 5], [5.2, -0.5, 3.6]]) k.ball('plain', r, r * 0.8, r, GREEN, Math.sin(a) * Math.cos(b) * 10.6, 27 + Math.sin(b) * 10.6, Math.cos(a) * Math.cos(b) * 10.6, 14);
  return k.done(true);
}

const SPINES = [0x8c2f28, 0x2f4f6f, 0x3f6b4c, 0xc08a35, 0x5b4636, 0x7a8f94, 0xd9cfb8];
/** A pile of books, `n` high. */
export function makeBooks(n: number, seed: number): THREE.Group {
  const k = new Things();
  for (let i = 0; i < n; i++) {
    const w = 38 - ((i * 7 + seed) % 5) * 2, d = 27 - ((i * 3 + seed) % 4) * 1.5, turn = (((i * 5 + seed) % 7) - 3) * 0.07;
    k.box('plain', w, 4.6, d, pick(SPINES, i * 3 + seed), 0, i * 5, 0, turn).box('plain', w - 1.6, 3.2, d + 0.3, CREAM, 0.6, i * 5 + 0.7, 0, turn);
  }
  k.note(0, n * 2.5, 0, 18, n * 2.5, 13);
  return k.done(true);
}

export const SHELF = { h: 19, w: 21, d: 58 };
/** The low bookcase at the end, with a clear top to land on. */
export function makeBookshelf(): THREE.Group {
  const { h, w, d } = SHELF, k = new Things();
  k.box('planks', w * 2, 1.8, d * 2, OAK, 0, h - 1.8, 0).box('planks', w * 2, 2, d * 2, OAK, 0, 0, 0);
  for (const z of [-d + 1, -d / 3, d / 3, d - 12]) k.box('planks', w * 2, h, 2, OAK, 0, 0, z);
  for (const s of [-1, 1]) for (let i = 0; i < 26; i++) {
    const z = -d + 5 + i * 4.2, tall = 11 + ((i * 5 + s) % 4) * 1.2;
    if (Math.abs(Math.abs(z) - d / 3) > 2.6) k.box('plain', 14, tall, 3.6, pick(SPINES, i * 3 + s + 1), s * (w - 8), 2, z);
  }
  for (let i = 0; i < 9; i++) k.box('plain', 3.7, 12 + (i % 3), 10, pick(SPINES, i * 2), -16.5 + i * 4.1, 2, d - 6.5);
  k.solids.push([0, h / 2 - 1.5, 0, w, h / 2 - 1.5, d]);
  const g = k.done();
  // A runway made of a paper ruler, with lamps along the sides.
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(17, d * 2 - 6), new THREE.MeshLambertMaterial({ color: 0xf3e6b8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
  strip.rotation.x = -Math.PI / 2;
  strip.position.y = h + 0.06;
  g.add(strip);
  const ink = new Kit();
  for (let i = 0; i <= 22; i++) ink.box('plain', i % 5 ? 2.4 : 5, 0.05, 0.4, DARK, 8.4 - (i % 5 ? 1.2 : 2.5), h + 0.08, d - 4 - i * 5);
  for (let i = 0; i < 6; i++) ink.box('plain', 0.8, 0.05, 9, RED, -2, h + 0.08, d - 12 - i * 18);
  g.add(ink.build());
  const lamp = glow(0x6fe07a);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.8, 10, 8), lamp);
    m.position.set(s * (w - 2), h + 0.8, d - 3 - i * 14);
    g.add(m);
  }
  // An arrow over it, to be seen from the far end of the room.
  const arrow = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(([[0, 0], [7, 8], [3, 8], [3, 17], [-3, 17], [-3, 8], [-7, 8]] as const).map(([x, y]) => new THREE.Vector2(x, y)))), glow(GOLD));
  arrow.position.set(0, h + 9, d);
  g.add(arrow);
  let t = 0;
  g.userData.tick = (dt: number): void => {
    t += dt;
    arrow.position.y = h + 9 + Math.sin(t * 4) * 1.6;
  };
  g.userData.arrow = arrow;
  g.userData.pad = SHELF;
  return g;
}

// ---------------------------------------------------------------- things to collect and to fly through

/** A gold star that turns in the air, over a mark on the ground. */
export function makeStar(y: number, ground = 0): THREE.Group {
  const pts: THREE.Vector2[] = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 1.7 : 3.9;
    return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r);
  });
  const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 0.9, bevelEnabled: true, bevelSize: 0.3, bevelThickness: 0.3, bevelSegments: 1 });
  geo.translate(0, 0, -0.45);
  const g = new THREE.Group(), star = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: GOLD, emissive: 0xffb52e, emissiveIntensity: 0.7 }));
  const mark = new THREE.Mesh(new THREE.RingGeometry(2.4, 3.1, 28), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }));
  star.position.y = y;
  mark.rotation.x = -Math.PI / 2;
  mark.position.y = ground + 0.3;
  g.add(star, mark);
  g.userData.tick = (dt: number): void => { star.rotation.y += 2.4 * dt; };
  return g;
}

/** A hoop of wind in the canyon: through it, and away. */
export function makeBoost(y: number): THREE.Group {
  const g = new THREE.Group(), mat = glow(0x6fd6ff), soft = glow(0x6fd6ff, 0.3), hoop = new THREE.Group();
  hoop.add(new THREE.Mesh(new THREE.TorusGeometry(7.6, 0.45, 10, 44), mat));
  for (let i = 0; i < 3; i++) {
    const v = new THREE.Shape(([[-4.2, -1], [0, 2.6], [4.2, -1], [4.2, 0.8], [0, 4.4], [-4.2, 0.8]] as const).map(([a, b]) => new THREE.Vector2(a, b - 1.4)));
    const m = new THREE.Mesh(new THREE.ShapeGeometry(v), i ? soft : mat);
    m.position.set(0, i * 2.6 - 2.8, -i * 3);
    hoop.add(m);
  }
  hoop.position.y = y;
  g.add(hoop);
  let t = 0;
  g.userData.tick = (dt: number): void => {
    t += dt;
    hoop.scale.setScalar(1 + Math.sin(t * 6) * 0.04);
  };
  return g;
}

/** A banner across the way. */
export function makeFinish(wide: number, text: 'finish' | 'gate' = 'finish'): THREE.Group {
  const k = new Things();
  for (const s of [-1, 1]) k.hard('planks', 1.8, 47, 1.8, WALNUT, s * wide, 0, 0);
  const n = Math.round(wide / 2), w = (wide * 2) / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) k.box('plain', w, 2.2, 0.5, text === 'finish' ? ((i + j) % 2 ? DARK : WHITE) : j === 1 ? CREAM : RED, -wide + (i + 0.5) * w, 41 + j * 2.2, 0);
  return k.done();
}

// ---------------------------------------------------------------- the canyon

const SANDSTONE = [0xb7683a, 0xd39a62, 0x8e4a29], BASALT = [0x3b3432, 0x54443d, 0x2b2526];
export function boulder(k: Kit, x: number, y: number, z: number, rx: number, ry: number, rz: number, color: number, seed: number): void {
  const g = new THREE.IcosahedronGeometry(1, 2), p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const n = 1 + 0.17 * Math.sin(p.getX(i) * 5 + seed) * Math.cos(p.getY(i) * 6 + seed * 2) + 0.12 * Math.sin(p.getZ(i) * 7 + seed);
    p.setXYZ(i, p.getX(i) * n * rx, p.getY(i) * n * ry, p.getZ(i) * n * rz);
  }
  g.computeVertexNormals();
  k.add('stone', g, color, x, y, z);
}

/** A natural bridge from wall to wall, `under` metres of air beneath it. */
export function makeRockArch(half: number, under: number, dark: boolean | number[] = false): THREE.Group {
  const k = new Things(), n = 11, tones = Array.isArray(dark) ? dark : dark ? BASALT : SANDSTONE;
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * 2 - 1, x = u * (half + 14), y = under + 7 - u * u * 5;
    boulder(k, x, y, Math.sin(i * 2.1) * 2, 8, 5.5 + Math.abs(u) * 4, 8 + (i % 3), pick(tones, i), i);
    if (Math.abs(u) > 0.86) boulder(k, x, y * 0.5, 0, 7, y * 0.6, 9, tones[0], i + 4);
  }
  k.note(0, under + 7, 0, half + 14, 5.4, 6);
  return k.done(true);
}

/** A tower of rock in the middle of the way. */
export function makeSpire(h: number, r: number, seed: number, dark: boolean | number[] = false): THREE.Group {
  const k = new Things(), n = Math.ceil(h / 9), tones = Array.isArray(dark) ? dark : dark ? BASALT : SANDSTONE;
  for (let i = 0; i < n; i++) {
    const q = r * (1.15 - (i / n) * 0.4 + (i === n - 1 ? 0.35 : 0) + Math.sin(i * 2 + seed) * 0.12);
    boulder(k, Math.sin(i + seed) * 0.7, (i + 0.5) * (h / n), Math.cos(i * 1.7 + seed) * 0.7, q, (h / n) * 0.72, q, pick(tones, i + seed), i + seed);
  }
  boulder(k, r * 1.3, 1, r * 0.6, r * 0.6, 2, r * 0.6, tones[0], seed + 9);
  k.note(0, h / 2, 0, r * 0.86, h / 2, r * 0.8);
  return k.done(true);
}

/** An old rope bridge: under it or over it. */
export function makeRopeBridge(half: number, y: number): THREE.Group {
  const k = new Things(), n = Math.round(half * 0.7), sag = (u: number): number => y - (1 - u * u) * 4;
  for (let i = -n; i <= n; i++) {
    const u = i / n, x = u * (half + 8);
    k.box('planks', 1, 0.35, 5, i % 5 ? 0x8a6a45 : 0x6f5436, x, sag(u), 0, 0, u * 0.12);
    if (i % 3 === 0) for (const z of [-2.5, 2.5]) k.box('plain', 0.2, 3.4, 0.2, 0xc9ad7c, x, sag(u), z);
  }
  for (const z of [-2.5, 2.5]) for (let i = -12; i < 12; i++) {
    const a = i / 12, b = (i + 1) / 12, l = Math.hypot((half + 8) / 12, sag(b) - sag(a));
    k.box('plain', l, 0.25, 0.25, 0xc9ad7c, ((a + b) / 2) * (half + 8), (sag(a) + sag(b)) / 2 + 3.3, z, 0, Math.atan2(sag(b) - sag(a), (half + 8) / 12));
  }
  k.note(0, y - 2.2, 0, half + 8, 2, 2.4);
  return k.done(true);
}

/** Something that grows at the foot of the walls. */
/** Three sizes of cactus, each built once. */
export const makeCactus = (seed: number): THREE.Group => pooled(`cactus${seed % 3}`, 1, () => growCactus(7 + (seed % 3) * 2));
function growCactus(h: number): THREE.Group {
  const k = new Kit(), c = 0x55733f;
  k.cyl('plain', 1, 0.9, h, c, 0, h / 2, 0, 'y', 10).ball('plain', 0.9, 0.9, 0.9, c, 0, h, 0, 10);
  for (const s of [-1, 1]) {
    const y = h * (0.4 + 0.12 * s);
    k.cyl('plain', 0.6, 0.6, 2.4, c, s * 1.6, y, 0, 'x', 8).cyl('plain', 0.6, 0.55, 3.2, c, s * 2.8, y + 1.4, 0, 'y', 8).ball('plain', 0.6, 0.6, 0.6, c, s * 2.8, y, 0, 8).ball('plain', 0.55, 0.55, 0.55, c, s * 2.8, y + 3, 0, 8);
  }
  return k.build();
}

// ---------------------------------------------------------------- the hurricane

/** The wall of cloud round the eye, seen from inside or out. `userData.show(opacity, light)` sets how it looks. */
export function makeEyewall(): THREE.Mesh {
  const uniforms = { uNoise: world.uNoise, uTime: world.uTime, a: { value: 0 }, light: { value: 0 }, haze: { value: new THREE.Color() } };
  const mat = new THREE.ShaderMaterial({
    uniforms, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false,
    vertexShader: 'varying vec2 vUv2; void main(){ vUv2 = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vUv2; uniform sampler2D uNoise; uniform float uTime, a, light; uniform vec3 haze;
      void main(){
        float h = vUv2.y, u = vUv2.x * 9.0 + uTime * 0.016;
        // Towers of cloud, leaning the way they turn, with ledges running round them.
        float big = texture2D(uNoise, vec2(u * 0.5 + h * 0.12, h * 0.16)).r;
        float mid = texture2D(uNoise, vec2(u * 1.6 + h * 0.5, h * 0.55)).b;
        float fine = texture2D(uNoise, vec2(u * 4.0 + h * 1.2, h * 1.5)).g;
        float n = big * 0.55 + mid * 0.33 + fine * 0.12;
        vec3 dark = mix(vec3(0.13, 0.16, 0.19), vec3(0.34, 0.39, 0.43), n * 1.3);
        vec3 lit = mix(vec3(0.4, 0.47, 0.55), vec3(1.0, 0.98, 0.94), smoothstep(0.25, 0.75, n * 0.75 + h * 0.4));
        // The sun catches one side of the bowl.
        lit *= 0.8 + 0.28 * sin(vUv2.x * 6.2832 + 1.0);
        vec3 c = mix(dark, lit, light);
        c *= 0.88 + 0.12 * smoothstep(0.2, 0.8, fract(h * 5.0 + big * 1.6));
        c = mix(haze, c, smoothstep(0.06, 0.34, h));
        float edge = 1.0 - smoothstep(0.8, 0.9, h + (n - 0.5) * 0.7);
        gl_FragColor = vec4(c, a * edge);
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(600, 470, 170, 72, 1, true), mat);
  m.position.y = 74;
  m.renderOrder = -50;
  m.frustumCulled = false;
  m.userData.show = (opacity: number, light: number, haze: number): void => {
    uniforms.haze.value.setHex(haze);
    uniforms.a.value = opacity;
    uniforms.light.value = light;
    m.visible = opacity > 0.01;
  };
  m.userData.show(0, 0, 0);
  return m;
}

/** Rain driven sideways, all round the aircraft. `userData.blow(dt, how much)`. */
export function makeSquall(): THREE.LineSegments {
  const n = 420, p = new Float32Array(n * 6), m = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xc3d3db, transparent: true, opacity: 0.4, depthWrite: false, fog: false }));
  const drops = Array.from({ length: n }, () => [Math.random() * 180 - 90, Math.random() * 74, Math.random() * 210 - 160]);
  m.geometry.setAttribute('position', new THREE.BufferAttribute(p, 3));
  m.frustumCulled = false;
  m.userData.blow = (dt: number, much: number): void => {
    m.visible = much > 0.02;
    (m.material as THREE.LineBasicMaterial).opacity = 0.42 * much;
    drops.forEach((d, i) => {
      d[0] += 44 * dt; d[1] -= 62 * dt; d[2] += 120 * dt;
      if (d[0] > 90) d[0] -= 180;
      if (d[1] < 0) d[1] += 74;
      if (d[2] > 50) d[2] -= 210;
      p.set([d[0], d[1], d[2], d[0] - 1.8, d[1] + 2.5, d[2] - 4.6], i * 6);
    });
    m.geometry.getAttribute('position').needsUpdate = true;
  };
  return m;
}

/** A waterspout: it turns, leans and wanders. */
export function makeWaterspout(color = 0xa9b8c0, shade = 0x3d4b54): THREE.Group {
  const g = new THREE.Group(), rings: THREE.Mesh[] = [], mat = new THREE.MeshLambertMaterial({ color, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide, emissive: shade });
  const n = 40, H = 1.9, r = (y: number): number => 2.6 + (y / 74) ** 2.2 * 17;
  for (let i = 0; i < n; i++) {
    const y = i * H, m = new THREE.Mesh(new THREE.CylinderGeometry(r(y + H), r(y), H, 20, 1, true), mat);
    m.position.y = y + H / 2;
    rings.push(m);
    g.add(m);
  }
  const spray = new THREE.Mesh(new THREE.CylinderGeometry(9, 5, 3.4, 22, 1, true), new THREE.MeshLambertMaterial({ color: 0xe8f1f4, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide, emissive: 0x55636b }));
  spray.position.y = 1.7;
  g.add(spray);
  let t = 0;
  const lean = (y: number): number => Math.sin(t * 1.1 + y * 0.05) * (y / 74) * 9 + Math.sin(t * 2.7 + y * 0.12) * 0.9;
  g.userData.tick = (dt: number): void => {
    t += dt;
    for (const m of rings) {
      m.position.x = lean(m.position.y);
      m.scale.x = 1 + Math.sin(t * 7 + m.position.y) * 0.1;
      m.rotation.y -= 6 * dt;
    }
    spray.rotation.y += 5 * dt;
    spray.scale.setScalar(1 + Math.sin(t * 9) * 0.12);
  };
  g.userData.lean = lean;
  g.userData.wide = r;
  return g;
}

/** A buoy with orange smoke, where the forecasters want an instrument. `userData.paint` colours the ring round it. */
export function makeBuoy(): THREE.Group {
  const k = new Kit(), g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
  k.cyl('plain', 2.6, 2.6, 1.8, GOLD, 0, 0.8, 0, 'y', 20).cyl('metal', 0.9, 0.3, 6, STEEL, 0, 4.6, 0, 'y', 8).box('plain', 2.4, 1.6, 0.3, RED, 0, 5.2, 0).ball('lit', 0.7, 0.7, 0.7, 0xffffff, 0, 8, 0);
  const float = k.build();
  g.add(float);
  for (const [a, b] of [[8.6, 10.2], [4.6, 5.4]]) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(a, b, 44), mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.35;
    g.add(ring);
  }
  let t = 0;
  g.userData.paint = [mat];
  g.userData.tick = (dt: number): void => {
    t += dt;
    float.rotation.set(Math.sin(t * 1.3) * 0.14, 0, Math.cos(t * 1.7) * 0.14);
  };
  return g;
}

/** The instrument itself: a tube under a square parachute. */
export function makeSonde(): THREE.Group {
  const k = new Kit();
  k.cyl('plain', 0.35, 0.35, 2.4, WHITE, 0, 0, 0, 'y', 12).cyl('plain', 0.37, 0.37, 0.4, RED, 0, -0.7, 0, 'y', 12).box('plain', 2.6, 0.2, 2.6, 0xff7a1a, 0, 4, 0);
  for (const x of [-1.2, 1.2]) for (const z of [-1.2, 1.2]) k.box('plain', 0.06, 2.9, 0.06, CREAM, x * 0.55, 1.2, z * 0.55);
  return k.build();
}

// ---------------------------------------------------------------- the volcano

/** Heat rising: a column of streaks. Anything that flies into it goes up. */
export function makeThermal(r: number, color = 0xffa24a): THREE.Group {
  const g = new THREE.Group(), mat = glow(color, 0.34), bits: THREE.Mesh[] = [], geo = new THREE.PlaneGeometry(0.5, 7);
  geo.userData.shared = false;
  for (let i = 0; i < 26; i++) {
    const m = new THREE.Mesh(geo, mat), a = i * 2.4, q = r * Math.sqrt((i + 0.5) / 26);
    m.position.set(Math.cos(a) * q, (i * 13) % 46, Math.sin(a) * q);
    bits.push(m);
    g.add(m);
  }
  const mark = new THREE.Mesh(new THREE.RingGeometry(r * 0.86, r, 40), glow(color, 0.55));
  mark.rotation.x = -Math.PI / 2;
  mark.position.y = 0.8;
  g.add(mark);
  g.userData.tick = (dt: number): void => {
    for (const m of bits) if ((m.position.y += 34 * dt) > 48) m.position.y -= 48;
  };
  return g;
}

/** The mouth of a fountain of lava. The lava itself is thrown up by the level. */
export function makeVent(): THREE.Group {
  const k = new Things();
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    boulder(k, Math.cos(a) * 6, 1.6, Math.sin(a) * 6, 3, 3.4 + (i % 3), 3, 0x2b2526, i);
  }
  const g = k.done(), pool = lavaDisc(5.4), jet = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 3, 40, 16), lavaMat());
  pool.position.y = 2.6;
  jet.position.y = 20;
  jet.visible = false;
  g.userData.jet = jet;
  g.add(pool, jet);
  return g;
}

/** A round pool of lava. */
export function lavaDisc(r: number): THREE.Mesh {
  const geo = new THREE.CircleGeometry(r, 40), p = geo.getAttribute('position');
  geo.rotateX(-Math.PI / 2);
  geo.setAttribute('aShore', new THREE.Float32BufferAttribute(Array.from({ length: p.count }, (_, i) => (i ? 1 : 0)), 1));
  return new THREE.Mesh(geo, lavaMat());
}

let rockGeo: THREE.BufferGeometry | null = null;
let rockMat: THREE.MeshLambertMaterial | null = null;
/** A glowing rock, thrown out of the mountain. */
export function makeLavaBomb(size: number): THREE.Group {
  if (!rockGeo) {
    const k = new Kit();
    boulder(k, 0, 0, 0, 1, 1, 1, 0xffffff, 3);
    rockGeo = (k.build().children[0] as THREE.Mesh).geometry;
    rockGeo.userData.shared = true;
    rockMat = new THREE.MeshLambertMaterial({ color: 0x3a2622, emissive: 0xff4a12, emissiveIntensity: 0.75 });
    rockMat.userData.shared = true;
  }
  const g = new THREE.Group(), m = new THREE.Mesh(rockGeo, rockMat!);
  m.scale.setScalar(size);
  g.add(m);
  return g;
}

/** Where a rock is going to come down. */
export function makeWarning(r: number): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.RingGeometry(r * 0.7, r, 30), new THREE.MeshBasicMaterial({ color: 0xffd05a, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2;
  return m;
}

/**
 * What lives in the volcano: a giant of black rock, up to its waist in the lava. Its arms are named, so that
 * they can be moved; the fires on its fists and shoulders and the one in its crown have to be put out first.
 */
export function makeColossus(): THREE.Group {
  const g = new THREE.Group(), k = new Kit(), ROCK = 0x3a3230, ROCK2 = 0x54443d, hot = new THREE.MeshBasicMaterial({ color: 0xff6a1c }), core = new THREE.MeshBasicMaterial({ color: 0xffb03a });
  const seam = (x: number, y: number, z: number, w: number, h: number, turn: number): void => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 1.4), hot);
    m.position.set(x, y, z);
    m.rotation.z = turn;
    g.add(m);
  };
  // Hips in the lava, a waist, and a chest as wide as a house.
  boulder(k, 0, -20, 0, 19, 13, 14, ROCK, 1);
  boulder(k, 0, -10, 0, 14, 10, 11, ROCK2, 2);
  boulder(k, 0, 3, 0, 22, 13, 14, ROCK, 3);
  for (const s of [-1, 1]) {
    boulder(k, s * 10, 4, 9, 10, 8, 6, ROCK2, 4 + s);
    boulder(k, s * 22, 10, 0, 11, 9.5, 10, ROCK, 7 + s);
    for (let i = 0; i < 3; i++) k.add('stone', new THREE.ConeGeometry(2.8 - i * 0.5, 11 - i * 2, 6), ROCK2, s * (17 + i * 6), 20 - i * 2, -3, 0, 0, -s * (0.2 + i * 0.25));
    seam(s * 11, 1, 15, 1, 11, s * 0.7);
    seam(s * 5, -11, 11.4, 0.9, 9, s * -0.5);
  }
  // Its head, sunk between the shoulders, with a crown of horns.
  boulder(k, 0, 20, 5, 8.5, 8.5, 8, ROCK2, 11);
  boulder(k, 0, 15.5, 9, 6.6, 3.8, 5.4, ROCK, 12);
  boulder(k, 0, 24.5, 9.4, 8, 2.2, 4, ROCK, 13);
  for (const s of [-1, 1]) {
    k.add('stone', new THREE.ConeGeometry(2.4, 15, 7), ROCK, s * 8.4, 29, 2, 0, 0, -s * 0.6);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(1.7, 14, 10), core);
    eye.position.set(s * 3.6, 21.4, 12.3);
    eye.scale.set(1.3, 0.65, 0.7);
    g.add(eye);
  }
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(8, 1.5, 1.4), hot);
  jaw.position.set(0, 16.6, 13.9);
  g.add(jaw, k.build());
  const heart = new THREE.Mesh(new THREE.IcosahedronGeometry(5.2, 2), core);
  heart.name = 'core';
  heart.position.set(0, 3.5, 13.5);
  g.add(heart);
  for (const s of [-1, 1]) {
    const arm = new THREE.Group(), a = new Kit();
    boulder(a, s * 5, -7, 2, 6.4, 10, 6.4, ROCK, 20 + s);
    boulder(a, s * 9, -14, 9, 6, 6, 8, ROCK2, 23 + s);
    boulder(a, s * 9, -9, 19, 7.4, 7.4, 7.4, ROCK, 26 + s);
    for (let i = 0; i < 3; i++) boulder(a, s * 9 + (i - 1) * 4.6, -6.6, 24, 2.4, 3.6, 3, ROCK2, 30 + i);
    arm.add(a.build());
    const crack = new THREE.Mesh(new THREE.BoxGeometry(1, 9, 1.2), hot);
    crack.position.set(s * 5, -7, 8.6);
    arm.add(crack);
    arm.name = s < 0 ? 'left' : 'right';
    arm.position.set(s * 24, 9, 2);
    g.add(arm);
  }
  g.userData.hot = [hot, core];
  return g;
}

/** One of its fires: a burning bowl of rock. */
export function makeFlareVent(size: number): THREE.Group {
  const k = new Kit();
  for (let i = 0; i < 6; i++) boulder(k, Math.cos(i * 1.047) * 1.5, -0.4, Math.sin(i * 1.047) * 1.5, 0.8, 1, 0.8, 0x4a3b35, i);
  const g = k.build(), ball = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35, 1), new THREE.MeshBasicMaterial({ color: 0xffa02c }));
  ball.position.y = 0.3;
  const glowBall = new THREE.Mesh(new THREE.SphereGeometry(2.3, 12, 9), new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0, depthWrite: false }));
  g.add(ball, glowBall);
  g.userData.glow = glowBall;
  g.scale.setScalar(size);
  return g;
}

// ---------------------------------------------------------------- the Andes

/** A bonfire with somebody beside it, on top of a cairn. */
export function makeBonfire(): THREE.Group {
  const k = new Kit(), g = new THREE.Group(), flames: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) boulder(k, Math.cos(i * 0.9) * 3.4, 0.4, Math.sin(i * 0.9) * 3.4, 1.3, 1, 1.3, 0x5b5552, i);
  for (let i = 0; i < 6; i++) k.cyl('planks', 0.45, 0.35, 6, 0x5a3c22, Math.cos(i * 1.05) * 1.1, 2.2, Math.sin(i * 1.05) * 1.1, 'y', 6);
  for (const [x, z, c] of [[6.4, 1.6, 0x9c3a2c], [-6, 2.6, 0x35566e]]) k.cyl('plain', 1.1, 0.5, 3.2, c, x, 1.6, z, 'y', 10).ball('plain', 0.55, 0.6, 0.55, 0xb98a63, x, 3.8, z, 10).cyl('plain', 1.1, 0.7, 0.35, 0x4a3524, x, 4.25, z, 'y', 14);
  g.add(k.build());
  const tones = [glow(0xff6a1c), glow(0xffa42e), glow(0xffe08a)];
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(1.7 - (i % 3) * 0.4, 6.4 - (i % 3) * 1.2, 7), tones[i % 3]);
    m.position.set(Math.cos(i * 2.2) * 1.3, 3.4, Math.sin(i * 2.2) * 1.3);
    flames.push(m);
    g.add(m);
  }
  const halo = new THREE.Mesh(new THREE.CircleGeometry(17, 36), new THREE.MeshBasicMaterial({ map: glowTexture(), color: 0xff8a2c, transparent: true, opacity: 0.75, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
  halo.position.y = 5;
  g.add(halo);
  let t = Math.random() * 9;
  g.userData.tick = (dt: number): void => {
    t += dt * 11;
    flames.forEach((m, i) => m.scale.set(1, 0.8 + 0.35 * Math.sin(t + i * 1.9), 1));
    halo.scale.setScalar(1 + 0.08 * Math.sin(t * 0.7));
  };
  g.userData.halo = halo;
  return g;
}
let glowTex: THREE.Texture | null = null;
export function glowTexture(): THREE.Texture {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas'), x = c.getContext('2d')!, r = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  c.width = c.height = 128;
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.25, 'rgba(255,255,255,.42)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = r;
  x.fillRect(0, 0, 128, 128);
  return (glowTex = new THREE.CanvasTexture(c));
}

/** A few lit huts in the valley. */
export function makeHuts(seed: number): THREE.Group {
  const k = new Kit();
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 10 + ((seed * 7 + i * 3) % 5), z = ((seed + i * 5) % 7) * 3 - 9;
    k.box('stone', 7, 3.6, 5.4, 0x8a8078, x, 0, z).gable('planks', 7, 5.4, 2.2, 0x5e4a38, x, 3.6, z).box('lit', 1.4, 1.3, 0.2, 0xffffff, x - 1.6, 1.4, z + 2.8).box('lit', 1.4, 1.3, 0.2, 0xffffff, x + 1.6, 1.4, z + 2.8);
  }
  return k.build();
}

/** The field on the far side of the mountains, lit with flare pots. */
export function makeFlarepath(): THREE.Group {
  const g = new THREE.Group(), k = new Kit(), lamp = glow(0xffc35a), end = glow(0x6fe07a);
  k.box('plain', 34, 0.3, 200, 0x4f5a3c, 0, 0, 0).box('metal', 34, 10, 22, 0x8d979b, -52, 0, -40).box('lit', 0.3, 7, 14, 0xffffff, -34.9, 0, -40);
  g.add(k.build());
  for (let i = 0; i < 12; i++) for (const s of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), i ? lamp : end);
    m.position.set(s * 18, 1, 96 - i * 17);
    g.add(m);
  }
  return g;
}
