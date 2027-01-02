import * as THREE from 'three';
import { Built } from './built';
import { grain, type Job } from './cavern';
import { prepare, type Beast } from './flesh';
import { BARNS, CORN, NAMES, POND, ROWS, ground, rise, roofOver, rowGap, type Barn, type Farm, type Zone } from './farm';
import { HAZE, LOOK, Skin, indoor, marks, once, plateMat } from './surfaces';

/** What the Giant's Farm looks like: hides, wool and feathers, barns, grass, corn and the ground itself. */

type V3 = THREE.Vector3;

/** Out of doors it is a summer's morning, whatever it is like inside. */
export const morning = {
  uAir: { value: new THREE.Color(0xa9c4cc) }, uThick: { value: 0.00027 },
  uSun: { value: new THREE.Vector3(0.43, 0.8, 0.43).normalize() }, uSunC: { value: new THREE.Color(1.5, 1.28, 0.92) },
  uLand: { value: null as THREE.Texture | null },
};
/** The ground near the way as a picture: its colour, and how thick the grass is. */
const LAND = { x: -760, s: -1100, w: 1520, l: 8600, m: 6.6 };
let land: THREE.DataTexture | null = null;
function landMap(): THREE.DataTexture {
  if (land) return land;
  const w = Math.round(LAND.w / LAND.m), h = Math.round(LAND.l / LAND.m), d = new Uint8Array(w * h * 4), c = new THREE.Color();
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const g = ground(LAND.x + ((i + 0.5) * LAND.w) / w, LAND.s + ((j + 0.5) * LAND.l) / h, c), o = (j * w + i) * 4;
    d[o] = Math.sqrt(c.r) * 255; d[o + 1] = Math.sqrt(c.g) * 255; d[o + 2] = Math.sqrt(c.b) * 255; d[o + 3] = g * 255;
  }
  const t = new THREE.DataTexture(d, w, h);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return (land = t);
}
const ON_LAND = `uniform sampler2D uLand; vec2 onLand(vec2 p){ return vec2((p.x - ${LAND.x}.0) / ${LAND.w}.0, (-p.y - ${LAND.s}.0) / ${LAND.l}.0); }`;

