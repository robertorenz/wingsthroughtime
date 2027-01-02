import * as THREE from 'three';
import { block, car, church, corner, rows, spire, works } from './blocks';
import { Coast } from './city';
import { Mason, townMat, type Wall } from './mason';

/** Mexico City in 1956, in the evening. One comes in from the south over the canals of Xochimilco; the two volcanoes stand on the right. North is -z. */

const { PI, abs, cos, hypot, sin } = Math;
const { smoothstep } = THREE.MathUtils;
const V = (x = 0, y = 0, z = 0): THREE.Vector3 => new THREE.Vector3(x, y, z);
type P3 = [number, number, number];

/** The line from the south to the station at Buenavista, and the big square. */
export const RAILS = -390, ZOCALO = { x: 190, z: -110 }, POPO = { x: 1750, z: -2050, h: 900, r: 1500 };
const TEZONTLE = 0x8a4a38, CHILUCA = 0xaaa08a, CREAM = 0xc8b898, MARBLE = 0xd6d2c6;

export class Mexico extends Coast {
  readonly start = { at: V(-60, 115, 1690), to: V(60, 20, -300) };
  readonly roof = 205;
  readonly crater = V(POPO.x, POPO.h - 20, POPO.z);

  constructor(rnd: () => number) {
    super(rnd);
    // Gardens with canals between them in the south, and what is left of the lake in the east.
    const row = (i: number) => (z: number): readonly [number, number] | null => (z > 1075 && z < 2300 && (Math.round(z / 25) + i * 3) % 13 ? [-760 + i * 128 + 10 * sin(z / 90 + i), -760 + i * 128 + 98 + 10 * sin(z / 110 + i * 2)] : null);
    this.coasts([(z) => (z <= 1050 ? [-5200, 1120 + 90 * sin(z / 260) + 800 * smoothstep(-z, 500, 1100) + 700 * smoothstep(z, 500, 1000)] : null), ...Array.from({ length: 12 }, (_, i) => row(i)), (z) => (z > 1050 ? [-5200, -800 + 12 * sin(z / 90)] : null), (z) => (z > 1050 ? [800 + 12 * sin(z / 90), 5200] : null), (z) => [1900 + 60 * sin(z / 200), 5200]]);
    this.hills((x, z) => 58 * Math.exp(-((x + 1010) ** 2 + (z - 250) ** 2) / 22000) + 120 * smoothstep(-x, 1300, 2100) + 60 * smoothstep(-z, 1400, 2300), 60);
    this.lay({ color: 0x2c4a3c }, 0x6f6450);
    this.cathedral(); this.palace(); this.bellasArtes(); this.latino(); this.revolution(); this.angel(); this.castle(); this.pyramid(); this.library(); this.railway(); this.volcanoes(); this.boats();
    const trees: [number, number, number][] = []; for (let x = -820; x < -220; x += 62) if (abs(x + 700) > 50) for (const e of [-1, 1]) trees.push([x, 120 + e * 27, 15]);
    this.parks([...trees, [-345, -60, 52], [-250, -60, 44], [-1010, 250, 150], [-900, 400, 90], [-1130, 380, 100], [-880, 130, 62], [560, 620, 80], [700, -330, 70]], [], { grass: 0x4f6630, thick: 0.72, hole: 0.2 });
    this.houses({
      lot: { w: 74, d: 52 }, gap: [20, 14], n: [36, 44], within: [2500, 2900], quay: 16, filler: 9, districts: [{ x: 190, z: 40, ry: 0 }, { x: -640, z: 560, ry: 0.5 }],
      kinds: [
        block(74, 52, 12, ['plaster', TEZONTLE], { open: true, trim: CHILUCA, roof: 0x9a7a60, shops: 0xffc070, tints: [0xffffff, 0xffe0c0, 0xffd0b8] }),
        block(74, 52, 14, ['plaster', CREAM], { open: true, trim: 0xe0d6c0, roof: 0x9a7a60, shops: 0xffc070, tints: [0xffffff, 0xffd098, 0xffb89c, 0xc4e0dc, 0xfff0b8, 0xf4c8a8] }),
        rows(74, 52, 7.5, ['plaster', 0xb8a488], { trim: 0xd8c8a8, roof: 0x94745c, stoop: 0xa09078, tints: [0xffffff, 0xffc890, 0xffb090, 0xb8dcd8, 0xffeeb0, 0xe8f0d0] }),
        block(74, 52, 26, ['plaster', 0xbab0a0], { trim: 0xe0dacb, roof: 0x8a7a68, shops: 0xffd0a0, tints: [0xffffff, 0xffe6cc, 0xd8e8e8] }),
        spire(74, 52, 22, [[46, 38, 34], [34, 28, 12]], ['deco', 0xb0a48c], { trim: 0xd6ccb4, cap: 'mast' }),
        block(74, 52, 36, ['stone', 0xa69a84], { trim: 0xd6ccb4, roof: 0x8a7a68, shops: 0xffd0a0 }),
        works(74, 52, 11, ['plaster', 0x9c8a6e]),
        church(74, 52, 0xa8654c, 0xd8a840),
        block(74, 52, 9, ['plaster', 0xa05a40], { trim: CHILUCA, roof: 0x9a7a60, tints: [0xffffff, 0xffe0c0] }),
        corner([0xc49a70, 0xb86a4c, 0xcab890, 0x8fa8a0], 'plaster', 2, true),
      ],
      pick: (x, z, r) => {
        if (z > 1060 || x > 1900) return -1; if (this.ground(x, z) > 34) return -1; if (r < 0.03) return 7; if (abs(x - RAILS) < 62) return -1;
        const old = hypot(x - 190, z + 60), reform = hypot((x + 330) * 0.55, z - 40); if (old < 330) return r < 0.42 ? 0 : r < 0.72 ? 1 : r < 0.86 ? 3 : 8; if (reform < 210) return r < 0.34 ? 3 : r < 0.56 ? 4 : r < 0.76 ? 5 : 1;
        if (x < RAILS && x > RAILS - 190 && z < -380) return r < 0.7 ? 6 : 2; return r < 0.3 ? 1 : r < 0.84 ? 2 : r < 0.92 ? 0 : 3;
      },
    });
    this.fleet(car(0xffffff, 0xd8d0b8), 70, 1900, [8, 7], (i, s, t) => { const up = i % 2, x = 143 + (i % 5 - 2) * 94, z = up ? 1000 - s : -900 + s; t.position.set(x + (up ? 3.4 : -3.4), this.ground(x, z) + 0.2, z); t.rotation.set(0, up ? 0 : PI, 0); t.scale.setScalar(1.1); }, [0x3f8a6a, 0xd8a838, 0x2f5f88, 0xb8382c, 0xe0d8c0, 0x3f8a6a]);
    this.seal();
    for (const [x, z] of [[190, 40], [-240, 30], [-560, -260], [-700, 200], [520, 200], [60, 620], [620, -700]]) this.lamps.push({ at: V(x, this.ground(x, z) + 3, z), dir: V(0, 1, 0), seed: rnd() * 9 });
  }
  protected cover(x: number, z: number): readonly [Wall, number] { const g = this.ground(x, z); return z > 1060 ? ['grass', (Math.floor(x / 42) + Math.floor(z / 50)) % 3 ? 0x56762f : 0x86802f] : g > 30 || x < -1500 ? ['grass', 0x6a6c36] : hypot(x - ZOCALO.x, z - ZOCALO.z) < 90 ? ['street', 0x9c927e] : x > 700 || z < -800 ? ['street', 0x8d7a5c] : ['street', 0x7c7364]; }

