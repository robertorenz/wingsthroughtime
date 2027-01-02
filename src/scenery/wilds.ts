import * as THREE from 'three';
import { rope } from './blaze';
import { cave } from './cavern';
import type { Fall, Reach, Slide, Timber } from './country';
import { DYES, bladeMat, leafMat, planting, shape } from './greens';
import { Outside, STONES, fallMat, keep, lit, mistMat } from './outside';
import { once } from './surfaces';
import { GATE_Z, SEA_Z, type Limb, type Valley } from './valley';

/** What the Great River looks like: water, falls, rock and soil, and the woods in September. */

type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const { clamp, lerp, smoothstep } = THREE.MathUtils;
// ---------------------------------------------------------------- materials
/** Rock where it is steep, and what grows or lies there where it is not; gravel and wet stone along the water. */
const landMat = (): THREE.MeshLambertMaterial => lit('land', {}, {
  vars: 'attribute vec3 rock, soil; attribute vec2 lie; varying vec3 vRock, vSoil, vM; varying vec2 vLie;',
  give: 'vRock = rock; vSoil = soil; vLie = lie; vM = normal;',
  color: `vec3 m = normalize(vM), w = pow(abs(m), vec3(4.0)); w /= w.x + w.y + w.z; float far = length(vViewPosition), near = 1.0 - smoothstep(90.0, 420.0, far);
    vec3 ga, gb, gc; vec4 a = tri(vW / 43.0, w, ga), b = tri(vW / 11.0, w, gb), c = tri(vW / 3.1, w, gc); float h = a.b * 0.5 + b.b * 0.32 + c.b * 0.18 * near + 0.09 * (1.0 - near);
    float red = smoothstep(0.12, 0.3, vRock.r - vRock.b), y = vW.y + (a.a - 0.5) * 7.0 + (b.b - 0.5) * 2.0;
    float band = texture2D(uGrain, vec2(y * 0.013, 0.37)).a, thin = smoothstep(0.38, 0.62, texture2D(uGrain, vec2(y * 0.046, 0.71)).a), crack = smoothstep(0.62, 0.78, b.b * 0.6 + c.b * 0.4);
    vec3 stone = vRock * (0.5 + 0.85 * h) * mix(1.0, 0.62 + 0.75 * band, 0.35 + 0.6 * red) * mix(1.0, 0.74 + 0.4 * thin, 0.3 + 0.6 * red) * (1.0 - 0.3 * crack * near);
    stone = mix(stone, mix(vRock, vec3(0.9, 0.72, 0.5), 0.5) * (0.6 + 0.6 * h), red * smoothstep(0.6, 0.72, band) * 0.55);
    stone = mix(stone, vec3(0.1, 0.13, 0.045) * (0.6 + 0.9 * h), (1.0 - red) * smoothstep(0.52, 0.72, a.a + m.y * 0.2) * 0.6);
    vec3 ground = vSoil * (0.5 + 0.5 * b.b + 0.34 * a.a + 0.2 * (c.b - 0.5) * near); ground = mix(ground, ground * vec3(1.5, 1.05, 0.5), smoothstep(0.5, 0.7, b.a) * 0.6); ground = mix(ground, vec3(0.15, 0.095, 0.045) * (0.6 + 0.8 * c.b), smoothstep(0.56, 0.78, a.a) * 0.6);
    float soft = smoothstep(0.56, 0.78, m.y + (a.b - 0.5) * 0.32 + (b.b - 0.5) * 0.18), shore = 1.0 - smoothstep(1.1, 2.9, vLie.x + (b.b - 0.5) * 2.0);
    float pebble = texture2D(uGrain, vW.xz / 2.3).b; vec3 gravel = mix(vec3(0.29, 0.265, 0.225), vRock, 0.45) * (0.45 + 0.9 * mix(0.5, pebble, near)) * (0.8 + 0.4 * b.a);
    vec3 o = mix(stone, mix(ground, gravel, shore), soft); o *= 1.0 - 0.5 * (1.0 - smoothstep(0.1, 0.9, vLie.x + (c.b - 0.5) * 0.5)); // wet
    diffuseColor.rgb = o * (0.55 + 0.45 * vLie.y); tilt = (ga * 1.1 + gb * 0.95 + gc * 0.7 * near) * mix(1.0, 0.4, soft) * (1.0 - 0.7 * smoothstep(200.0, 1200.0, far)); tilt -= m * dot(tilt, m);`,
  normal: 'normal = normalize(normal - (viewMatrix * vec4(tilt, 0.0)).xyz);',
});

