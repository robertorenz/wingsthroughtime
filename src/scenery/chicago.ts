import * as THREE from 'three';
import { block, car, church, rows, spire, works } from './blocks';
import { Coast } from './city';
import { Mason, town, townMat } from './mason';

/** Chicago in the winter of 1943: the lake on the right with ice on it, the river straight through the middle, and snow on everything. North is -z. */

const { PI, abs, cos, hypot, sin } = Math;
const V = (x = 0, y = 0, z = 0): THREE.Vector3 => new THREE.Vector3(x, y, z);
type P3 = [number, number, number];

const coast = (z: number): number => 318 + 16 * sin(z / 170) + 7 * sin(z / 61), fork = (z: number): number => -410 + 16 * sin(z / 240);
/** The river, from the lake to where it parts in two. */
const RIVER = -20, LOT = { w: 90, d: 46 }, WHITE = 0xb9b6ac, GREY = 0x8d8a82, BUFF = 0x92826a;
export const LAKE = 760;
/** The elevated railway goes round these four corners. */
const LOOP = { x0: -290, x1: -58, z0: 132, z1: 388, y: 7.4 };

export class Chicago extends Coast {
  readonly start = { at: V(690, 125, 1560), to: V(-60, 20, -300) };
  readonly roof = 210;
  private beacon = new THREE.Group();

  constructor(rnd: () => number) {
    super(rnd);
    this.coasts([(z) => [-5200, fork(z) - 24], (z) => (z <= RIVER - 30 ? [fork(z) + 24, coast(z)] : null), (z) => (z >= RIVER + 20 ? [fork(z) + 24, coast(z)] : null)]);
    this.lay({ color: 0x1a3440, ice: 0.62 }, 0x77736a);
    this.tribune(); this.wrigley(); this.mart(); this.trade(); this.waterTower(); this.museum(); this.pier(); this.stadium(); this.elevated(); this.bascules(); this.industry();
    this.parks([[218, 250, 62], [222, 400, 66], [214, 560, 66], [214, 700, 62], [232, -640, 62], [225, -800, 66], [215, -960, 66], [210, -1120, 66], [215, 1230, 62]], [], { grass: 0x4b5340, hue: 0.09, thick: 0.45, hole: 0.3 });
    const loop = (x: number, z: number): number => hypot((x + 150) * 0.95, (z - 240) * 0.8), north = (x: number, z: number): number => hypot(x - 60, (z + 240) * 0.7);
    this.houses({
      lot: LOT, gap: [26, 18], n: [27, 46], within: [2700, 2900], quay: 12, districts: [{ x: 0, z: 100, ry: 0 }],
      kinds: [
        rows(90, 46, 9.5, ['brick', 0x77533f], { gable: 4.2, roof: 0x45464a, stoop: 0x8a8378 }),
        rows(90, 46, 11, ['stone', 0x857d6e], { bays: true, trim: 0x6e675c, stoop: 0x8a8378 }),
        block(90, 46, 20, ['brick', 0x6b4636], { open: true, trim: 0x948a78, shops: 0xffb864, tanks: 2 }),
        block(90, 46, 42, ['deco', GREY], { trim: WHITE, tanks: 3, shops: 0xffc070 }),
        block(90, 46, 62, ['stone', 0x9a9180], { trim: WHITE, tanks: 2, shops: 0xffc070, open: true }),
        spire(90, 46, 44, [[56, 38, 44], [38, 30, 30], [26, 22, 12]], ['deco', BUFF], { trim: WHITE }),
        spire(90, 46, 36, [[46, 36, 74], [30, 26, 20]], ['deco', WHITE], { trim: 0xc9c5b8, cap: 'lamp', side: -14 }),
        spire(90, 46, 30, [[40, 34, 66], [30, 26, 24]], ['gothic', 0x8a8172], { trim: WHITE, cap: 'pyramid', side: 16 }),
        works(90, 46, 15, ['brick', 0x5e4032]),
        church(90, 46, 0x84786a, 0x5d8377),
      ],
      pick: (x, z, r) => {
        const d = loop(x, z), n = north(x, z), shore = this.shore(x, z); if (r < 0.02 && d > 300) return 9;
        if (z > 640 && x > 120) return -1;
        if (d < 190) return r < 0.2 ? 5 : r < 0.42 ? 6 : r < 0.56 ? 7 : r < 0.8 ? 4 : 3;
        if (d < 290 || n < 150) return r < 0.14 ? 5 : r < 0.26 ? 7 : r < 0.7 ? 3 : 2;
        if (shore < 120 && x < 150) return r < 0.72 ? 8 : 2;
        return r < 0.42 ? 0 : r < 0.72 ? 1 : 2;
      },
    });
    this.fleet(car(0xffffff, 0x26282a), 64, 2200, [7, 7], (i, s, t) => { const up = i % 2; t.position.set((i % 4 - 2) * 116 + 58 + (up ? 4 : -4), 0.15, up ? 900 - s : -1300 + s); if (abs(t.position.z - RIVER) < 44) t.position.y = 8.6 - 7 * THREE.MathUtils.smoothstep(abs(t.position.z - RIVER), 28, 44); t.rotation.set(0, up ? 0 : PI, 0); t.scale.setScalar(1.15); }, [0x2c3436, 0x5a2c26, 0xd8a02a, 0x39453c]);
    // Trains on the Loop: four cars each, round and round.
    const a = LOOP.x1 - LOOP.x0, b = LOOP.z1 - LOOP.z0, all = (a + b) * 2, wagon = new Mason().coat('plain', 0x5d6b4e).box(0, 0.9, 0, 2.9, 1.3, 14).coat('lamp', 0xffd792).box(0, 2.2, 0, 2.75, 1.1, 13.4).coat('plain', 0xc8bd9a).box(0, 3.3, 0, 2.9, 0.4, 14).coat('slate', 0x50524e).box(0, 3.7, 0, 2.6, 0.4, 13.6);
    const train = new THREE.InstancedMesh(wagon.geometry(), townMat(), 12), o = new THREE.Object3D(); train.castShadow = true; train.frustumCulled = false; this.root.add(train);
    this.run = (now) => { for (let i = 0; i < 12; i++) { let s = (now * 13 + Math.floor(i / 4) * (all / 3) - (i % 4) * 15 + all * 9) % all; if (s < a) { o.position.set(LOOP.x0 + s, LOOP.y + 0.6, LOOP.z0); o.rotation.y = PI / 2; } else if ((s -= a) < b) { o.position.set(LOOP.x1, LOOP.y + 0.6, LOOP.z0 + s); o.rotation.y = 0; } else if ((s -= b) < a) { o.position.set(LOOP.x1 - s, LOOP.y + 0.6, LOOP.z1); o.rotation.y = PI / 2; } else { s -= a; o.position.set(LOOP.x0, LOOP.y + 0.6, LOOP.z1 - s); o.rotation.y = 0; } o.updateMatrix(); train.setMatrixAt(i, o.matrix); } train.instanceMatrix.needsUpdate = true; this.beacon.rotation.y = now * 0.7; };
    this.root.add(this.flakes());
    this.seal();
    for (const [x, z] of [[120, 640], [290, 120], [-360, 460], [-470, -300], [250, -560], [-100, 900], [-640, 200]]) this.lamps.push({ at: V(x, 3, z), dir: V(0, 1, 0), seed: rnd() * 9 });
  }
  private run: (now: number) => void = () => undefined;
  update(dt: number, now: number): void { super.update(dt, now); this.run(now); }