  private cathedral(): void {
    const { x } = ZOCALO, z = ZOCALO.z - 118, y = this.ground(x, z), m = new Mason(), W = CHILUCA;
    m.coat('gothic', W).box(x, y, z - 10, 50, 24, 84, { bare: true }).coat('plain', 0xc0b69e).box(x, y + 23.6, z - 10, 52, 1.4, 86).coat('plaster', 0xa08a70).box(x, y + 25, z - 10, 30, 5, 78).coat('stone', W).box(x + 46, y, z - 4, 40, 17, 46, { bare: true }).coat('gothic', TEZONTLE).box(x + 46, y, z + 18, 42, 22, 4);
    for (const e of [-1, 1]) { const px = x + e * 27, pz = z + 31; m.coat('stone', W).box(px, y, pz, 15, 30, 15, { bare: true }).coat('gothic', W).box(px, y + 30, pz, 13.4, 13, 13.4).coat('plain', 0xc0b69e).box(px, y + 29.4, pz, 16.4, 1.3, 16.4).box(px, y + 43, pz, 15, 1.2, 15).coat('gothic', W).box(px, y + 44, pz, 10.6, 9, 10.6).coat('plain', 0xc0b69e).box(px, y + 53, pz, 12, 1, 12).coat('stone', 0xb0a68e).turned(px, y + 54, pz, [[5, 0], [6.4, 1.6], [6, 4], [3.6, 7.6], [2, 8.4], [1.5, 9.4], [0, 10]], 16).coat('metal', 0x8f8a78).cyl(px, y + 63.6, pz, 0.2, 4, 4).box(px, y + 65.6, pz, 1.8, 0.3, 0.3); this.wall(px, pz, 7.6, 7.6, y, y + 44); this.wall(px, pz, 5.6, 5.6, y + 44, y + 62); }
    m.coat('stone', 0xc4baa2).box(x, y, z + 33.4, 20, 30, 5).coat('dial', 0xffffff).quad([x - 2.6, y + 31, z + 36.1], [x + 2.6, y + 31, z + 36.1], [x + 2.6, y + 36.2, z + 36.1], [x - 2.6, y + 36.2, z + 36.1], [[-1.05, -1.05], [1.05, -1.05], [1.05, 1.05], [-1.05, 1.05]]).coat('stone', 0xc4baa2).box(x, y + 30, z + 33.4, 8, 8, 4.6, { top: 0.7 });
    m.coat('stone', W).cyl(x, y + 27, z - 12, 9.6, 8, 8).coat('metal', 0xd8a840).dome(x, y + 35, z - 12, 9.4, 9, 20).coat('plain', 0xd8ceb4).cyl(x, y + 43.6, z - 12, 1.7, 5, 8).dome(x, y + 48.6, z - 12, 1.9, 2, 8);
    this.wall(x, z - 10, 25, 42, y, y + 30); this.wall(x + 46, z - 2, 21, 24, y, y + 22); this.wall(x, z + 33, 10, 3, y, y + 36); this.wall(x, z - 12, 9, 0, y + 27, y + 46); this.sight('cathedral', 'THE CATHEDRAL', m, V(x, y + 28, z), 54, 14, 76);
  }

