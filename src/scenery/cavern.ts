import * as THREE from 'three';
import { Hollow, LAKE, RIM, SKYLIGHT, STREAM, ZONES, lumps, type Zone } from './hollow';
import type { Step as AnyStep } from './route';
import { noise } from './textures';

/** What the Hollow Mountain looks like: its rock, its stalactites, and everything in it that shines. */

type Step = AnyStep<Zone>;

const { clamp, lerp, smoothstep } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x: number, y: number, z: number): V3 => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- surfaces

/** What all the surfaces in there read; the level sets them once a frame. */
export const cave = {
  uTime: { value: 0 },
  uHead: { value: new THREE.Vector3() },
  uHeadDir: { value: new THREE.Vector3(0, 0, -1) },
  uSun: { value: new THREE.Vector3(0.43, 0.8, 0.43).normalize() },
  uDark: { value: new THREE.Color(0x070c0f) },
  uDay: { value: new THREE.Color(0xe6d2b2) },
  uGrain: { value: null as THREE.Texture | null },
};

/** Tiling rock: slopes in red and green, height in blue, broad blotches in alpha. */
export function grain(): THREE.Texture {
  if (cave.uGrain.value) return cave.uGrain.value;
  const N = 256, h = new Float32Array(N * N), data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let s = 0, amp = 0.5;
    for (let f = 5, o = 0; o < 5; o++, f *= 2, amp *= 0.56) {
      const n = noise((x / N) * f, (y / N) * f, 50 + o, f, f);
      s += amp * (o < 3 ? 1 - Math.abs(n * 2 - 1) : n); // creases first, then grit
    }
    h[y * N + x] = s;
  }
  const at = (x: number, y: number): number => h[((y + N) % N) * N + ((x + N) % N)];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4;
    data[i] = clamp(127.5 + (at(x + 1, y) - at(x - 1, y)) * 620, 0, 255);
    data[i + 1] = clamp(127.5 + (at(x, y + 1) - at(x, y - 1)) * 620, 0, 255);
    data[i + 2] = clamp(at(x, y) * 255, 0, 255);
    data[i + 3] = noise((x / N) * 4, (y / N) * 4, 77, 4, 4) * 160 + noise((x / N) * 9, (y / N) * 9, 78, 9, 9) * 95;
  }
  const t = new THREE.DataTexture(data, N, N);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return (cave.uGrain.value = t);
}

/** Haze: night inside, and the colour of the canyon where the sky looks in. */
const HAZE = `uniform vec3 uDark, uDay;
  vec3 haze(vec3 c, float d, float sky){ float open = smoothstep(0.08, 0.65, sky); float f = d * mix(0.0052, 0.0021, open); return mix(c, mix(uDark, uDay, open), 1.0 - exp(-f * f)); }
  vec3 film(vec3 c){ return 1.0 - exp(-c * 1.25); }`;
const shared = <T extends THREE.Material>(m: T): T => { m.userData.shared = true; return m; };
const kept = new Map<string, THREE.Material>();
const once = <T extends THREE.Material>(key: string, make: () => T): T => {
  if (!kept.has(key)) kept.set(key, shared(make()));
  return kept.get(key) as T;
};

/** Rock. The light of lamps and crystals is worked out beforehand, and lies in `glow`; `bake` is sky, sun and nooks. */
const rockMat = (): THREE.ShaderMaterial => once('rock', () => (grain(), new THREE.ShaderMaterial({
  uniforms: cave,
  vertexShader: `attribute vec3 tint, glow, bake; varying vec3 vW, vN, vTint, vGlow, vBake;
    void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = mat3(modelMatrix) * normal; vTint = tint; vGlow = glow; vBake = bake; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec3 vW, vN, vTint, vGlow, vBake; uniform vec3 uHead, uHeadDir, uSun; uniform sampler2D uGrain; ${HAZE}
    vec4 tri(vec3 p, vec3 w){ return texture2D(uGrain, p.zy) * w.x + texture2D(uGrain, p.xz) * w.y + texture2D(uGrain, p.xy) * w.z; }
    void main(){
      vec3 n = normalize(vN), w = pow(abs(n), vec3(5.0)); w /= w.x + w.y + w.z;
      vec3 p = vW / 17.0, q = vW / 4.3;
      vec4 a = tri(p, w), b = tri(q, w);
      // Relief: the slopes of each side, bent onto the surface.
      vec2 sx = (texture2D(uGrain, p.zy).xy - 0.5) * 0.62 + (texture2D(uGrain, q.zy).xy - 0.5) * 0.42;
      vec2 sy = (texture2D(uGrain, p.xz).xy - 0.5) * 0.62 + (texture2D(uGrain, q.xz).xy - 0.5) * 0.42;
      vec2 sz = (texture2D(uGrain, p.xy).xy - 0.5) * 0.62 + (texture2D(uGrain, q.xy).xy - 0.5) * 0.42;
      n = normalize(n - vec3(0.0, sx.y, sx.x) * w.x - vec3(sy.x, 0.0, sy.y) * w.y - vec3(sz.x, sz.y, 0.0) * w.z);
      float h = a.b * 0.62 + b.b * 0.38, sky = vBake.x, nook = vBake.z;
      vec3 rock = vTint * (0.66 + 0.58 * h) * (0.78 + 0.44 * a.a);
      // Layers, one on the other; plainest where the weather gets at them.
      float layer = texture2D(uGrain, vec2(vW.y * 0.021 + a.a * 0.05, 0.37)).a;
      float thin = smoothstep(0.4, 0.6, texture2D(uGrain, vec2(vW.y * 0.055 + a.a * 0.035, 0.71)).a), bare = smoothstep(0.1, 0.6, sky) * (1.0 - w.y);
      rock *= mix(1.0, 0.62 + 0.72 * layer, 0.25 + 0.55 * bare) * mix(1.0, 0.74 + 0.42 * thin, 0.3 + 0.7 * bare);
      vec3 eye = cameraPosition - vW; float far = length(eye); eye /= far;
      vec3 l = uHead - vW; float d = length(l); l /= d;
      float cone = smoothstep(0.62, 0.95, dot(-l, uHeadDir)), lamp = (cone * 2.3 + 0.2) / (1.0 + d * d / 2600.0);
      float wet = (1.0 - smoothstep(0.1, 0.5, sky)) * smoothstep(0.35, 0.75, a.a);
      vec3 light = vec3(1.0, 0.9, 0.74) * lamp * (max(dot(n, l), 0.0) * 0.9 + 0.1);
      light += vGlow * (0.55 + 0.45 * nook);
      light += vec3(0.05, 0.062, 0.07) * (0.6 + 0.4 * n.y) * nook;
      light += (mix(vec3(0.42, 0.25, 0.16), vec3(0.5, 0.64, 0.8), n.y * 0.5 + 0.5) * 0.95 * nook + vec3(1.3, 1.1, 0.82) * max(dot(n, uSun), 0.0) * vBake.y) * sky;
      vec3 c = rock * light;
      c += vec3(1.0, 0.94, 0.82) * pow(max(dot(n, normalize(l + eye)), 0.0), 42.0) * lamp * wet * 0.42;
      c += vGlow * pow(1.0 - max(dot(n, eye), 0.0), 3.0) * wet * 0.35;
      gl_FragColor = vec4(haze(film(c), far, sky), 1.0);
      #include <colorspace_fragment>
    }`,
})));

