import * as THREE from 'three';
import { Kit, pooled } from './kit';
import { waterMat } from './materials';
import { BLOCK } from './peace';
import { makeWake } from './carrier';

/** What stands on the battlefields: London in the blackout, the white cliffs, Midway, the steppe at Kursk, Korea and the Nile delta. */

type Build = () => THREE.Group;
const R = Math.random;
const pick = <T>(a: readonly T[]): T => a[Math.floor(R() * a.length)];
const STONE = 0xc9c2b0, LEAD = 0x7e8a90, SLATE = 0x4d565d, CONCRETE = 0xb4b2aa, STEEL = 0x3a3f43, RED = 0xb23a2e;
/** What can be flown into: half-width and height. */
const solid = (k: Kit, r: number, h: number): THREE.Group => {
  const g = k.build();
  g.userData.size = [r, h];
  return g;
};
const bar = (k: Kit, a: [number, number, number], b: [number, number, number], t: number, color: number): void => {
  const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p), g = new THREE.BoxGeometry(t, d.length(), t);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  k.add('plain', g, color, (p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2);
};
const LAKE = new THREE.PlaneGeometry(40, 18).rotateX(-Math.PI / 2);
LAKE.userData.shared = true;
const flameMat = [0xff6a1f, 0xffc04a].map((color) => {
  const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.88, depthWrite: false });
  m.userData.shared = true;
  return m;
});
/** Flames that whoever lays them out keeps flickering. */
function flames(g: THREE.Group, n: number, r: number, h: number, y = 0): THREE.Group {
  const list: THREE.Mesh[] = [];
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, d = r * Math.sqrt((i + 0.4) / n), s = 0.7 + R() * 0.6;
    for (const [j, f] of [[0, 1], [1, 0.58]]) {
      const m = new THREE.Mesh(new THREE.ConeGeometry(1.4 * s * f, h * s * f, 8).translate(0, (h * s * f) / 2, 0), flameMat[j]);
      m.position.set(Math.cos(a) * d, y, Math.sin(a) * d);
      list.push(m);
      g.add(m);
    }
  }
  g.userData.flames = list;
  g.userData.smokeFrom = y + h * 0.8;
  return g;
}

// ---------------------------------------------------------------- London

export { BLOCK };

