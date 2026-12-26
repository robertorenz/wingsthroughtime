import * as THREE from 'three';
import { makeDropZone } from '../jobs';
import { Kit, pooled } from './kit';

/** What stands along the peaceful flights: rings and poles to fly by, places that are waiting for a crate, and fires to put out. */

export const RED = 0xc93a2e, BLUE = 0x2c6db3, GOLD = 0xf2b544, STEEL = 0x7fb2d3, GREEN = 0x5fe05a, CANVAS = 0xff7a1a;

const glow = (color: number, opacity = 1): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity === 1, side: THREE.DoubleSide });
const solid = (color: number, light = 0.35): THREE.MeshLambertMaterial => new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: light });

/** Something painted flat on the ground, or on a roof. */
function painted(geo: THREE.BufferGeometry, mat: THREE.Material, y: number, x = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y, z);
  return m;
}
const paint = (color: number, opacity = 1): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });

/** A ring standing on edge in the sky, on a thin line down to the ground that shows where it is. `userData.paint` is its colour. */
export function makeSkyRing(r: number, y: number): THREE.Group {
  const g = new THREE.Group(), mat = glow(STEEL), faint = glow(STEEL, 0.3);
  const hoop = new THREE.Mesh(new THREE.TorusGeometry(r + 0.5, 0.5, 10, 56), mat), thin = new THREE.Mesh(new THREE.TorusGeometry(r + 2, 0.13, 6, 56), mat);
  hoop.position.y = thin.position.y = y;
  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, Math.max(0.5, y - r - 2), 6), faint);
  stalk.position.y = (y - r - 2) / 2;
  g.add(hoop, thin, stalk, painted(new THREE.RingGeometry(r * 0.72, r * 0.86, 40), faint, 0.25));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4, lamp = new THREE.Mesh(new THREE.OctahedronGeometry(0.95), mat);
    lamp.position.set(Math.cos(a) * (r + 2), y + Math.sin(a) * (r + 2), 0);
    g.add(lamp);
  }
  g.userData.paint = [mat, faint];
  return g;
}

export const POLE_H = 44, GATE = 32;

/**
 * Giant pole with an arrow on it: pass a red one on its left (`side` −1), a blue one on its right (1).
 * A low flag marks how far out still counts, and the strip between the two turns green when the line is good.
 */
export function makePole(side: -1 | 1): THREE.Group {
  const g = new THREE.Group(), mast = new THREE.Group(), color = side < 0 ? RED : BLUE, mat = solid(color), white = solid(0xf4f1e8, 0.3);
  const n = 11, h = POLE_H / n, wide = (y: number) => 1.9 - (y / POLE_H) * 0.9;
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(wide((i + 1) * h), wide(i * h), h, 18), i % 3 === 2 ? white : mat);
    m.position.y = (i + 0.5) * h;
    mast.add(m);
  }
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1.9, 18, 12), mat);
  ball.position.y = POLE_H + 1.2;
  mast.add(ball);
  const arrow = new THREE.Shape([[0, -1.5], [6, -1.5], [6, -3.6], [11, 0], [6, 3.6], [6, 1.5], [0, 1.5]].map(([x, y]) => new THREE.Vector2(side * x, y)));
  const rim = new THREE.Shape([[-0.7, -2.2], [5.3, -2.2], [5.3, -5], [12.3, 0], [5.3, 5], [5.3, 2.2], [-0.7, 2.2]].map(([x, y]) => new THREE.Vector2(side * x, y)));
  for (const y of [13, 29]) {
    const a = new THREE.Mesh(new THREE.ShapeGeometry(arrow), glow(color)), b = new THREE.Mesh(new THREE.ShapeGeometry(rim), glow(0xf4f1e8));
    a.position.set(side * 1.2, y, 2.15);
    b.position.set(side * 1.2, y, 2.05);
    mast.add(b, a);
  }
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 12, 10), white), flag = new THREE.Mesh(new THREE.PlaneGeometry(5, 3), glow(color));
  post.position.set(side * GATE, 6, 0);
  flag.position.set(side * (GATE - 2.7), 10.3, 0);
  const strip = paint(color, 0.55);
  g.add(mast, post, flag, painted(new THREE.PlaneGeometry(GATE - 3, 3.4), strip, 0.25, (side * GATE) / 2));
  for (let i = 0; i < 3; i++) {
    const v = new THREE.Shape([[0, -2.6], [2.4, 0], [0, 2.6], [1.5, 2.6], [3.9, 0], [1.5, -2.6]].map(([x, y]) => new THREE.Vector2(side * x, y)));
    g.add(painted(new THREE.ShapeGeometry(v), strip, 0.27, side * (6 + i * 7), 6));
  }
  g.userData.mast = mast;
  g.userData.paint = [strip];
  return g;
}