/** Crystals shine by themselves, brightest along their edges. */
const gemMat = (): THREE.ShaderMaterial => once('gem', () => new THREE.ShaderMaterial({
  uniforms: cave, vertexColors: true,
  vertexShader: `varying vec3 vW, vN, vC; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = mat3(modelMatrix) * normal; vC = color; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec3 vW, vN, vC; uniform vec3 uHead; uniform float uTime; ${HAZE}
    void main(){ vec3 n = normalize(vN), eye = cameraPosition - vW; float far = length(eye); eye /= far;
      float rim = pow(1.0 - abs(dot(n, eye)), 2.0), spark = pow(max(dot(n, normalize(normalize(uHead - vW) + eye)), 0.0), 24.0);
      vec3 c = vC * (0.5 + 0.45 * n.y * n.y + rim * 1.3 + 0.1 * sin(uTime * 1.3 + vW.x)) + vec3(1.0, 0.97, 0.9) * spark * 0.9;
      gl_FragColor = vec4(haze(film(c), far * 0.72, 0.0), 1.0);
      #include <colorspace_fragment>
    }`,
}));

/** Water: black and still in the caves, green and quick at the bottom of the gorge. */
const poolMat = (open: boolean): THREE.ShaderMaterial => once(`pool${open}`, () => (grain(), new THREE.ShaderMaterial({
  uniforms: { ...cave, uOpen: { value: open ? 1 : 0 } },
  vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec3 vW; uniform vec3 uHead, uHeadDir, uSun; uniform float uTime, uOpen; uniform sampler2D uGrain; ${HAZE}
    void main(){
      vec2 a = texture2D(uGrain, vW.xz / 31.0 + vec2(uTime * 0.008, uTime * (0.006 + uOpen * 0.05))).xy, b = texture2D(uGrain, vW.xz / 13.0 - vec2(uTime * 0.012, -uTime * uOpen * 0.06)).xy;
      vec3 n = normalize(vec3((a.x + b.x - 1.0) * 0.34, 1.0, (a.y + b.y - 1.0) * 0.34)), eye = cameraPosition - vW; float far = length(eye); eye /= far;
      vec3 l = uHead - vW; float d = length(l); l /= d;
      float lamp = (smoothstep(0.62, 0.95, dot(-l, uHeadDir)) * 2.3 + 0.2) / (1.0 + d * d / 2600.0), face = pow(1.0 - max(dot(n, eye), 0.0), 4.0);
      vec3 up = reflect(-eye, n);
      float worms = smoothstep(0.80, 0.9, texture2D(uGrain, up.xz * 1.7 + vW.xz / 160.0).b);
      vec3 c = mix(vec3(0.006, 0.05, 0.055), vec3(0.05, 0.27, 0.24), uOpen) + vec3(0.02, 0.16, 0.14) * lamp;
      c += face * mix(vec3(0.05, 0.26, 0.24) + vec3(0.25, 0.9, 0.75) * worms, vec3(0.55, 0.62, 0.62), uOpen);
      c += vec3(1.0, 0.93, 0.8) * pow(max(dot(n, normalize(l + eye)), 0.0), 130.0) * lamp * 1.6;
      c += vec3(1.0, 0.9, 0.7) * pow(max(dot(n, normalize(uSun + eye)), 0.0), 90.0) * uOpen * 0.7;
      gl_FragColor = vec4(haze(film(c), far, uOpen), 1.0);
      #include <colorspace_fragment>
    }`,
})));

/** A curtain of falling water. */
export const fallMat = (): THREE.ShaderMaterial => once('fall', () => (grain(), new THREE.ShaderMaterial({
  uniforms: cave, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  vertexShader: `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec2 vUv; varying vec3 vW; uniform vec3 uHead; uniform float uTime; uniform sampler2D uGrain; ${HAZE}
    void main(){
      float s = texture2D(uGrain, vec2(vUv.x * 1.6, vW.y / 90.0 + uTime * 0.62)).b * 0.6 + texture2D(uGrain, vec2(vUv.x * 4.0, vW.y / 46.0 + uTime * 0.95)).b * 0.5;
      float far = length(cameraPosition - vW), edge = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x), d = length(uHead - vW);
      vec3 c = vec3(0.35, 0.62, 0.64) * (0.35 + 1.5 / (1.0 + d * d / 3600.0)) * (0.4 + s);
      gl_FragColor = vec4(haze(film(c), far, 0.0), smoothstep(0.42, 0.9, s) * edge * 0.8);
      #include <colorspace_fragment>
    }`,
})));

/** Daylight through the hole in the roof. */
const beamMat = (): THREE.ShaderMaterial => once('beam', () => new THREE.ShaderMaterial({
  uniforms: cave, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  vertexShader: `varying vec3 vN, vW; varying float vY; void main(){ vY = uv.y; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec3 vN, vW; varying float vY; uniform float uTime;
    void main(){ vec3 eye = normalize(cameraPosition - vW); float soft = pow(abs(dot(normalize(vN), eye)), 2.2);
      gl_FragColor = vec4(vec3(1.0, 0.88, 0.66) * soft * (0.1 + 0.26 * vY) * (0.92 + 0.08 * sin(uTime + vW.y * 0.1)) * smoothstep(8.0, 50.0, length(cameraPosition - vW)), 1.0);
    }`,
}));

/** Glow-worms on the roof, twinkling. */
const wormMat = (): THREE.ShaderMaterial => once('worm', () => new THREE.ShaderMaterial({
  uniforms: cave, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `attribute float seed; varying float vA; uniform float uTime;
    void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); vA = (0.55 + 0.45 * sin(uTime * (0.7 + seed) + seed * 40.0)) * exp(p.z * 0.0042); gl_PointSize = clamp((240.0 + 260.0 * seed) / -p.z, 1.6, 9.0); gl_Position = projectionMatrix * p; }`,
  fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(0.3, 1.0, 0.82) * (1.0 - smoothstep(0.1, 1.0, d)) * vA * 1.3, 1.0); }`,
}));