/** One row of the city with the Thames down the middle, its streets dark. */
export const makeThamesRow: Build = () => pooled('thames', 4, () => {
  const k = new Kit(), half = 5.5 * BLOCK, bank = BLOCK / 2 - 1.5;
  for (const s of [-1, 1]) {
    k.box('plain', half - bank, 0.3, BLOCK, 0x4e5356, (s * (half + bank)) / 2, 0, 0).box('stone', 1.2, 1.1, BLOCK, STONE, s * bank, 0, 0);
    for (let q = 0; q < 3; q++) k.cyl('plain', 0.1, 0.08, 2.6, STEEL, s * (bank + 0.2), 2.1, (q - 1) * 11, 'y', 6).ball('plain', 0.26, 0.3, 0.26, 0x5d666b, s * (bank + 0.2), 3.5, (q - 1) * 11, 6);
    for (let i = 1; i <= 5; i++) {
      k.box('plain', BLOCK - 8, 0.12, BLOCK - 8, 0x8d8f88, s * i * BLOCK, 0.3, 0);
      if (R() < 0.6) k.box('plain', 1.9, 1, 4.4, pick([0x23282c, 0x39454d, 0x4a3a30]), s * (i * BLOCK - BLOCK / 2 + 2), 0.55, (R() - 0.5) * 18).box('plain', 1.7, 0.6, 2.2, 0x1d2327, s * (i * BLOCK - BLOCK / 2 + 2), 1.5, 0);
      if (R() < 0.22) k.box('plain', 2.3, 4, 7.6, 0xa52f26, s * (i * BLOCK - BLOCK / 2 - 2.2), 0.6, 2).box('glass', 2.36, 0.8, 6.8, 0xffffff, s * (i * BLOCK - BLOCK / 2 - 2.2), 1.6, 2).box('glass', 2.36, 0.8, 6.8, 0xffffff, s * (i * BLOCK - BLOCK / 2 - 2.2), 3.3, 2);
      for (const z of [-1, 1]) if (R() < 0.4) k.cyl('plain', 0.25, 0.2, 2.6, 0x5d4a36, s * i * BLOCK - s * 11, 1.6, z * 9, 'y', 6).ball('plain', 2, 2.2, 2, 0x4b6b3a, s * i * BLOCK - s * 11, 4.4, z * 9, 8);
    }
  }
  const g = k.build(), n = 8, pos: number[] = [], nor: number[] = [], shore: number[] = [], col: number[] = [], idx: number[] = [];
  for (let j = 0; j <= 2; j++) for (let i = 0; i <= n; i++) {
    pos.push((i / n - 0.5) * 2 * bank, 0.12, (j / 2 - 0.5) * BLOCK);
    nor.push(0, 1, 0);
    shore.push(i === 0 || i === n ? 0.8 : 0);
    col.push(1, 1, 1);
    if (i < n && j < 2) { const q = j * (n + 1) + i; idx.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('aShore', new THREE.Float32BufferAttribute(shore, 1));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.userData.shared = true;
  g.add(new THREE.Mesh(geo, waterMat()));
  g.userData.clear = [half, BLOCK / 2 + 1];
  return g;
});

/** Two rows of brick terraces back to back, a chimney stack on every party wall. */
export const makeTerraces: Build = () => pooled('terraces', 5, () => {
  const k = new Kit(), brick = pick([0x8f5f4a, 0x9c8258, 0x7f5546, 0xa08a66]), L = 22, h = 6.2, roof = pick([SLATE, 0x5a4a44]);
  for (const s of [-1, 1]) {
    const x = s * 7;
    k.box('brick', 7, h, L, brick, x, 0, 0).gableWall('brick', 7, L, 2.4, brick, x, h, 0).gable('tiles', 7, L, 2.4, roof, x, h, 0, 'z', 0.3);
    for (let i = 0; i <= 5; i++) {
      const z = (i / 5 - 0.5) * L;
      k.box('brick', 1.7, 1.9, 0.8, brick, x, h + 1.9, z);
      for (const c of [-0.45, 0, 0.45]) k.cyl('plain', 0.15, 0.12, 0.6, 0xb5673f, x + c, h + 4.1, z, 'y', 6);
      if (i < 5) {
        const m = z + L / 10;
        for (const y of [0.9, 3.7]) k.box('plain', 0.08, 1.7, 1.3, 0xe4dfd0, x + s * 3.52, y - 0.1, m - 0.6).box('glass', 0.1, 1.5, 1.1, 0xffffff, x + s * 3.55, y, m - 0.6);
        k.box('planks', 0.1, 2.1, 0.95, pick([0x2f4a3b, 0x7a2f28, 0x27343f]), x + s * 3.55, 0, m + 1.1).box('glass', 0.1, 1.5, 1, 0xffffff, x + s * 3.55, 3.7, m + 1.1);
      }
    }
  }
  k.slab('metal', [[-1.4, 0], [-1.3, 0.9], [0, 1.4], [1.3, 0.9], [1.4, 0]], 2.4, 0x77806f, 0, 0, 3); // an Anderson shelter in the yard
  return solid(k, 11, h + 3.4);
});

/** Portland stone, five storeys, sandbags at the door. */
export const makeOffices: Build = () => pooled('offices', 4, () => {
  const k = new Kit(), w = 17 + R() * 4, d = 16 + R() * 4, n = 4 + Math.floor(R() * 3), h = n * 2.8, c = pick([STONE, 0xb8b0a0, 0xa78a74]);
  k.box('stone', w, h, d, c).box('stone', w + 0.9, 0.7, d + 0.9, 0xd4cdbc, 0, h - 0.9, 0).box('plain', w - 2, 1.6, d - 2, SLATE, 0, h, 0);
  for (let f = 0; f < n; f++) for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) {
    k.box('glass', 1.1, 1.6, 0.1, 0xffffff, (i / 7) * (w - 1), f * 2.8 + 0.8, s * (d / 2 + 0.03)).box('glass', 0.1, 1.6, 1.1, 0xffffff, s * (w / 2 + 0.03), f * 2.8 + 0.8, (i / 7) * (d - 1));
  }
  for (let i = 0; i < 6; i++) k.ball('plain', 0.8, 0.35, 0.5, 0xa8976d, -2.5 + i, 0.4 + (i % 2) * 0.5, d / 2 + 0.8, 6);
  return solid(k, w / 2 + 1, h + 1.6);
});

/** Dockside warehouse with a crane at the water. */
export const makeDock: Build = () => pooled('dock', 3, () => {
  const k = new Kit(), brick = pick([0x7f5546, 0x8a6a50]);
  for (const x of [-6, 6]) k.box('brick', 11, 9, 23, brick, x, 0, 0).gableWall('brick', 11, 23, 3, brick, x, 9, 0).gable('tiles', 11, 23, 3, SLATE, x, 9, 0, 'z', 0.2);
  for (const y of [1, 4, 7]) for (const z of [-8, -4, 0, 4, 8]) for (const s of [-1, 1]) k.box('plain', 0.1, 1.4, 1.2, 0x2b2f31, s * 11.55, y, z);
  for (const [z, s] of [[-7, 1], [6, -1]]) {
    for (const a of [-1, 1]) for (const b of [-1, 1]) k.box('plain', 0.35, 8, 0.35, 0x46545c, s * 13 + a * 1.3, 0, z + b * 1.3);
    k.box('plain', 3, 2.4, 3, 0x5a6a73, s * 13, 8, z);
    bar(k, [s * 13, 9.5, z], [s * 19, 18, z - 4], 0.4, 0x46545c);
    bar(k, [s * 19, 18, z - 4], [s * 19, 9, z - 4], 0.1, 0x23282c);
  }
  return solid(k, 12.5, 12);
});

/** Gasholder: a great drum in an iron cage. */
export const makeGasholder: Build = () => pooled('gasholder', 2, () => {
  const k = new Kit(), h = 7 + R() * 5;
  k.cyl('metal', 9.5, 9.5, h, 0x7d6a58, 0, h / 2, 0, 'y', 36).add('plain', new THREE.SphereGeometry(1, 32, 8, 0, 7, 0, Math.PI / 2).scale(9.5, 1.4, 9.5), 0x8b7a68, 0, h, 0);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    k.box('plain', 0.4, 15, 0.4, STEEL, Math.cos(a) * 10.3, 0, Math.sin(a) * 10.3, -a);
  }
  for (const y of [5, 10, 15]) k.add('plain', new THREE.TorusGeometry(10.3, 0.16, 5, 40), STEEL, 0, y, 0, Math.PI / 2);
  return solid(k, 9.5, 15);
});

/** St Paul's: the dome over the smoke. */
export const makeStPauls: Build = () => pooled('stpauls', 1, () => {
  const k = new Kit(), pale = 0xd2cbb9;
  k.box('stone', 11, 9.5, 30, STONE, 0, 0, 0).box('stone', 22, 9.5, 9, STONE, 0, 0, -2).gable('plain', 10, 30, 1.6, LEAD, 0, 9.5, 0).box('stone', 12, 0.6, 31, pale, 0, 9.1, 0);
  for (let i = -5; i <= 5; i++) for (const s of [-1, 1]) for (const y of [1.4, 5.6]) k.box('glass', 0.1, 2.4, 1.1, 0xffffff, s * 5.55, y, i * 2.6 + 0.6);
  for (const x of [-5.6, 5.6]) { // west towers
    k.box('stone', 4.4, 13, 4.4, STONE, x, 0, 14).box('stone', 3.4, 4, 3.4, pale, x, 13, 14).cyl('stone', 1.6, 1.4, 2.6, pale, x, 18.3, 14, 'y', 12).ball('plain', 1.5, 1.7, 1.5, LEAD, x, 19.7, 14, 12).cyl('plain', 0.14, 0.05, 2.4, 0xd9b13b, x, 22, 14, 'y', 6);
  }
  for (let i = -2; i <= 2; i++) k.cyl('stone', 0.5, 0.42, 7.5, pale, i * 1.6, 4, 16.6, 'y', 10);
  k.slab('stone', [[-4.6, 0], [4.6, 0], [0, 2.2]], 1.4, pale, 0, 7.9, 16.4);
  k.cyl('stone', 5.6, 5.6, 3.6, STONE, 0, 11.3, -2, 'y', 32).cyl('stone', 4.4, 4.4, 5.6, pale, 0, 15.5, -2, 'y', 32);
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; k.cyl('stone', 0.24, 0.2, 4.2, pale, Math.cos(a) * 5.2, 15, -2 + Math.sin(a) * 5.2, 'y', 8); }
  k.cyl('stone', 5.7, 5.7, 0.6, pale, 0, 17.4, -2, 'y', 32).add('plain', new THREE.SphereGeometry(1, 36, 16, 0, 7, 0, Math.PI / 2).scale(4.7, 6.2, 4.7), LEAD, 0, 18.2, -2);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; for (let q = 0; q < 5; q++) k.ball('plain', 0.16, 0.8, 0.16, 0x8f9ba1, Math.cos(a) * 4.72 * Math.cos(q * 0.3), 18.2 + 6.2 * Math.sin(q * 0.3), -2 + Math.sin(a) * 4.72 * Math.cos(q * 0.3), 5); }
  k.cyl('stone', 1.1, 0.9, 2.6, pale, 0, 25.4, -2, 'y', 14).ball('plain', 0.9, 0.9, 0.9, LEAD, 0, 26.9, -2, 10).ball('plain', 0.42, 0.42, 0.42, 0xd9b13b, 0, 28, -2, 8).box('plain', 0.16, 1.7, 0.16, 0xd9b13b, 0, 28.3, -2).box('plain', 0.9, 0.16, 0.16, 0xd9b13b, 0, 29.3, -2);
  return solid(k, 6.4, 27);
});