export const BLOCK = 33;

/** One row of city blocks: streets, pavements, parked cars and a few trees, without the houses. */
export const makeBlocks = (): THREE.Group => pooled('city blocks', 5, () => {
  const k = new Kit(), cars = [0xb0423a, 0xe9e4d8, 0x2f4a5c, 0x8a9299, 0x3f6a94, 0xd9b04a], half = 5.5 * BLOCK;
  k.box('plain', half * 2, 0.12, BLOCK, 0x4b5257, 0, 0, 0);
  for (let i = -5; i <= 5; i++) {
    const x = i * BLOCK, green = Math.random() < 0.16;
    k.box('plain', BLOCK - 9, 0.16, BLOCK - 9, 0xa9aeae, x, 0.1, 0).box('plain', BLOCK - 11, 0.06, BLOCK - 11, green ? 0x5f8a45 : 0xbcc0be, x, 0.24, 0);
    for (let q = 0; q < 4; q++) k.box('plain', 0.3, 0.05, 3, 0xe6e4da, x + BLOCK / 2, 0.11, (q - 1.5) * 8).box('plain', 3, 0.05, 0.3, 0xe6e4da, x + (q - 1.5) * 6, 0.11, BLOCK / 2 - 0.2);
    for (let q = 0; q < 2; q++) if (Math.random() < 0.6) {
      const c = cars[Math.floor(Math.random() * cars.length)], cx = x + BLOCK / 2 + (q ? 2.2 : -2.2), cz = (Math.random() - 0.5) * 20;
      k.box('plain', 1.8, 0.75, 4.2, c, cx, 0.35, cz).box('plain', 1.6, 0.6, 2.1, 0x27343d, cx, 1.1, cz + 0.2).box('plain', 1.5, 0.1, 1.9, c, cx, 1.7, cz + 0.2);
    }
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) if (Math.random() < (green ? 1 : 0.35)) {
      const tx = x + a * 10, tz = b * 10;
      k.cyl('plain', 0.25, 0.2, 2.4, 0x6b5238, tx, 1.3, tz, 'y', 6).ball('plain', 1.9, 2.1, 1.9, 0x4c7a3a, tx, 3.7, tz, 8);
    }
  }
  const g = new THREE.Group().add(k.build());
  g.userData.clear = [half, BLOCK / 2 + 1];
  return g;
});

/** The canvas ring and cross again, for places that have no field to lay it on. */
function target(g: THREE.Group, y: number, r = 6.2): void {
  const mat = paint(CANVAS), k = r / 6.2;
  g.add(painted(new THREE.RingGeometry(r * 0.8, r, 40), mat, y));
  for (const a of [Math.PI / 4, -Math.PI / 4]) {
    const bar = painted(new THREE.PlaneGeometry(7.6 * k, 1.5 * k), mat, y);
    bar.rotation.z = a;
    g.add(bar);
  }
  g.userData.paint = [mat];
  g.userData.top = y;
}

export const makeField = (): THREE.Group => {
  const g = makeDropZone();
  g.userData.paint = [g.userData.paint as THREE.Material];
  g.userData.top = 0;
  return g;
};