/** Dust in the air, which is what shows how fast one goes in the dark. */
const dustMat = (): THREE.PointsMaterial => once('dust', () => new THREE.PointsMaterial({ color: 0xcbbf9f, size: 0.42, map: soft(), transparent: true, opacity: 0.6, depthWrite: false, fog: false }));
const batMat = (): THREE.MeshBasicMaterial => once('bat', () => new THREE.MeshBasicMaterial({ color: 0x1b1715, side: THREE.DoubleSide, fog: false }));

let halo: THREE.Texture | null = null;
/** A round spot of light with a soft edge. */
export function soft(): THREE.Texture {
  if (!halo) {
    const el = document.createElement('canvas'), c = el.getContext('2d')!, g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    el.width = el.height = 128;
    for (const [k, a] of [[0, 1], [0.12, 0.62], [0.35, 0.2], [0.7, 0.05], [1, 0]]) g.addColorStop(k, `rgba(255,255,255,${a})`);
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
    halo = new THREE.CanvasTexture(el);
  }
  return halo;
}
export function makeHalo(color: number, size: number, strength: number): THREE.Sprite {
  const s = new THREE.Sprite(once(`halo${color}-${strength}`, () => new THREE.SpriteMaterial({ map: soft(), color, opacity: strength, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })));
  s.scale.setScalar(size);
  return s;
}

export function makeDust(rnd: () => number): THREE.Points {
  const g = new THREE.BufferGeometry(), at = new Float32Array(260 * 3);
  for (let i = 0; i < at.length; i++) at[i] = rnd() * 90;
  g.setAttribute('position', new THREE.BufferAttribute(at, 3));
  const p = new THREE.Points(g, dustMat());
  p.frustumCulled = false;
  return p;
}
/** The same handful of dust, wherever one goes. */
export function blowDust(dust: THREE.Points, eye: V3): void {
  const at = dust.geometry.getAttribute('position') as THREE.BufferAttribute, a = at.array as Float32Array, c = [eye.x, eye.y, eye.z];
  for (let i = 0; i < a.length; i++) { const m = c[i % 3] - 45; a[i] = m + ((((a[i] - m) % 90) + 90) % 90); }
  at.needsUpdate = true;
}

// ---------------------------------------------------------------- rock

interface Glow { at: V3; color: THREE.Color; far: number }

/** A surface being put together, with its light. */
class Skin {
  pos: number[] = []; nor: number[] = []; tint: number[] = []; glow: number[] = []; bake: number[] = []; idx: number[] = [];
  get count(): number { return this.pos.length / 3; }
  mesh(smooth: boolean): THREE.Mesh | null {
    if (!this.idx.length) return null;
    const g = new THREE.BufferGeometry();
    for (const [name, list] of [['position', this.pos], ['tint', this.tint], ['glow', this.glow], ['bake', this.bake]] as const) g.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
    if (!smooth) g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setIndex(this.idx);
    if (smooth) g.computeVertexNormals();
    return new THREE.Mesh(g, rockMat());
  }
}

/** A stalactite (`up` is -1) or a stalagmite. */
export interface Tooth {
  x: number; y: number; z: number; long: number; r: number; up: 1 | -1; seed: number;
  /** Grown together with the one opposite: how thick it still is at its end. */
  waist: number;
  step: Step;
  /** It comes down when somebody flies near. */
  loose?: { mesh: THREE.Mesh; state: 'hangs' | 'shakes' | 'falls' | 'gone'; t: number; v: number; y0: number };
}
/** How thick it is at a share `t` of its length. */
export const thick = (q: Tooth, t: number): number => q.r * (q.waist + (1 - q.waist) * (q.up > 0 ? (1 - t) ** 0.8 * 0.95 : (1 - t) ** 1.25) + 0.7 * Math.exp(-t * 9)) + 0.1;

export interface Gem { at: V3; mesh: THREE.Group; taken: boolean; step: AnyStep }
export interface Job { q: number; run: () => void }

const CUBE = 48, GRID = 16, H = CUBE / GRID, D = GRID + 2;
const field = new Float32Array(D * D * D), corner = new Int32Array(D * D * D);