const LOOKS = {
  more: `uniform vec3 uSun, uSunC; ${ON_LAND}
    float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
    float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
    vec4 tri(vec3 p){ vec3 w = vM * vM; return texture2D(uGrain, p.zy) * w.x + texture2D(uGrain, p.xz) * w.y + texture2D(uGrain, p.xy) * w.z; }`,
  looks: `else if (k == ${LOOK.hide} || k == ${LOOK.patch} || k == ${LOOK.tabby}) { // short hair, lying towards the tail
        float hair = tri(vL * vec3(0.19, 0.19, 0.031)).b * 0.6 + tri(vL * vec3(0.083, 0.083, 0.021) + 0.37).b * 0.4, lum = dot(vTint, vec3(0.3, 0.6, 0.1));
        if (k == ${LOOK.patch}) {
          vec3 q = vL / 27.0 + vSeed * 7.31; float m = n3(q) * 0.72 + n3(q * 2.3) * 0.28 + 0.02 * (hair - 0.5), e = fwidth(m) + 0.012;
          if (lum > 0.55) c = mix(c, vec3(0.021, 0.018, 0.017), smoothstep(0.49 - e, 0.49 + e, m)); else c *= 0.72 + 0.56 * m;
        } else if (k == ${LOOK.tabby}) { float m = sin(vL.y * 0.75 + n3(vL / 9.0) * 5.0); c *= 1.0 - 0.45 * smoothstep(0.1, 0.5, m); }
        c *= 0.84 + 0.32 * hair; h = hair * 0.2 * near; gloss = 0.12;
        float rim = pow(1.0 - max(dot(normalize(vN), eye), 0.0), 3.0); self = c * rim * 0.35 * mix(0.3, 1.0, uOpen);
      } else if (k == ${LOOK.wool}) { float curl = tri(vL / 7.0).b * 0.6 + tri(vL / 2.6).b * 0.4; c *= 0.66 + 0.62 * curl; h = curl * 1.1 * near; gloss = 0.0; self = c * 0.1 * uOpen * pow(1.0 - max(dot(normalize(vN), eye), 0.0), 2.0); }
      else if (k == ${LOOK.plume}) { // feathers, one row over the next
        vec2 q = vec2(a.x > a.y ? vL.y : vL.x, vL.z) / vec2(3.4, 4.6); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 p = fract(q) - vec2(0.5, 0.0); float d = length(p * vec2(1.0, 0.9)), fine = clamp(1.3 - fwidth(q.y) * 2.5, 0.0, 1.0), edge = smoothstep(0.5, 0.95, d);
        c *= mix(1.0, (1.03 - 0.26 * edge) * (0.9 + 0.18 * hash(floor(q))), fine) * (1.0 - 0.16 * fine * (1.0 - smoothstep(0.0, 0.05, abs(p.x)))); h = -edge * 0.35 * near; gloss = 0.35;
      } else if (k == ${LOOK.hay}) { float s1 = tri(vL * vec3(0.34, 0.34, 0.06)).b, s2 = tri(vL * vec3(0.07, 0.3, 0.33)).b; c *= 0.55 + 0.5 * s1 + 0.4 * s2; h = (s1 + s2) * 0.5 * near; gloss = 0.1; if (flat_ && length(vec2(dFdx(vN.x), dFdy(vN.x))) < 0.001) c *= 0.95; }
      else if (k == ${LOOK.litter}) { float s1 = texture2D(uGrain, u / vec2(3.0, 22.0)).b, s2 = texture2D(uGrain, u.yx / vec2(3.4, 25.0) + 0.3).b, s3 = texture2D(uGrain, (u.x + u.y) * vec2(0.05, 0.0) + (u.x - u.y) * vec2(0.0, 0.3)).b; c *= 0.4 + 0.42 * s1 + 0.36 * s2 + 0.22 * s3; c = mix(c, vec3(0.16, 0.1, 0.05), 0.55 * smoothstep(0.55, 0.8, dirt)); h = (s1 + s2) * 0.3 * near; gloss = 0.05; }
      else if (k == ${LOOK.board}) { // upright boards with a lath over each joint
        float n = floor(u.x / 11.0), e = abs(fract(u.x / 11.0) - 0.5) * 11.0, lath = smoothstep(4.3, 4.5, e), old = texture2D(uGrain, vec2(u.x / 3.0, u.y / 60.0)).b;
        c *= (0.8 + 0.22 * hash(vec2(n, 3.0))) * (0.68 + 0.5 * old) * (1.0 - 0.25 * seam(u.x + 1.2, 11.0, 0.12)); c = mix(c, c * 0.45 + vec3(0.06, 0.05, 0.04), smoothstep(0.66, 0.84, old) * 0.5 + 0.35 * (1.0 - smoothstep(0.0, 34.0, vL.y + dirt * 18.0))); h = lath * 0.5 * near; gloss = 0.1;
      } else if (k == ${LOOK.tin}) { // a roof: sheets with ribs, or rows of tiles
        bool tiles = vTint.r > vTint.b * 1.6; float down = abs(vL.x);
        if (tiles) { float row = floor(down / 6.0), y = fract(down / 6.0), x = -vL.z / 7.0 + 0.5 * mod(row, 2.0), fine = clamp(1.4 - fwidth(down) / 4.0, 0.0, 1.0); c *= mix(0.9, (0.74 + 0.42 * hash(vec2(floor(x), row))) * (0.62 + 0.5 * smoothstep(0.0, 0.2, y)) * (0.8 + 0.25 * sin(fract(x) * 3.1416)), fine); h = y * 0.5 * near; gloss = 0.1; }
        else { float rib = 1.0 - smoothstep(0.5, 1.1, abs(fract(vL.z / 15.0) - 0.5) * 15.0); c *= (0.84 + 0.24 * dirt) * (0.9 + 0.3 * rib); c = mix(c, vec3(0.28, 0.13, 0.06), 0.55 * smoothstep(0.62, 0.8, texture2D(uGrain, vec2(vL.z / 21.0, down / 120.0)).b)); h = rib * 0.6 * near; gloss = 0.6; }
      } else if (k == ${LOOK.leaf}) { float v = tri(vL / 11.0).b, w = tri(vL / 3.7).b; c *= 0.42 + 0.7 * v + 0.45 * w; c = mix(c, c * vec3(1.5, 1.3, 0.6), smoothstep(0.55, 0.9, w) * 0.5); h = (v + w) * 1.3 * near; gloss = 0.15; }
      else if (k == ${LOOK.pane}) { // the sky in a window, and its bars
        float bar = max(seam(vL.y, 18.0, 0.7), seam(u.x, 17.0, 0.7)); self = vTint * mix(0.9, 0.34 + 0.25 * max(0.0, vM.z + 0.3), uOpen) * (1.0 - bar) * (0.86 + 0.2 * dirt); c = vec3(0.75, 0.7, 0.6) * bar; gloss = 0.9;
      } else if (k == ${LOOK.mud}) { float w = smoothstep(0.52, 0.62, dirt); c *= 0.62 + 0.5 * grit; h = grit * 0.5 * near * (1.0 - w); c = mix(c, c * 0.5, w); gloss = 0.15 + 1.2 * w; self = vec3(0.05, 0.06, 0.065) * w; }
      else if (k == ${LOOK.pond}) { // still water with the sky in it
        vec2 q = vW.xz; float w1 = texture2D(uGrain, q / 61.0 + uTime * 0.008).b, w2 = texture2D(uGrain, q / 23.0 - uTime * 0.013).b; h = (w1 * 0.9 + w2 * 0.4) * 1.5; vec3 wn = normalize(vec3((w1 - 0.5) * 0.24, 1.0, (w2 - 0.5) * 0.24)); float f = 0.04 + 0.96 * pow(1.0 - max(dot(wn, eye), 0.0), 4.0);
        c *= 0.3; self = mix(vTint * 0.2, mix(vec3(0.62, 0.74, 0.78), vec3(0.2, 0.42, 0.62), clamp(reflect(-eye, wn).y * 1.4, 0.0, 1.0)), f) + uSunC * pow(max(dot(reflect(-eye, wn), uSun), 0.0), 420.0) * 2.0; gloss = 1.0;
      } else if (k == ${LOOK.stone}) { float row = floor(u.y / 9.0), x = u.x + 7.0 * mod(row, 2.0) + 3.0 * hash(vec2(row, 1.0)), line = max(seam(x, 15.0, 0.35), seam(u.y, 9.0, 0.35)); c *= (0.66 + 0.4 * hash(vec2(floor(x / 15.0 + 0.5), floor(u.y / 9.0 + 0.5)))) * (0.72 + 0.5 * grit); c = mix(c, vec3(0.46, 0.42, 0.35), line * 0.7); h = (grit * 0.3 - line * 0.5) * near; }
      else if (k == ${LOOK.shirt}) { vec2 q = abs(fract(vL.xy / 7.0) - 0.5) * 2.0; float f = clamp(fwidth(vL.x + vL.y) / 7.0, 0.01, 0.5), v1 = smoothstep(0.5 - f, 0.5 + f, q.x), v2 = smoothstep(0.5 - f, 0.5 + f, q.y); c = mix(c, c * 0.14, (v1 + v2) * 0.5) * (0.85 + 0.25 * grit); gloss = 0.03; }
      else if (k == ${LOOK.paint}) { c *= 0.9 + 0.12 * dirt; gloss = 1.2; if (uOpen > 0.5) self = uSunC * 0.5 * pow(max(dot(reflect(-eye, normalize(vN)), uSun), 0.0), 50.0) + c * 0.0; }
      else if (k == ${LOOK.neon}) { self = vTint; c = vec3(0.0); }
      else if (k == ${LOOK.ground}) {
        vec2 q = onLand(vW.xz); float in_ = step(0.002, min(min(q.x, q.y), min(1.0 - q.x, 1.0 - q.y))), b1 = texture2D(uGrain, vW.xz / 139.0).a, b2 = texture2D(uGrain, vW.xz / 31.0).b, b3 = texture2D(uGrain, vW.xz / 7.3).b; vec4 m = texture2D(uLand, q + (vec2(b2, b1) - 0.5) * vec2(0.008, 0.0016));
        c = mix(vTint, m.rgb * m.rgb, in_); float grass = mix(0.6, m.a, in_); c *= (0.66 + 0.34 * b1 + 0.36 * b2) * mix(1.0, 0.66 + 0.6 * b3, near); c = mix(c, c * vec3(1.16, 1.06, 0.66), smoothstep(0.5, 0.75, b1) * grass);
        h = (b2 + b3) * 0.5 * near; gloss = 0.0;
      }`,
};
const SUNLIT = 'uSunC * max(dot(n, uSun), 0.0) * (0.35 + 0.65 * getShadowMask())';
const outMat = (): THREE.ShaderMaterial => plateMat('farm out', { ...LOOKS, sun: SUNLIT, open: 1, reads: morning });
const inMat = (): THREE.ShaderMaterial => plateMat('farm in', { ...LOOKS, open: 0, reads: { uSun: morning.uSun, uSunC: morning.uSunC, uLand: morning.uLand } });