/** The clock tower at Westminster and the long roof behind it. */
export const makeWestminster: Build = () => pooled('westminster', 1, () => {
  const k = new Kit(), c = 0xb79f74, roof = 0x5b6468;
  k.box('stone', 4.6, 21, 4.6, c, 0, 0, -9).box('stone', 5.4, 5.4, 5.4, c, 0, 20, -9);
  for (let i = -1; i <= 1; i++) for (const s of [-1, 1]) k.box('plain', 0.5, 17, 0.1, 0x9c8660, i * 1.3, 1.5, -9 + s * 2.33).box('plain', 0.1, 17, 0.5, 0x9c8660, s * 2.33, 1.5, -9 + i * 1.3);
  for (const [x, z, ax] of [[0, 2.75, 'z'], [0, -2.75, 'z'], [2.75, 0, 'x'], [-2.75, 0, 'x']] as const) k.cyl('plain', 2.1, 2.1, 0.12, 0x2f3336, x, 22.7, -9 + z, ax, 28).cyl('plain', 1.85, 1.85, 0.2, 0xf0ead6, x, 22.7, -9 + z, ax, 28);
  for (const s of [-1, 1]) k.box('plain', 0.16, 1.4, 0.1, 0x1c1f22, 0, 22.7, -9 + s * 2.9).box('plain', 1, 0.16, 0.1, 0x1c1f22, 0.4, 22.65, -9 + s * 2.9);
  k.hip('plain', 5.4, 5.4, 3, roof, 0, 25.4, -9, 0.3).box('plain', 2.4, 1.6, 2.4, 0xd9b13b, 0, 27.6, -9).cyl('plain', 1.6, 0.05, 5.4, roof, 0, 31.6, -9, 'y', 4);
  k.box('stone', 11, 8.5, 21, c, 0, 0, 4).gable('plain', 11, 21, 2.6, roof, 0, 8.5, 4);
  for (let i = 0; i <= 8; i++) for (const s of [-1, 1]) {
    const z = -6 + i * 2.5;
    k.box('stone', 0.7, 10.4, 0.7, c, s * 5.6, 0, z).cyl('plain', 0.4, 0.02, 1.6, c, s * 5.6, 11.2, z, 'y', 4);
    if (i < 8) for (const y of [1.2, 4.8]) k.box('glass', 0.1, 2.6, 1.1, 0xffffff, s * 5.54, y, z + 1.25);
  }
  return solid(k, 7, 26);
});

/** Half of Tower Bridge, for the bank at `s`: the tower, the chains and its half of the road, raised. */
export const makeBridgeTower = (s: -1 | 1): THREE.Group => pooled(`towerbridge${s}`, 1, () => {
  const k = new Kit(), c = 0xb9b09a, steel = 0x6f97ad;
  k.box('stone', 7, 3.4, 9, 0x9c9584, 0, 0, 0).box('stone', 5, 17, 5.6, c, 0, 3, 0).hip('plain', 5, 5.6, 5, SLATE, 0, 20, 0, 0.2);
  for (const x of [-2.5, 2.5]) for (const z of [-2.8, 2.8]) k.cyl('stone', 0.75, 0.75, 19, c, x, 12, z, 'y', 8).cyl('plain', 0.85, 0.03, 3.6, SLATE, x, 23.2, z, 'y', 8);
  for (const y of [7, 11, 15]) for (const z of [-1, 1]) for (const x of [-0.9, 0.9]) k.box('glass', 0.8, 2, 0.1, 0xffffff, x, y, z * 2.85);
  k.cyl('plain', 0.1, 0.05, 2.6, 0xd9b13b, 0, 26, 0, 'y', 6);
  k.box('plain', 7.5, 0.5, 5, 0x5b6468, s * 6, 4.8, 0);
  for (const z of [-2.4, 2.4]) { // chains down to the bank, and the walkway overhead
    for (let i = 0; i < 6; i++) { const u = i / 6, v = (i + 1) / 6, y = (t: number): number => 6 + 12 * (1 - t) ** 1.9; bar(k, [s * (2.5 + u * 13), y(u), z], [s * (2.5 + v * 13), y(v), z], 0.5, steel); bar(k, [s * (2.5 + v * 13), y(v), z], [s * (2.5 + v * 13), 5, z], 0.14, 0xd8dcdc); }
    k.box('plain', 7.4, 1.7, 0.4, steel, -s * 6.1, 16.4, z).box('plain', 7.4, 0.2, 0.5, 0xd8dcdc, -s * 6.1, 18.1, z);
  }
  k.box('plain', 13, 0.5, 5, 0x5b6468, s * 9, 4.8, 0);
  bar(k, [-s * 2.6, 5, -1.6], [-s * 5.6, 13, -1.6], 0.7, steel); bar(k, [-s * 2.6, 5, 1.6], [-s * 5.6, 13, 1.6], 0.7, steel); bar(k, [-s * 2.7, 5.2, 0], [-s * 5.7, 13.2, 0], 0.5, 0x5b6468);
  return solid(k, 3.6, 22);
});