export class CaveScene {
  readonly root = new THREE.Group();
  readonly teeth: Tooth[] = [];
  readonly gems: Gem[] = [];
  readonly falls: { at: V3; on: V3; wide: number; wet: boolean }[] = [];
  private glows: Glow[] = [];
  private jobs: Job[] = [];
  private blocks: THREE.Mesh[] = [];
  private looked = 0;
  private spin: THREE.Object3D[] = [];
  private bats: { mesh: THREE.InstancedMesh; from: V3; to: V3; t: number; seed: number[] }[] = [];
  private dust: THREE.Points;

  constructor(readonly rock: Hollow, private rnd: () => number) {
    this.growTeeth();
    this.hangLamps();
    this.growCrystals();
    this.layGems();
    this.pour();
    this.plan();
    this.dust = makeDust(rnd);
    this.root.add(this.dust);
  }

  /** What lights up a place, for the aircraft in it. */
  lit(p: V3, out: THREE.Color): THREE.Color {
    out.setRGB(0, 0, 0);
    for (const g of this.glows) {
      const d = g.at.distanceTo(p);
      if (d < g.far) out.add(C.copy(g.color).multiplyScalar((1 - d / g.far) ** 2));
    }
    return out;
  }

  /** Cut more of the mountain: all that is needed as far as `q`, and after that as much as there is time for. */
  carve(q: number, ms: number): void {
    const end = performance.now() + ms;
    while (this.jobs.length && (this.jobs[0].q < q || performance.now() < end)) this.jobs.shift()!.run();
  }
  get left(): number { return this.jobs.length; }

  /** What is lost in the haze need not be drawn; a part of the list every frame. */
  cull(p: V3, open: number): void {
    const far = lerp(440, 760, open), n = Math.ceil(this.blocks.length / 12);
    for (let i = 0; i < n; i++) {
      const m = this.blocks[(this.looked = (this.looked + 1) % this.blocks.length)], b = m.geometry.boundingSphere!;
      m.visible = b.center.distanceTo(p) < far + b.radius;
    }
  }
  private block(mesh: THREE.Mesh | null): void {
    if (!mesh) return;
    mesh.geometry.computeBoundingSphere();
    mesh.matrixAutoUpdate = false;
    this.blocks.push(mesh);
    this.root.add(mesh);
  }

  // -------------------------------------------------------------- where things stand

  private growTeeth(): void {
    const { rock, rnd } = this, up = V(0, 1, 0), down = V(0, -1, 0);
    for (const s of rock.steps) {
      const much = ZONES[s.zone].teeth;
      if (!much || rock.sky(s.at.x, s.at.y, s.at.z) > 0.5) continue;
      for (let n = much * s.r * 0.15 + rnd(); n >= 1; n--) {
        const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * s.r * 0.95, p = V(s.at.x + Math.cos(a) * d, s.at.y, s.at.z + Math.sin(a) * d);
        if (rock.at(p.x, p.y, p.z) > -3) continue;
        const roof = rock.cast(p, up, 90), floor = rock.cast(p, down, 90), gap = roof + floor, wet = p.y - floor < LAKE && s.zone !== 'canyon', seed = rnd() * 99;
        if (roof >= 90 || floor >= 90 || gap < 12) continue;
        const both = !wet && rnd() < 0.2, hangs = both || wet || rnd() < 0.6, tooth = (dir: 1 | -1, long: number, waist: number): Tooth => ({ x: p.x, y: p.y + (dir > 0 ? -floor : roof), z: p.z, long, r: long * (dir > 0 ? 0.13 : 0.095) * (0.8 + rnd() * 0.5) + 0.35, up: dir, seed, waist, step: s });
        const share = both ? 0.46 + rnd() * 0.1 : 0;
        const pair = both ? [tooth(-1, gap * share + 0.3, 0.36), tooth(1, gap * (1 - share) + 0.3, 0.36)] : [tooth(hangs ? -1 : 1, clamp(gap * (0.22 + rnd() ** 1.5 * 0.55), 5, 44), 0)];
        if (both) pair[0].r = pair[1].r = Math.min(pair[0].r, pair[1].r, 3.4);
        // Rooted well inside the rock, or its edge would show where the roof is not level.
        for (const t of pair) { const root = 1.5 + t.r * 1.9; t.y -= t.up * root; t.long += root; }
        if (pair.every((t) => this.roomBy(t) > 8.2)) this.teeth.push(...pair);
      }
    }
  }

  /** How near the slalom comes to it. */
  private roomBy(t: Tooth): number {
    let best = Infinity;
    const steps = this.rock.steps;
    for (let i = 1; i < steps.length; i++) {
      const a = steps[i - 1].safe, b = steps[i].safe;
      if (steps[i].way !== steps[i - 1].way || Math.abs(a.x - t.x) > 50 || Math.abs(a.z - t.z) > 50) continue;
      const ux = b.x - a.x, uz = b.z - a.z, k = clamp(((t.x - a.x) * ux + (t.z - a.z) * uz) / Math.max(1e-3, ux * ux + uz * uz), 0, 1), y = a.y + (b.y - a.y) * k, h = ((y - t.y) * t.up) / t.long;
      if (h > 1 + 6 / t.long) continue;
      best = Math.min(best, Math.hypot(a.x + ux * k - t.x, a.z + uz * k - t.z) - thick(t, clamp(h, 0, 1)));
    }
    return best;
  }

  /** Cavers have been here before, and left lamps along the way. */
  private hangLamps(): void {
    const { rock } = this;
    for (const w of rock.ways) for (let i = w.from + 2, n = 0; i < w.to; i++) {
      const s = rock.steps[i];
      if (w.open || i % 7 || rock.sky(s.at.x, s.at.y, s.at.z) > 0.25 || (s.r > 38 && i % 14) || s.zone === 'crystal') continue;
      const dir = V(-s.on.z, 0, s.on.x).normalize().multiplyScalar(n++ % 2 ? 1 : -1).setY(s.r > 38 ? -0.9 : -0.35).normalize(), d = rock.cast(s.at, dir, 90);
      if (d >= 90) continue;
      const at = s.at.clone().addScaledVector(dir, d - 1.3);
      if (at.y < LAKE + 1) at.y = LAKE + 1.4; // on a float
      this.glows.push({ at: at.clone().addScaledVector(dir, -3), color: new THREE.Color(1.5, 0.86, 0.36), far: 62 });
      const lamp = new THREE.Mesh(BULB, once('bulb', () => new THREE.MeshBasicMaterial({ color: 0xffdf9e, fog: false })));
      lamp.position.copy(at);
      const ring = makeHalo(0xffb050, 15, 0.75);
      ring.position.copy(at);
      this.root.add(lamp, ring);
    }
  }