/** Hospital with a flat roof, the canvas laid out on top. */
export function makeRoof(): THREE.Group {
  const k = new Kit(), h = 9 + Math.floor(Math.random() * 3) * 2, w = 16;
  k.box('plaster', w + 7, 0.4, w + 7, 0xc4c6c4).box('plaster', w, h, w, 0xe9e4d8, 0, 0.2, 0).box('plain', w + 0.7, 0.5, w + 0.7, 0x9aa7ae, 0, h - 0.1, 0).box('plain', w - 0.6, 0.12, w - 0.6, 0x5a646b, 0, h + 0.4, 0);
  for (let y = 1.7; y < h - 1; y += 2) k.box('lit', w + 0.1, 0.9, w - 2, 0xffffff, 0, y, 0).box('lit', w - 2, 0.9, w + 0.1, 0xffffff, 0, y, 0);
  for (let i = 0; i <= 6; i++) for (const s of [-1, 1]) k.box('plain', 0.4, h, 0.3, 0xd3cdbf, (i / 6 - 0.5) * w, 0.2, (s * w) / 2).box('plain', 0.3, h, 0.4, 0xd3cdbf, (s * w) / 2, 0.2, (i / 6 - 0.5) * w);
  k.box('plain', 5, 2.4, 0.3, 0xf4f1e8, 0, h - 3.2, w / 2 + 0.25).box('plain', 1.7, 0.55, 0.12, RED, 0, h - 2.3, w / 2 + 0.45).box('plain', 0.55, 1.7, 0.12, RED, 0, h - 2.88, w / 2 + 0.45);
  for (const [x, z, c] of [[7, 5, 0x3f6a94], [6.4, 6.6, 0xb0423a]]) k.box('plain', 0.5, 1.3, 0.4, c, x, h + 0.5, z).ball('plain', 0.25, 0.28, 0.25, 0xd9a982, x, h + 2.1, z, 8);
  const g = new THREE.Group().add(k.build());
  target(g, h + 0.62);
  g.userData.size = [w / 2 + 1, h + 0.6];
  return g;
}

/** Coaster with an open hold deck, and its crew waiting on the hatch. */
export function makeCoaster(waiting = true): THREE.Group {
  const k = new Kit(), hull = [0x2f4a5c, 0x7a3128, 0x3f5a45][Math.floor(Math.random() * 3)], g = new THREE.Group();
  const line: [number, number][] = [[-6.2, 13], [6.2, 13], [6.8, 6], [6.8, -10], [4.6, -17], [0, -22], [-4.6, -17], [-6.8, -10], [-6.8, 6]];
  const flat = (y: number, t: number, s: number, c: number, surf: 'plain' | 'planks' = 'plain'): void => {
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(line.map(([x, z]) => new THREE.Vector2(x * s, -z * s))), { depth: t, bevelEnabled: false });
    k.add(surf, geo.rotateX(-Math.PI / 2), c, 0, y, 0);
  };
  flat(-0.6, 3, 1, hull); flat(2.4, 0.35, 1.02, 0xf0ebdf); flat(2.7, 0.1, 0.95, 0x9a7f5c, 'planks');
  k.box('plain', 10, 3.2, 5, 0xefe9da, 0, 2.7, 10).box('lit', 10.1, 0.8, 4, 0xffffff, 0, 4.3, 10).box('plain', 7, 2.4, 4, 0xefe9da, 0, 5.9, 10).box('lit', 7.1, 0.8, 3, 0xffffff, 0, 6.8, 10).box('plain', 8, 0.25, 5, hull, 0, 8.3, 10);
  k.cyl('plain', 1.1, 1, 3.4, hull, 0, 10, 11, 'y', 16).cyl('plain', 1.12, 1.12, 0.7, 0xf0ebdf, 0, 10.6, 11, 'y', 16).cyl('plain', 0.2, 0.12, 9, 0x8a7355, 0, 7, -14, 'y', 8);
  for (const [x, z, c] of [[5, 6, 0xe6d34a], [-5, 5.6, 0x3f6a94]]) k.box('plain', 0.5, 1.3, 0.4, c, x, 2.8, z).ball('plain', 0.25, 0.28, 0.25, 0xd9a982, x, 4.4, z, 8);
  // Bow towards whoever is coming, so that the bridge does not hide the cross.
  const ship = k.build();
  ship.rotation.y = Math.PI;
  g.add(ship);
  if (waiting) target(g, 2.95, 5.6);
  g.userData.size = [6.5, 4];
  return g;
}