  private palace(): void {
    const x = ZOCALO.x + 118, { z } = ZOCALO, y = this.ground(x, z), m = new Mason(), R = 0x94503c; for (const [a, b, w, d] of [[-32, 0, 14, 150], [32, 0, 14, 150], [0, -68, 50, 14], [0, 68, 50, 14], [0, 0, 50, 12]] as const) { m.coat('plaster', R).box(x + a, y, z + b, w, 18, d, { bare: true }).coat('plain', 0xc0b49a).box(x + a, y + 17.6, z + b, w + 1, 1.6, d + 1); this.wall(x + a, z + b, w / 2, d / 2, y, y + 20); }
    for (const e of [-1, 1]) { m.coat('plaster', R).box(x - 32, y, z + e * 72, 18, 25, 16, { bare: true }).coat('plain', 0xc0b49a).box(x - 32, y + 25, z + e * 72, 19, 1.4, 17); this.wall(x - 32, z + e * 72, 9, 8, y, y + 27); } m.coat('plain', 0xc4b89e).box(x - 39.4, y, z, 2, 24, 14).box(x - 38, y + 19, z, 5, 10, 9).coat('metal', 0xa88246).ball(x - 40.6, y + 24.6, z, 1.1, 1.3, 8).coat('metal', 0xc8ccd0).cyl(x - 36, y + 29, z, 0.18, 12, 4).coat('plain', 0x2f6b46).box(x - 36, y + 37, z + 1.3, 0.14, 3, 2.2).coat('plain', 0xeae6da).box(x - 36, y + 37, z + 3.5, 0.14, 3, 2.2).coat('plain', 0xb0322a).box(x - 36, y + 37, z + 5.7, 0.14, 3, 2.2);
    // The square itself, with the flag in the middle of it.
    const q = ZOCALO.x; m.coat('metal', 0xc8ccd0).cyl(q, y, z, 0.5, 46, 7, 0.25).coat('plain', 0x2f6b46).box(q + 3, y + 36, z, 5, 9, 0.2).coat('plain', 0xeae6da).box(q + 8, y + 36, z, 5, 9, 0.2).coat('plain', 0xb0322a).box(q + 13, y + 36, z, 5, 9, 0.2).coat('plain', 0x8a6a3a).box(q + 8, y + 39, z, 2, 2.6, 0.3); this.keep.push({ x: q, z, r: 78 }); this.wall(x - 36, z, 4, 6, y, y + 30);
    this.sight('palace', 'PALACIO NACIONAL', m, V(x, y + 14, z), 78, 13, 96);
  }