/** Battersea power station, with only the two western chimneys that it had in 1940. */
export const makeBattersea: Build = () => pooled('battersea', 1, () => {
  const k = new Kit(), b = 0x8c5b45;
  k.box('brick', 13, 11, 25, b).box('brick', 15, 4, 27, 0x7d5140);
  for (const z of [-11, 11]) {
    k.box('brick', 6, 14.5, 6, b, -5, 0, z).box('brick', 5, 2, 5, 0x7d5140, -5, 14.5, z).cyl('plain', 1.9, 1.5, 13, 0xd6d0be, -5, 23, z, 'y', 20);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; k.box('plain', 0.22, 12.6, 0.22, 0xc6c0ae, -5 + Math.cos(a) * 1.8, 16.6, z + Math.sin(a) * 1.8); }
  }
  for (let i = -4; i <= 4; i++) for (const s of [-1, 1]) k.box('glass', 0.1, 6.5, 1, 0xffffff, s * 6.55, 4.2, i * 2.2);
  return solid(k, 8, 15);
});

/** Barrage balloon on its cable: nothing with wings should come near it. */
export const makeBarrage: Build = () => pooled('barrage', 3, () => {
  const k = new Kit(), y = 23 + R() * 8, c = 0xb3bab9, d = 0x98a2a2;
  k.ball('plain', 2.5, 2.7, 6.4, c, 0, y, 0, 20);
  for (const [a, w] of [[Math.PI / 2, 1.5], [Math.PI / 2 + 2.1, 1.5], [Math.PI / 2 - 2.1, 1.5]]) k.add('plain', new THREE.SphereGeometry(1, 12, 8).scale(w * 1.35, 0.55, 2.3).translate(w * 1.5, 0, 0), d, 0, y, 5.2, 0, 0, a);
  for (const s of [-1, 1]) for (const z of [-3, 0, 3]) bar(k, [s * 1.9, y - 1.5, z], [0, y - 6.5, -0.5], 0.05, 0x23282c);
  bar(k, [0, y - 6.5, -0.5], [0, 0, 0], 0.16, 0x2b3033);
  for (let i = 1; i < 4; i++) k.box('plain', 0.9, 0.5, 0.05, RED, 0.45, (i / 4) * (y - 6), 0);
  k.box('plain', 2.2, 1.3, 4.6, 0x56614a, 0, 0.3, 0).box('plain', 1.8, 1, 1.4, 0x56614a, 0, 1.6, -1.5);
  return solid(k, 1.1, y + 2.6);
});

/** Searchlight; the beam is turned by whoever put it there. */
export function makeSearchlight(): THREE.Group {
  const g = pooled('searchlight', 1, () => new Kit().cyl('plain', 1.3, 1.3, 0.5, 0x56614a, 0, 0.3, 0, 'y', 16).box('plain', 0.3, 1.8, 0.8, 0x56614a, -1, 0.4, 0).box('plain', 0.3, 1.8, 0.8, 0x56614a, 1, 0.4, 0).cyl('plain', 0.9, 0.9, 1.1, STEEL, 0, 1.9, 0, 'y', 18).build());
  const beam = new THREE.Group(), cone = new THREE.Mesh(new THREE.ConeGeometry(4.6, 62, 16, 1, true).rotateX(Math.PI).translate(0, 31, 0), new THREE.MeshBasicMaterial({ color: 0xdfeaf2, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }));
  beam.add(cone);
  beam.position.y = 2;
  g.add(beam);
  g.userData.beam = beam;
  return g;
}

/** A building well alight. */
export function makeInferno(): THREE.Group {
  const g = pooled('inferno', 3, () => {
    const k = new Kit(), b = pick([0x4a3730, 0x3d332d]);
    for (const [x, z, w, d, h] of [[-7, 0, 1, 18, 7], [7, 0, 1, 18, 5], [0, -9, 14, 1, 8], [0, 9, 14, 1, 3.4], [-2, -2, 1, 9, 5]]) k.box('brick', w, h * (0.7 + R() * 0.5), d, b, x, 0, z);
    for (let i = 0; i < 12; i++) k.box('plain', 1.6, 0.8, 1.2, pick([0x2a2623, 0x4a3730]), (R() - 0.5) * 13, 0, (R() - 0.5) * 16, R() * 3);
    return k.build();
  });
  g.userData.size = [8, 6];
  return flames(g, 7, 7, 8);
}

// ---------------------------------------------------------------- the Channel and Kent