export const barkMat = (): THREE.MeshLambertMaterial => lit('bark', { color: 0x6a5643 }, {
  vars: 'varying vec2 vB;', give: 'vB = uv;',
  color: 'float s = texture2D(uGrain, vec2(vB.y * 2.0, vB.x / 19.0)).b, moss = smoothstep(0.5, 0.75, texture2D(uGrain, vec2(vB.y, vB.x / 31.0)).a + (normalize(vNormal).y) * 0.15); diffuseColor.rgb *= 0.35 + 1.1 * s; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.1, 0.14, 0.035) * (0.5 + s), moss * 0.7); relief = s * 0.16;',
  normal: 'normal = bend(normal, relief);',
});

/** The river: it runs the way it flows, breaks where it is quick, and shows the sky and its banks. */
export const waterMat = (): THREE.MeshLambertMaterial => lit('water', { color: 0xffffff }, {
  vars: 'attribute vec4 flow; attribute vec2 edge; attribute vec3 rock; varying vec4 vF; varying vec2 vE; varying vec3 vBank;',
  give: 'vF = flow; vE = edge; vBank = rock;',
  color: `vec3 eye = normalize(cameraPosition - vW); float far = length(vViewPosition), quick = length(vF.xy), rough = vF.z, t1 = fract(uTime * 0.21), t2 = fract(uTime * 0.21 + 0.5), mixd = abs(1.0 - 2.0 * t1), calm = 1.0 - smoothstep(250.0, 1400.0, far);
    vec2 go = vF.xy * 4.7, p = vW.xz + (texture2D(uGrain, vW.xz / 97.0).xy - 0.5) * 9.0; mat2 askew = mat2(0.8, 0.6, -0.6, 0.8); vec4 a = mix(texture2D(uGrain, (p - go * t1) / 29.0), texture2D(uGrain, (p - go * t2) / 29.0 + 0.4), mixd), b = mix(texture2D(uGrain, askew * (p - go * t1 * 1.2) / 10.3), texture2D(uGrain, askew * (p - go * t2 * 1.2) / 10.3 + 0.7), mixd), c = texture2D(uGrain, p / 61.0 + uTime * 0.006);
    vec2 s = ((a.xy - 0.5) * 0.8 + (b.xy - 0.5) * 0.55) * (0.1 + 0.3 * rough + 0.03 * quick) * (0.25 + 0.75 * calm) + (c.xy - 0.5) * 0.05; vec3 n = normalize(vec3(-s.x, 1.0, -s.y)); float f = 0.03 + 0.97 * pow(1.0 - max(dot(n, eye), 0.0), 5.0);
    vec3 r = reflect(-eye, n); float up = clamp(r.y, 0.0, 1.0); vec3 sky = mix(vec3(0.66, 0.74, 0.76), vec3(0.11, 0.3, 0.55), smoothstep(0.02, 0.7, up)), bank = vBank * (0.3 + 0.4 * b.b);
    sky = mix(sky, bank, (1.0 - smoothstep(0.08, 0.4, up + (a.b - 0.5) * 0.25)) * vE.y);
    vec3 deep = mix(vec3(0.012, 0.075, 0.07), vec3(0.11, 0.12, 0.045), (1.0 - smoothstep(0.0, 7.0, vE.x)) * 0.75), water = deep * (0.75 + 0.5 * a.b);
    float lace = a.b * 0.5 + b.b * 0.5, foam = smoothstep(0.74 - 0.5 * vF.w, 0.9 - 0.36 * vF.w, lace + 0.1 * rough) * smoothstep(0.02, 0.25, vF.w + rough * 0.3); foam = max(foam, (1.0 - smoothstep(0.0, 1.6, abs(vE.x + (b.b - 0.5) * 3.0))) * smoothstep(0.4, 0.6, a.b) * 0.5 * min(1.0, quick));
    diffuseColor.rgb = mix(water * 0.6, vec3(0.86, 0.91, 0.9), foam); relief = foam; vec3 glance = sky * f + vec3(1.0, 0.9, 0.7) * pow(max(dot(r, uSun), 0.0), 260.0) * 2.2 + water * 0.35;`,
  shine: 'totalEmissiveRadiance += glance * (1.0 - relief);',
});
/** A rainbow stands opposite the sun, for whoever looks into the spray. */
const bowMat = (): THREE.ShaderMaterial => once('wild bow', () => new THREE.ShaderMaterial({
  uniforms: { uTime: cave.uTime }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  vertexShader: 'varying vec3 vW; varying vec2 vU; void main(){ vU = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `varying vec3 vW; varying vec2 vU; void main(){ float r = length(vU - vec2(0.5, 0.0)) * 2.0, k = (r - 0.8) / 0.12; if (k < 0.0 || k > 1.0) discard; vec3 c = k > 0.5 ? mix(vec3(0.75, 0.8, 0.1), vec3(1.0, 0.18, 0.05), (k - 0.5) * 2.0) : mix(vec3(0.05, 0.35, 0.8), vec3(0.15, 0.8, 0.25), k * 2.0);
    gl_FragColor = vec4(c * sin(k * 3.1416) * 0.34 * smoothstep(0.0, 0.25, vU.y) * smoothstep(60.0, 160.0, distance(vW, cameraPosition)), 1.0); }`,
}));
const mapleMat = (): THREE.MeshLambertMaterial => once('maple', () => new THREE.MeshLambertMaterial({ color: 0xff7a1c, emissive: 0xc43208, emissiveIntensity: 0.75, side: THREE.DoubleSide }));

// ---------------------------------------------------------------- plants
const MAPLE = keep(((): THREE.BufferGeometry => {
  const s = new THREE.Shape(), half: [number, number][] = [[0.05, -1], [0.06, -0.45], [0.5, -0.55], [0.45, -0.36], [0.98, 0.02], [0.84, 0.1], [0.94, 0.42], [0.6, 0.34], [0.53, 0.5], [0.24, 0.2], [0.36, 0.78], [0.2, 0.7], [0, 1.1]];
  s.moveTo(0, -1);
  for (const [x, y] of half) s.lineTo(x, y);
  for (const [x, y] of [...half].reverse()) s.lineTo(-x, y);
  return new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 1 }).translate(0, 0, -0.05).scale(1.7, 1.7, 1.7);
})());
// ---------------------------------------------------------------- all of it

export class Wilds extends Outside<Valley> {
  readonly falls: { at: V3; on: V3; half: number; top: number; low: number; horn: number; wet: boolean; /** How far it leaps out. */ arc: number }[] = [];
  protected readonly soil = landMat();
  private trees: { t: Timber; group: THREE.Group }[] = [];
  private rocks: { s: Slide; mesh: THREE.Mesh }[] = [];

  constructor(land: Valley, rnd: () => number) {
    super(land);
    this.ground();
    this.sea();
    for (const [way] of land.rivers.entries()) this.river(way);
    for (const f of land.falls) this.fall(f, rnd);
    this.wash(rnd);
    planting(land.plants, (q, run) => this.jobs.push({ q, run }), (mesh, far, from) => this.part(mesh, far, from));
    for (const l of land.limbs) this.jobs.push({ q: l.q - 330, run: () => this.limb(l, rnd) });
    for (const s of land.stones) this.stone(s.at, s.r, s.kind, s.q);
    for (const t of land.timbers) this.timber(t);
    for (const s of land.slides) { const mesh = new THREE.Mesh(this.dyed(STONES[Math.floor(s.r) % 4], s.from, 9), landMat()); mesh.scale.setScalar(s.r); mesh.castShadow = true; mesh.position.copy(s.from); this.rocks.push({ s, mesh }); this.root.add(mesh); }
    this.birds(rnd, [[0, 0.3], [0, 0.72], [3, 0.3], [6, 0.36], [6, 0.74], [6, 0.82]]);
    this.strew(rnd, (way) => (way === 'rapids' || way === 'slot' ? 7 : 9), (p) => (land.water(p.x, p.z) ?? -99) + 3, () => new THREE.Mesh(MAPLE, mapleMat()));
    this.ready(rnd, [barkMat(), waterMat(), landMat(), fallMat(true), fallMat(false), mistMat(), bowMat()], [leafMat(), bladeMat()]);
  }

  /** Colours, height over the water and light in the nooks for a piece of ground. */
  protected paint(g: THREE.BufferGeometry, nook: ArrayLike<number> | null): THREE.BufferGeometry {
    const p = g.getAttribute('position'), rock = new Float32Array(p.count * 3), soil = new Float32Array(p.count * 3), lie = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
      const s = this.land.spot(p.getX(i), p.getZ(i)), r = this.land.rivers[s.way][s.i];
      rock.set([r.rock.r, r.rock.g, r.rock.b], i * 3); soil.set([r.soil.r, r.soil.g, r.soil.b], i * 3);
      lie[i * 2] = p.getY(i) - s.level; lie[i * 2 + 1] = nook ? nook[i] : 1;
    }
    g.setAttribute('rock', new THREE.BufferAttribute(rock, 3)); g.setAttribute('soil', new THREE.BufferAttribute(soil, 3)); g.setAttribute('lie', new THREE.BufferAttribute(lie, 2));
    return g;
  }

  // -------------------------------------------------------------- water

  private sea(): void {
    // The sea.
    const sea = new THREE.PlaneGeometry(12000, 7000, 60, 36).rotateX(-Math.PI / 2).translate(0, -0.25, SEA_Z - 3400 - 300), n = sea.getAttribute('position').count, flow = new Float32Array(n * 4), edge = new Float32Array(n * 2), rock = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { flow.set([0, -0.25, 0.35, 0.03], i * 4); edge.set([40, 0], i * 2); rock.set([0.05, 0.07, 0.05], i * 3); }
    sea.setAttribute('flow', new THREE.BufferAttribute(flow, 4)); sea.setAttribute('edge', new THREE.BufferAttribute(edge, 2)); sea.setAttribute('rock', new THREE.BufferAttribute(rock, 3));
    sea.computeBoundingSphere();
    this.part(new THREE.Mesh(sea, waterMat()), 1e5);
  }

  private river(way: number): void {
    const { land } = this, river = land.rivers[way], falls = land.falls.filter((f) => f.way === way), cuts = [0, ...falls.map((f) => f.i), river.length - 1], stones = land.stones;
    for (let k = 1; k < cuts.length; k++) for (let from = cuts[k - 1]; from < cuts[k]; from += 20) {
      const to = Math.min(cuts[k], from + 20), a = cuts[k - 1], b = cuts[k], up = falls[k - 2], down = falls[k - 1];
      this.jobs.push({ q: river[from].q - 900, run: () => {
        const N = 14, pos: number[] = [], flow: number[] = [], edge: number[] = [], rock: number[] = [], idx: number[] = [], near = stones.filter((s) => Math.abs(s.at.z - river[from].z) < 170 && Math.abs(s.at.x - river[from].x) < 190);
        for (let i = from; i <= to; i++) {
          const c = river[i], quick = c.zone === 'lake' ? 0.12 : c.zone === 'rapids' ? 2.1 : c.zone === 'stairs' ? 1.8 : c.zone === 'delta' ? 0.25 : c.zone === 'horse' ? 1 : 0.85, calm = smoothstep(Math.min(i, river.length - 1 - i), 0, 16), wild = 0.03 + (c.zone === 'rapids' ? 0.24 : c.zone === 'stairs' ? 0.15 : 0) * calm;
          const before = down ? Math.exp(-(b - i) * 0.16) : 0, after = up ? Math.exp(-(i - a) * 0.075) : 0;
          for (let j = 0; j <= N; j++) {
            const v = ((j / N) * 2 - 1) * (c.half + 7), e = Math.min(1.5, (v / c.half) ** 2), slip = (down ? down.horn * e * clamp(1 - (b - i) / 24, 0, 1) : 0) + (up ? (up.horn * e - 2) * clamp(1 - (i - a) / 24, 0, 1) : 0), x = c.x - c.uz * v + c.ux * slip, z = c.z + c.ux * v + c.uz * slip, level = i === a && up ? up.low : i === b && down ? down.top : c.level;
            let foam = wild + before * 0.3 + after * 0.58;
            for (const s of near) { const dx = x - s.at.x, dz = z - s.at.z, l = dx * c.ux + dz * c.uz, w = Math.abs(dz * c.ux - dx * c.uz); if (l > -s.r * 1.3 && l < s.r * 5 && w < s.r * 1.5) foam += 0.55 * (1 - w / (s.r * 1.5)) * (1 - Math.max(0, l) / (s.r * 5)); }
            pos.push(x, level, z); flow.push(c.ux * quick * (1 + before * 2), c.uz * quick * (1 + before * 2), clamp(wild * 1.5 + after, 0, 1), Math.min(0.66, foam)); edge.push(c.half + c.bank * 0.3 - Math.abs(v), c.zone === 'lake' || c.zone === 'delta' ? 0.25 : c.zone === 'horse' ? 0.5 : 1);
            const red = c.rim - c.level > 90 ? 1 : 0.28; rock.push(c.rock.r * 0.8 * red, c.rock.g * 0.8 * red, c.rock.b * 0.7 * red);
            if (i < to && j < N) { const o = (i - from) * (N + 1) + j; idx.push(o, o + 1, o + N + 1, o + 1, o + N + 2, o + N + 1); }
          }
        }
        const g = new THREE.BufferGeometry();
        for (const [name, l, s] of [['position', pos, 3], ['flow', flow, 4], ['edge', edge, 2], ['rock', rock, 3]] as const) g.setAttribute(name, new THREE.Float32BufferAttribute(l, s));
        g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
        if (g.getAttribute('normal').getY(0) < 0) { const i = g.getIndex()!; for (let t = 0; t < i.count; t += 3) { const s = i.getX(t); i.setX(t, i.getX(t + 1)); i.setX(t + 1, s); } g.computeVertexNormals(); }
        const m = new THREE.Mesh(g, waterMat());
        m.receiveShadow = true;
        this.part(m, 3600);
      } });
    }
  }
  private fall(f: Fall, rnd: () => number): void {
    const c = f.at, high = f.top - f.low, out = (v: number, d: number, k: number): V3 => { const s = f.horn * Math.min(1.5, (v / f.half) ** 2) + Math.sqrt(d) * 0.95 * k + (k > 1 ? 1.2 : 0) - 0.5; return V(c.x - c.uz * v + c.ux * s, f.top + 0.05 - d, c.z + c.ux * v + c.uz * s); };
    const n = Math.max(10, Math.round(f.half / 2.4)), m = Math.max(8, Math.round(high / 6));
    for (const [k, wide] of [[1, 1.02], [1.3, 0.9]]) this.curtain((j, i) => out(((j / n) * 2 - 1) * f.half * wide, (i / m) ** 1.6 * (high + 1), k), f.half * 2, n, m, k > 1, 3600);
    this.falls.push({ at: V(c.x, 0, c.z), on: V(c.ux, 0, c.uz), half: f.half, top: f.top, low: f.low, horn: f.horn, wet: false, arc: 1.05 });
    const big = clamp(high / 160, 0.12, 1), spots: V3[] = [];
    for (let i = 0; i < 16 + f.half * 0.75; i++) { const v = (rnd() * 2 - 1) * f.half; spots.push(out(v, high, 1).addScaledVector(V(c.ux, 0, c.uz), 2 + rnd() * 20 * (0.4 + big)).setY(f.low + rnd() * 4)); }
    this.mist(spots, 15 + 30 * big, 12 + high * 0.45, 0.3, rnd);
    if (high < 50) return;
    const bow = new THREE.Mesh(new THREE.PlaneGeometry(high * 1.5, high * 0.75).translate(0, high * 0.375, 0), bowMat());
    bow.position.set(c.x + c.ux * (40 + high * 0.1), f.low, c.z + c.uz * (40 + high * 0.1));
    bow.rotation.y = Math.atan2(c.ux, c.uz);
    bow.renderOrder = 5;
    this.part(bow, 1500, -Infinity, new THREE.Sphere(bow.position, high));
  }
  /** Brooks that come over the rim of the canyons and down the steps of their walls. */
  private wash(rnd: () => number): void {
    const { land } = this;
    for (const [way, k, side, broad = 0] of [[3, 0.275, 1, 15], [3, 0.395, -1, 19], [3, 0.62, 1, 15], [5, 0.16, 1, 12], [6, 0.245, -1, 24], [6, 0.255, 1, 22], [3, 0.33, -1], [3, 0.45, 1], [3, 0.56, -1], [3, 0.71, 1], [3, 0.85, -1], [4, 0.42, -1], [5, 0.34, 1], [5, 0.72, -1], [6, 0.13, 1]]) {
      const c = land.reach(way, k), all = c.half + c.bank + c.run + 8, wide = broad || 4 + rnd() * 5, n = broad ? 14 : 5, m = 46, line: V3[] = [];
      for (let i = 0; i <= m; i++) { const d = lerp(all, c.half + c.bank * 0.2, i / m), x = c.x - c.uz * d * side, z = c.z + c.ux * d * side; line.push(V(x, Math.max(c.level, land.ground(x, z)) + 1.9, z)); }
      for (let i = 1; i <= m; i++) line[i].y = Math.min(line[i].y, line[i - 1].y);
      const x = V(c.ux, 0, c.uz);
      this.curtain((j, i) => line[i].clone().addScaledVector(x, ((j / n) * 2 - 1) * wide * (0.8 + 0.5 * (i / m))), wide * 2, n, m, !broad, 2200, 0.16);
      this.mist(Array.from({ length: 9 + broad * 1.5 }, () => line[m].clone().add(V((rnd() - 0.5) * (12 + broad), 0, (rnd() - 0.5) * (12 + broad * 1.6)))), 13 + broad * 0.7, 12 + broad, 0.26, rnd);
    }
    // Water that runs over an arch and falls across the way: one flies through it.
    for (const [way, k, high, r, skew] of [[3, 0.57, 74, 11, 8], [4, 0.44, 44, 5, 5], [5, 0.28, 64, 9, 8]]) {
      const c = land.reach(way, k), w = c.half + c.bank + c.run * 0.55, half = c.half * 0.82, at = (v: number, d: number): V3 => { const a = v / w; return land.over(way, k, v, Math.max(0, high * (1 - 0.34 * a * a) + skew * a + r * 0.2 - d)).add(V(c.ux, 0, c.uz).multiplyScalar(skew * 0.5 * a - r - 1.5)); };
      this.curtain((j, i) => at(((j / 12) * 2 - 1) * half, (i / 16) ** 1.3 * (high + skew + r)), half * 2, 12, 16, true, 1500);
      this.mist(Array.from({ length: 16 }, () => land.over(way, k, (rnd() * 2 - 1) * half, 1).add(V(c.ux, 0, c.uz).multiplyScalar(-r - 1.5 + (rnd() - 0.5) * 9))), 14, 13, 0.24, rnd);
      this.falls.push({ at: V(c.x - c.ux * (r + 1.5), 0, c.z - c.uz * (r + 1.5)), on: V(c.ux, 0, c.uz), half, top: c.level + high, low: c.level, horn: 0, wet: false, arc: 0 });
    }
  }

  // -------------------------------------------------------------- what grows

  private limb(l: Limb, rnd: () => number): void {
    const wood = rope(l, 9), m = new THREE.Mesh(wood, barkMat());
    m.castShadow = m.receiveShadow = true;
    this.part(m, 900);
    if (!l.leafy) { // the stumps of its boughs
      const a = l.points[0], b = l.points[l.points.length - 1];
      for (let i = 0; i < 5; i++) { const at = a.clone().lerp(b, 0.3 + i * 0.14), d = V(rnd() - 0.5, rnd() * 0.7 + 0.1, rnd() - 0.5).normalize(), g = rope({ points: [at, at.clone().addScaledVector(d, 2.2), at.clone().addScaledVector(d, 4).add(V(0, 0.5, 0))], r: [0.4, 0.26, 0.1] }, 5), s = new THREE.Mesh(g, barkMat()); s.castShadow = true; this.part(s, 420); }
      return;
    }
    const n = 15, mesh = new THREE.InstancedMesh(shape('bush', false), leafMat(), n), o = new THREE.Object3D(), hue = rnd(), dye = DYES[l.q > 6000 ? 'oak' : 'willow'], c = new THREE.CatmullRomCurve3(l.points);
    for (let i = 0; i < n; i++) { c.getPoint(0.34 + (i / (n - 1)) * 0.66, o.position); const s = 4.6 + rnd() * 3.4; o.position.y -= s * 0.4; o.position.x += (rnd() - 0.5) * 3; o.position.z += (rnd() - 0.5) * 5; o.scale.set(s, s * 0.8, s); o.rotation.set(0, rnd() * 6, 0); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); mesh.setColorAt(i, this.A.setHex(dye[Math.floor((hue + rnd() * 0.4) * dye.length) % dye.length]).multiplyScalar(0.8 + rnd() * 0.4)); }
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.computeBoundingSphere();
    this.part(mesh, 900);
  }
  /** A stone of the kind that the ground is made of there. */
  private dyed(shape_: THREE.BufferGeometry, at: V3, high: number): THREE.BufferGeometry {
    const g = shape_.clone(), n = g.getAttribute('position').count, s = this.land.spot(at.x, at.z), c = this.land.rivers[s.way][s.i], rock = new Float32Array(n * 3), lie = new Float32Array(n * 2), p = g.getAttribute('position');
    g.userData = {};
    for (let i = 0; i < n; i++) { rock.set([c.rock.r, c.rock.g, c.rock.b], i * 3); lie.set([high > 8 ? 9 : at.y + p.getY(i) * high - s.level, 1], i * 2); }
    g.setAttribute('rock', new THREE.BufferAttribute(rock, 3)); g.setAttribute('soil', new THREE.BufferAttribute(rock, 3)); g.setAttribute('lie', new THREE.BufferAttribute(lie, 2));
    return g;
  }
  private stone(at: V3, r: number, kind: number, q: number): void {
    this.jobs.push({ q: q - 800, run: () => {
      const m = new THREE.Mesh(this.dyed(STONES[kind], at, r), landMat());
      m.position.copy(at); m.scale.set(r * 1.04, r * 0.96, r * 1.04); m.rotation.y = at.x + at.z;
      m.castShadow = m.receiveShadow = true;
      this.part(m, 260 + r * 110, -Infinity, new THREE.Sphere(at, r));
    } });
  }
  private timber(t: Timber): void {
    const group = new THREE.Group(), m = new THREE.InstancedMesh(shape('fir', false), leafMat(), 1);
    m.setMatrixAt(0, new THREE.Matrix4().makeScale(t.h * 1.1, t.h, t.h * 1.1)); m.setColorAt(0, this.A.setHex(0x4a5c2e));
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    group.add(m);
    group.position.copy(t.foot);
    this.trees.push({ t, group });
    this.root.add(group);
  }

  update(dt: number, p: V3, eye: V3): void {
    super.update(dt, p, eye);
    for (const { t: k, group } of this.trees) { group.visible = k.foot.distanceToSquared(p) < 900 * 900; if (group.visible) group.quaternion.setFromUnitVectors(UP, D.copy(k.tip).sub(k.foot).normalize()); }
    for (const { s, mesh } of this.rocks) { mesh.visible = s.state !== 'gone' && s.from.distanceToSquared(p) < 700 * 700; mesh.position.copy(s.at); if (s.state === 'falls') { mesh.rotation.x += dt * 3; mesh.rotation.z += dt * 1.7; } }
  }
  /** Where the gate belongs. */
  get gate(): Reach { const r = this.land.rivers[6]; return r.reduce((a, b) => (Math.abs(b.z - GATE_Z) < Math.abs(a.z - GATE_Z) ? b : a)); }
}
const UP = V(0, 1, 0), D = V();