  private growCrystals(): void {
    const { rock, rnd } = this, pos: number[] = [], nor: number[] = [], col: number[] = [];
    const SHADES: Partial<Record<Zone, number[]>> = { crystal: [0x2fd0c4, 0x49a8f0, 0x8fe8d8], lake: [0x35c98f, 0x2fd0c4], narrows: [0xffa53d], flood: [0x35c98f], chimney: [0xffc65c], cathedral: [0xffb648, 0x3fc7c0], gallery: [0x6fd37a], plunge: [0x49a8f0, 0x2fd0c4], teeth: [0xffb648] };
    for (const s of rock.steps) {
      const shades = SHADES[s.zone];
      if (!shades || rock.sky(s.at.x, s.at.y, s.at.z) > 0.3) continue;
      const many = s.zone === 'crystal' ? 2 : s.zone === 'plunge' ? (s.i % 2 ? 1 : 0) : s.i % 5 === 2 ? 1 : 0;
      for (let n = 0; n < many; n++) {
        const a = rnd() * 6.283, dir = V(Math.cos(a), (rnd() - 0.62) * 1.5, Math.sin(a)).normalize(), d = rock.cast(s.at, dir, 100), at = s.at.clone().addScaledVector(dir, d);
        if (d >= 100 || at.y < LAKE + 2) continue;
        const out = rock.slope(at, V(0, 0, 0), 3).negate(), color = new THREE.Color(shades[Math.floor(rnd() * shades.length)]), big = (s.r > 38 ? 1.5 : 0.85) * (0.7 + rnd() * 0.6);
        for (let k = 0; k < 7; k++) {
          const lean = out.clone().add(V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(k ? 1.5 : 0.3)).normalize();
          prism(pos, nor, col, at.clone().addScaledVector(out, -1), lean, (k ? 2.5 + rnd() * 3.6 : 7.4) * big, (k ? 0.45 + rnd() * 0.45 : 1.05) * big, color);
        }
        this.glows.push({ at: at.clone().addScaledVector(out, 4.5), color: color.clone().multiplyScalar(s.zone === 'crystal' ? 1.5 : 1.25), far: s.r > 38 ? 66 : 46 });
        const ring = makeHalo(color.getHex(), 19 * big, 0.5);
        ring.position.copy(at).addScaledVector(out, 3);
        this.root.add(ring);
      }
    }
    const g = new THREE.BufferGeometry();
    for (const [name, list] of [['position', pos], ['normal', nor], ['color', col]] as const) g.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
    this.root.add(new THREE.Mesh(g, gemMat()));
  }

  /** Gold for the taking: most of it on the slalom, some of it behind something. */
  private layGems(): void {
    const { rock, rnd } = this, p = V(0, 0, 0);
    for (const w of rock.ways) {
      const every = w.id === 'narrows' || w.id === 'flood' ? 5 : w.id === 'chimney' ? 6 : 8;
      for (let i = w.from + 5; i < w.to - 2; i += every) {
        const s = rock.steps[i];
        if (w.id === 'out' && s.q > rock.length - 30) continue;
        for (let n = 0; n < 24; n++) {
          const wide = rnd() < 0.62 ? 2.5 : Math.min(s.r * 0.6, 24) * (1 - n / 30);
          p.copy(s.safe).add(V((rnd() - 0.5) * 2 * wide, (rnd() - 0.5) * 1.3 * wide, (rnd() - 0.5) * wide));
          if (rock.at(p.x, p.y, p.z) > -7 || p.y < LAKE + 5 || this.teeth.some((t) => Math.abs(t.x - p.x) < 12 && this.gap(t, p) < 5.5)) continue;
          const mesh = new THREE.Group(), stone = new THREE.Mesh(GOLD, once('gold', () => new THREE.MeshPhongMaterial({ color: 0xffb02e, emissive: 0xb06a08, specular: 0xfff0c0, shininess: 70, flatShading: true, fog: false })));
          mesh.add(stone, makeHalo(0xffc04a, 11, 0.6));
          mesh.position.copy(p);
          this.spin.push(stone);
          this.root.add(mesh);
          this.gems.push({ at: p.clone(), mesh, taken: false, step: s });
          break;
        }
      }
    }
  }

  /** From a point to the side of a tooth; below zero inside it. */
  gap(t: Tooth, p: V3): number {
    const h = ((p.y - t.y) * t.up) / t.long;
    if (h < -0.05 || h > 1.25) return Infinity;
    const side = Math.hypot(p.x - t.x, p.z - t.z) - thick(t, clamp(h, 0, 1));
    return h > 1 ? Math.hypot(Math.max(0, side), (h - 1) * t.long) : side;
  }