/** Sixteen metres of chalk cliff facing the sea on its -x side. */
export const CLIFF = 16;
export const makeCliff: Build = () => pooled('cliff', 6, () => {
  const g = new THREE.Group(), prof: [number, number][] = [[-9, 0], [-7.4, 2.8], [-5.4, 7], [-3.2, 9.4], [6, 9.6], [13, 7.4], [22, 2.6], [30, 0]], n = 8;
  const pos: number[] = [], col: number[] = [], c = new THREE.Color();
  const at = (i: number, j: number): number[] => {
    const e = j === 0 || j === n ? 0 : 1; // both ends match the next piece
    return [prof[i][0] + (i < 4 && i ? e * (R() - 0.5) * 1.5 : 0), prof[i][1] + (i > 1 && i < 7 ? e * (R() - 0.5) * 0.5 : 0), (j / n - 0.5) * (CLIFF + 0.2)];
  };
  const p = prof.map((_, i) => Array.from({ length: n + 1 }, (_, j) => at(i, j)));
  for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < n; j++) for (const [a, b] of [[[i, j], [i, j + 1]], [[i + 1, j + 1], [i + 1, j]]]) {
    const q = a[0] === i ? [p[i][j], p[i][j + 1], p[i + 1][j + 1]] : [p[i + 1][j + 1], p[i + 1][j], p[i][j]];
    void b;
    c.setHex(i < 3 ? pick([0xf1eee2, 0xe6e2d3, 0xf7f5ec, 0xdad6c6]) : i === 3 ? 0x8aa05a : pick([0x7f9a52, 0x769149]));
    for (const v of q) { pos.push(...v); col.push(c.r, c.g, c.b); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  geo.userData.shared = true;
  const mat = cliffMat();
  g.add(new THREE.Mesh(geo, mat));
  g.userData.clear = [16, CLIFF / 2];
  g.userData.size = [8, 9];
  return g;
});
let chalk: THREE.MeshLambertMaterial | null = null;
const cliffMat = (): THREE.MeshLambertMaterial => {
  if (!chalk) {
    chalk = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    chalk.userData.shared = true;
  }
  return chalk;
};

/** Kentish oast house, where the hops are dried. */
export const makeOast: Build = () => pooled('oast', 3, () => {
  const k = new Kit(), b = 0xa0603f;
  k.box('brick', 7, 4.6, 12, b, 3, 0, 0).gableWall('brick', 7, 12, 3, b, 3, 4.6, 0).gable('tiles', 7, 12, 3, 0x8a4f38, 3, 4.6, 0);
  for (const z of [-3.6, 2.4]) k.cyl('brick', 2.8, 2.8, 5, b, -3, 2.5, z, 'y', 22).cyl('tiles', 3, 0.7, 5, 0x8a4f38, -3, 7.5, z, 'y', 22).cyl('plain', 0.75, 0.3, 2, 0xf0ece0, -3, 11, z, 'y', 12).box('plain', 1.2, 0.2, 0.1, 0xf0ece0, -2.4, 11.4, z);
  for (const z of [-3.5, 0, 3.5]) k.box('glass', 0.1, 1.1, 1, 0xffffff, 6.55, 1.2, z);
  return solid(k, 6, 9.5);
});

/** Pilots waiting in the sun: a hut, deckchairs, a bell and a windsock. */
export const makeDispersal: Build = () => pooled('dispersal', 2, () => {
  const k = new Kit();
  k.box('planks', 9, 2.7, 4.6, 0x6d7a5a, 0, 0, -3).gable('metal', 9, 4.6, 1.2, 0x5b6555, 0, 2.7, -3, 'x').box('planks', 1, 2, 0.1, 0xd8d0b8, -1, 0, -0.65);
  for (const x of [-3.4, 2, 3.6]) k.box('glass', 1, 0.9, 0.1, 0xffffff, x, 1.2, -0.66);
  for (let i = 0; i < 6; i++) {
    const x = -5 + i * 2, z = 2 + (i % 2) * 1.4, c = pick([0x3f6a94, 0xb0423a, 0xd8c890]);
    k.box('plain', 0.8, 0.08, 1.5, c, x, 0.5, z, 0, 0, -0.55);
    if (R() < 0.75) k.box('plain', 0.5, 0.35, 1.1, 0x4a5a6b, x, 0.75, z, 0, 0, -0.55).ball('plain', 0.2, 0.22, 0.2, 0xd9a982, x, 1.3, z - 0.6, 8).box('plain', 0.55, 0.3, 0.4, 0xd9b13b, x, 1, z - 0.25);
  }
  k.cyl('plain', 0.1, 0.08, 7, 0xe8e6dc, 7, 3.5, 0, 'y', 6).add('plain', new THREE.ConeGeometry(0.55, 3.2, 10, 1, true), 0xe0662f, 8.6, 6.6, 0, 0, 0, 1.75);
  return solid(k, 4.6, 3.8);
});

// ---------------------------------------------------------------- Midway

/** The atoll: two low sandy islands' worth of runway, tanks, huts and guns inside a pale lagoon. */
export const makeAtoll: Build = () => pooled('atoll', 2, () => {
  const g = new THREE.Group(), blob = (rx: number, rz: number, y: number, color: number, op = 1): void => {
    const s = new THREE.Shape(), n = 40, f = R() * 6;
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, q = 1 + 0.07 * Math.sin(a * 3 + f) + 0.05 * Math.sin(a * 5 + f * 2); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rx * q, Math.sin(a) * rz * q); }
    const geo = new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2), m = new THREE.MeshLambertMaterial({ color, transparent: op < 1, opacity: op, depthWrite: op === 1 });
    geo.userData.shared = m.userData.shared = true;
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.y = y;
    g.add(mesh);
  };
  blob(66, 82, 0.34, 0x63bfc0, 0.5); blob(54, 70, 0.4, 0x8fd8cc, 0.5); blob(43, 60, 0.5, 0xeadfc0); blob(36, 52, 0.56, 0x9aa66a);
  const k = new Kit();
  k.box('plain', 9, 0.1, 96, 0xd8d0b8, -4, 0.58, 0).box('plain', 60, 0.1, 7, 0xd8d0b8, 0, 0.56, 14, 0.5);
  for (let i = -4; i <= 4; i++) k.box('plain', 0.5, 0.04, 5, 0x6a6a5e, -4, 0.7, i * 10);
  for (const [x, z] of [[17, -22], [24, -16], [18, -10]]) k.cyl('metal', 3, 3, 3, 0xc9ccc4, x, 2.1, z, 'y', 20).add('plain', new THREE.SphereGeometry(1, 20, 6, 0, 7, 0, Math.PI / 2).scale(3, 0.8, 3), 0xb7bab2, x, 3.6, z);
  k.box('metal', 13, 6, 15, 0x8b958a, 20, 0.5, 24).slab('metal', [[-6.8, 0], [-4, 2], [0, 2.8], [4, 2], [6.8, 0]], 15.4, 0x6f7a6c, 20, 6.5, 24).box('plain', 9, 4.6, 0.2, 0x2c3134, 20, 0.5, 31.6);
  k.box('planks', 5, 7, 4, 0xe0dccb, -17, 0.5, 4).box('glass', 5.2, 1.2, 4.2, 0xffffff, -17, 6, 4).box('plain', 5.8, 0.3, 4.8, 0x5f6a5e, -17, 7.5, 4).cyl('plain', 0.1, 0.06, 9, 0xe8e6dc, -17, 12, 4, 'y', 6).box('plain', 2.6, 1.5, 0.05, 0x33507a, -15.6, 14.6, 4).box('plain', 1.6, 0.3, 0.07, RED, -15.1, 14.8, 4);
  for (const [x, z] of [[-20, -26], [-22, 30], [10, 44], [12, -44]]) {
    for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; k.ball('plain', 0.9, 0.5, 0.6, 0xbfae83, x + Math.cos(a) * 3, 0.9, z + Math.sin(a) * 3, 6); }
    k.cyl('plain', 0.7, 0.5, 1, 0x56614a, x, 1, z, 'y', 10); bar(k, [x, 1.4, z], [x + 0.6, 4, z - 2.4], 0.2, STEEL);
  }
  for (let i = 0; i < 8; i++) k.box('planks', 3, 2.2, 6, 0xb9b59f, -24 + (i % 2) * 5, 0.5, -14 + Math.floor(i / 2) * 7.5 - 20).gable('metal', 3, 6, 0.9, 0x727b6c, -24 + (i % 2) * 5, 2.7, -14 + Math.floor(i / 2) * 7.5 - 20);
  g.add(k.build());
  return g;
});

// ---------------------------------------------------------------- Kursk