  private bellasArtes(): void {
    const x = -165, z = -60, y = this.ground(x, z), m = new Mason(), W = MARBLE; m.coat('plain', 0xbab4a4).box(x, y, z, 84, 3, 112).coat('stone', W).box(x, y + 3, z, 62, 19, 92, { bare: true }).coat('plain', W).box(x, y + 21.6, z, 64, 1.6, 94).coat('stone', W).box(x, y + 23, z - 8, 42, 15, 44, { bare: true }).coat('plain', W).box(x, y + 38, z - 8, 44, 1.4, 46);
    m.coat('stone', W).box(x, y + 3, z + 46, 30, 24, 10).coat('plain', W).gable(x, y + 27, z + 46, 30, 7, 10, ['plain', W]); this.columns(m, x - 12, z + 53, x + 12, z + 53, 6, y + 3, 17, 1.2); for (const e of [-1, 1]) { this.columns(m, x + e * 33, z - 26, x + e * 33, z + 26, 9, y + 3, 16, 1.1); m.coat('metal', 0xd88838).dome(x + e * 18, y + 23, z + 34, 8, 7, 18).coat('plain', W).cyl(x + e * 18, y + 30, z + 34, 1, 3, 7); }
    // The dome of glazed tiles, from orange to yellow.
    const C = [0xc8602c, 0xd8803a, 0xe0a048, 0xe4b85a, 0xe8c86a]; C.forEach((c, i) => { const a0 = (i / 5) * PI / 2, a1 = ((i + 1) / 5) * PI / 2; m.coat('metal', c).turned(x, y + 40, z - 8, [[19 * cos(a0), 17 * sin(a0)], [19 * cos((a0 + a1) / 2), 17 * sin((a0 + a1) / 2)], [19 * cos(a1), 17 * sin(a1)]], 28); }); m.coat('plain', W).cyl(x, y + 38, z - 8, 20, 2.4, 28).cyl(x, y + 56.6, z - 8, 2.4, 4, 10).coat('metal', 0xa88246).ball(x, y + 62, z - 8, 1.4, 2, 8); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; let was: P3 | null = null; for (let j = 0; j <= 6; j++) { const t = (j / 6) * PI / 2, p: P3 = [x + sin(a) * 19.3 * cos(t), y + 40 + 17.3 * sin(t), z - 8 + cos(a) * 19.3 * cos(t)]; if (was) m.coat('plain', W).bar(was, p, 0.6, 5); was = p; } }
    this.wall(x, z, 34, 50, y, y + 24); this.wall(x, z - 8, 22, 23, y + 22, y + 40); this.wall(x, z - 8, 18, 0, y + 40, y + 52); this.wall(x, z - 8, 8, 0, y + 50, y + 64); this.sight('bellas', 'BELLAS ARTES', m, V(x, y + 28, z), 58, 14, 78);
  }

  private latino(): void {
    const x = -62, z = 42, m = new Mason(), G = 0x7fa0a8, y0 = this.ground(x, z), y = this.tower(m, x, z, [[44, 40, 44], [34, 32, 30], [25, 25, 68]], 'deco', G, 0xc4ccce); m.coat('metal', 0xb8c0c4).box(x, y, z, 16, 6, 16).coat('lamp', 0xffe0a8).box(x, y + 1.6, z, 16.4, 2, 16.4).coat('metal', 0xb8c0c4); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m.bar([x + a * 4, y + 6, z + b * 4], [x, y + 30, z], 0.5, 4); m.cyl(x, y + 6, z, 0.7, 38, 6, 0.2).coat('lamp', 0xff5a3a).ball(x, y + 44.4, z, 0.8, 0.8, 6);
    m.coat('lamp', 0xffc46a).box(x, y - 8, z + 12.8, 18, 4, 0.5).box(x, y - 8, z - 12.8, 18, 4, 0.5); this.wall(x, z, 8, 8, y, y + 10); this.wall(x, z, 1.6, 0, y + 10, y + 44); this.sight('latino', 'TORRE LATINOAMERICANA', m, V(x, y0 + 86, z), 36, 15, 50);
  }

  private revolution(): void {
    const x = -560, z = -170, y = this.ground(x, z), m = new Mason(), W = 0xb09a78; m.coat('street', 0x9c927e).cyl(x, y, z, 78, 0.8, 36); for (const a of [-1, 1]) for (const b of [-1, 1]) { m.coat('stone', W).box(x + a * 19, y, z + b * 19, 13, 30, 13).coat('plain', 0x8f8068).box(x + a * 19, y + 30, z + b * 19, 14, 1.4, 14).box(x + a * 19, y + 31, z + b * 19, 8, 8, 8, { top: 0.7 }); this.wall(x + a * 19, z + b * 19, 6.6, 6.6, y, y + 36); }
    for (const r of [0, PI / 2]) for (const e of [-1, 1]) { m.at(x, 0, z, r).coat('stone', W).box(0, y + 27, e * 19, 26, 9, 12); let was: P3 | null = null; for (let j = 0; j <= 10; j++) { const t = (j / 10) * PI, p: P3 = [-12.5 * cos(t), y + 14 + 14 * sin(t), e * 19]; if (was) m.bar(was, p, 1.6, 5); was = p; } m.at(0, 0, 0, 0); } m.coat('stone', W).box(x, y + 35, z, 40, 6, 40).cyl(x, y + 41, z, 18, 6, 32).coat('lead', 0xb0683c).dome(x, y + 47, z, 18, 17, 32).coat('lead', 0x8a5030).cyl(x, y + 63, z, 3, 5, 10).dome(x, y + 68, z, 3, 3, 10);
    this.wall(x, z, 20, 20, y + 28, y + 42); this.wall(x, z, 17.4, 0, y + 40, y + 57); this.wall(x, z, 8, 0, y + 57, y + 70); this.sight('revolution', 'MONUMENTO A LA REVOLUCIÓN', m, V(x, y + 36, z), 42, 11, 86);
  }

  private angel(): void {
    const x = -700, z = 120, y = this.ground(x, z), m = new Mason(), W = 0xc8c0ac; m.coat('grass', 0x5a7a36).cyl(x, y, z, 30, 0.8, 32); for (let i = 0; i < 4; i++) m.coat('stone', i % 2 ? 0xb4ab96 : 0xc0b8a2).cyl(x, y + i * 1.3, z, 22 - i * 3, 1.4, 28); m.coat('stone', W).box(x, y + 5, z, 12, 9, 12).cyl(x, y + 14, z, 2.5, 34, 14, 2).coat('metal', 0xa88246).cyl(x, y + 20, z, 2.7, 1, 14).cyl(x, y + 29, z, 2.5, 1, 14).coat('stone', W).box(x, y + 48, z, 6, 2.4, 6);
    const g = 0xf0b838; m.coat('metal', g).turned(x, y + 50.4, z, [[1.3, 0], [1.1, 2.4], [0.8, 4], [0.9, 5], [0.3, 5.6]], 10).ball(x, y + 56.6, z, 0.6, 0.8, 8).bar([x + 0.5, y + 55.3, z], [x + 1.9, y + 58.4, z + 0.6], 0.26, 5); for (const e of [-1, 1]) m.quad([x + e * 0.4, y + 55.4, z - 0.4], [x + e * 4.4, y + 59, z - 1.6], [x + e * 3.6, y + 55.6, z - 1.4], [x + e * 0.5, y + 53, z - 0.5]).quad([x + e * 0.5, y + 53, z - 0.5], [x + e * 3.6, y + 55.6, z - 1.4], [x + e * 4.4, y + 59, z - 1.6], [x + e * 0.4, y + 55.4, z - 0.4]);
    this.wall(x, z, 22, 0, y, y + 2.6); this.wall(x, z, 6.4, 6.4, y, y + 14); this.wall(x, z, 2.7, 0, y + 14, y + 60); this.sight('angel', 'EL ÁNGEL', m, V(x, y + 34, z), 28, 9, 46);
    const r = new Mason(); r.coat('street', 0x6c6862).box(-505, 0.1, 120, 620, 0.35, 34).coat('plain', 0xd8cfae); for (let q = -800; q < -210; q += 16) r.box(q, 0.48, 120, 7, 0.05, 0.6); this.stand(r); for (let q = -790; q < -210; q += 42) if (abs(q - x) > 30) this.keep.push({ x: q, z: 120, r: 46 });
  }

  private castle(): void {
    const x = -1010, z = 250, y = this.ground(x, z) - 2, m = new Mason(), W = 0xc4b694; m.coat('stone', 0x8f836a).box(x, y - 16, z, 96, 19, 54, { top: 0.94 }).coat('stone', W).box(x - 14, y + 3, z, 58, 13, 32, { bare: true }).coat('plain', 0xd8ceb2).box(x - 14, y + 15.6, z, 60, 1.4, 34).coat('stone', W).box(x + 27, y + 3, z, 24, 18, 36, { bare: true }).coat('plain', 0xd8ceb2).box(x + 27, y + 20.6, z, 26, 1.4, 38).coat('stone', W).box(x - 18, y + 17, z, 20, 8, 18, { bare: true }).cyl(x - 18, y + 25, z, 5, 11, 12).coat('plain', 0xd8ceb2).cyl(x - 18, y + 36, z, 5.8, 1, 12).coat('metal', 0xc8ccd0).cyl(x - 18, y + 37, z, 0.2, 11, 4);
    for (const e of [-1, 1]) this.columns(m, x - 40, z + e * 19, x + 12, z + e * 19, 12, y + 3, 11, 0.7); this.wall(x, z, 47, 27, y - 16, y + 3); this.wall(x - 14, z, 30, 19, y, y + 17); this.wall(x + 27, z, 13, 19, y, y + 22); this.wall(x - 18, z, 10, 9, y + 16, y + 26); this.wall(x - 18, z, 5.6, 0, y + 25, y + 38); this.sight('castle', 'CHAPULTEPEC', m, V(x, y + 12, z), 60, 11, 74);
  }

  private pyramid(): void {
    const x = 640, z = -930, y = this.ground(x, z), m = new Mason(), step = [[112, 0, 22], [86, 22, 20], [62, 42, 12], [44, 54, 14], [24, 68, 5]] as const; for (const [r, h, t] of step) { m.coat('stone', 0x8c7452).box(x, y + h, z, r * 2, t, r * 2, { top: (r - t * 0.86) / r }); this.wall(x, z, r - t * 0.43, r - t * 0.43, y + h, y + h + t); this.wall(x, z, r, r, y + h, y + h + t * 0.4); } for (let i = 0; i < 30; i++) { const t = i / 30; m.coat('stone', i % 2 ? 0xa08a66 : 0x967e5a).box(x - 112 + t * 92, y, z, 4, 3 + t * 68, 15 - t * 5); } m.coat('stone', 0x8c7452).box(x, y + 73, z, 16, 6, 12);
    for (let i = -3; i <= 3; i++) if (i) { m.coat('stone', 0x94805e).box(x - 168, y, z + i * 42, 24, 5, 26, { top: 0.86 }).box(x - 168, y + 5, z + i * 42, 15, 4, 17, { top: 0.84 }); this.wall(x - 168, z + i * 42, 12, 13, y, y + 9); } m.coat('street', 0xa89468).box(x - 142, y, z, 22, 0.5, 330); this.keep.push({ x: x - 160, z: z - 80, r: 82 }, { x: x - 160, z: z + 80, r: 82 });
    this.sight('pyramid', 'PYRAMID OF THE SUN', m, V(x, y + 36, z), 100, 13, 168);
  }

  /** The library of the new university, which is a picture on all four sides. */
  private library(): void {
    const x = -140, z = 800, y = this.ground(x, z), m = new Mason(), C = [0xc8903a, 0x2f6f78, 0xb0482e, 0xd8c48a, 0x4f7a4a, 0x8a3a28, 0x3a5f88, 0xe0b048]; m.coat('grass', 0x5a7a36).box(x, y, z, 120, 0.5, 90).coat('stone', 0x6d6250).box(x, y, z, 64, 9, 42).coat('glow', 0x8a7a58).box(x, y + 9, z, 42, 4, 20).coat('plain', 0xb8a888).box(x, y + 13, z, 46, 42, 23).box(x, y + 55, z, 30, 7, 16);
    let k = 7; const die = (): number => (k = (k * 53 + 17) % 997); for (const e of [-1, 1]) { for (let i = 0; i < 15; i++) for (let j = 0; j < 14; j++) { const u = abs(i - 7); m.coat('plain', hypot(u - 3.6, j - 8) < 2.3 ? C[7] : hypot(u - 3.6, j - 8) < 3.2 ? C[2] : u < 1 ? C[j % 3 ? 3 : 0] : C[die() % 7]).box(x + (i - 7) * 3.02, y + 13.3 + j * 2.97, z + e * 11.6, 2.9, 2.85, 0.3); } for (let i = 0; i < 7; i++) for (let j = 0; j < 14; j++) m.coat('plain', C[die() % 8]).box(x + e * 23.1, y + 13.3 + j * 2.97, z + (i - 3) * 3.15, 0.3, 2.85, 3); }
    this.keep.push({ x, z, r: 70 }); this.wall(x, z, 32, 21, y, y + 9); this.wall(x, z, 24, 12.4, y + 9, y + 56); this.wall(x, z, 15, 8, y + 55, y + 62); this.sight('library', 'THE UNIVERSITY', m, V(x, y + 32, z), 36, 9, 72);
  }

  private railway(): void {
    const m = new Mason(); m.coat('street', 0x7a6c58).box(RAILS, 0, 40, 16, 0.5, 1980).coat('metal', 0x9a948a); for (const e of [-1, 1]) m.box(RAILS + e * 1.5, 0.5, 40, 0.3, 0.35, 1980); m.coat('wood', 0x4f3f30); for (let z = -940; z < 1020; z += 5) m.box(RAILS, 0.45, z, 6, 0.2, 1);
    m.coat('plaster', 0xb89a70).box(RAILS + 30, 0, -760, 22, 14, 120, { bare: true }).coat('slate', 0x9a5a40).gable(RAILS + 30, 14, -760, 120, 5, 24, ['plaster', 0xb89a70], PI / 2).coat('iron', 0x59645f).box(RAILS, 11, -760, 34, 0.8, 110); for (let i = -4; i <= 4; i++) m.cyl(RAILS - 14, 0, -760 + i * 12, 0.5, 11, 6); this.wall(RAILS + 30, -760, 11, 60, 0, 18); this.wall(RAILS, -760, 17, 55, 10.6, 12.4); this.keep.push({ x: RAILS + 10, z: -790, r: 60 }, { x: RAILS + 10, z: -730, r: 60 });
    for (const [x, z, h] of [[RAILS - 110, -600, 46], [RAILS - 140, -620, 52], [760, 300, 48], [800, 320, 44]] as const) this.chimney(m, x, z, h); this.stand(m); for (const [x, z, r, h] of [[RAILS - 90, -480, 22, 40], [RAILS - 146, -500, 20, 36], [860, 120, 22, 40], [480, 860, 20, 36]] as const) this.gasholder(x, z, r, h);
  }

  /** Popocatépetl, which smokes, and Iztaccíhuatl, who lies beside it. */
  private volcanoes(): void {
    const pos: number[] = [], col: number[] = [], wall: number[] = [], ix: number[] = [], n = 90, x0 = -400, x1 = 4700, z0 = -4600, z1 = -900, noise = (x: number, z: number): number => sin(x / 97 + 2 * sin(z / 131)) * 0.5 + sin(z / 71 + x / 211) * 0.3 + sin(x / 41 + z / 37) * 0.2;
    const high = (x: number, z: number): number => { const d = hypot(x - POPO.x, z - POPO.z), cone = POPO.h * Math.max(0, 1 - d / POPO.r) ** 1.55 * 1.16, pit = d < 130 ? (130 - d) * 0.8 : 0; let w = 0; for (const [a, b, h, r] of [[2750, -3250, 560, 800], [3050, -3050, 680, 760], [3380, -2850, 600, 800], [3700, -2650, 430, 800]]) w = Math.max(w, h * Math.max(0, 1 - hypot(x - a, z - b) / r) ** 1.3 * 1.2); const edge = smoothstep(x, x0, x0 + 500) * smoothstep(x1 - x, 0, 500) * smoothstep(z - z0, 0, 500) * smoothstep(z1 - z, 0, 420); return (Math.min(cone, POPO.h) - pit + w + (cone + w > 30 ? noise(x, z) * 26 * Math.min(1, (cone + w) / 200) : 0)) * edge - 3; };
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const x = x0 + ((x1 - x0) * j) / n, z = z0 + ((z1 - z0) * i) / n, h = high(x, z), snow = smoothstep(h + noise(z, x) * 70, 520, 610), low = smoothstep(h, 60, 320); pos.push(x, h, z); const c = new THREE.Color(0x4f5f34).lerp(new THREE.Color(0x5a4a40), low).lerp(new THREE.Color(0xd8e0e6), snow); col.push(c.r, c.g, c.b); wall.push(x, z, 0); if (i < n && j < n) { const q = i * (n + 1) + j; ix.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2); } }
    const g = new THREE.BufferGeometry(); g.setIndex(ix); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aWall', new THREE.Float32BufferAttribute(wall, 3)); g.computeVertexNormals(); const q = new THREE.Mesh(g, townMat()); q.frustumCulled = false; this.root.add(q);
  }

  /** Flat boats with arches of flowers, on the canals. */
  private boats(): void {
    const m = new Mason().coat('wood', 0x8a5a34).box(0, 0.1, 0, 3.4, 0.9, 13, { top: 1.1 }).coat('plain', 0xe8b83a).box(0, 3.4, 0.6, 3.3, 0.35, 8.6).coat('plain', 0xc8402c); for (const e of [-1, 1]) for (const z of [-3.4, 0.6, 4.6]) m.box(e * 1.5, 0.9, z, 0.22, 2.6, 0.22); m.coat('plain', 0x2f8a6a).box(0, 0.95, 0.6, 1.3, 0.7, 6.6).coat('plain', 0xd84a30); for (let i = 0; i <= 8; i++) { const a = (i / 8) * PI; m.ball(-1.6 * cos(a), 3.4 + 1.8 * sin(a), -4, 0.42, 0.42, 5); }
    this.fleet(m, 52, 560, [1.6, 1], (i, s, t) => { const k = i % 11, e = i % 2 ? 1 : -1; t.position.set(-760 + (k + 1) * 128 - 15 + e * 4, -2.3, e > 0 ? 1640 - s : 1080 + s); t.rotation.set(0, e > 0 ? 0 : PI, 0); t.scale.setScalar(1.25); }, [0xffffff, 0xffd8b0, 0xd8fff0, 0xfff0b8]);
  }
}