  /** Water, waterfalls, glow-worms, bats and the beam through the roof. */
  private pour(): void {
    const { rock, rnd, root } = this, up = V(0, 1, 0);
    const lake = new THREE.Mesh(new THREE.PlaneGeometry(640, 900).rotateX(-Math.PI / 2), poolMat(false)), stream = new THREE.Mesh(new THREE.PlaneGeometry(190, 560).rotateX(-Math.PI / 2), poolMat(true));
    lake.position.set(-40, LAKE, -2560);
    stream.position.set(-112, STREAM, -3570);
    root.add(lake, stream);
    // One beside the way, and two right across it: water does no harm.
    for (const [zone, k, off] of [['lake', 0.34, 0.5], ['lake', 0.62, 0], ['flood', 0.3, 0]] as const) {
      const all = rock.steps.filter((s) => s.zone === zone), s = all[Math.floor(all.length * k)], side = V(-s.on.z, 0, s.on.x).normalize(), at = s.safe.clone().addScaledVector(side, off * s.r), roof = at.y + rock.cast(at, up, 90) + 3, wide = s.r > 38 ? 26 : 20;
      const sheet = new THREE.Mesh(new THREE.CylinderGeometry(wide * 0.8, wide * 0.9, roof - LAKE, 20, 1, true, -0.75, 1.5), fallMat());
      sheet.position.copy(at).setY((roof + LAKE) / 2).addScaledVector(s.on, wide * 0.72 * -1);
      sheet.rotation.y = Math.atan2(s.on.x, s.on.z);
      root.add(sheet);
      this.falls.push({ at, on: s.on.clone().setY(0).normalize(), wide: wide * 0.55, wet: false });
      this.glows.push({ at: at.clone().setY(LAKE + 9), color: new THREE.Color(0.22, 0.75, 0.7), far: 60 });
    }
    const pts: number[] = [], seeds: number[] = [];
    for (const s of rock.steps) {
      if (s.zone !== 'lake' && s.zone !== 'flood') continue;
      for (let n = 0; n < (s.r > 38 ? 90 : 34); n++) {
        const a = rnd() * 6.283, d = Math.sqrt(rnd()) * s.r * 0.95, p = V(s.at.x + Math.cos(a) * d, s.at.y, s.at.z + Math.sin(a) * d);
        // In patches, as they really sit.
        if (lumps(p.x / 15, 0, p.z / 15) < -0.15 || rock.at(p.x, p.y, p.z) > -2) continue;
        pts.push(p.x, p.y + rock.cast(p, up, 80) - 0.5 - rnd() * 1.4, p.z);
        seeds.push(rnd());
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    g.setAttribute('seed', new THREE.Float32BufferAttribute(seeds, 1));
    root.add(new THREE.Points(g, wormMat()));
    for (const s of rock.steps) if (s.zone === 'lake' && s.r > 38 && s.i % 3 === 0) this.glows.push({ at: s.at.clone().setY(s.at.y + s.r * s.flat * 0.55), color: new THREE.Color(0.1, 0.42, 0.34), far: 95 });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(SKYLIGHT.r * 0.8, SKYLIGHT.r * 1.35, 112, 28, 1, true), beamMat());
    beam.position.set(SKYLIGHT.x, 8, SKYLIGHT.z);
    root.add(beam);
    for (const [zone, k] of [['teeth', 0.72], ['gallery', 0.3], ['chimney', 0.2], ['cathedral', 0.3]] as const) {
      const all = rock.steps.filter((s) => s.zone === zone), s = all[Math.floor(all.length * k)], n = 70, mesh = new THREE.InstancedMesh(BAT, batMat(), n);
      mesh.visible = false;
      mesh.frustumCulled = false;
      root.add(mesh);
      this.bats.push({ mesh, from: s.at.clone().setY(s.at.y + s.r * s.flat * 0.6), to: rock.ahead(s, 26).at.clone(), t: -1, seed: Array.from({ length: n * 3 }, rnd) });
    }
  }

  // -------------------------------------------------------------- cutting it out

  /** The list of blocks to cut and teeth to carve, nearest first. */
  private plan(): void {
    const { rock } = this, blocks = new Map<string, number>();
    for (const s of rock.steps) {
      const open = rock.ways[s.way].open, wide = open ? 74 : s.r + 22, lo = open ? (s.zone === 'gorge' ? -100 : -14) : s.at.y - wide, hi = open ? RIM + 10 : s.at.y + wide;
      for (let i = Math.floor((s.at.x - wide) / CUBE); i <= (s.at.x + wide) / CUBE; i++) for (let j = Math.floor(lo / CUBE); j <= hi / CUBE; j++) for (let k = Math.floor((s.at.z - wide) / CUBE); k <= (s.at.z + wide) / CUBE; k++) {
        const key = `${i},${j},${k}`;
        if (!(blocks.get(key)! <= s.q)) blocks.set(key, s.q);
      }
    }
    // The start of the first canyon, behind the aircraft, and the far end of the last one.
    for (const [key, q] of blocks) this.jobs.push({ q, run: () => { const [i, j, k] = key.split(',').map(Number); this.cut(i * CUBE, j * CUBE, k * CUBE); } });
    const h = SKYLIGHT, near = rock.find(V(h.x, h.bottom, h.z)).q - 60;
    for (let i = Math.floor((h.x - 24) / CUBE); i <= (h.x + 24) / CUBE; i++) for (let k = Math.floor((h.z - 24) / CUBE); k <= (h.z + 24) / CUBE; k++) for (let j = 0; j <= 1; j++) if (!blocks.has(`${i},${j},${k}`)) this.jobs.push({ q: near, run: () => this.cut(i * CUBE, j * CUBE, k * CUBE) });
    const lots = new Map<string, Tooth[]>();
    for (const t of this.teeth) {
      if (t.step.zone === 'loose' && t.up < 0 && !t.waist && t.long > 7 && t.seed % 1 < 0.45) {
        this.jobs.push({ q: t.step.q, run: () => {
          const skin = new Skin();
          this.carveTooth(skin, t);
          const mesh = skin.mesh(true)!;
          this.root.add(mesh);
          t.loose = { mesh, state: 'hangs', t: 0, v: 0, y0: t.y };
        } });
        continue;
      }
      const key = `${t.step.way}/${Math.floor(t.step.i / 9)}`;
      lots.set(key, [...(lots.get(key) ?? []), t]);
    }
    for (const lot of lots.values()) this.jobs.push({ q: lot[0].step.q, run: () => {
      const skin = new Skin();
      for (const t of lot) this.carveTooth(skin, t);
      this.block(skin.mesh(true));
    } });
    this.jobs.sort((a, b) => a.q - b.q);
  }

  /** Colour and light of one point of the surface, whose normal is given. */
  private paint(skin: Skin, x: number, y: number, z: number, nx: number, ny: number, nz: number, near: Step[], glows: Glow[], nook: number, pale: number, sky = this.rock.sky(x, y, z)): void {
    let a = near[0], b = near[0], da = Infinity, db = Infinity;
    for (const s of near) {
      const d = (s.at.x - x) ** 2 + (s.at.y - y) ** 2 + (s.at.z - z) ** 2;
      if (d < da) { b = a; db = da; a = s; da = d; } else if (d < db) { b = s; db = d; }
    }
    const m = clamp(0.5 + lumps(x / 31, y / 13, z / 31) * 0.85 + pale, 0, 1), k = db === Infinity ? 0 : da / (da + db);
    const mix = (s: Step, c: THREE.Color): THREE.Color => c.setHex(ZONES[s.zone].rock[0]).lerp(C2.setHex(ZONES[s.zone].rock[1]), m);
    mix(a, C).lerp(mix(b, C3), k);
    // Out in the open the rock is that of the canyon.
    if (sky > 0.3 && y > -95) C.lerp(C3.setHex(0xb5653a).lerp(C2.setHex(0xdba569), m), smoothstep(sky, 0.3, 0.8) * 0.8);
    skin.tint.push(C.r, C.g, C.b);
    let r = 0, g = 0, bl = 0;
    for (const q of glows) {
      const dx = q.at.x - x, dy = q.at.y - y, dz = q.at.z - z, d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (d >= q.far) continue;
      const e = (1 - d / q.far) ** 2 * (0.16 + 0.84 * Math.max(0, (nx * dx + ny * dy + nz * dz) / (d + 1e-3)));
      r += q.color.r * e; g += q.color.g * e; bl += q.color.b * e;
    }
    skin.glow.push(r, g, bl);
    skin.bake.push(sky, sky > 0.15 ? this.rock.sunny(x + nx, y + ny, z + nz, cave.uSun.value) : 0, nook);
  }

  private nearby(x: number, y: number, z: number, r: number): { near: Step[]; glows: Glow[] } {
    const c = V(x, y, z), steps = this.rock.steps, near = steps.filter((s) => s.at.distanceTo(c) < r + s.r + 30);
    return { near: near.length ? near : [this.rock.find(c)], glows: this.glows.filter((g) => g.at.distanceTo(c) < r + g.far) };
  }

  /** One block of the mountain, 48 metres each way: a vertex in every cell that the surface passes through. */
  private cut(x0: number, y0: number, z0: number): void {
    const { rock } = this, half = CUBE / 2, mid = rock.rough(x0 + half, y0 + half, z0 + half);
    if (mid > 59 && rock.rough(x0, y0, z0) > 59 && rock.rough(x0 + CUBE, y0 + CUBE, z0 + CUBE) > 59) return;
    let inside = 0;
    for (let k = 0, n = 0; k < D; k++) for (let j = 0; j < D; j++) for (let i = 0; i < D; i++, n++) if ((field[n] = rock.at(x0 + (i - 1) * H, y0 + (j - 1) * H, z0 + (k - 1) * H)) < 0) inside++;
    if (!inside || inside === field.length) return;
    const skin = new Skin(), { near, glows } = this.nearby(x0 + half, y0 + half, z0 + half, half * 1.74), J = D, K = D * D, N = D - 1;
    for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const o = i + j * J + k * K, v = [field[o], field[o + 1], field[o + J], field[o + J + 1], field[o + K], field[o + K + 1], field[o + K + J], field[o + K + J + 1]];
      let bits = 0;
      for (let c = 0; c < 8; c++) if (v[c] < 0) bits |= 1 << c;
      if (bits === 0 || bits === 255) continue;
      let px = 0, py = 0, pz = 0, n = 0;
      for (const [a, b] of EDGES) {
        if (v[a] < 0 === v[b] < 0) continue;
        const t = v[a] / (v[a] - v[b]);
        px += (a & 1) + ((b & 1) - (a & 1)) * t;
        py += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t;
        pz += (a >> 2) + ((b >> 2) - (a >> 2)) * t;
        n++;
      }
      px /= n; py /= n; pz /= n;
      // Towards the air.
      const nx = -lerp(lerp(v[1] - v[0], v[3] - v[2], py), lerp(v[5] - v[4], v[7] - v[6], py), pz), ny = -lerp(lerp(v[2] - v[0], v[3] - v[1], px), lerp(v[6] - v[4], v[7] - v[5], px), pz), nz = -lerp(lerp(v[4] - v[0], v[5] - v[1], px), lerp(v[6] - v[2], v[7] - v[3], px), py), l = Math.hypot(nx, ny, nz) || 1;
      const x = x0 + (i - 1 + px) * H, y = y0 + (j - 1 + py) * H, z = z0 + (k - 1 + pz) * H, ux = nx / l, uy = ny / l, uz = nz / l;
      corner[o] = skin.count;
      skin.pos.push(x, y, z);
      skin.nor.push(ux, uy, uz);
      this.paint(skin, x, y, z, ux, uy, uz, near, glows, clamp(0.2 - rock.rough(x + ux * 7, y + uy * 7, z + uz * 7) / 8, 0.2, 1), 0);
    }
    const quad = (a: number, b: number, c: number, d: number, flip: boolean): void => { if (flip) skin.idx.push(a, c, b, b, c, d); else skin.idx.push(a, b, c, b, d, c); };
    for (let k = 1; k < N; k++) for (let j = 1; j < N; j++) for (let i = 1; i < N; i++) {
      const o = i + j * J + k * K, v = field[o] < 0;
      if (v !== field[o + 1] < 0) quad(corner[o - J - K], corner[o - K], corner[o - J], corner[o], v);
      if (v !== field[o + J] < 0) quad(corner[o - 1 - K], corner[o - 1], corner[o - K], corner[o], v);
      if (v !== field[o + K] < 0) quad(corner[o - 1 - J], corner[o - J], corner[o - 1], corner[o], v);
    }
    this.block(skin.mesh(false));
  }