/** Heavy tank, twice the trouble of the others. Its turret turns. */
export const makeHeavyTank: Build = () => pooled('heavytank', 2, () => {
  const k = new Kit(), t = new Kit(), c = 0x9a8c5e, d = 0x7a7048;
  for (const s of [-1, 1]) {
    k.box('plain', 1, 1.5, 7.2, 0x33332c, s * 1.9, 0.1, 0).box('plain', 1.1, 0.14, 7, c, s * 1.9, 1.65, 0);
    for (let i = 0; i < 6; i++) k.cyl('plain', 0.62, 0.62, 0.3, d, s * 2.42, 0.75, -2.7 + i * 1.08, 'x', 14);
  }
  k.box('plain', 3, 1.3, 6.6, c, 0, 0.7, 0).box('plain', 4.4, 0.8, 5.6, c, 0, 1.75, 0.3).box('plain', 3, 0.5, 0.1, d, 0, 1.9, -2.55);
  for (const s of [-1, 1]) k.cyl('plain', 0.3, 0.3, 1.2, 0x4a4132, s * 0.8, 2, 3.5, 'y', 10);
  for (const [x, z] of [[1.5, 1], [-1.4, -1], [0.8, 2.6]]) k.ball('plain', 1, 0.05, 0.7, 0x66714a, x, 2.57, z, 8);
  t.cyl('plain', 1.65, 1.6, 1.2, c, 0, 0.6, 0.2, 'y', 20).box('plain', 1.7, 0.9, 0.6, c, 0, 0.2, -1.5).cyl('plain', 0.17, 0.14, 4.8, d, 0, 0.65, -4, 'z', 10).cyl('plain', 0.27, 0.27, 0.6, STEEL, 0, 0.65, -6.3, 'z', 10).cyl('plain', 0.45, 0.45, 0.4, d, -0.7, 1.35, 0.6, 'y', 12).box('plain', 2.2, 0.6, 0.7, d, 0, 0.3, 2);
  const g = k.build(), b = t.build();
  b.name = 'barrel';
  b.position.y = 2.55;
  g.add(b);
  g.scale.setScalar(1.25);
  g.userData.size = [3.4, 4.4];
  return g;
});

/** Log house with a carved gable. */
export const makeIzba: Build = () => pooled('izba', 4, () => {
  const k = new Kit(), w = 5.6 + R(), d = 7 + R(), c = pick([0x7d6248, 0x8a6e50, 0x6d5642]), trim = pick([0x4f8aa3, 0xe4dfd0, 0x5f8a5a]);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) k.cyl('planks', 0.24, 0.24, d + 0.5, c, (s * w) / 2, 0.3 + i * 0.44, 0, 'z', 8).cyl('planks', 0.24, 0.24, w + 0.5, c, 0, 0.5 + i * 0.44, (s * d) / 2, 'x', 8);
  k.box('planks', w - 0.2, 2.7, d - 0.2, c).gableWall('planks', w, d - 0.2, 2.5, 0x94795a, 0, 2.8, 0).gable('tiles', w, d, 2.5, 0x6b6250, 0, 2.8, 0);
  for (const x of [-1.4, 1.4]) k.box('plain', 1.4, 1.5, 0.12, trim, x, 0.9, d / 2 + 0.3).box('lit', 0.9, 1, 0.14, 0xffffff, x, 1.1, d / 2 + 0.33);
  for (const s of [-1, 1]) bar(k, [(s * w) / 2 + s * 0.4, 2.7, d / 2 + 0.5], [0, 5.4, d / 2 + 0.5], 0.22, trim);
  k.box('brick', 0.9, 2, 0.9, 0xb09a86, 1, 4.3, -1);
  for (let i = 0; i < 9; i++) k.box('planks', 0.12, 1.1, 0.8, 0x8a7a62, w / 2 + 2, 0, -4 + i);
  return solid(k, 3.6, 5);
});

/** A Rhine barge taken for the invasion: bows cut open for a ramp, tanks and lorries under sheets, and one light gun. */
export function makeBarge(): THREE.Group {
  const g = new THREE.Group();
  g.add(pooled('barge', 3, () => {
    const k = new Kit(), hull = pick([0x3a3f3c, 0x4a3a30, 0x34424a]), l = 17, w = 4.2;
    k.box('plain', w * 2, 3, l * 2 - 6, hull, 0, -0.8, 2).box('plain', w * 1.5, 2.6, 6, hull, 0, -0.6, -l + 2.5).box('plain', w * 2.05, 0.4, l * 2 - 6, 0x6d3b2c, 0, -0.2, 2);
    for (const s of [-1, 1]) k.box('plain', 0.4, 1, l * 2 - 6, hull, s * (w - 0.2), 2.2, 2);
    k.box('planks', w * 2 - 0.8, 0.2, l * 2 - 7, 0x8a7355, 0, 2.2, 2).box('planks', w * 1.4, 0.25, 5, 0x9a8260, 0, 2.5, -l + 1.6, 0, 0, -0.14);
    for (const [x, z, c] of [[-1.7, -6, 0x5d6650], [1.7, -5, 0x6b6450], [-1.7, 1.5, 0x6b6450], [1.7, 2.5, 0x5d6650]] as const) k.box('plain', 2.4, 1.7, 5, c, x, 2.4, z).box('plain', 1.7, 0.7, 2.6, c, x, 4.1, z + 0.4);
    k.box('plain', 5, 2.6, 4, 0x8d8a7c, 0, 2.2, 12.4).box('glass', 5.1, 0.7, 3, 0xffffff, 0, 3.7, 12.2).box('plain', 5.6, 0.25, 4.6, 0x4c4a44, 0, 4.8, 12.4);
    k.cyl('plain', 1.1, 1.2, 0.7, 0x4b5253, 0, 2.6, 8.2, 'y', 12).cyl('plain', 0.1, 0.08, 2.6, 0x2b2e31, 0, 3.6, 7.2, 'z', 6);
    return k.build();
  }));
  g.add(makeWake(4.6, 17));
  g.userData.size = [6, 6];
  return g;
}

/** A knocked-out tank, still burning. */
export function makeWreck(): THREE.Group {
  const g = pooled('wreck', 3, () => {
    const k = new Kit(), c = pick([0x2d2a26, 0x3a332b]);
    for (const s of [-1, 1]) k.box('plain', 0.7, 1, 5.4, 0x1f1e1c, s * 1.2, 0, 0);
    k.box('plain', 2.4, 0.9, 5, c, 0, 0.6, 0).box('plain', 2, 0.9, 2.2, c, 0.7, 1.4, 0.4, 0.5, 0.22).cyl('plain', 0.13, 0.1, 3, c, 1.6, 1.6, -1.8, 'z', 8);
    return k.build();
  });
  g.rotation.y = R() * 6.3;
  return flames(g, 2, 1, 4, 1.4);
}

