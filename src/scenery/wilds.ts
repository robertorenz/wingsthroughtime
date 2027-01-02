import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Place } from '../inside';
import { CELLS, net, rope } from './blaze';
import { blowDust, cave, grain, makeDust, soft, type Gem, type Job } from './cavern';
import { once } from './surfaces';
import { leafTexture } from './textures';
import { GATE_Z, SEA_Z, type Fall, type Limb, type Plant, type Reach, type Slide, type Sort, type Timber, type Valley } from './valley';

/** What the Great River looks like: water, falls, rock and soil, and the woods in September. */

type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const { clamp, lerp, smoothstep } = THREE.MathUtils;

// ---------------------------------------------------------------- materials

const shared = { uTime: cave.uTime, uGrain: cave.uGrain, uSun: cave.uSun };
const TRI = `uniform sampler2D uGrain; uniform float uTime; uniform vec3 uSun; varying vec3 vW;
  // The grain from three sides, and which way it slopes in the world.
  vec4 tri(vec3 p, vec3 w, out vec3 g){ vec4 a = texture2D(uGrain, p.zy), b = texture2D(uGrain, p.xz), c = texture2D(uGrain, p.xy); g = vec3(0.0, a.y - 0.5, a.x - 0.5) * w.x + vec3(b.x - 0.5, 0.0, b.y - 0.5) * w.y + vec3(c.x - 0.5, c.y - 0.5, 0.0) * w.z; return a * w.x + b * w.y + c * w.z; }`;
/** A surface in daylight with shadows and haze, and something of its own in its shader. */
const lit = (key: string, params: THREE.MeshLambertMaterialParameters, own: { vars?: string; give?: string; move?: string; color?: string; normal?: string; shine?: string }): THREE.MeshLambertMaterial => once(`wild ${key}`, () => {
  grain();
  const m = new THREE.MeshLambertMaterial(params);
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, shared);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform float uTime; ${own.vars ?? ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${own.move ?? ''}\nvec4 wildAt = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nwildAt = instanceMatrix * wildAt;\n#endif\nvW = (modelMatrix * wildAt).xyz; ${own.give ?? ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <lights_lambert_pars_fragment>', `#include <lights_lambert_pars_fragment>\n${TRI} ${(own.vars ?? '').replace(/attribute[^;]*;/g, '')}
        vec3 bend(vec3 n, float h){ vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), a = cross(py, n), b = cross(n, px); float det = dot(px, a); return normalize(abs(det) * n - sign(det) * (dFdx(h) * a + dFdy(h) * b)); } float relief = 0.0; vec3 tilt = vec3(0.0);`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${own.color ?? ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${own.normal ?? ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${own.shine ?? ''}`);
  };
  m.customProgramCacheKey = () => `wild ${key}`;
  return m;
});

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

const SWAY = `#ifdef USE_INSTANCING
    float sway = max(transformed.y, 0.0) * 0.016; transformed.x += sin(uTime * 1.3 + instanceMatrix[3][0] * 0.11 + instanceMatrix[3][2] * 0.07) * sway; transformed.z += cos(uTime * 1.05 + instanceMatrix[3][0] * 0.09) * sway * 0.7;
  #endif
`;
/** Bark keeps its own colour, whatever the leaves are dyed with. */
const PLAIN = `if (uv.x > 1.5) { vColor.rgb = color.rgb; vMapUv = vec2(0.5); }`;
/** Leaves and needles: clumps with a ragged edge, lit through from behind. */
const leafMat = (): THREE.MeshLambertMaterial => lit('leaf', { map: leafTexture(), vertexColors: true, alphaTest: 0.42, side: THREE.DoubleSide }, {
  move: SWAY + PLAIN, normal: 'normal = normalize(vNormal);',
  color: 'diffuseColor.rgb *= 0.9 + 0.35 * texture2D(uGrain, vW.xz / 19.0 + vW.y / 23.0).b;',
  shine: 'float through = pow(max(dot(normalize(vW - cameraPosition), uSun), 0.0), 2.0); totalEmissiveRadiance += diffuseColor.rgb * (0.05 + 0.5 * through);',
});
const bladeMat = (): THREE.MeshLambertMaterial => lit('blade', { vertexColors: true, side: THREE.DoubleSide }, { move: SWAY, normal: 'normal = normalize(mix(normalize(vNormal), (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz, 0.8));' });
const barkMat = (): THREE.MeshLambertMaterial => lit('bark', { color: 0x6a5643 }, {
  vars: 'varying vec2 vB;', give: 'vB = uv;',
  color: 'float s = texture2D(uGrain, vec2(vB.y * 2.0, vB.x / 19.0)).b, moss = smoothstep(0.5, 0.75, texture2D(uGrain, vec2(vB.y, vB.x / 31.0)).a + (normalize(vNormal).y) * 0.15); diffuseColor.rgb *= 0.35 + 1.1 * s; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.1, 0.14, 0.035) * (0.5 + s), moss * 0.7); relief = s * 0.16;',
  normal: 'normal = bend(normal, relief);',
});