  private carveTooth(skin: Skin, t: Tooth): void {
    const { near, glows } = this.nearby(t.x, t.y + (t.up * t.long) / 2, t.z, t.long / 2 + 3), rings = Math.max(6, Math.round(t.long / 2.6)), around = 9, from = skin.count, sky = this.rock.sky(t.x, t.y + t.up * 3, t.z);
    for (let i = 0; i <= rings; i++) {
      const k = (i / rings) ** 0.9, y = t.y + t.up * k * t.long, r = thick(t, k) * (1 + 0.1 * Math.sin(y * 1.1 + t.seed)), bend = t.waist ? 0 : Math.sin(k * 2.2 + t.seed) * 0.05 * t.long * k * 0.3;
      for (let j = 0; j < around; j++) {
        const a = (j / around) * Math.PI * 2, w = r * (1 + 0.16 * Math.sin(a * 3 + t.seed + y * 0.12) + 0.08 * Math.sin(a * 5 - t.seed * 2)), cx = Math.cos(a), cz = Math.sin(a), x = t.x + cx * w + bend, z = t.z + cz * w;
        skin.pos.push(x, y, z);
        this.paint(skin, x, y, z, cx, t.up * 0.15, cz, near, glows, lerp(0.5, 1, Math.min(1, k * 3)), 0.22 + 0.1 * Math.sin(y * 0.9 + t.seed), sky);
      }
    }
    for (let i = 0; i < rings; i++) for (let j = 0; j < around; j++) {
      const a = from + i * around + j, b = from + i * around + ((j + 1) % around), c = a + around, d = b + around;
      if (t.up > 0) skin.idx.push(a, c, b, b, c, d);
      else skin.idx.push(a, b, c, b, d, c);
    }
  }

