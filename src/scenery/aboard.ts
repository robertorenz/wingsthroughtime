import * as THREE from 'three';
import { Built } from './built';
import { cave, fallMat, grain, makeHalo } from './cavern';
import { BOAT, FORE, FUNNELS, LONG, NAMES, RIMS, SHAFT, SHEETS, TOP, WELL, beam, deckAt, type Liner, type Zone } from './liner';
import type { Room } from './rooms';
import { HAZE, LOOK, Skin, indoor, marks, once, plateMat } from './surfaces';

/** What the Giant Titanic looks like: her walls and decks, all that stands in her, the sea, and the lifebelts. */

type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);

/** The sea: black under the stars, with the light of the portholes on it; green and lit by the lamps inside. */
const seaMat = (inside: boolean): THREE.ShaderMaterial => once(`sea${inside}`, () => (grain(), new THREE.ShaderMaterial({
  uniforms: { ...indoor, ...(inside ? { uOpen: { value: 0 } } : {}) },
  vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec3 vW; uniform vec3 uHead, uHeadDir; uniform float uTime, uOpen, uPower; uniform sampler2D uGrain; ${HAZE}
    void main(){
      vec2 a = texture2D(uGrain, vW.xz / 43.0 + uTime * vec2(0.011, 0.007)).xy, b = texture2D(uGrain, vW.xz / 15.0 - uTime * vec2(0.014, 0.01)).xy;
      vec3 eye = cameraPosition - vW; float far = length(eye); eye /= far;
      float calm = 1.0 / (1.0 + far * 0.004); vec3 n = normalize(vec3((a.x + b.x - 1.0) * 0.42 * calm, 1.0, (a.y + b.y - 1.0) * 0.42 * calm)), l = uHead - vW; float d = length(l); l /= d;
      float lamp = (smoothstep(0.62, 0.95, dot(-l, uHeadDir)) * 1.7 + 0.2) / (1.0 + d * d / 3200.0), face = pow(1.0 - max(dot(n, eye), 0.0), 4.0);
      float s = -vW.z, wide = s < 520.0 ? 130.0 * (1.0 - pow(1.0 - max(s, 0.0) / 520.0, 2.2)) : 130.0, away = length(vec2(max(abs(vW.x) - wide, 0.0), max(-s, 0.0))), along = 1.0 - smoothstep(1500.0, 1900.0, s);
      vec3 night = vec3(0.003, 0.009, 0.016) + uAir * (0.15 + face * 0.8) + vec3(1.0, 0.6, 0.26) * exp(-away / 90.0) * smoothstep(0.0, 4.0, away) * along * uPower * (0.1 + 0.5 * smoothstep(0.5, 0.75, a.x * 0.5 + b.y * 0.5));
      float swell = a.x * 0.5 + b.y * 0.5; vec3 indoors = vec3(0.008, 0.032, 0.03) * (0.6 + 1.1 * swell) + vec3(0.02, 0.085, 0.072) * lamp + vec3(0.62, 0.4, 0.19) * uPower * (face * 1.1 + 0.16 * smoothstep(0.53, 0.66, swell) + 0.03);
      vec3 c = mix(indoors, night, uOpen) + vec3(1.0, 0.93, 0.8) * pow(max(dot(n, normalize(l + eye)), 0.0), 120.0) * lamp * 1.4;
      gl_FragColor = vec4(haze(film(c), far), 1.0);
      #include <colorspace_fragment>
    }`,
})));

/** Her sides from outside, and the two places where the fourth funnel goes through a deck. */
const shipMat = (): THREE.ShaderMaterial => plateMat('ship', {
  hole: `// The ceiling of the turbine room and the boat deck are open where the funnel goes through.
      if ((abs(vL.y - 160.0) < 0.5 || abs(vL.y - ${BOAT.toFixed(1)}) < 0.5) && length(vec2(vL.x, -vL.z - ${SHAFT.s.toFixed(1)} - (vL.y - ${SHAFT.h0.toFixed(1)}) * ${SHAFT.lean})) < ${(SHAFT.r - 0.2).toFixed(1)}) discard;`,
  looks: `else if (k == ${LOOK.hull}) {
        float y = vL.y, s = -vL.z, across = a.x > 0.5 ? s : vL.x, plate = max(seam(across, 46.0, 0.25), seam(y, 15.0, 0.25));
        bool high = y > ${WELL.toFixed(1)} && !((s < 400.0 || s > 2490.0) && y < ${(FORE - 6).toFixed(1)});
        c = y < 105.0 ? vec3(0.17, 0.035, 0.025) : high ? vec3(0.74, 0.72, 0.66) : vec3(0.02, 0.021, 0.025);
        c = mix(c, vec3(0.72, 0.46, 0.14), 1.0 - smoothstep(1.2, 1.7, abs(y - ${(WELL - 6).toFixed(1)})));
        c *= (0.8 + 0.3 * dirt) * (1.0 - 0.3 * plate); h = -plate * 0.3 * near; gloss = 0.35;
        if (y > 112.0) { // portholes below, windows above
          vec2 size = high ? vec2(15.0, 34.0) : vec2(21.0, 27.0), q = vec2(across, y - (high ? 199.0 : 114.0)) / size, cell = floor(q), p = (fract(q) - 0.5) * size;
          float f = fwidth(across) + 0.05, d = high ? max(abs(p.x) - 4.0, abs(p.y) - 8.0) : length(p) - 2.6, lit = step(0.16, hash(cell + (a.x > 0.5 ? sign(vM.x) * 3.0 : 9.0)));
          float pane = 1.0 - smoothstep(0.0, f, d), share = min(1.0, 5.0 / f); self = vec3(1.35, 0.82, 0.38) * pane * lit * share * uPower; c *= 1.0 - 0.8 * pane; h += (1.0 - smoothstep(0.0, 0.8, abs(d - 0.7))) * 0.3 * near;
        }
      }`,
});

export class Aboard extends Built<Liner> {
  private sea: THREE.Mesh;
  private afloat = new THREE.Group();
  private pools: { mesh: THREE.Mesh; room: Room }[] = [];

  constructor(rock: Liner, rnd: () => number) {
    super(rock, shipMat());
    const paint = once('belt', () => new THREE.MeshPhongMaterial({ vertexColors: true, emissive: 0x4a3a30, specular: 0x888888, shininess: 30, fog: false }));
    this.strew(rnd, (way) => (way === 'sea' ? 24 : way === 'bath' || way === 'galley' ? 5 : way === 'out' ? 12 : 9), () => new THREE.Mesh(BELT, paint));
    this.plan((first) => [{ q: -1, run: () => this.sides() }, { q: -1, run: () => this.funnels() }, { q: first.get('turbine')! - 160, run: () => this.flue() }]);
    this.sea = new THREE.Mesh(new THREE.PlaneGeometry(14000, 14000).rotateX(-Math.PI / 2), seaMat(false));
    this.sea.frustumCulled = false;
    this.launch(rnd);
    for (const s of SHEETS) {
      const sheet = new THREE.Mesh(new THREE.CylinderGeometry(s.wide * 0.8, s.wide * 0.9, s.y1 - s.y0, 16, 1, true, -0.7, 1.4), fallMat());
      sheet.position.set(s.x - Math.sin(s.turn) * s.wide * 0.8, (s.y0 + s.y1) / 2, -s.s - Math.cos(s.turn) * s.wide * 0.8);
      sheet.rotation.y = s.turn;
      this.hull.add(sheet);
    }
    for (const r of rock.rooms) if (r.wet) {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(r.x1 - r.x0 + 1, r.s1 - r.s0 + 1).rotateX(-Math.PI / 2), seaMat(true));
      this.pools.push({ mesh, room: r });
      this.root.add(mesh);
    }
    this.root.add(this.sea, this.afloat);
    this.addDust(rnd);
  }

  /** The well deck cuts through the walls of the hatch. */
  protected seams(r: Room, k: number): number[] { return k === 1 && r.id === 'hatch' ? [WELL] : []; }

  /** Her sides and decks from outside. */
  private sides(): void {
    const skin = new Skin(), steps = marks(0, LONG, [400, 466, 612, 700, 2490], 20);
    skin.lamps = this.lights('out');
    for (let k = 1; k < steps.length; k++) {
      const a = steps[k - 1], b = steps[k], top = deckAt((a + b) / 2), wa = beam(a), wb = beam(b);
      skin.coat('hull', 0xffffff);
      const hs = marks(0, top, [105, WELL], 24);
      for (const q of [-1, 1]) {
        const l = Math.hypot(b - a, wb - wa), nx = (q * (b - a)) / l, nz = (wb - wa) / l;
        for (let h = 1; h < hs.length; h++) skin.quad(skin.put(q * wa, hs[h - 1], -a, nx, 0, nz), skin.put(q * wa, hs[h], -a, nx, 0, nz), skin.put(q * wb, hs[h - 1], -b, nx, 0, nz), skin.put(q * wb, hs[h], -b, nx, 0, nz));
      }
      skin.coat('planks', 0x9c7a50);
      const line = (w: number): number[] => (w > 60 ? [-w, -(w + 36) / 2, -36, 0, 36, (w + 36) / 2, w] : [-w, -w * 0.7, -w * 0.3, 0, w * 0.3, w * 0.7, w]), la = line(wa), lb = line(wb);
      for (let i = 1; i < la.length; i++) {
        if (a >= 466 && b <= 612 && Math.abs((lb[i] + lb[i - 1]) / 2) < 36) continue; // the hatch
        skin.quad(skin.put(la[i - 1], top, -a, 0, 1, 0), skin.put(la[i], top, -a, 0, 1, 0), skin.put(lb[i - 1], top, -b, 0, 1, 0), skin.put(lb[i], top, -b, 0, 1, 0));
      }
      // A rail along the edge.
      skin.coat('plain', 0xe9e5da);
      for (const q of [-1, 1]) for (const h of [5, 10]) skin.quad(skin.put(q * wa, top + h, -a, -q, 0, 0), skin.put(q * wa, top + h + 0.8, -a, -q, 0, 0), skin.put(q * wb, top + h, -b, -q, 0, 0), skin.put(q * wb, top + h + 0.8, -b, -q, 0, 0));
    }
    skin.coat('hull', 0xffffff);
    for (const [s, y0, y1, n] of [[400, WELL, FORE, -1], [700, WELL, BOAT, 1], [2490, FORE, BOAT, -1], [LONG, 0, FORE, -1]]) {
      const w = beam(s), xs = marks(-w, w, [], 24), hs = marks(y0, y1, [], 24);
      for (let i = 1; i < xs.length; i++) for (let h = 1; h < hs.length; h++) skin.quad(skin.put(xs[i - 1], hs[h - 1], -s, 0, 0, n), skin.put(xs[i - 1], hs[h], -s, 0, 0, n), skin.put(xs[i], hs[h - 1], -s, 0, 0, n), skin.put(xs[i], hs[h], -s, 0, 0, n));
    }
    this.block(skin.mesh(this.mat), true);
  }

  /** A round wall that leans aft; `n` is 1 from outside and -1 from inside. */
  private tube(skin: Skin, s: number, h0: number, h1: number, r: number, n: 1 | -1): void {
    const N = 48, hs = marks(h0, h1, [], 12);
    let last: number[] = [];
    for (const h of hs) {
      const mid = s + (h - h0) * SHAFT.lean, ring = Array.from({ length: N + 1 }, (_, i) => { const a = (i / N) * 6.28319; return skin.put(Math.cos(a) * r, h, -mid + Math.sin(a) * r, Math.cos(a) * n, 0, Math.sin(a) * n); });
      if (last.length) for (let i = 0; i < N; i++) skin.quad(last[i], last[i + 1], ring[i], ring[i + 1]);
      last = ring;
    }
  }
  private funnels(): void {
    const skin = new Skin(), R = SHAFT.r + RIMS, cap = TOP - 36;
    skin.lamps = this.lights('out');
    for (const [i, s] of FUNNELS.entries()) {
      const up = (h: number): number => s + (h - BOAT) * SHAFT.lean;
      this.tube(skin.coat('steel', 0xc08442), s, BOAT, cap, R, 1);
      this.tube(skin.coat('steel', 0x1c1b1c), up(cap), cap, TOP, R, 1);
      const inner = i === 3 ? SHAFT.r : 0, N = 48; // only the fourth one is open
      skin.coat('steel', 0x1c1b1c);
      for (let k = 0; k < N; k++) { const p = (q: number, r: number): number => skin.put(Math.cos((q / N) * 6.28319) * r, TOP, -up(TOP) + Math.sin((q / N) * 6.28319) * r, 0, 1, 0); skin.quad(p(k, R), p(k + 1, R), p(k, inner), p(k + 1, inner)); }
      for (const q of [-1, 1]) skin.piece({ t: 'cyl', x: q * 14, y: (BOAT + TOP) / 2 + 10, z: -up((BOAT + TOP) / 2) + 42, a: 2, b: 90, c: 2, tip: -Math.atan(SHAFT.lean), look: 'brass', color: 0xb58a3e });
    }
    // Rigging, from mast to mast over the funnels.
    for (const [x0, y0, s0, x1, y1, s1] of [[0, 430, 378, 0, 462, 2392], [0, 430, 378, 0, FORE, 20], [0, 462, 2392, 0, FORE, 2680], [0, 400, 378, 60, WELL, 520], [0, 400, 378, -60, WELL, 520]]) {
      const a = V(x0, y0, -s0), d = V(x1, y1, -s1).sub(a), side = V(d.z, 0, -d.x).normalize().multiplyScalar(0.45);
      skin.coat('plain', 0x2a2a2c);
      for (const n of [1, -1]) { const p = (k: number, e: number): number => skin.put(a.x + d.x * k + side.x * e, a.y + d.y * k, a.z + d.z * k + side.z * e, 0, n, 0); skin.quad(p(0, -1), p(0, 1), p(1, -1), p(1, 1)); }
    }
    this.block(skin.mesh(this.mat), true);
  }
  private flue(): void {
    const skin = new Skin(), from = 160;
    skin.lamps = Array.from({ length: 6 }, (_, i) => { const h = 190 + i * 52; return { x: i % 2 ? 24 : -24, y: h, z: -(SHAFT.s + (h - SHAFT.h0) * SHAFT.lean), r: 1.1, g: 0.62, b: 0.28, far: 74, room: 'flue' }; });
    this.tube(skin.coat('rust', 0x6a5f55), SHAFT.s + (from - SHAFT.h0) * SHAFT.lean, from, TOP, SHAFT.r, -1);
    for (const l of skin.lamps) skin.piece({ t: 'ball', x: l.x * 1.44, y: l.y, z: l.z, a: 2, b: 2, c: 2, look: 'lamp', color: 0xffc98a });
    this.block(skin.mesh(this.mat), false);
    this.halos(skin.lamps.map((l) => ({ t: 'ball', x: l.x * 1.44, y: l.y, z: l.z, a: 2, b: 2, c: 2, look: 'lamp', color: 0 })));
  }

  /** The boats, with everybody in them, well clear of the ship. */
  private launch(rnd: () => number): void {
    const skin = new Skin();
    for (let i = 0; i < 14; i++) {
      const q = i % 2 ? 1 : -1, x = q * (290 + rnd() * 330), z = -(i * 190 - 120 + rnd() * 90), yaw = rnd() * 6.28;
      skin.lamps = [{ x, y: 22, z, r: 1.6, g: 1, b: 0.45, far: 70, room: '' }];
      skin.piece({ t: 'ball', x, y: 3, z, a: 13, b: 9, c: 44, yaw, look: 'planks', color: 0xe9e2d0 });
      skin.piece({ t: 'box', x, y: 11, z, a: 8, b: 1.4, c: 30, yaw, look: 'planks', color: 0x6a4a2c });
      for (let k = -4; k <= 4; k++) for (const w of [-4, 4]) { const u = w * Math.cos(yaw) + k * 6.4 * Math.sin(yaw), v = -w * Math.sin(yaw) + k * 6.4 * Math.cos(yaw), color = [0x2f4454, 0x5a4632, 0x6b2f2a, 0x3b3f45, 0x4f5b46][(k + 4 + w + i) % 5 | 0] ?? 0x3b3f45; skin.piece({ t: 'cyl', x: x + u, y: 15, z: z + v, a: 2, b: 4, c: 2, r1: 1.5, look: 'cloth', color }); skin.piece({ t: 'ball', x: x + u, y: 21, z: z + v, a: 1.5, b: 1.8, c: 1.5, look: 'cloth', color: [0xe8c4a0, 0xb98a62, 0xf0d2b4][(k + 9 + i) % 3] }); }
      skin.piece({ t: 'ball', x, y: 27, z, a: 1.5, b: 2, c: 1.5, look: 'lamp', color: 0xffd9a0 });
      const ring = makeHalo(0xffc070, 26, 0.7);
      ring.position.set(x, 27, z);
      this.afloat.add(ring);
    }
    this.afloat.add(skin.mesh(this.mat)!);
  }

  update(dt: number, p: V3, eye: V3): void {
    super.update(dt, p, eye);
    this.sea.position.set(p.x, this.rock.sea, p.z);
    this.afloat.position.y = this.rock.sea + Math.sin(cave.uTime.value * 0.8) * 0.8;
    for (const { mesh, room: r } of this.pools) {
      this.rock.world((r.x0 + r.x1) / 2, r.y0 + 4, (r.s0 + r.s1) / 2, mesh.position).setY(this.rock.pool(r));
      mesh.visible = mesh.position.y > this.rock.sea && mesh.position.distanceTo(p) < 620;
    }
  }
}

/** White with red bands, as they hang on every ship. */
const BELT = ((): THREE.BufferGeometry => {
  const g = new THREE.TorusGeometry(2, 0.72, 12, 40), p = g.getAttribute('position'), col = new Float32Array(p.count * 3), white = new THREE.Color(0xfff6e6), red = new THREE.Color(0xc4200f);
  for (let i = 0; i < p.count; i++) { const a = ((Math.atan2(p.getY(i), p.getX(i)) / 6.28319 + 1.125) * 4) % 1, c = a < 0.34 ? red : white; col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.userData.shared = true;
  return g;
})();
export const title = (zone: string): string => NAMES[zone as Zone];