/** Small sandy island with a hut, a few palms and a flagpole. */
export function makeIsland(): THREE.Group {
  const k = new Kit(), g = new THREE.Group();
  k.add('plain', new THREE.SphereGeometry(1, 28, 10).scale(21, 1.5, 16), 0xe2d0a0, 0, -0.55, 0).add('plain', new THREE.SphereGeometry(1, 24, 8).scale(13, 1.5, 9.5), 0x7f9a55, 0, -0.4, 0);
  k.box('planks', 4.4, 2.4, 3.6, 0xa98a5c, 12, 0.3, -5).gable('planks', 4.4, 3.6, 1.7, 0x7d6540, 12, 2.7, -5);
  k.cyl('plain', 0.1, 0.07, 8, 0xf0ebdf, -12, 4, 4, 'y', 6).box('plain', 2.6, 1.6, 0.08, RED, -10.7, 6.2, 4);
  for (const [x, z, h, lean] of [[-11, -5, 7, 0.16], [-13.5, -2, 6, -0.12], [9, 7, 6.5, 0.2], [14.5, 1.5, 7.5, -0.18]]) {
    for (let i = 0; i < 4; i++) k.cyl('plain', 0.34 - i * 0.05, 0.3 - i * 0.05, h / 4 + 0.1, 0x8d7450, x + lean * i * i * 0.8, (i + 0.5) * (h / 4), z, 'y', 8);
    const tx = x + lean * 9 * 0.8;
    for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; k.box('plain', 3.6, 0.12, 0.9, i % 2 ? 0x4f7d3c : 0x628f45, tx + Math.cos(a) * 1.6, h - 0.35, z - Math.sin(a) * 1.6, a, -0.38); }
  }
  for (const [x, z, c] of [[8.6, -1, 0xe6d34a], [-8.4, 1.6, 0x3f6a94], [8.9, 1.2, 0xb0423a]]) k.box('plain', 0.5, 1.3, 0.4, c, x, 1, z).ball('plain', 0.25, 0.28, 0.25, 0xd9a982, x, 2.6, z, 8);
  g.add(k.build());
  target(g, 1.35);
  return g;
}

/** A stand of pines on fire. `userData.flames` flicker; the ring on the ground shows where the water has to land. */
export function makeBlaze(): THREE.Group {
  const g = new THREE.Group(), k = new Kit(), flames: THREE.Mesh[] = [];
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4, d = 1.5 + Math.sqrt(i) * 2.2, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 4 + Math.random() * 4;
    k.cyl('plain', 0.32, 0.12, h, 0x2a2420, x, h / 2, z, 'y', 6);
    for (let q = 0; q < 3; q++) k.cyl('plain', 1.5 - q * 0.38, 0.1, 1.8, [0x33362a, 0x3d3226, 0x2d2a24][q], x, h * (0.45 + q * 0.2), z, 'y', 7);
    if (i % 2) continue;
    for (const [c, s] of [[0xff6a1f, 1], [0xffc04a, 0.58]]) {
      const f = new THREE.Mesh(new THREE.ConeGeometry(1.7 * s, 6.4 * s, 9).translate(0, 3.2 * s, 0), glow(c, 0.88));
      f.position.set(x, 0.4 + Math.random() * 2, z);
      flames.push(f);
      g.add(f);
    }
  }
  const ring = paint(CANVAS, 0.9);
  g.add(k.build(), painted(new THREE.CircleGeometry(9.5, 30), paint(0x1f1b18, 0.75), 0.18), painted(new THREE.RingGeometry(11, 12.6, 44), ring, 0.24));
  g.userData.flames = flames;
  g.userData.paint = [ring];
  g.userData.top = 0;
  return g;
}

/** A tankful of water let go at once. */
export function makeSplash(): THREE.Group {
  const g = new THREE.Group(), mat = glow(0xcfe8f5, 0.62);
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.7 + Math.random() * 0.9, 8, 6), mat);
    m.position.set((Math.random() - 0.5) * 3.4, Math.random() * 2.4, (Math.random() - 0.5) * 8);
    m.scale.y = 1.5;
    g.add(m);
  }
  return g;
}

/** Marks an aircraft's place in a formation. */
export function makeSlot(r: number): THREE.Group {
  const g = new THREE.Group(), mat = glow(GOLD, 0.8);
  g.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.16, 6, 44), mat));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2, t = new THREE.Mesh(new THREE.BoxGeometry(i % 2 ? 0.3 : 1.8, i % 2 ? 1.8 : 0.3, 0.3), mat);
    t.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
    g.add(t);
  }
  g.userData.paint = [mat];
  return g;
}