// ---------------------------------------------------------------- Korea

/** Thatched farmhouse with paper windows and a row of jars. */
export const makeChoga: Build = () => pooled('choga', 4, () => {
  const k = new Kit(), c = 0xc9b48c, L = 9 + R() * 2;
  k.box('stone', L + 1, 0.5, 5.6, 0x9a968a).box('plaster', L, 2.3, 4, c, 0, 0.5, 0);
  k.add('plain', new THREE.SphereGeometry(1, 18, 8, 0, 7, 0, Math.PI / 2).scale(L * 0.62, 2.6, 3.7), pick([0xb09a62, 0x9c8a5a]), 0, 2.6, 0);
  for (let i = 0; i < 4; i++) { const x = (i / 3 - 0.5) * (L - 1.6); k.box('plain', 1.2, 1.7, 0.1, 0xf0e8d2, x, 0.7, 2.05).box('plain', 0.1, 2.2, 0.14, 0x5d4a36, x + 0.8, 0.5, 2.05); }
  for (let i = 0; i < 6; i++) k.ball('plain', 0.45, 0.55, 0.45, 0x5a3f30, L / 2 + 1.6, 0.5, -1.6 + i * 0.95, 8);
  for (let i = 0; i < 12; i++) k.box('stone', 1.2, 1, 0.6, 0x8b887c, (i / 11 - 0.5) * (L + 4), 0, 5.4);
  return solid(k, 4.6, 4.6);
});

// ---------------------------------------------------------------- the Nile delta

/** Flat-roofed village houses, a dovecote among them. */
export const makeDeltaHouses: Build = () => pooled('delta', 6, () => {
  const k = new Kit();
  for (const [x, z] of [[-3.4, -3], [3.2, -2.4], [-2.8, 4], [4, 4.4]]) {
    const w = 5 + R() * 1.4, d = 5 + R() * 1.2, h = 3 + Math.floor(R() * 2) * 2.7, c = pick([0xc8a878, 0xb8946a, 0xd8c8a4, 0xc4b08a, 0xa9b8b4]);
    k.box('plaster', w, h, d, c, x, 0, z).box('plaster', w + 0.1, 0.5, d + 0.1, c, x, h, z).box('plain', w - 0.5, 0.52, d - 0.5, 0x9a8460, x, h, z);
    for (let y = 1; y < h; y += 2.7) for (const o of [-1.3, 1.3]) k.box('plain', 0.8, 1.1, 0.1, 0x3f6f74, x + o, y, z + d / 2 + 0.03).box('plain', 0.1, 1.1, 0.8, 0x3f6f74, x + w / 2 + 0.03, y, z + o);
    if (R() < 0.6) k.ball('plain', 0.8, 0.5, 0.8, 0xb89e5a, x + 1, h + 0.7, z - 1, 7).ball('plain', 0.8, 0.5, 0.8, 0xa8904e, x - 0.6, h + 0.7, z - 1.2, 7);
  }
  if (R() < 0.5) { k.cyl('plaster', 1.4, 0.6, 6.4, 0xd8c8a4, 0, 3.2, 0, 'y', 14); for (let i = 0; i < 12; i++) k.box('plain', 0.14, 0.14, 0.7, 0x6b5238, Math.cos(i * 2.1) * (1.3 - i * 0.05), 2 + i * 0.32, Math.sin(i * 2.1) * (1.3 - i * 0.05), -i * 2.1 + 1.57); }
  return solid(k, 7, 6);
});

/** Mosque with a slim minaret and a pale dome. */
export const makeMosque: Build = () => pooled('mosque', 2, () => {
  const k = new Kit(), c = 0xdccfae, d = 0xc8b78f;
  k.box('plaster', 13, 6.5, 13, c);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) k.box('plaster', 0.8, 0.9, 0.4, c, (i - 4) * 1.5, 6.5, s * 6.3).box('plaster', 0.4, 0.9, 0.8, c, s * 6.3, 6.5, (i - 4) * 1.5);
  for (const x of [-4, 0, 4]) k.box('plain', 1.5, 3.2, 0.12, 0x4c6d62, x, 0.4, 6.52).cyl('plain', 0.75, 0.75, 0.12, 0x4c6d62, x, 3.6, 6.52, 'z', 16);
  k.cyl('plaster', 3.4, 3.4, 1.8, d, 0, 7.4, 0, 'y', 24).add('plain', new THREE.SphereGeometry(1, 26, 12, 0, 7, 0, Math.PI / 2).scale(3.5, 4.2, 3.5), 0xc9d2c4, 0, 8.3, 0).cyl('plain', 0.1, 0.03, 1.8, 0xd9b13b, 0, 13.2, 0, 'y', 6);
  k.box('plaster', 3, 9, 3, c, 6.6, 0, -6.6).cyl('plaster', 1.3, 1.15, 7.5, c, 6.6, 12.7, -6.6, 'y', 8).cyl('plain', 2, 2, 0.4, d, 6.6, 9.2, -6.6, 'y', 14).cyl('plain', 1.8, 1.8, 0.4, d, 6.6, 16.4, -6.6, 'y', 14).cyl('plaster', 0.8, 0.7, 3, c, 6.6, 18, -6.6, 'y', 8).ball('plain', 0.9, 1.3, 0.9, 0xc9d2c4, 6.6, 20, -6.6, 12).cyl('plain', 0.08, 0.02, 1.6, 0xd9b13b, 6.6, 21.8, -6.6, 'y', 6);
  return solid(k, 7.4, 9);
});

/** Date palms along a ditch. */
export const makePalms: Build = () => pooled('palms', 4, () => {
  const k = new Kit();
  for (let i = 0; i < 6; i++) {
    const x = (R() - 0.5) * 12, z = (i - 2.5) * 3.4, h = 6 + R() * 3.5;
    k.cyl('plain', 0.34, 0.24, h, 0x8a7253, x, h / 2, z, 'y', 7).ball('plain', 0.6, 0.6, 0.6, 0x9a6a34, x, h - 0.5, z, 6);
    for (let q = 0; q < 9; q++) { const a = (q / 9) * 6.283, up = q % 3 ? -0.45 : 0.2; k.box('plain', 3.4, 0.08, 0.6, q % 2 ? 0x56743c : 0x68864a, x + Math.cos(a) * 1.5, h + (up > 0 ? 0.3 : -0.4), z - Math.sin(a) * 1.5, a, up); }
  }
  return k.build();
});