  // -------------------------------------------------------------- life

  update(dt: number, p: V3, eye: V3): void {
    cave.uTime.value += dt;
    for (const s of this.spin) s.rotation.y += dt * 2.2;
    for (const g of this.gems) g.mesh.visible = !g.taken && g.at.distanceToSquared(p) < 330 * 330;
    blowDust(this.dust, eye);
    for (const b of this.bats) {
      if (b.t < 0 && b.from.distanceTo(p) < 150) { b.t = 0; b.mesh.visible = true; }
      if (b.t < 0 || b.t > 9) { b.mesh.visible = false; continue; }
      b.t += dt;
      for (let i = 0; i < b.mesh.count; i++) {
        const [u, v, w] = b.seed.slice(i * 3, i * 3 + 3), t = Math.max(0, b.t - u * 1.5), k = Math.min(1, t / 6), s = t * (2 + v * 2) + w * 20, out = 5 + 16 * Math.sin(k * Math.PI);
        O.position.lerpVectors(b.from, b.to, k).add(T.set(Math.sin(s) * out * (0.4 + u), Math.sin(s * 1.3 + 2) * out * 0.5 - k * 6, Math.cos(s * 0.9) * out * (0.4 + w)));
        O.rotation.set(0.2, Math.atan2(b.from.x - b.to.x, b.from.z - b.to.z) + Math.sin(s) * 0.8, Math.sin(b.t * 24 + i * 2) * 0.7);
        O.scale.setScalar(t > 0 ? 0.8 + v * 0.5 : 0.001);
        O.updateMatrix();
        b.mesh.setMatrixAt(i, O.matrix);
      }
      b.mesh.instanceMatrix.needsUpdate = true;
    }
  }
}

const C = new THREE.Color(), C2 = new THREE.Color(), C3 = new THREE.Color(), O = new THREE.Object3D(), T = V(0, 0, 0);
const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
const lasting = <G extends THREE.BufferGeometry>(g: G): G => { g.userData.shared = true; return g; };
const BULB = lasting(new THREE.SphereGeometry(0.5, 10, 8)), GOLD = lasting(new THREE.OctahedronGeometry(1.5).scale(0.8, 1.25, 0.8));
const BAT = lasting(new THREE.BufferGeometry());
BAT.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.5, 0, 0, 0.5, 1.5, 0.5, 0.1, 0, 0, 0.5, 0, 0, -0.5, -1.5, 0.5, 0.1], 3));

/** A six-sided crystal with a point on it. */
function prism(pos: number[], nor: number[], col: number[], at: V3, dir: V3, long: number, r: number, color: THREE.Color): void {
  const turn = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir), put = (x: number, y: number, z: number): V3 => V(x, y, z).applyQuaternion(turn).add(at), tip = put(0, long, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * 6.2832, b = ((i + 1) / 6) * 6.2832, p = [put(Math.cos(a) * r, 0, Math.sin(a) * r), put(Math.cos(b) * r, 0, Math.sin(b) * r), put(Math.cos(a) * r, long * 0.76, Math.sin(a) * r), put(Math.cos(b) * r, long * 0.76, Math.sin(b) * r)];
    for (const [q, n] of [[[p[0], p[2], p[1]], 0], [[p[1], p[2], p[3]], 0], [[p[2], tip, p[3]], 1]] as [V3[], number][]) {
      const m = V(Math.cos((a + b) / 2), n * 0.7, Math.sin((a + b) / 2)).normalize().applyQuaternion(turn);
      for (const v of q) {
        const k = 0.55 + 0.45 * Math.min(1, v.distanceTo(at) / long);
        pos.push(v.x, v.y, v.z);
        nor.push(m.x, m.y, m.z);
        col.push(color.r * k, color.g * k, color.b * k);
      }
    }
  }
}