/** The river: it runs the way it flows, breaks where it is quick, and shows the sky and its banks. */
const waterMat = (): THREE.MeshLambertMaterial => lit('water', { color: 0xffffff }, {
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
/** Falling water: strands that are torn off and come down faster and faster. */
const fallMat = (thin: boolean): THREE.MeshLambertMaterial => lit(`fall ${thin}`, { transparent: true, depthWrite: false, side: THREE.DoubleSide }, {
  vars: 'attribute vec3 drop; varying vec3 vD;', give: 'vD = drop;', // across in metres, how far down, and how near the side
  color: `float deep = vD.y, v = sqrt(deep + 1.0) * 6.2 - uTime * ${thin ? '5.2' : '7.4'}; float s1 = texture2D(uGrain, vec2(vD.x / 17.0, v / 21.0)).b, s2 = texture2D(uGrain, vec2(vD.x / 5.3 + 0.3, v / 11.0)).b, s3 = texture2D(uGrain, vec2(vD.x / 47.0, v / 53.0)).a, s = s1 * 0.45 + s2 * 0.35 + s3 * 0.3;
    float top = 1.0 - smoothstep(0.0, 14.0, deep), dense = smoothstep(${thin ? '0.36, 0.66' : '0.24, 0.5'}, s + top * 0.3) * vD.z;
    float fine = texture2D(uGrain, vec2(vD.x / 2.3, v / 9.0)).b; diffuseColor.rgb = mix(vec3(0.1, 0.25, 0.27), vec3(0.66, 0.74, 0.76), smoothstep(0.3, 0.78, s * 0.72 + fine * 0.28 + (1.0 - top) * 0.1)) * (0.72 + 0.42 * s1); diffuseColor.a = dense * 0.94;`,
  normal: 'normal = normalize(mix(normal, (viewMatrix * vec4(0.3, 0.8, 0.5, 0.0)).xyz, 0.75));',
});
const mistMat = (): THREE.ShaderMaterial => once('wild mist', () => new THREE.ShaderMaterial({
  uniforms: { ...shared, uSoft: { value: soft() } }, transparent: true, depthWrite: false,
  vertexShader: 'attribute vec4 puff; varying float vA; uniform float uTime; void main(){ float t = fract(uTime * 0.11 + puff.z); vec3 p = position + vec3(sin(puff.z * 40.0) * 9.0 * t, puff.y * t, cos(puff.z * 31.0) * 9.0 * t); vec4 m = viewMatrix * vec4(p, 1.0); vA = sin(t * 3.1416) * puff.w * smoothstep(4.0, 46.0, -m.z) * exp(m.z * 0.0006); gl_PointSize = clamp(puff.x * (0.6 + t) * 620.0 / -m.z, 2.0, 700.0); gl_Position = projectionMatrix * m; }',
  fragmentShader: 'varying float vA; uniform sampler2D uSoft; void main(){ float a = texture2D(uSoft, gl_PointCoord).a; gl_FragColor = vec4(vec3(0.9, 0.95, 0.96), smoothstep(0.0, 0.7, a) * vA); }',
}));
/** A rainbow stands opposite the sun, for whoever looks into the spray. */
const bowMat = (): THREE.ShaderMaterial => once('wild bow', () => new THREE.ShaderMaterial({
  uniforms: shared, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  vertexShader: 'varying vec3 vW; varying vec2 vU; void main(){ vU = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `varying vec3 vW; varying vec2 vU; void main(){ float r = length(vU - vec2(0.5, 0.0)) * 2.0, k = (r - 0.8) / 0.12; if (k < 0.0 || k > 1.0) discard; vec3 c = k > 0.5 ? mix(vec3(0.75, 0.8, 0.1), vec3(1.0, 0.18, 0.05), (k - 0.5) * 2.0) : mix(vec3(0.05, 0.35, 0.8), vec3(0.15, 0.8, 0.25), k * 2.0);
    gl_FragColor = vec4(c * sin(k * 3.1416) * 0.34 * smoothstep(0.0, 0.25, vU.y) * smoothstep(60.0, 160.0, distance(vW, cameraPosition)), 1.0); }`,
}));
const mapleMat = (): THREE.MeshLambertMaterial => once('maple', () => new THREE.MeshLambertMaterial({ color: 0xff7a1c, emissive: 0xc43208, emissiveIntensity: 0.75, side: THREE.DoubleSide }));
const birdMat = (): THREE.MeshLambertMaterial => once('bird', () => new THREE.MeshLambertMaterial({ color: 0xf2f0e6, emissive: 0x3a3a36, side: THREE.DoubleSide }));

// ---------------------------------------------------------------- plants

const keep = <T extends THREE.BufferGeometry>(g: T): T => { g.userData.shared = true; return g; };
class Sprout {
  p: number[] = []; n: number[] = []; u: number[] = []; c: number[] = [];
  tri(a: V3, b: V3, d: V3, na: V3, nb: V3, nd: V3, ua: number[], ub: number[], ud: number[], ca: THREE.Color, cb = ca, cd = ca): void { for (const [v, n, t, c] of [[a, na, ua, ca], [b, nb, ub, cb], [d, nd, ud, cd]] as const) { this.p.push(v.x, v.y, v.z); this.n.push(n.x, n.y, n.z); this.u.push(t[0], t[1]); this.c.push(c.r, c.g, c.b); } }
  done(): THREE.BufferGeometry { const g = new THREE.BufferGeometry(); for (const [k, l, s] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.u, 2], ['color', this.c, 3]] as const) g.setAttribute(k, new THREE.Float32BufferAttribute(l, s)); return keep(g); }
  /** A trunk; where the leaf picture is solid. Bark is darker than what the tree is dyed with would make it. */
  trunk(r0: number, r1: number, y0: number, y1: number, c: THREE.Color, n = 6, x1 = 0, z1 = 0, dyed = false): void { for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, b = ((i + 1) / n) * 6.2832, at = (q: number, r: number, y: number, k: number): V3 => V(Math.cos(q) * r + x1 * k, y, Math.sin(q) * r + z1 * k), na = V(Math.cos(a), 0, Math.sin(a)), nb = V(Math.cos(b), 0, Math.sin(b)), m = dyed ? [0.5, 0.5] : [2, 2]; this.tri(at(a, r0, y0, 0), at(a, r1, y1, 1), at(b, r0, y0, 0), na, na, nb, m, m, m, c); this.tri(at(b, r0, y0, 0), at(a, r1, y1, 1), at(b, r1, y1, 1), nb, na, nb, m, m, m, c); } }
}
const grey = (v: number): THREE.Color => new THREE.Color(v, v, v), BARK = new THREE.Color(0.115, 0.078, 0.052), WHITE = new THREE.Color(0.58, 0.56, 0.5);
/** All plants are one high and white; each is dyed for itself. */
function conifer(tiers: number, n: number, wide: number, bare: number, seed: number, open = 1): THREE.BufferGeometry {
  const s = new Sprout();
  s.trunk(0.016, 0.006, 0, Math.min(0.9, bare + 0.5), BARK, n > 8 ? 6 : 4);
  for (let k = 0; k < tiers; k++) {
    const t = k / tiers, y = lerp(bare, 0.94, t ** 0.92), r = wide * (1 - t) ** 0.85 * (0.86 + 0.28 * Math.abs(Math.sin(k * 2.3 + seed))) + 0.014, high = ((1 - bare) / tiers) * 1.75 * open, spin = k * 1.9 + seed;
    for (let i = 0; i < n; i++) {
      const at = (j: number): [V3, V3, number[]] => { const a = (j / n) * 6.2832 + spin, q = r * (j % 2 ? 0.74 : 1) * (1 + 0.16 * Math.sin(j * 5 + k * 3 + seed)); return [V(Math.cos(a) * q, y - r * 0.34 - (j % 2 ? 0 : 0.012), Math.sin(a) * q), V(Math.cos(a) * 0.75, 0.66, Math.sin(a) * 0.75), [0.2 + 0.6 * (j % 2), 0.98]]; };
      const [a, na, ua] = at(i), [b, nb, ub] = at((i + 1) % n === 0 && n % 2 === 0 ? 0 : i + 1), top = V(0, y + high * 0.6, 0);
      s.tri(top, b, a, V(Math.cos(spin), 1, Math.sin(spin)).normalize(), nb, na, [0.5, 0.52], ub, ua, grey(0.34 + 0.2 * t), grey(0.86 + 0.3 * t), grey(1.05 + 0.3 * t));
    }
  }
  return s.done();
}
/** A tree with a round crown of leafy clumps on a few boughs. */
function leafy(seed: number, o: { crown: number; wide: number; high: number; n: number; card: number; trunk: number; bark: THREE.Color; hang?: number; lo?: boolean }): THREE.BufferGeometry {
  let q = seed * 7919 + 1;
  const rnd = (): number => { q = (q * 16807) % 2147483647; return q / 2147483647; }, s = new Sprout(), balls: [V3, number][] = [[V(0, o.crown, 0), 1]];
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + seed, e = 0.52 + rnd() * 0.2; balls.push([V(Math.cos(a) * o.wide * e, o.crown + (rnd() - 0.55) * o.high * 0.9, Math.sin(a) * o.wide * e), 0.56 + rnd() * 0.16]); }
  if (o.trunk) { s.trunk(o.trunk, o.trunk * 0.55, 0, o.crown, o.bark, o.lo ? 4 : 7); if (!o.lo) for (let i = 1; i < 5; i++) { const [c] = balls[i]; s.trunk(o.trunk * 0.4, o.trunk * 0.16, o.crown * 0.58, c.y, o.bark, 4, c.x, c.z); } }
  for (const [c, k] of o.lo ? balls.slice(0, 1) : balls) { // dark inside, so that one cannot look through it
    const g = new THREE.IcosahedronGeometry(1, o.lo || !o.trunk || k < 1 ? 0 : 1), p = g.getAttribute('position'), r = k * 0.66;
    for (let i = 0; i < p.count; i += 3) { const v = [0, 1, 2].map((j) => V(p.getX(i + j), p.getY(i + j), p.getZ(i + j))), at = v.map((e) => V(c.x + e.x * o.wide * r, c.y + e.y * o.high * r, c.z + e.z * o.wide * r)), m = [0.5, 0.5]; s.tri(at[0], at[1], at[2], v[0], v[1], v[2], m, m, m, grey(0.42)); }
  }
  // Each clump is a little dome, so that none looks like a plate from the side.
  for (let i = 0; i < o.n; i++) {
    const [c, k] = balls[i % balls.length], y = 1 - 2 * ((i + 0.5) / o.n), a = i * 2.39996 + seed, f = Math.sqrt(1 - y * y), d = V(Math.cos(a) * f, y * 0.94 + 0.06, Math.sin(a) * f).normalize(), e = k * (0.78 + rnd() * 0.24), at = V(c.x + d.x * o.wide * e, c.y + d.y * o.high * e, c.z + d.z * o.wide * e), n = at.clone().sub(V(0, o.crown - o.high * 0.5, 0)).normalize().lerp(d, 0.4).normalize();
    const face = d.clone().add(V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(1.1)).normalize(), x = V(face.z, 0, -face.x).normalize(), up = face.clone().cross(x), turn = o.hang ? 0 : rnd() * 6.28, z = o.card * (0.75 + rnd() * 0.5), u = x.clone().multiplyScalar(Math.cos(turn)).addScaledVector(up, Math.sin(turn)).multiplyScalar(z), v = o.hang ? V(0, -z * o.hang, 0) : x.clone().multiplyScalar(-Math.sin(turn)).addScaledVector(up, Math.cos(turn)).multiplyScalar(z);
    const p = [at.clone().sub(u).sub(v), at.clone().add(u).sub(v), at.clone().add(u).add(v), at.clone().sub(u).add(v)], shade = grey(0.62 + 0.42 * smoothstep(at.y, o.crown - o.high, o.crown + o.high) + (rnd() - 0.5) * 0.3);
    if (o.lo) { s.tri(p[0], p[1], p[2], n, n, n, [0, 0], [1, 0], [1, 1], shade); s.tri(p[0], p[2], p[3], n, n, n, [0, 0], [1, 1], [0, 1], shade); continue; }
    const mid = at.clone().addScaledVector(d, z * 0.62), lit = shade.clone().multiplyScalar(1.12), q = [[0, 0], [1, 0], [1, 1], [0, 1]], ns = p.map((e) => n.clone().multiplyScalar(1.3).add(e.clone().sub(at).divideScalar(z * 1.6)).normalize());
    for (let j = 0; j < 4; j++) s.tri(mid, p[j], p[(j + 1) % 4], d, ns[j], ns[(j + 1) % 4], [0.5, 0.5], q[j], q[(j + 1) % 4], lit, shade, shade);
  }
  return s.done();
}
function blades(n: number, wide: number, long: number, flare: number, tip?: THREE.Color): THREE.BufferGeometry {
  const s = new Sprout(), up = V(0, 1, 0), m = [0, 0];
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, r = 0.04 + 0.16 * ((i * 0.618) % 1), c = Math.cos(a), e = Math.sin(a), h = long * (0.65 + 0.35 * ((i * 0.37) % 1)), at = (t: number, q: number): V3 => V(c * (r + flare * t * t) - e * q * wide * (1 - t), h * t * (1 - 0.25 * flare * t), e * (r + flare * t * t) + c * q * wide * (1 - t));
    for (let k = 0; k < 3; k++) { const t0 = k / 3, t1 = (k + 1) / 3, c0 = grey(0.45 + 0.65 * t0), c1 = grey(0.45 + 0.65 * t1); s.tri(at(t0, -1), at(t0, 1), at(t1, -1), up, up, up, m, m, m, c0, c0, c1); if (k < 2) s.tri(at(t0, 1), at(t1, 1), at(t1, -1), up, up, up, m, m, m, c0, c1, c1); }
    if (tip && i % 3 === 0) { const q = at(0.96, 0); for (const k of [0, 1.57]) { const x = V(Math.cos(k) * 0.018, 0, Math.sin(k) * 0.018), t = q.clone().add(V(0, 0.17, 0)); s.tri(q.clone().sub(x), q.clone().add(x), t.clone().add(x), up, up, up, m, m, m, tip); s.tri(q.clone().sub(x), t.clone().add(x), t.clone().sub(x), up, up, up, m, m, m, tip); } }
  }
  return s.done();
}
const made = new Map<string, THREE.BufferGeometry>();
const shape = (sort: Sort, lo: boolean): THREE.BufferGeometry => {
  const key = `${sort}${lo}`, MAKE: Record<Sort, () => THREE.BufferGeometry> = {
    fir: () => (lo ? conifer(4, 6, 0.17, 0.08, 1, 1.3) : conifer(13, 14, 0.165, 0.07, 1)),
    pine: () => (lo ? conifer(3, 6, 0.17, 0.3, 2, 1.3) : conifer(9, 12, 0.17, 0.3, 2.6, 0.8)),
    birch: () => leafy(3, { crown: 0.64, wide: 0.19, high: 0.3, n: lo ? 9 : 84, card: lo ? 0.19 : 0.07, trunk: 0.013, bark: WHITE, lo }),
    maple: () => leafy(5, { crown: 0.62, wide: 0.31, high: 0.31, n: lo ? 11 : 120, card: lo ? 0.25 : 0.09, trunk: 0.026, bark: BARK, lo }),
    oak: () => leafy(8, { crown: 0.64, wide: 0.36, high: 0.29, n: lo ? 12 : 136, card: lo ? 0.26 : 0.092, trunk: 0.034, bark: BARK, lo }),
    willow: () => leafy(11, { crown: 0.56, wide: 0.37, high: 0.32, n: lo ? 11 : 124, card: lo ? 0.2 : 0.072, trunk: 0.03, bark: BARK, hang: 1.9, lo }),
    bush: () => leafy(13, { crown: 0.42, wide: 0.62, high: 0.46, n: lo ? 8 : 40, card: lo ? 0.4 : 0.2, trunk: 0, bark: BARK, lo }),
    snag: () => { const s = new Sprout(); s.trunk(0.022, 0.004, 0, 1, grey(1), 6, 0.02, 0.01, true); if (!lo) for (let i = 0; i < 9; i++) { const y = 0.35 + i * 0.065, a = i * 2.4, r = 0.13 * (1.1 - y); s.trunk(0.006, 0.001, y, y + 0.03, grey(0.9), 3, Math.cos(a) * r, Math.sin(a) * r, true); } return s.done(); },
    reed: () => blades(lo ? 8 : 20, 0.02, 1, 0.16, new THREE.Color(0.5, 0.25, 0.12)),
    tuft: () => blades(lo ? 7 : 13, 0.045, 0.9, 0.6),
  };
  if (!made.has(key)) made.set(key, MAKE[sort]());
  return made.get(key)!;
};
/** What each sort is dyed with, in September. */
const DYES: Record<Sort, number[]> = {
  fir: [0x24402a, 0x2b4a2c, 0x1f3a2c, 0x33502f], pine: [0x3d5a30, 0x48632f, 0x36542f], birch: [0xe0aa2c, 0xd2b436, 0xa8a83c, 0xe6bc4a], maple: [0xc2401c, 0xd8661e, 0xb02f1c, 0xe08a26, 0x8a8a34], oak: [0x8a6a28, 0xa8752a, 0x6e7030, 0x9a5426],
  willow: [0x8c9a42, 0x9aa04a, 0x748a3e], bush: [0x6a7a34, 0x9a5a28, 0x88802e, 0xa84426, 0x567034], reed: [0xa89a54, 0x98a04e], tuft: [0x8a8c40, 0xa8944a, 0x6c7c38], snag: [0x9a9284, 0x857c6c],
};
/** How far off a plant is drawn finely, and how far at all. */
const REACH: Record<Sort, [number, number]> = { fir: [260, 3200], pine: [260, 3200], birch: [260, 2400], maple: [280, 2600], oak: [300, 2600], willow: [240, 1700], bush: [150, 620], reed: [110, 330], tuft: [90, 250], snag: [200, 1300] };

const MAPLE = keep(((): THREE.BufferGeometry => {
  const s = new THREE.Shape(), half: [number, number][] = [[0.05, -1], [0.06, -0.45], [0.5, -0.55], [0.45, -0.36], [0.98, 0.02], [0.84, 0.1], [0.94, 0.42], [0.6, 0.34], [0.53, 0.5], [0.24, 0.2], [0.36, 0.78], [0.2, 0.7], [0, 1.1]];
  s.moveTo(0, -1);
  for (const [x, y] of half) s.lineTo(x, y);
  for (const [x, y] of [...half].reverse()) s.lineTo(-x, y);
  return new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 1 }).translate(0, 0, -0.05).scale(1.7, 1.7, 1.7);
})());
/** Nothing at all, to have the materials compiled before the flight. */
const LOW = keep(((): THREE.BufferGeometry => { const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) g.setAttribute(k, new THREE.Float32BufferAttribute(new Float32Array(9), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(6), 2)); return g; })());
const STONES = [1, 2, 3, 4].map((k) => {
  const round = new THREE.IcosahedronGeometry(1, 7);
  for (const a of ['normal', 'uv']) round.deleteAttribute(a);
  const g = mergeVertices(round, 1e-4), p = g.getAttribute('position'), v = V();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    let r = 1 + 0.13 * Math.sin(v.x * 2.7 + k) * Math.sin(v.y * 2.3 + k * 2) + 0.07 * Math.sin(v.z * 5.1 + v.x * 3 + k) + 0.03 * Math.sin(v.y * 9 + k) * Math.sin(v.x * 8);
    for (let j = 0; j < 7; j++) { const n = V(Math.sin(j * 2.1 + k), Math.cos(j * 1.6 + k * 2), Math.sin(j * 2.9 + k * 3)).normalize(), d = v.dot(n) * r - 0.84; if (d > 0) r -= d * 0.8; } // flat sides
    p.setXYZ(i, v.x * r, v.y * r, v.z * r);
  }
  g.computeVertexNormals();
  return keep(g);
});

// ---------------------------------------------------------------- all of it

const SIZE = 6, BLOCK = CELLS * SIZE, LONG = 216;
interface Patch { mesh: THREE.Object3D; at: V3; r: number; from: number; far: number }

export class Wilds implements Place {
  readonly root = new THREE.Group();
  readonly gems: Gem[] = [];
  readonly falls: { at: V3; on: V3; half: number; top: number; low: number; horn: number; wet: boolean; /** How far it leaps out. */ arc: number }[] = [];
  private jobs: Job[] = [];
  private parts: Patch[] = [];
  private looked = 0;
  private blocks = new Set<string>();
  private spin: THREE.Object3D[] = [];
  private trees: { t: Timber; group: THREE.Group }[] = [];
  private rocks: { s: Slide; mesh: THREE.Mesh }[] = [];
  private flocks: { at: V3; birds: { group: THREE.Group; wings: THREE.Mesh[]; seed: number }[]; t: number }[] = [];
  private dust: THREE.Points;
  private A = new THREE.Color(); private B = new THREE.Color();

  constructor(readonly land: Valley, rnd: () => number) {
    this.ground();
    for (const [way] of land.rivers.entries()) this.river(way);
    for (const f of land.falls) this.fall(f, rnd);
    this.wash(rnd);
    this.woods();
    for (const l of land.limbs) this.jobs.push({ q: l.q - 330, run: () => this.limb(l, rnd) });
    for (const s of land.stones) this.stone(s.at, s.r, s.kind, s.q);
    for (const t of land.timbers) this.timber(t);
    for (const s of land.slides) { const mesh = new THREE.Mesh(this.dyed(STONES[Math.floor(s.r) % 4], s.from, 9), landMat()); mesh.scale.setScalar(s.r); mesh.castShadow = true; mesh.position.copy(s.from); this.rocks.push({ s, mesh }); this.root.add(mesh); }
    this.birds(rnd);
    this.strew(rnd);
    this.jobs.sort((a, b) => a.q - b.q);
    this.root.add((this.dust = makeDust(rnd)));
    for (const m of [leafMat(), bladeMat(), barkMat(), waterMat(), landMat(), fallMat(true), fallMat(false), mistMat(), bowMat()]) {
      const many = m === leafMat() || m === bladeMat(), o = many ? new THREE.InstancedMesh(LOW, m, 1) : new THREE.Mesh(LOW, m);
      if (o instanceof THREE.InstancedMesh) o.setColorAt(0, this.A.set(0xffffff));
      o.receiveShadow = true; o.frustumCulled = false;
      this.root.add(o);
    }
  }

  private part(mesh: THREE.Object3D, far: number, from = -Infinity, b = (mesh instanceof THREE.InstancedMesh ? mesh : (mesh as THREE.Mesh).geometry).boundingSphere!): void { mesh.visible = false; this.parts.push({ mesh, at: b.center.clone(), r: b.radius, from, far }); this.root.add(mesh); }

  // -------------------------------------------------------------- ground

  /** Colours, height over the water and light in the nooks for a piece of ground. */
  private paint(g: THREE.BufferGeometry, nook: ArrayLike<number> | null): THREE.BufferGeometry {
    const p = g.getAttribute('position'), rock = new Float32Array(p.count * 3), soil = new Float32Array(p.count * 3), lie = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
      const s = this.land.spot(p.getX(i), p.getZ(i)), r = this.land.rivers[s.way][s.i];
      rock.set([r.rock.r, r.rock.g, r.rock.b], i * 3); soil.set([r.soil.r, r.soil.g, r.soil.b], i * 3);
      lie[i * 2] = p.getY(i) - s.level; lie[i * 2 + 1] = nook ? nook[i] : 1;
    }
    g.setAttribute('rock', new THREE.BufferAttribute(rock, 3)); g.setAttribute('soil', new THREE.BufferAttribute(soil, 3)); g.setAttribute('lie', new THREE.BufferAttribute(lie, 2));
    return g;
  }
  private ground(): void {
    const { land } = this, when = new Map<string, [number, number, number]>();
    for (const river of land.rivers) for (let i = 0; i < river.length; i += 4) {
      const c = river[i], e = Math.min(c.half + c.bank + c.run + (c.rim - c.level > 60 ? 46 : 20), 190);
      for (let x = Math.floor((c.x - e) / BLOCK); x <= (c.x + e) / BLOCK; x++) for (let z = Math.floor((c.z - e) / BLOCK); z <= (c.z + e) / BLOCK; z++) { const key = `${x},${z}`, o = when.get(key); when.set(key, [x, z, Math.min(c.q, o?.[2] ?? Infinity)]); }
    }
    const field = (x: number, y: number, z: number): number => land.solid(x, y, z);
    for (const [key, [x, z, q]] of when) {
      this.blocks.add(key);
      let lo = Infinity, hi = -Infinity;
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) { const g = land.ground((x + i / 8) * BLOCK, (z + j / 8) * BLOCK); lo = Math.min(lo, g); hi = Math.max(hi, g); }
      for (const b of land.bars) if (Math.min(b.a.x, b.b.x) < (x + 1) * BLOCK + 12 && Math.max(b.a.x, b.b.x) > x * BLOCK - 12 && Math.min(b.a.z, b.b.z) < (z + 1) * BLOCK + 12 && Math.max(b.a.z, b.b.z) > z * BLOCK - 12) hi = Math.max(hi, b.a.y + b.r0, b.b.y + b.r0);
      for (let y = Math.floor((lo - 9) / BLOCK); y <= (hi + 9) / BLOCK; y++) this.jobs.push({ q: q - 560, run: () => {
        const g = net(field, x * BLOCK, y * BLOCK, z * BLOCK, SIZE);
        if (!g) return;
        const m = new THREE.Mesh(this.paint(g, g.getAttribute('nook').array), landMat());
        m.castShadow = m.receiveShadow = true;
        this.part(m, 2600);
      } });
    }
    // Further off it is one sheet, with a gap where the blocks are.
    const first = new Map<number, number>();
    for (const s of land.steps) { const j = Math.floor(s.at.z / LONG); first.set(j, Math.min(first.get(j) ?? Infinity, s.q)); }
    const due = (j: number): number => { for (let k = 0; k < 9; k++) { const q = first.get(j + k); if (q !== undefined) return q; } return first.get(j - 1) ?? first.get(j - 2) ?? land.length; };
    for (let j = Math.floor(-8700 / LONG); j <= 4; j++) this.jobs.push({ q: due(j) - 1900, run: () => this.sheet(-864, 864, j * LONG, (j + 1) * LONG, 12, true) });
    for (let j = -23; j <= 4; j++) for (const s of [-1, 1]) this.jobs.push({ q: due(j * 2) - 2400, run: () => this.sheet(s > 0 ? 864 : -3456, s > 0 ? 3456 : -864, j * LONG * 2, (j + 1) * LONG * 2, 72, false) });
    // The sea.
    const sea = new THREE.PlaneGeometry(12000, 7000, 60, 36).rotateX(-Math.PI / 2).translate(0, -0.25, SEA_Z - 3400 - 300), n = sea.getAttribute('position').count, flow = new Float32Array(n * 4), edge = new Float32Array(n * 2), rock = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { flow.set([0, -0.25, 0.35, 0.03], i * 4); edge.set([40, 0], i * 2); rock.set([0.05, 0.07, 0.05], i * 3); }
    sea.setAttribute('flow', new THREE.BufferAttribute(flow, 4)); sea.setAttribute('edge', new THREE.BufferAttribute(edge, 2)); sea.setAttribute('rock', new THREE.BufferAttribute(rock, 3));
    sea.computeBoundingSphere();
    this.part(new THREE.Mesh(sea, waterMat()), 1e5);
  }
  private sheet(x0: number, x1: number, z0: number, z1: number, size: number, gap: boolean): void {
    const nx = Math.round((x1 - x0) / size), nz = Math.round((z1 - z0) / size), pos = new Float32Array((nx + 3) * (nz + 3) * 3), idx: number[] = [], id = (i: number, j: number): number => (i + 1) * (nz + 3) + j + 1;
    const hole = (i: number, j: number): boolean => gap && this.blocks.has(`${Math.floor((x0 + (i + 0.5) * size) / BLOCK)},${Math.floor((z0 + (j + 0.5) * size) / BLOCK)}`);
    for (let i = -1; i <= nx + 1; i++) for (let j = -1; j <= nz + 1; j++) { // the outermost row hangs down, so that no gap shows
      const a = clamp(i, 0, nx), c = clamp(j, 0, nz), x = x0 + a * size, z = z0 + c * size, skirt = a !== i || c !== j;
      pos.set([x, this.land.spot(x, z).g - (skirt ? size * 0.9 : 0) - (size > 20 ? 1.5 : 0), z], id(i, j) * 3);
    }
    for (let i = -1; i <= nx; i++) for (let j = -1; j <= nz; j++) {
      if (hole(i, j) && (i < 0 || j < 0 || i >= nx || j >= nz || [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].every(([a, b]) => hole(i + a, j + b)))) continue;
      idx.push(id(i, j), id(i, j + 1), id(i + 1, j), id(i + 1, j), id(i, j + 1), id(i + 1, j + 1));
    }
    if (!idx.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    // One row under the edge of the blocks.
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) if (hole(i, j) && hole(i - 1, j) && hole(i, j - 1) && hole(i - 1, j - 1)) pos[id(i, j) * 3 + 1] -= 5;
    g.computeBoundingSphere();
    const m = new THREE.Mesh(this.paint(g, null), landMat());
    m.receiveShadow = true;
    this.part(m, size > 20 ? 5200 : 3400);
  }

  // -------------------------------------------------------------- water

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

  private curtain(row: (j: number, k: number) => V3, across: number, n: number, m: number, thin: boolean, far: number, soft_ = 0.05): void {
    const pos: number[] = [], drop: number[] = [], idx: number[] = [];
    for (let j = 0; j <= n; j++) { const top = row(j, 0).y; for (let k = 0; k <= m; k++) { const p = row(j, k); pos.push(p.x, p.y, p.z); drop.push((j / n) * across, top - p.y, smoothstep(Math.min(j, n - j) / n, 0, thin ? 0.3 : soft_) * (1 - smoothstep(k / m, 0.94, 1))); if (j < n && k < m) { const o = j * (m + 1) + k; idx.push(o, o + 1, o + m + 1, o + 1, o + m + 2, o + m + 1); } } }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('drop', new THREE.Float32BufferAttribute(drop, 3));
    g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
    const mesh = new THREE.Mesh(g, fallMat(thin));
    mesh.renderOrder = 3;
    this.part(mesh, far);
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
  private mist(at: V3[], size: number, rise: number, strength: number, rnd: () => number): void {
    const g = new THREE.BufferGeometry().setFromPoints(at), puff = new Float32Array(at.length * 4);
    for (let i = 0; i < at.length; i++) puff.set([size * (0.7 + rnd() * 0.6), rise * (0.5 + rnd() * 0.7), rnd(), strength * (0.6 + rnd() * 0.5)], i * 4);
    g.setAttribute('puff', new THREE.BufferAttribute(puff, 4));
    g.computeBoundingSphere();
    g.boundingSphere!.radius += rise + size;
    const p = new THREE.Points(g, mistMat());
    p.renderOrder = 4;
    this.part(p, 2200);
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

  private woods(): void {
    const { plants } = this.land, groups = new Map<string, Plant[]>();
    for (const p of plants) { const small = p.sort === 'tuft' || p.sort === 'reed' || p.sort === 'bush', l = small ? LONG / 3 : LONG, key = `${p.sort},${Math.floor(p.z / l)},${small ? 0 : Math.floor(p.x / 300)},${p.near ? 1 : 0}`, g = groups.get(key); if (g) g.push(p); else groups.set(key, [p]); }
    for (const list of groups.values()) {
      const sort = list[0].sort, [fine, far] = REACH[sort], near = list[0].near, flat = sort === 'tuft' || sort === 'reed', q = list.reduce((a, p) => Math.min(a, p.q), Infinity);
      this.jobs.push({ q: q - Math.min(far, 1500) - 150, run: () => {
        const make = (lo: boolean): THREE.InstancedMesh => {
          const m = new THREE.InstancedMesh(shape(sort, lo), flat ? bladeMat() : leafMat(), list.length), o = new THREE.Object3D(), lean = new THREE.Quaternion(), dyes = DYES[sort];
          list.forEach((p, i) => {
            o.position.set(p.x, p.y, p.z); o.rotation.set(0, p.yaw, 0); o.quaternion.premultiply(lean.setFromAxisAngle(V(Math.sin(p.to), 0, -Math.cos(p.to)), p.lean));
            const w = p.h * (0.9 + 0.25 * ((p.hue * 13) % 1)); o.scale.set(w, p.h, w); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
            const k = p.hue * dyes.length, n = Math.floor(k); m.setColorAt(i, this.A.setHex(dyes[n]).lerp(this.B.setHex(dyes[(n + 1) % dyes.length]), (k - n) * 0.5).multiplyScalar(0.85 + 0.4 * ((p.hue * 7) % 1)));
          });
          m.computeBoundingSphere();
          m.receiveShadow = true;
          m.castShadow = !flat && !lo;
          return m;
        };
        if (near) this.part(make(false), fine);
        this.part(make(true), far, near ? fine : -Infinity);
      } });
    }
  }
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

  private birds(rnd: () => number): void {
    for (const [way, k] of [[0, 0.3], [0, 0.72], [3, 0.3], [6, 0.36], [6, 0.74], [6, 0.82]]) {
      const c = this.land.over(way, k, 0, 5), birds = Array.from({ length: 11 }, () => {
        const group = new THREE.Group(), body = new THREE.Mesh(BIRD, birdMat()), wings = [-1, 1].map((s) => { const w = new THREE.Mesh(WING, birdMat()); w.scale.x = s; group.add(w); return w; });
        group.add(body);
        group.position.copy(c).add(V((rnd() - 0.5) * 34, rnd() * 4, (rnd() - 0.5) * 30));
        this.root.add(group);
        return { group, wings, seed: rnd() };
      });
      this.flocks.push({ at: c, birds, t: -1 });
    }
  }

  private strew(rnd: () => number): void {
    const { land } = this, p = V();
    for (const w of land.ways) for (let i = w.from + 6; i < w.to - 2; i += w.id === 'rapids' || w.id === 'slot' ? 7 : 9) {
      const s = land.steps[i];
      if (!w.next.length && s.q > land.length - 40) continue;
      for (let n = 0; n < 24; n++) {
        const wide = rnd() < 0.6 ? 2.5 : Math.min(s.r * 0.6, 16) * (1 - n / 30);
        p.copy(s.safe).add(V((rnd() - 0.5) * 2 * wide, (rnd() - 0.5) * 1.4 * wide, (rnd() - 0.5) * wide));
        if (land.at(p.x, p.y, p.z) > -5.5 || p.y < (land.water(p.x, p.z) ?? -99) + 3) continue;
        const mesh = new THREE.Group(), leaf = new THREE.Mesh(MAPLE, mapleMat());
        mesh.add(leaf);
        mesh.position.copy(p);
        leaf.rotation.set(0, rnd() * 6, 0.25);
        this.spin.push(leaf);
        this.root.add(mesh);
        this.gems.push({ at: p.clone(), mesh, taken: false, step: s });
        break;
      }
    }
  }

  get left(): number { return this.jobs.length; }
  carve(q: number, ms: number): void {
    const end = performance.now() + ms;
    while (this.jobs.length && (this.jobs[0].q < q - 430 || performance.now() < end)) this.jobs.shift()!.run();
  }
  cull(p: V3): void {
    const n = Math.ceil(this.parts.length / 8);
    for (let i = 0; i < n; i++) { const b = this.parts[(this.looked = (this.looked + 1) % this.parts.length)], d = b.at.distanceTo(p) - b.r; b.mesh.visible = d < b.far && d >= b.from; }
  }
  lit(_p: V3, out: THREE.Color): THREE.Color { return out.setRGB(0.3, 0.3, 0.28); }

  update(dt: number, p: V3, eye: V3): void {
    cave.uTime.value += dt;
    const t = cave.uTime.value;
    blowDust(this.dust, eye);
    for (const s of this.spin) s.rotation.y += dt * 1.9;
    for (const g of this.gems) g.mesh.visible = !g.taken && g.at.distanceToSquared(p) < 380 * 380;
    for (const { t: k, group } of this.trees) { group.visible = k.foot.distanceToSquared(p) < 900 * 900; if (group.visible) group.quaternion.setFromUnitVectors(UP, D.copy(k.tip).sub(k.foot).normalize()); }
    for (const { s, mesh } of this.rocks) { mesh.visible = s.state !== 'gone' && s.from.distanceToSquared(p) < 700 * 700; mesh.position.copy(s.at); if (s.state === 'falls') { mesh.rotation.x += dt * 3; mesh.rotation.z += dt * 1.7; } }
    for (const f of this.flocks) {
      const near = f.at.distanceToSquared(p) < 600 * 600;
      if (f.t < 0 && f.at.distanceTo(p) < 150) f.t = 0;
      if (f.t >= 0) f.t += dt;
      for (const b of f.birds) {
        b.group.visible = near || (f.t > 0 && f.t < 14);
        if (!b.group.visible) continue;
        const a = b.seed * 6.28 + (f.t > 0 ? 0 : t * 0.3), up = f.t > 0 ? 1 : 0.3, flap = Math.sin(t * (up > 0.5 ? 13 : 5) + b.seed * 9);
        b.group.position.add(D.set(Math.cos(a) * 9 * up, up > 0.5 ? 9 + b.seed * 6 : Math.sin(t + b.seed * 9) * 0.4, Math.sin(a) * 9 * up - (up > 0.5 ? 16 : 0)).multiplyScalar(dt));
        b.group.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a) + (up > 0.5 ? 1.7 : 0));
        b.wings[0].rotation.z = flap * 0.7; b.wings[1].rotation.z = -flap * 0.7;
      }
    }
  }
  /** Where the gate belongs. */
  get gate(): Reach { const r = this.land.rivers[6]; return r.reduce((a, b) => (Math.abs(b.z - GATE_Z) < Math.abs(a.z - GATE_Z) ? b : a)); }
}
const UP = V(0, 1, 0), D = V();
const BIRD = keep(mergeGeometries([new THREE.ConeGeometry(0.34, 1.7, 5).rotateX(-Math.PI / 2).translate(0, 0, -0.5).toNonIndexed(), new THREE.ConeGeometry(0.34, 1.5, 5).rotateX(Math.PI / 2).translate(0, 0, 1.05).toNonIndexed()])!);
const WING = keep(((): THREE.BufferGeometry => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.5, 0, 0, 0.6, 1.5, 0.15, 0.1, 0, 0, -0.5, 1.5, 0.15, 0.1, 1.3, 0.15, -0.5, 1.5, 0.15, 0.1, 2.8, 0, 0.45, 1.3, 0.15, -0.5], 3)); g.computeVertexNormals(); return g; })());