/** A rough hillside, sunk in the ground: wider at the foot than at the top. */
function crag(k: Kit, rx: number, h: number, rz: number, color: number, x: number, z: number, seed: number): void {
  const g = new THREE.IcosahedronGeometry(1, 3), p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i), b = p.getY(i), c = p.getZ(i), n = 1 + 0.16 * Math.sin(a * 5 + seed) * Math.cos(c * 4 - seed) + 0.09 * Math.sin(b * 9 + a * 7 + seed * 2) + 0.05 * Math.sin(c * 17 + b * 13);
    const up = Math.max(0, b), foot = 1 + (1 - up) * (1 - up) * 0.4;
    p.setXYZ(i, a * n * rx * foot, (up ** 1.25) * n * h - (b < 0 ? 1 : 0), c * n * rz * foot);
  }
  g.computeVertexNormals();
  k.add('plain', g, color, x, 0, z);
}

/** The Suiho dam: the lake behind it, and the power station at its foot, which is all that can be knocked out. */
export const makeDam: Build = () => {
  const g = new THREE.Group(), W = 40, TOP = 12;
  g.add(pooled('dam', 1, () => {
    const k = new Kit(), GRASS = 0x5f7046, ROCK = 0x7f7a6c;
    // The valley sides, and the ground under the lake that the wall holds back.
    k.box('plain', W + 4, TOP - 1.6, 20, GRASS, 0, 0, -15);
    for (const s of [-1, 1]) {
      crag(k, 10, 17, 17, GRASS, s * 27, -9, s * 2 + 3);
      crag(k, 7, 12, 8, 0x6b7550, s * 31, 5, s + 7);
      crag(k, 4.5, 6, 6, ROCK, s * 22.5, 4, s * 3 + 1);
    }
    for (const [x, h, c] of [[-20, 13, 0x6b7550], [-6, 15, GRASS], [9, 13, 0x66724a], [22, 16, GRASS]]) crag(k, 11, h, 7, c, x, -27, x + 2);
    // The wall: upright on the water side, leaning back on the other, with a road along the top.
    k.slab('plaster', [[-7.5, 0], [1.6, 0], [1.6, TOP], [-0.8, TOP]], W, CONCRETE, 0, 0, -4, Math.PI / 2);
    k.box('plain', W, 0.5, 3.4, 0x8f8d85, 0, TOP, -4.4);
    for (let i = -7; i <= 7; i++) k.box('plaster', 0.7, 2.6, 3, 0xa5a39b, i * 2.7, TOP, -4.4);
    k.box('plain', W - 1, 0.5, 1, 0x8f8d85, 0, TOP + 2.6, -4.4);
    // Water comes over the end bays, and down the pipes in the middle.
    for (const s of [-1, 1]) {
      k.add('plain', new THREE.BoxGeometry(5, 13.6, 0.3), 0xe4edee, s * 15.6, 6.2, -0.1, -0.52);
      k.ball('plain', 3.6, 0.9, 2, 0xeef4f4, s * 15.6, 0.3, 4, 12);
    }
    for (let i = 0; i < 4; i++) k.add('metal', new THREE.CylinderGeometry(0.85, 0.85, 11, 14), 0x6b6a5c, -7.5 + i * 5, 6, 0.4, 0.62);
    return k.build();
  }));
  const lake = new THREE.Mesh(LAKE, waterMat());
  lake.position.set(0, TOP - 1.3, -13.6);
  g.add(lake);
  const pool = new THREE.Mesh(LAKE, waterMat());
  pool.scale.set(0.9, 1, 0.5);
  pool.position.set(0, 0.25, 5);
  g.add(pool);
  const works = pooled('damworks', 1, () => {
    const k = new Kit();
    k.box('plaster', 25, 6.4, 6, 0xc4bda6, 0, 0, 0).box('plain', 26, 0.5, 7, 0x6e6f6b, 0, 6.4, 0).box('plaster', 6, 9, 6.4, 0xb9b199, -11, 0, 0).box('plain', 6.8, 0.5, 7.2, 0x6e6f6b, -11, 9, 0);
    for (let i = 0; i < 7; i++) k.window('s', -6.2 + i * 2.8, 1.4, 3.02, 1.5, 3.8, 0x57584f);
    for (const y of [1.6, 5]) k.window('s', -11, y, 3.22, 2.6, 2.2, 0x57584f);
    // Transformers in the yard, and the first of the pylons.
    for (let i = 0; i < 4; i++) {
      const x = -4 + i * 4.4;
      k.box('metal', 2.4, 2, 1.8, 0x59645f, x, 0, 7.4).cyl('plain', 0.45, 0.45, 2.2, 0x6f7b75, x, 2.6, 7.4, 'x', 10);
      for (const d of [-0.7, 0, 0.7]) k.cyl('plain', 0.12, 0.2, 1.1, 0x8c5a3c, x + d, 2.5, 6.9, 'y', 6);
    }
    for (const x of [-12, 12]) {
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bar(k, [x + a, 0, 9 + b], [x + a * 0.25, 9.5, 9 + b * 0.25], 0.16, 0x7d8588);
      for (const y of [6.6, 8.4]) k.box('plain', 5, 0.18, 0.18, 0x7d8588, x, y, 9);
    }
    return k.build();
  });
  works.name = 'works';
  works.position.z = 7;
  g.add(works);
  g.userData.size = [20, 13];
  g.userData.clear = [42, 38];
  return g;
};

/** Hardened shelter with a fighter's nose showing in the door. */
export const makeShelter: Build = () => pooled('shelter', 2, () => {
  const k = new Kit(), arc = (r: number): [number, number][] => Array.from({ length: 15 }, (_, i) => [Math.cos((i / 14) * Math.PI) * r, Math.sin((i / 14) * Math.PI) * r * 0.72]);
  k.slab('plaster', arc(8), 19, 0xc2ad82).slab('plain', arc(6.2), 0.4, 0x23262a, 0, 0, 9.6);
  for (const s of [-1, 1]) k.box('plaster', 4, 3, 1, CONCRETE, s * 9, 0, 10.5, s * 0.5);
  k.cyl('plain', 0.9, 0.7, 3.4, 0xb8bcbc, 0, 2, 9, 'z', 16).cyl('plain', 0.45, 0.03, 1.4, 0x4c7a5a, 0, 2, 11.2, 'z', 12).box('plain', 6, 0.12, 2, 0xb0b4b2, 0, 1.9, 8.8).box('plain', 14, 0.1, 9, 0xa39c8a, 0, 0, 14);
  return solid(k, 8, 6);
});