/** Grass and corn: leaves that sway, by the thousand. */
const bladeMat = (kind: 'grass' | 'corn'): THREE.ShaderMaterial => once(`blades ${kind}`, () => new THREE.ShaderMaterial({
  uniforms: { ...indoor, ...morning, uEye: { value: new THREE.Vector3() }, uGrain: { value: grain() } }, side: THREE.DoubleSide,
  vertexShader: `attribute vec3 tint; attribute vec4 spot; varying vec3 vW, vC; varying float vUp; uniform float uTime; uniform vec3 uEye; ${ON_LAND}
    void main(){ vec3 p = position; float c = cos(spot.w * 6.2832), s = sin(spot.w * 6.2832); p.xz = mat2(c, s, -s, c) * p.xz; vec3 at = vec3(spot.x, 0.0, spot.y); float tall = spot.z; vC = tint;
      ${kind === 'grass' ? `const float R = 210.0; at.xz = uEye.xz + mod(at.xz - uEye.xz + R, 2.0 * R) - R; float far = distance(at.xz, uEye.xz); vec4 land = texture2D(uLand, onLand(at.xz)); tall *= smoothstep(0.35, 0.9, land.a) * (1.0 - smoothstep(R * 0.72, R, far)); vC = mix(vC, land.rgb * land.rgb * vC * 5.5, step(vC.r, 0.5)); if (fract(spot.w * 37.0) > 0.16) { if (tint.r > 0.5) tall = 0.0; }` : ''}
      p *= tall; float y = p.y; p.xz += vec2(sin(uTime * 1.3 + at.x * 0.05 + at.z * 0.03), cos(uTime * 1.1 + at.z * 0.06)) * y * ${kind === 'grass' ? '0.1' : '0.012'};
      vUp = clamp(position.y, 0.0, 1.0); vW = at + p; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
  fragmentShader: `varying vec3 vW, vC; varying float vUp; uniform vec3 uSun, uSunC, uSky; ${HAZE}
    void main(){ vec3 n = normalize(cross(dFdx(vW), dFdy(vW))), eye = cameraPosition - vW; float far = length(eye), d = abs(dot(n, uSun)), through = pow(max(dot(-eye / far, uSun), 0.0), 3.0);
      vec3 o = vC * (uSky * 1.1 + uSunC * (0.35 + 0.5 * d + 0.5 * through)) * (${kind === 'grass' ? '0.34 + 0.8 * vUp' : '0.5 + 0.5 * vUp'}); gl_FragColor = vec4(haze(film(o), far), 1.0);
      #include <colorspace_fragment>
    }`,
}));

/** A leaf as a strip: from a point, out along an angle, rising and then hanging over. */
function leaf(out: { p: number[]; c: number[] }, turn: number, y: number, long: number, up: number, hang: number, wide: number, color: THREE.Color, n = 4): void {
  const c = Math.cos(turn), s = Math.sin(turn), at = (t: number, q: number): number[] => { const r = long * t, w = (q * wide * Math.sin(Math.min(1, t * 1.15 + 0.16) * Math.PI)) / 2; return [c * r - s * w, y + up * t - hang * t * t, s * r + c * w]; };
  for (let i = 0; i < n; i++) { const a = at(i / n, -1), b = at(i / n, 1), d = at((i + 1) / n, -1), e = at((i + 1) / n, 1); for (const v of [a, b, d, b, e, d]) { out.p.push(...v); out.c.push(color.r, color.g, color.b); } }
}
function many(shape: { p: number[]; c: number[] }, spots: number[], mat: THREE.Material): THREE.Mesh {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(shape.p, 3));
  g.setAttribute('tint', new THREE.Float32BufferAttribute(shape.c, 3));
  g.setAttribute('spot', new THREE.InstancedBufferAttribute(new Float32Array(spots), 4));
  g.instanceCount = spots.length / 4;
  const m = new THREE.Mesh(g, mat);
  m.frustumCulled = false;
  return m;
}

export class Acres extends Built<Farm> {
  private herd: { mesh: THREE.Mesh; far: number; away: () => boolean; at: V3; r: number }[] = [];
  private grass: THREE.Mesh;
  /** The animals in the order in which one comes to them. */
  private queue: Beast[] = [];

  constructor(rock: Farm, rnd: () => number) {
    super(rock, inMat());
    this.range = 900;
    this.far = 2600;
    morning.uLand.value = landMap();
    this.strew(rnd, (way) => (way === 'corn' || way === 'hens' ? 6 : way === 'pond' || way === 'pigs' ? 8 : 10), () => new THREE.Mesh(EGG, eggMat()));
    this.plan(() => [{ q: -2, run: () => this.land() }, ...BARNS.map((b) => ({ q: -1, run: () => this.barn(b) })), { q: 3300, run: () => this.corn(rnd) }, ...this.animals()]);
    this.addDust(rnd);
    // Nothing to see, but what is in it is compiled before the flight and not at the first barn door.
    for (const m of [inMat(), bladeMat('corn')]) this.root.add(new THREE.Mesh(NOTHING, m));
    // Tufts of grass that are always round about.
    const tuft = { p: [] as number[], c: [] as number[] }, green = new THREE.Color(0.2, 0.24, 0.13), pale = new THREE.Color(0.24, 0.25, 0.15), flower = new THREE.Color();
    for (let i = 0; i < 6; i++) leaf(tuft, i * 1.05 + (i % 2) * 0.3, 0, 0.35 + (i % 3) * 0.12, 0.85 + (i % 2) * 0.3, 0.12 + (i % 3) * 0.08, 0.1, i % 2 ? green : pale, 3);
    for (let i = 0; i < 6; i++) leaf(tuft, i * 1.047, 1.02, 0.2, 0.06, 0.02, 0.17, flower.setRGB(0.95, 0.88, 0.66), 1);
    const spots: number[] = [];
    for (let i = 0; i < 9000; i++) spots.push(rnd() * 420, rnd() * 420, 5 + rnd() * 7, rnd());
    this.root.add((this.grass = many(tuft, spots, bladeMat('grass'))));
  }

  protected paint(room: string): THREE.Material { return room === 'out' ? outMat() : this.mat; }
  protected dress(o: THREE.Object3D): void { if ((o as THREE.Mesh).material === outMat()) o.castShadow = o.receiveShadow = true; }

  private animals(): Job[] {
    const first = new Map<Beast, number>();
    const jobs = this.rock.beasts.map((b) => {
      let q = 1e6;
      for (const s of this.rock.steps) if (s.q < q && Math.abs(s.at.z - b.at.z) < (b.is.room === 'out' ? 700 : 420)) q = s.q;
      first.set(b, b.is.kind === 'cloud' ? -1 : q);
      return { q: b.is.kind === 'cloud' ? -1 : q - 180, run: () => {
        for (const mesh of b.meshes(this.paint(b.is.room), b.is.room === 'out' ? [] : this.lights(b.is.room))) {
          if (b.is.room === 'out' && b.is.kind !== 'cloud') mesh.castShadow = mesh.receiveShadow = true;
          this.herd.push({ mesh, far: b.is.kind === 'cloud' ? 1e5 : b.is.room !== 'out' ? 620 : Math.min(2600, 500 + b.r * 16), away: () => !!b.is.away, at: b.at, r: b.r });
          this.hull.add(mesh);
        }
      } };
    });
    this.queue = [...this.rock.beasts].sort((a, b) => first.get(a)! - first.get(b)!);
    return jobs;
  }

  /** To cut an animal takes longer than a frame, so that is done bit by bit well before it is wanted. */
  carve(q: number, ms: number): void {
    const ready = !ms || prepare(this.queue, performance.now() + ms);
    super.carve(q, ready ? ms : 0);
  }

  /** The ground, near and far, and the pond. */
  private land(): void {
    const skin = new Skin(), c = new THREE.Color(), xs = [...marks(-5200, -760, [], 120), ...marks(-760, 760, [], 76).slice(1), ...marks(760, 5200, [], 120).slice(1)], ss = [...marks(-4200, -1100, [], 140), ...marks(-1100, 7500, [], 76).slice(1), ...marks(7500, 11500, [], 140).slice(1)];
    skin.coat('ground', 0xffffff);
    const at = xs.map((x) => ss.map((s) => { const e = 20, n = new THREE.Vector3(rise(x - e, s) - rise(x + e, s), 2 * e, rise(x, s + e) - rise(x, s - e)).normalize(), i = skin.put(x, rise(x, s), -s, n.x, n.y, n.z); ground(x, s, c); skin.tint.splice(i * 3, 3, c.r, c.g, c.b); return i; }));
    for (let a = 1; a < xs.length; a++) for (let b = 1; b < ss.length; b++) skin.quad(at[a - 1][b - 1], at[a][b - 1], at[a - 1][b], at[a][b]);
    const mesh = skin.mesh(outMat())!;
    this.block(mesh, true);
    mesh.castShadow = false;
    const water = new Skin().coat('pond', 0x3f7a78), mid = water.put(POND.x, 0.7, -POND.s, 0, 1, 0), ring = Array.from({ length: 73 }, (_, i) => { const a = (i * Math.PI) / 36, k = 1 + 0.03 * Math.sin(a * 5) + 0.02 * Math.sin(a * 9 + 1); return water.put(POND.x + Math.cos(a) * POND.a * k, 0.7, -POND.s - Math.sin(a) * POND.b * k, 0, 1, 0); });
    for (let i = 0; i < 72; i++) water.quad(mid, ring[i], ring[i + 1], ring[i + 1]);
    const wet = water.mesh(outMat())!;
    this.block(wet, true);
    wet.castShadow = false;
  }

  /** A barn from outside, and its roof from below. */
  private barn(b: Barn): void {
    const { rock } = this, skin = new Skin(), mid = (b.x0 + b.x1) / 2, holes = rock.rooms.filter((r) => r.x0 > b.x0 - 1 && r.x1 < b.x1 + 1 && r.s0 < b.s1 && r.s1 > b.s0 && (r.s0 < b.s0 || r.s1 > b.s1)), y = (x: number, h: number): number => Math.min(h, roofOver(b, x));
    for (const [s, n, doors] of [[b.s0, 1, holes.filter((r) => r.s0 < b.s0)], [b.s1, -1, holes.filter((r) => r.s1 > b.s1)]] as const) {
      const xs = marks(b.x0, b.x1, [mid, ...doors.flatMap((r) => [r.x0, r.x1])], 30), ys = marks(0, b.ridge, [b.eave, ...doors.flatMap((r) => [r.y0, r.y1])], 30), z = -s + n * 0.4;
      skin.coat(...b.wall);
      for (let i = 1; i < xs.length; i++) for (let j = 1; j < ys.length; j++) {
        const u = (xs[i] + xs[i - 1]) / 2, v = (ys[j] + ys[j - 1]) / 2;
        if (doors.some((r) => u > r.x0 && u < r.x1 && v > r.y0 && v < r.y1) || (y(xs[i], ys[j - 1]) < ys[j - 1] && y(xs[i - 1], ys[j - 1]) < ys[j - 1])) continue;
        skin.quad(skin.put(xs[i - 1], y(xs[i - 1], ys[j - 1]), z, 0, 0, n), skin.put(xs[i], y(xs[i], ys[j - 1]), z, 0, 0, n), skin.put(xs[i - 1], y(xs[i - 1], ys[j]), z, 0, 0, n), skin.put(xs[i], y(xs[i], ys[j]), z, 0, 0, n));
      }
      // White boards along the edges, round the doors, and on the doors, which stand open.
      const trim = (x: number, h0: number, w: number, h: number, d = 3): void => skin.piece({ t: 'box', x, y: h0 + h / 2, z: z + n * d * 0.5, a: w / 2, b: h / 2, c: d / 2, look: 'plain', color: b.trim });
      for (const q of [b.x0 + 4, b.x1 - 4]) trim(q, 0, 8, b.eave);
      for (const r of doors) {
        const w = r.x1 - r.x0, h = r.y1 - Math.max(0, r.y0);
        for (const q of [-1, 1]) trim((r.x0 + r.x1) / 2 + q * (w / 2 + 3), r.y0, 6, h + 6, 4);
        trim((r.x0 + r.x1) / 2, r.y1, w, 6, 4);
        for (const q of [-1, 1]) {
          const x = (r.x0 + r.x1) / 2 + q * (w * 0.75 + 7), put = (dx: number, dy: number, pw: number, ph: number, look: 'board' | 'plain', color: number, d: number, lean = 0): void => { const from = skin.pos.length / 3; skin.piece({ t: 'box', x: 0, y: 0, z: z + n * d, a: pw / 2, b: ph / 2, c: 1.2, look, color }); for (let i = from; i < skin.pos.length / 3; i++) { const a = skin.pos[i * 3], e = skin.pos[i * 3 + 1]; skin.pos[i * 3] = x + dx + a * Math.cos(lean) - e * Math.sin(lean); skin.pos[i * 3 + 1] = r.y0 + h / 2 + dy + a * Math.sin(lean) + e * Math.cos(lean); } };
          put(0, 0, w / 2, h, 'board', b.wall[0] === 'stone' ? 0x8a5a34 : b.wall[1], 5);
          for (const e of [-1, 1]) { put((e * (w / 2 - 5)) / 2, 0, 5, h, 'plain', b.trim, 6.6); put(0, e * (h / 2 - 2.5), w / 2, 5, 'plain', b.trim, 6.6); put(0, 0, 4, Math.hypot(w / 2, h) - 8, 'plain', b.trim, 6.2, e * Math.atan2(w / 2, h)); }
        }
      }
    }
    for (const [x, n] of [[b.x0, -1], [b.x1, 1]]) { skin.coat(...b.wall); const ss = marks(b.s0, b.s1, [], 60), q = x + n * 0.4; for (let i = 1; i < ss.length; i++) skin.quad(skin.put(q, 0, -ss[i - 1], n, 0, 0), skin.put(q, 0, -ss[i], n, 0, 0), skin.put(q, b.eave + 2, -ss[i - 1], n, 0, 0), skin.put(q, b.eave + 2, -ss[i], n, 0, 0)); }
    // The roof, thick enough to have an edge.
    const half = (b.x1 - b.x0) / 2, slope = (b.ridge - b.eave) / half, wide = half + 15, l = Math.hypot(1, slope), f = -b.s0 + 17, e = -b.s1 - 17;
    for (const q of [-1, 1]) {
      const X = (w: number): number => mid + q * w, Y = (w: number, up: number): number => b.ridge - w * slope + up;
      for (const [up, k] of [[7, 1], [1, -1]]) { skin.coat('tin', b.roof); const zs = marks(e, f, [], 90); for (let i = 1; i < zs.length; i++) skin.quad(skin.put(X(0), Y(0, up), zs[i - 1], (k * q * slope) / l, k / l, 0), skin.put(X(wide), Y(wide, up), zs[i - 1], (k * q * slope) / l, k / l, 0), skin.put(X(0), Y(0, up), zs[i], (k * q * slope) / l, k / l, 0), skin.put(X(wide), Y(wide, up), zs[i], (k * q * slope) / l, k / l, 0)); }
      skin.coat('plain', b.trim);
      for (const [z, k] of [[f, 1], [e, -1]]) skin.quad(skin.put(X(0), Y(0, 8), z, 0, 0, k), skin.put(X(wide), Y(wide, 8), z, 0, 0, k), skin.put(X(0), Y(0, -3), z, 0, 0, k), skin.put(X(wide), Y(wide, -3), z, 0, 0, k));
      skin.quad(skin.put(X(wide), Y(wide, 7), f, q, 0, 0), skin.put(X(wide), Y(wide, 7), e, q, 0, 0), skin.put(X(wide), Y(wide, 0), f, q, 0, 0), skin.put(X(wide), Y(wide, 0), e, q, 0, 0));
    }
    this.block(skin.mesh(outMat()), true);
    if (!b.hollow) return;
    const top = rock.rooms.filter((r) => r.y1 > b.eave && r.x0 > b.x0 - 1 && r.x1 < b.x1 + 1 && r.x1 - r.x0 > 200 && r.s0 > b.s0 && r.s1 < b.s1)[0], under = new Skin(), xs = marks(top.x0, top.x1, [mid], 14), ss = marks(top.s0, top.s1, [], 14);
    under.lamps = this.lights(top.id);
    under.coat('planks', 0x8a6040);
    const at = xs.map((x) => ss.map((s) => under.put(x, roofOver(b, x) - 8, -s, (Math.sign(mid - x) * slope) / l, -1 / l, 0, 0.8)));
    for (let i = 1; i < xs.length; i++) for (let j = 1; j < ss.length; j++) under.quad(at[i - 1][j - 1], at[i][j - 1], at[i - 1][j], at[i][j]);
    for (let s = b.s0 + 30; s < b.s1 - 10; s += 45) for (const q of [-1, 1]) for (let w = 0; w < half - 8; w += 24) { const n = Math.min(24, half - 8 - w), x = mid + q * (w + n / 2); under.piece({ t: 'box', x, y: roofOver(b, x) - 12, z: -s, a: n / 2 + 1, b: 3 + slope * 4, c: 2.5, look: 'planks', color: 0x6a4a30 }); }
    this.block(under.mesh(this.mat));
  }

  private corn(rnd: () => number): void {
    const plant = { p: [] as number[], c: [] as number[] }, green = new THREE.Color(0x4f8a34), light = new THREE.Color(0x78a844), stem = new THREE.Color(0x8aa04a), gold = new THREE.Color(0xe0b040), silk = new THREE.Color(0xc9a468);
    for (let i = 0; i < 4; i++) leaf(plant, i * 0.785, 0, 0.0001, 0, 0, 0.02, stem, 1);
    for (const t of [0, 2.1, 4.2]) { const c = Math.cos(t) * 0.014, s = Math.sin(t) * 0.014, d = Math.cos(t + 2.1) * 0.014, e = Math.sin(t + 2.1) * 0.014; for (const v of [[c, 0, s], [d, 0, e], [c * 0.5, 0.96, s * 0.5], [d, 0, e], [d * 0.5, 0.96, e * 0.5], [c * 0.5, 0.96, s * 0.5]]) { plant.p.push(...v); plant.c.push(stem.r, stem.g, stem.b); } }
    for (let i = 0; i < 9; i++) leaf(plant, i * 2.5 + (i % 2) * 0.4, 0.12 + i * 0.085, 0.3 - i * 0.012, 0.2, 0.3, 0.062, i % 2 ? green : light, 5);
    for (const [t, y] of [[0.6, 0.42], [3.6, 0.52]]) { for (let i = 0; i < 5; i++) { const o = { p: [] as number[], c: [] as number[] }; leaf(o, i * 1.257, 0, 0.036, 0.17, 0, 0.05, i % 2 ? gold : light, 3); for (let j = 0; j < o.p.length; j += 3) { plant.p.push(o.p[j] + Math.cos(t) * (0.03 + o.p[j + 1] * 0.3), y + o.p[j + 1], o.p[j + 2] + Math.sin(t) * (0.03 + o.p[j + 1] * 0.3)); } plant.c.push(...o.c); } }
    for (let i = 0; i < 7; i++) leaf(plant, i * 0.9, 0.94, 0.07, 0.14, 0.04, 0.014, silk, 2);
    const spots: number[] = [];
    for (const x of ROWS) for (let s = CORN.s0 + 4; s < CORN.s1; s += 8.5) if (!rowGap(x, s)) spots.push(x + (rnd() - 0.5) * 3, -(s + (rnd() - 0.5) * 3), 104 + rnd() * 18, rnd());
    const m = many(plant, spots, bladeMat('corn'));
    m.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3((CORN.x0 + CORN.x1) / 2, 50, -(CORN.s0 + CORN.s1) / 2), 380);
    m.frustumCulled = true;
    this.block(m, true);
  }

  cull(p: V3, open: number): void {
    super.cull(p, open);
    for (const h of this.herd) h.mesh.visible = !h.away() && h.at.distanceTo(p) < h.far + h.r;
  }

  update(dt: number, p: V3, eye: V3): void {
    super.update(dt, p, eye);
    (this.grass.material as THREE.ShaderMaterial).uniforms.uEye.value.copy(eye);
    this.grass.visible = this.rock.hull(p.x, p.y, p.z) > -60;
  }
}

const NOTHING = new THREE.BufferGeometry();
NOTHING.userData.shared = true;

/** A golden egg. */
const EGG = ((): THREE.BufferGeometry => {
  const g = new THREE.LatheGeometry(Array.from({ length: 15 }, (_, i) => { const t = (i / 14) * Math.PI; return new THREE.Vector2(Math.sin(t) * 2 * (1 - 0.17 * -Math.cos(t)), -Math.cos(t) * 2.7); }), 20);
  g.userData.shared = true;
  return g;
})();
const eggMat = (): THREE.Material => once('egg', () => new THREE.MeshPhongMaterial({ color: 0xf0b02c, emissive: 0x9a5a08, specular: 0xfff0c0, shininess: 70, fog: false }));
export const title = (zone: string): string => NAMES[zone as Zone];