  /** Snow in the air, always round whoever looks. */
  private flakes(): THREE.Points {
    const n = 5200, p = new Float32Array(n * 3); for (let i = 0; i < p.length; i++) p[i] = this.rnd(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const m = new THREE.ShaderMaterial({ uniforms: { uNow: town.uNow }, transparent: true, depthWrite: false,
      vertexShader: 'uniform float uNow; varying float vA; void main(){ vec3 s = vec3(190.0, 120.0, 190.0), q = position * s + vec3(-9.0, -7.0, 4.0) * uNow * (0.7 + 0.6 * fract(position.x * 37.0)) + vec3(sin(uNow + position.y * 40.0), 0.0, cos(uNow * 0.8 + position.x * 50.0)) * 1.6; q = mod(q - cameraPosition, s) - s * 0.5; vec4 v = viewMatrix * vec4(q + cameraPosition, 1.0); float d = -v.z; vA = smoothstep(2.0, 9.0, d) * (1.0 - smoothstep(60.0, 95.0, d)); gl_PointSize = clamp(210.0 / d, 1.0, 9.0); gl_Position = projectionMatrix * v; }',
      fragmentShader: 'varying float vA; void main(){ float r = length(gl_PointCoord - 0.5); gl_FragColor = vec4(0.93, 0.96, 1.0, vA * 0.75 * smoothstep(0.5, 0.15, r)); }' });
    const q = new THREE.Points(g, m); q.frustumCulled = false; q.renderOrder = 4; return q;
  }

  private tribune(): void {
    const x = 116, z = -100, m = new Mason(), W = 0xa49b88; let y = this.tower(m, x, z, [[62, 42, 26], [34, 34, 86]], 'gothic', W);
    // A crown with buttresses, like the top of a cathedral.
    for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2 + PI / 8, px = x + sin(a) * 17, pz = z + cos(a) * 17; m.coat('gothic', W).box(px, y - 10, pz, 3.4, 26, 3.4, { ry: a }).coat('stone', W).box(px, y + 16, pz, 3.4, 8, 3.4, { ry: a, top: 0.05 }).bar([px, y + 12, pz], [x + sin(a) * 9, y + 22, z + cos(a) * 9], 0.9, 5); }
    m.coat('gothic', W).cyl(x, y, z, 10, 26, 8).coat('stone', W).cyl(x, y + 26, z, 10.6, 1.6, 8); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2 + PI / 8; m.cyl(x + sin(a) * 9.6, y + 27, z + cos(a) * 9.6, 0.9, 7, 5, 0.05); } y += 27; m.coat('iron', 0x666666).cyl(x, y, z, 0.3, 14, 5);
    this.wall(x, z, 15, 15, y - 27, y - 10); this.wall(x, z, 10, 0, y - 10, y + 2);
    this.sight('tribune', 'THE TRIBUNE TOWER', m, V(x, 74, z), 42, 12, 52);
  }

  private wrigley(): void {
    const x = -4, z = -100, m = new Mason(), W = 0xcfccc2; this.tower(m, x + 8, z, [[78, 42, 56]], 'deco', W); let y = this.tower(m, x + 14, z + 8, [[24, 24, 34]], 'deco', W, W, 56);
    for (let i = 0; i < 4; i++) { const t = i * PI / 2, nx = sin(t), nz = cos(t), p = (u: number, v: number): P3 => [x + 14 + nx * 12.2 + nz * u * 6, 80 + v * 6, z + 8 + nz * 12.2 - nx * u * 6]; m.coat('dial', 0xffffff).quad(p(-1, -1), p(1, -1), p(1, 1), p(-1, 1), [[-1.05, -1.05], [1.05, -1.05], [1.05, 1.05], [-1.05, 1.05]]); }
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) this.pinnacle(m, x + 14 + a * 10, y, z + 8 + b * 10, 3, 5, 6, 'plain', W);
    m.coat('deco', W).cyl(x + 14, y, z + 8, 8, 14, 12).coat('plain', W).cyl(x + 14, y + 14, z + 8, 8.6, 1.2, 12).cyl(x + 14, y + 15, z + 8, 5, 8, 10).coat('lead', 0x8d9a94).dome(x + 14, y + 23, z + 8, 5, 5, 12).coat('plain', W).cyl(x + 14, y + 28, z + 8, 0.9, 9, 6, 0.1); y += 15;
    this.wall(x + 14, z + 8, 8, 0, y - 15, y + 14);
    this.sight('wrigley', 'THE WRIGLEY BUILDING', m, V(x + 8, 50, z), 44, 12, 54);
  }

  private mart(): void {
    const x = -296, z = -112, m = new Mason(), W = 0xa89f8c; this.tower(m, x, z, [[150, 62, 62]], 'deco', W, 0xbcb4a0); this.tower(m, x, z + 4, [[46, 44, 26]], 'deco', W, 0xbcb4a0, 62);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m.coat('deco', W).cyl(x + a * 72, 0, z + b * 28, 7, 70, 8).coat('lead', 0x6f8a84).cyl(x + a * 72, 70, z + b * 28, 7.4, 5, 8, 0.4); m.coat('lead', 0x6f8a84).box(x, 88, z + 4, 42, 7, 40, { top: 0.5 });
    for (let i = -6; i <= 6; i++) m.coat('lamp', 0xffc670).box(x + i * 11, 2, z + 31.3, 6, 7, 0.4);
    this.sight('mart', 'THE MERCHANDISE MART', m, V(x, 46, z), 80, 11, 92);
  }

  private trade(): void {
    const x = -174, z = 446, m = new Mason(), W = 0xa69d8a; let y = this.tower(m, x, z + 6, [[104, 56, 42], [82, 46, 30]], 'deco', W, 0xbcb4a0); y = this.tower(m, x, z + 8, [[46, 38, 70]], 'deco', W, 0xbcb4a0, y);
    for (const e of [-1, 1]) this.tower(m, x + e * 32, z - 8, [[18, 24, 34]], 'deco', W, 0xbcb4a0, 72);
    m.coat('dial', 0xffffff).quad([x + 7, 108, z - 11.3], [x - 7, 108, z - 11.3], [x - 7, 122, z - 11.3], [x + 7, 122, z - 11.3], [[-1.05, -1.05], [1.05, -1.05], [1.05, 1.05], [-1.05, 1.05]]);
    m.coat('lead', 0x7c8a86).box(x, y, z + 8, 46, 24, 38, { top: 0.1 }).coat('metal', 0xb9c0c2).cyl(x, y + 23, z + 8, 1.7, 3, 8).cyl(x, y + 26, z + 8, 1.5, 7, 8, 1).ball(x, y + 34.4, z + 8, 1, 1.3, 7);
    this.wall(x, z + 8, 13, 11, y, y + 13); this.wall(x, z + 8, 5, 5, y + 13, y + 34);
    this.sight('trade', 'THE BOARD OF TRADE', m, V(x, 78, z), 56, 14, 74);
  }

  private waterTower(): void {
    const x = 64, z = -412, m = new Mason(), W = 0xb7a982; m.coat('gothic', W).box(x, 0, z, 17, 13, 17).cyl(x, 12, z, 4.6, 26, 8, 4).coat('stone', W).cyl(x, 38, z, 5.2, 1.4, 8).coat('gothic', W).cyl(x, 39, z, 3.6, 6, 8).coat('lead', 0x5f8a7a).cyl(x, 45, z, 4, 7, 8, 0.1);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { this.pinnacle(m, x + a * 8, 0, z + b * 8, 3, 15, 5, 'stone', W); this.pinnacle(m, x + a * 4.6, 12, z + b * 4.6, 2, 8, 4, 'stone', W); } m.coat('gothic', W).box(x + 30, 0, z, 24, 11, 20).coat('stone', W).box(x + 30, 11, z, 25, 1, 21);
    this.wall(x, z, 9, 9, 0, 14); this.wall(x, z, 5, 0, 14, 52); this.wall(x + 30, z, 12, 10, 0, 12);
    this.sight('water', 'THE WATER TOWER', m, V(x, 24, z), 26, 8, 48);
    // The Palmolive Building behind it, with a beacon that could be seen from far over the lake.
    const t = new Mason(), px = 130, pz = -500, W2 = 0xaaa18e, y = this.tower(t, px, pz, [[74, 48, 52], [58, 40, 26], [42, 32, 26], [26, 24, 16]], 'deco', W2, 0xc2baa6); t.coat('iron', 0x8a8f90).cyl(px, y, pz, 1.6, 26, 8, 0.8).coat('lamp', 0xf4f8ff).cyl(px, y + 26, pz, 2, 3, 10);
    this.sight('palmolive', 'THE PALMOLIVE', t, V(px, 70, pz), 44, 9, 56);
    const g = new THREE.CylinderGeometry(1.2, 26, 560, 18, 1, true).translate(0, -280, 0).rotateX(PI / 2), c = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, blending: THREE.AdditiveBlending, vertexShader: 'varying float vD; varying vec3 vN, vE; void main(){ vD = length(position) / 560.0; vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vE = -p.xyz; gl_Position = projectionMatrix * p; }', fragmentShader: 'varying float vD; varying vec3 vN, vE; void main(){ float k = abs(dot(normalize(vN), normalize(vE))); gl_FragColor = vec4(vec3(0.85, 0.92, 1.0) * 0.3 * pow(k, 1.6) * pow(1.0 - vD, 1.5), 1.0); }' });
    const beam = new THREE.Mesh(g, c); beam.rotation.x = 0.06; beam.renderOrder = 3; this.beacon.position.set(px, y + 27.5, pz); this.beacon.add(beam); this.root.add(this.beacon);
  }

  private museum(): void {
    const x = 196, z = 930, m = new Mason(), W = 0xc6c2b6; m.coat('stone', 0x9c978b).box(x, 0, z, 132, 5, 78).coat('stone', W).box(x, 5, z, 118, 18, 52, { bare: true }).coat('plain', W).box(x, 22, z, 120, 2, 54).coat('lead', 0x7d8f8c).gable(x, 24, z, 118, 6, 52, ['plain', W]);
    m.coat('stone', W).box(x, 5, z, 42, 20, 70, { bare: true }); for (const e of [-1, 1]) { this.columns(m, x - 17, z + e * 37.4, x + 17, z + e * 37.4, 8, 5, 17, 1.3); m.coat('plain', W).box(x, 22, z + e * 36, 42, 3, 7).coat('stone', W).gable(x, 25, z + e * 20, 42, 9, 38, ['plain', W], PI / 2); } for (const e of [-1, 1]) for (const s of [-1, 1]) this.columns(m, x + e * 24, z + s * 27.6, x + e * 57, z + s * 27.6, 9, 5, 15, 0.8);
    this.wall(x, z, 66, 39, 0, 5); this.wall(x, z, 59, 27, 5, 28); this.wall(x, z, 21, 40, 5, 33); this.sight('museum', 'THE FIELD MUSEUM', m, V(x, 20, z), 72, 10, 84);
  }

  private stadium(): void {
    const x = 196, z = 1085, m = new Mason(), W = 0xbab5a8; m.coat('grass', 0x55604a).box(x, 0, z, 54, 0.6, 120);
    for (const e of [-1, 1]) { for (let i = 0; i < 5; i++) m.coat('stone', i % 2 ? 0x9a958a : 0xa8a397).box(x + e * (32 + i * 5), 0, z, 5, 3 + i * 3, 130); m.coat('plain', W).box(x + e * 57, 0, z, 10, 17, 134).box(x + e * 57, 30, z, 11, 2.4, 96); for (const k of [-3.4, 3.4]) this.columns(m, x + e * 57 + k, z - 44, x + e * 57 + k, z + 44, 16, 17, 13, 1); this.wall(x + e * 42, z, 12, 65, 0, 12); this.wall(x + e * 57, z, 6, 67, 0, 18); this.wall(x + e * 57, z, 5.5, 48, 18, 33); }
    this.keep.push({ x, z, r: 92 }); this.stand(m);
  }

  private pier(): void {
    const z = -190, x0 = coast(z) - 4, x1 = 640, x = (x0 + x1) / 2, w = x1 - x0, m = new Mason(), W = 0x8f5f48; m.coat('stone', 0x8a857a).box(x, -6, z, w, 7.4, 52).coat('street', 0x77736b).box(x, 1.4, z, w - 2, 0.2, 50);
    for (const e of [-1, 1]) m.coat('brick', W).box(x - 10, 1.5, z + e * 15, w - 90, 12, 14, { bare: true }).coat('slate', 0x5a5d5e).gable(x - 10, 13.5, z + e * 15, w - 90, 4, 14, ['brick', W]);
    for (const e of [-1, 1]) m.coat('brick', W).box(x0 + 22, 1.5, z + e * 15, 11, 30, 11).coat('lead', 0x5f8a7a).box(x0 + 22, 31.5, z + e * 15, 12, 9, 12, { top: 0.1 });
    m.coat('brick', W).box(x1 - 24, 1.5, z, 32, 15, 44, { bare: true }).coat('lead', 0x7d8f8c).gable(x1 - 24, 16.5, z, 44, 13, 32, ['brick', W], PI / 2); for (const e of [-1, 1]) m.coat('brick', W).box(x1 - 42, 1.5, z + e * 19, 7, 30, 7).coat('lead', 0x5f8a7a).box(x1 - 42, 31.5, z + e * 19, 8, 7, 8, { top: 0.1 });
    this.wall(x, z, w / 2, 26, -6, 1.6); this.wall(x - 10, z, (w - 90) / 2, 23, 0, 16); this.wall(x1 - 24, z, 16, 22, 0, 26); for (const e of [-1, 1]) { this.wall(x0 + 22, z + e * 15, 6, 6, 0, 41); this.wall(x1 - 42, z + e * 19, 4, 4, 0, 39); }
    this.sight('pier', 'NAVY PIER', m, V(x, 14, z), 130, 9, 0);
  }

  private elevated(): void {
    const m = new Mason(), { x0, x1, z0, z1, y } = LOOP, I = 0x4a4640, seg = (ax: number, az: number, bx: number, bz: number): void => {
      const long = hypot(bx - ax, bz - az), along = ax !== bx, n = Math.round(long / 14), w = along ? long + 7 : 7, d = along ? 7 : long + 7, cx = (ax + bx) / 2, cz = (az + bz) / 2; m.coat('iron', I).box(cx, y - 0.9, cz, w, 1.1, d).coat('wood', 0x5b4c3c).box(cx, y + 0.2, cz, w - 0.4, 0.2, d - 0.6);
      for (let i = 0; i <= n; i++) { const t = i / n, px = ax + (bx - ax) * t, pz = az + (bz - az) * t; for (const e of [-1, 1]) m.coat('iron', I).box(px + (along ? 0 : e * 3.1), 0, pz + (along ? e * 3.1 : 0), 0.5, y - 0.8, 0.5); }
      this.wall(cx, cz, w / 2, d / 2, y - 1, y + 0.4);
    };
    seg(x0, z0, x1, z0); seg(x0, z1, x1, z1); seg(x0, z0, x0, z1); seg(x1, z0, x1, z1);
    for (const [x, z, ry] of [[(x0 + x1) / 2, z0 + 5.2, 0], [(x0 + x1) / 2, z1 - 5.2, 0], [x0 + 5.2, 260, PI / 2], [x1 - 5.2, 260, PI / 2]] as const) m.at(x, 0, z, ry).coat('wood', 0x7a6a50).box(0, y, 0, 46, 0.4, 3.6).coat('slate', 0x59605a).box(0, y + 4, 0, 46, 0.4, 4.4).coat('lamp', 0xffd28a).box(0, y + 3.6, 0, 42, 0.25, 0.4); m.at(0, 0, 0, 0);
    this.stand(m);
  }

  /** The bridges that open in the middle, one in every street. */
  private bascules(): void {
    const m = new Mason(), R = 0x74392c, one = (x: number, z: number, ry: number, half: number, houses: boolean): void => {
      m.at(x, 0, z, ry).coat('street', 0x6a6a66).box(0, 6.6, 0, 13, 1, half * 2).coat('iron', R).box(-6.2, 5.2, 0, 0.8, 2.4, half * 2).box(6.2, 5.2, 0, 0.8, 2.4, half * 2);
      for (const e of [-1, 1]) for (let i = 0; i < 6; i++) { const a = -half + 2 + i * (half * 2 - 4) / 6, b = a + (half * 2 - 4) / 6, h = (q: number): number => 7.6 + 4.4 * abs(q / half) ** 1.5; m.bar([e * 6.4, h(a), a], [e * 6.4, h(b), b], 0.3, 4).bar([e * 6.4, 7, a], [e * 6.4, h(b), b], 0.2, 4).bar([e * 6.4, 7, b], [e * 6.4, h(b), b], 0.2, 4); }
      if (houses) for (const e of [-1, 1]) for (const k of [-1, 1]) m.coat('stone', WHITE).box(e * 9.6, 0, k * (half + 1), 5, 15, 5).coat('lead', 0x6f8a84).box(e * 9.6, 15, k * (half + 1), 5.6, 4, 5.6, { top: 0.3 });
      m.at(0, 0, 0, 0); this.wall(x, z, 7, half, 5.2, 9, ry);
    };
    for (const x of [-290, -174, -58, 58, 174]) one(x, RIVER - 5, 0, 29, x === 58); for (const z of [132, 260, 388, 580, -250, -440]) one(fork(z), z, PI / 2, 29, false);
    this.stand(m);
  }

  private industry(): void {
    const m = new Mason(); for (const [x, z, h] of [[-620, 720, 62], [-650, 735, 62], [-680, 750, 62], [-560, 980, 54], [-590, -520, 58], [-900, 160, 50], [-60, 1180, 60], [-90, 1190, 60], [-1000, -700, 48]] as const) this.chimney(m, x, z, h);
    // Grain elevators by the south branch.
    for (const [x, z] of [[-340, 760], [-350, 900]] as const) { for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) m.coat('plain', 0xa39d90).cyl(x + (j - 0.5) * 11, 0, z - 28 + i * 11, 5.6, 34, 14); m.coat('plaster', 0x979184).box(x, 34, z, 14, 8, 60).box(x, 0, z + 38, 18, 52, 14); this.wall(x, z, 11, 34, 0, 42); this.wall(x, z + 38, 9, 7, 0, 52); this.keep.push({ x, z, r: 50 }); }
    this.stand(m);
    for (const [x, z, r, h] of [[-500, 620, 24, 44], [-560, 640, 22, 40], [-530, 560, 18, 34], [-500, -640, 24, 42], [-560, -660, 20, 36], [-760, 360, 22, 40], [-20, 860, 20, 36]] as const) this.gasholder(x, z, r, h);
  }
}
