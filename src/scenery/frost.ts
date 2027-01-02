import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Ursine } from './bears';
import { cave, soft } from './cavern';
import type { Reach, Slide, Timber } from './country';
import { leafMat, planting, shape } from './greens';
import { Outside, STONES, keep, lit, mistMat } from './outside';
import { once } from './surfaces';
import { GATE_Z, SEA_Z, type Ball, type Floe, type Mountain } from './summit';
import { waterMat } from './wilds';
import { world } from './materials';

/** What the White Mountain looks like: snow that glitters, rock, ice that lets the light through, and powder in the air. */

type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const { clamp, lerp, smoothstep } = THREE.MathUtils;

// ---------------------------------------------------------------- materials

const HASH = 'vec3 hash3(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }';
/** The cups that moving air melts into ice: how far from the middle of one, squared, and the way out of it. */
const CUPS = 'float cups(vec3 p, out vec3 g){ vec3 b = floor(p - 0.5); float d = 9.0; for (int i = 0; i < 8; i++) { vec3 c = b + vec3(i & 1, (i >> 1) & 1, (i >> 2) & 1), r = p - c - 0.5 - (hash3(c) - 0.5) * 0.8; float e = dot(r, r); if (e < d) { d = e; g = r; } } return d; }';
/** Crystals that catch the sun: each has a side of its own, and flashes when it faces right. */
const GLITTER = `vec3 wn = inverseTransformDirection(normal, viewMatrix), eye = normalize(cameraPosition - vW); float sunny = clamp(dot(reflectedLight.directDiffuse, vec3(0.9)), 0.0, 1.0), away = length(vViewPosition);
  float size = exp2(floor(log2(max(away, 12.0) / 12.0))) * 0.11; vec3 cell = vG / size, flake = hash3(floor(cell)), flat3 = fract(cell) - 0.5; float spark = pow(max(dot(reflect(-eye, normalize(wn + (flake - 0.5) * 1.25)), uSun), 0.0), 240.0) * (1.0 - smoothstep(0.2, 0.5, length(flat3))) * step(0.35, flake.y);
  float sheen = pow(max(dot(reflect(-eye, wn), uSun), 0.0), 14.0);`;
/** Snow where it can lie, rock or ice where it cannot; and under the ice nothing but ice. `soil` is how much ice, how deep under it, how much daylight. */
const snowMat = (): THREE.MeshLambertMaterial => lit('snow', {}, {
  vars: `attribute vec3 rock, soil; attribute float nook; varying vec3 vRock, vSoil, vM, vG; varying float vNook; uniform vec3 uHead, uHeadDir; ${HASH} ${CUPS}`,
  give: 'vRock = rock; vSoil = soil; vNook = nook; vM = normal; vG = vW;',
  color: `vec3 m = normalize(vM), w = pow(abs(m), vec3(4.0)), ga, gb, gc; w /= w.x + w.y + w.z; float far = length(vViewPosition), near = 1.0 - smoothstep(80.0, 380.0, far);
    vec4 a = tri(vW / 47.0, w, ga), b = tri(vW / 12.0, w, gb), c = tri(vW / 3.3, w, gc), r = texture2D(uGrain, vec2(vW.x * 0.11 + vW.z * 0.03, vW.z * 0.033)); float h = a.b * 0.5 + b.b * 0.32 + c.b * 0.18, under = vSoil.g;
    float y = vW.y + (a.a - 0.5) * 9.0 + (b.a - 0.5) * 2.4, band = texture2D(uGrain, vec2(y * 0.019, 0.4)).a, line = smoothstep(0.56, 0.74, texture2D(uGrain, vec2(y * 0.083, 0.7)).b), crack = smoothstep(0.7, 0.86, b.b * 0.55 + c.b * 0.45);
    vec3 rough = ga * 1.0 + gb * 0.85 + gc * 0.55 * near, e; vec4 big = tri(vW / 290.0, w, e); float blur = smoothstep(200.0, 900.0, far), ledge = normalize(m - rough + m * dot(rough, m)).y;
    vec3 stone = vRock * (0.4 + 0.95 * h) * (0.72 + 0.5 * band) * (1.0 - 0.3 * crack); stone = mix(stone, vec3(0.64, 0.7, 0.78), smoothstep(0.3, 0.56, ledge + (c.b - 0.5) * 0.35 * near) * 0.92);
    vec3 frozen = mix(vec3(0.07, 0.27, 0.4), vec3(0.45, 0.7, 0.8), smoothstep(0.3, 0.7, band * 0.6 + b.b * 0.4)); frozen = mix(frozen, vec3(0.78, 0.87, 0.92), line * 0.4 + crack * 0.2);
    float steep = 1.0 - smoothstep(0.58, 0.76, m.y + (big.b - 0.5) * 0.34 + (a.b - 0.5) * 0.3 * (1.0 - blur * 0.75) + (b.b - 0.5) * 0.22 * (1.0 - blur)), cup = 0.0; vec3 snow = vec3(0.78, 0.83, 0.9) * (0.9 + 0.13 * r.b + 0.1 * (b.b - 0.5));
    diffuseColor.rgb = mix(snow, mix(stone, frozen, smoothstep(0.25, 0.75, vSoil.r + (a.b - 0.5) * 0.4)), steep) * (0.62 + 0.38 * vNook);
    tilt = mix(ga * 0.3 + vec3(r.x - 0.5, 0.0, r.y - 0.5) * 0.5 * (1.0 - smoothstep(60.0, 420.0, far)) + gc * 0.1 * near, rough, steep) * (1.0 - 0.6 * smoothstep(200.0, 1200.0, far)); if (under > 0.003) { vec3 g1, g2; vec3 warp = vec3(a.a, b.a, a.b) * 1.3; cup = cups(vW / vec3(6.5, 4.6, 6.5) + warp, g1); cup = cup * 0.72 + cups(vW / vec3(2.4, 1.8, 2.4) + warp, g2) * 0.28 * near + 0.07 * (1.0 - near); tilt = mix(tilt, g1 * 1.15 + g2 * 0.45 * near + ga * 0.5, under); } tilt -= m * dot(tilt, m);`,
  normal: 'normal = normalize(normal - (viewMatrix * vec4(tilt, 0.0)).xyz);',
  late: `${GLITTER} outgoingLight += sunny * (vec3(1.0, 0.94, 0.82) * spark * 5.0 * (1.0 - steep * 0.7) + vec3(1.0, 0.86, 0.66) * sheen * mix(0.34, 0.16, steep));
    if (under > 0.003) { // the light comes through the ice, and the lamp at the nose finds the rest
      float deep = smoothstep(0.25, 0.8, band * 0.42 + a.b * 0.33 + b.b * 0.25), day = vSoil.b, edge = pow(1.0 - max(dot(wn, eye), 0.0), 3.0); vec3 to = uHead - vW; float d = length(to), cone = smoothstep(0.55, 0.95, dot(-to / d, uHeadDir));
      float brim = smoothstep(0.14, 0.62, cup) * mix(0.45, 1.0, smoothstep(0.35, 0.65, a.b)) * (1.0 - 0.45 * smoothstep(60.0, 240.0, far)); vec3 glow = mix(vec3(0.006, 0.035, 0.085), vec3(0.02, 0.19, 0.33), deep) * (0.5 + 1.25 * day) * (0.7 + 0.5 * brim) + vec3(0.3, 0.66, 0.78) * (brim * brim * 0.24 + line * 0.09 + smoothstep(0.55, 0.8, big.b * 0.5 + a.a * 0.5) * 0.12) * (0.16 + 0.95 * day) + vec3(0.06, 0.26, 0.38) * edge * (0.25 + 0.7 * day) + vec3(0.5, 0.74, 0.82) * max(wn.y, 0.0) * day * day * 0.22;
      glow += (vec3(0.5, 0.6, 0.62) * (0.3 + 0.7 * max(dot(wn, to / d), 0.0)) + vec3(1.0) * pow(max(dot(reflect(-eye, wn), to / d), 0.0), 26.0)) * cone * 0.55 / (1.0 + d * d * 0.0011); glow *= 0.4 + 0.6 * vNook;
      outgoingLight = mix(outgoingLight, glow + reflectedLight.directDiffuse * 0.9 + sunny * spark * 4.0, under); }`,
});
/** Lumps of snow or ice that move: their grain goes with them. */
const clodMat = (ice: boolean): THREE.MeshLambertMaterial => lit(`clod ${ice}`, {}, {
  vars: `varying vec3 vG, vM; ${HASH}`, give: 'vG = position * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz)); vM = normal;',
  color: `vec3 m = normalize(vM), w = pow(abs(m), vec3(4.0)), ga, gb; w /= w.x + w.y + w.z; vec4 a = tri(vG / 13.0, w, ga), b = tri(vG / 4.0, w, gb); ${ice
    ? 'float band = texture2D(uGrain, vec2((vG.y + a.a * 5.0) * 0.03, 0.4)).a; diffuseColor.rgb = mix(mix(vec3(0.09, 0.33, 0.47), vec3(0.5, 0.74, 0.83), smoothstep(0.3, 0.7, band * 0.6 + b.b * 0.4)), vec3(0.74, 0.79, 0.86), smoothstep(0.5, 0.75, m.y));'
    : 'diffuseColor.rgb = vec3(0.72, 0.775, 0.85) * (0.62 + 0.5 * a.b + 0.25 * (b.b - 0.5));'} tilt = ga * 1.1 + gb * 0.8;`,
  normal: 'normal = normalize(normal - mat3(viewMatrix) * tilt);',
  late: `${GLITTER} outgoingLight += sunny * (vec3(1.0, 0.94, 0.82) * spark * 5.0 + vec3(1.0, 0.86, 0.66) * sheen * 0.25);`,
});
/** Icicles: dark in the middle, bright at the rim, with the daylight that gets to them in their own colour. */
const icicleMat = (): THREE.MeshLambertMaterial => lit('icicle', { color: 0x6fa6bb }, {
  vars: `varying vec3 vG; uniform vec3 uHead; ${HASH}`, give: 'vG = vW;',
  late: 'vec3 wn = inverseTransformDirection(normal, viewMatrix), eye = normalize(cameraPosition - vW), to = uHead - vW; float d = length(to), edge = pow(1.0 - abs(dot(wn, eye)), 2.0), day = vColor.r; outgoingLight = mix(vec3(0.07, 0.3, 0.43), vec3(0.58, 0.88, 0.97), edge) * (0.3 + 1.0 * day) + reflectedLight.directDiffuse * 0.7 + vec3(0.8, 0.95, 1.0) * (pow(max(dot(reflect(-eye, wn), to / d), 0.0), 30.0) + edge * 0.25) * 0.8 / (1.0 + d * d * 0.0011);',
});
/** Firs with the snow still on them. */
const firMat = (): THREE.MeshLambertMaterial => { const m = leafMat(); return once('snowed', () => { // the same leaves, with white on whatever faces up
  const n = m.clone(), before = m.onBeforeCompile;
  n.onBeforeCompile = (s, r) => {
    before.call(m, s, r);
    s.vertexShader = s.vertexShader.replace('varying vec3 vW;', 'varying vec3 vW; varying float vUp;').replace('vW = (modelMatrix * wildAt).xyz;', 'vW = (modelMatrix * wildAt).xyz; vUp = normal.y;');
    s.fragmentShader = s.fragmentShader.replace('varying vec3 vW;', 'varying vec3 vW; varying float vUp;').replace('#include <normal_fragment_begin>', 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.68, 0.74, 0.82), smoothstep(0.34, 0.62, vUp * 0.72 + (texture2D(uGrain, vW.xz / 5.0 + vW.y / 7.0).b - 0.5) * 0.9) * 0.94);\n#include <normal_fragment_begin>');
  };
  n.customProgramCacheKey = () => 'wild snowed';
  return n;
}); };
/** Powder: large soft puffs, lit from the side of the sun. */
const powderMat = (): THREE.ShaderMaterial => once('powder', () => new THREE.ShaderMaterial({
  uniforms: { uSoft: { value: soft() }, uGrain: cave.uGrain }, transparent: true, depthWrite: false,
  vertexShader: 'attribute vec3 puff; varying vec2 vA; void main(){ vec4 m = viewMatrix * vec4(position, 1.0); vA = vec2(puff.y * smoothstep(1.0, 22.0, -m.z), puff.z); gl_PointSize = clamp(puff.x * 620.0 / max(1.0, -m.z), 0.0, 900.0); gl_Position = projectionMatrix * m; }',
  fragmentShader: 'varying vec2 vA; uniform sampler2D uSoft, uGrain; void main(){ vec2 q = gl_PointCoord - 0.5; float n = texture2D(uGrain, q * 0.42 + vA.y).b, e = length(q) * 2.0 + (n - 0.5) * 0.7, a = (1.0 - smoothstep(0.45, 1.0, e)) * vA.x; if (a < 0.004) discard; float l = clamp(0.56 + (q.x - q.y) * 0.9 + (n - 0.5) * 0.9, 0.0, 1.0); gl_FragColor = vec4(mix(vec3(0.58, 0.68, 0.8), vec3(0.985, 0.975, 0.955), l), a); }',
}));
/** Ice crystals in the air, which flash as they turn. */
const dustMat = (): THREE.ShaderMaterial => once('diamond', () => new THREE.ShaderMaterial({
  uniforms: { uTime: cave.uTime, uEye: { value: V() }, uOpen: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: 'uniform float uTime, uOpen; uniform vec3 uEye; varying float vA; void main(){ float s = position.x * 7.1 + position.z * 3.3; vec3 p = position + vec3(sin(uTime * 0.4 + s) * 2.0, -uTime * (1.2 + fract(s) * 1.4), cos(uTime * 0.3 + s) * 2.0); p = uEye + mod(p - uEye + 45.0, 90.0) - 45.0; vec4 m = viewMatrix * vec4(p, 1.0); float f = pow(0.5 + 0.5 * sin(uTime * (3.0 + fract(s * 3.7) * 5.0) + s * 9.0), 14.0); vA = (0.1 + f) * uOpen * smoothstep(3.0, 9.0, -m.z); gl_PointSize = (1.3 + 2.4 * f) * clamp(44.0 / -m.z, 0.6, 2.2); gl_Position = projectionMatrix * m; }',
  fragmentShader: 'varying float vA; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(1.0, 0.95, 0.84) * (1.0 - d * d) * vA, 1.0); }',
}));
/** Sunlight that falls into a cave. */
const beamMat = (): THREE.ShaderMaterial => once('ice beam', () => new THREE.ShaderMaterial({
  uniforms: { uTime: cave.uTime, uGrain: cave.uGrain }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  vertexShader: 'varying vec2 vU; varying vec3 vN, vP; void main(){ vU = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'varying vec2 vU; varying vec3 vN, vP; uniform float uTime; uniform sampler2D uGrain; void main(){ float f = pow(abs(dot(normalize(vN), normalize(cameraPosition - vP))), 1.6), n = 0.55 + 0.9 * texture2D(uGrain, vec2(vU.x * 2.0, vU.y * 0.35 + uTime * 0.012)).b; gl_FragColor = vec4(vec3(0.62, 0.84, 0.9) * f * n * smoothstep(0.0, 0.45, vU.y) * 0.24 * smoothstep(6.0, 40.0, distance(vP, cameraPosition)), 1.0); }',
}));
/** The ring that ice in the air draws round the sun, with a false sun on either side. */
const ringMat = (): THREE.ShaderMaterial => once('sun ring', () => new THREE.ShaderMaterial({
  uniforms: { uOpen: dustMat().uniforms.uOpen }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: 'varying vec2 vU; void main(){ vU = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `varying vec2 vU; uniform float uOpen; void main(){ float r = length(vU), k = (r - 0.8) / 0.11, ring = k > 0.0 ? exp(-k * 2.4) * smoothstep(0.0, 0.22, k) : 0.0; vec3 c = mix(vec3(1.0, 0.5, 0.26), vec3(0.8, 0.92, 1.0), smoothstep(0.05, 0.6, k));
    float dogs = exp(-pow((abs(vU.x) - 0.845) * 16.0, 2.0) - pow(vU.y * 11.0, 2.0)), glare = pow(max(0.0, 1.0 - r), 3.0), star = exp(-abs(vU.y) * 46.0) * pow(max(0.0, 1.0 - abs(vU.x)), 3.0) + exp(-abs(vU.x) * 46.0) * pow(max(0.0, 1.0 - abs(vU.y)), 3.0);
    gl_FragColor = vec4((c * ring * 0.3 + vec3(1.0, 0.8, 0.55) * dogs * 0.55 + vec3(1.0, 0.93, 0.78) * (glare * 0.5 + star * 0.16)) * uOpen, 1.0); }`,
}));
/** Red paper with a candle in it. */
const lampMat = (): THREE.MeshLambertMaterial => lit('lantern', { vertexColors: true }, { late: 'float lamp = pow(max(dot(normalize(normal), normalize(vViewPosition)), 0.0), 2.5); outgoingLight = outgoingLight * 0.4 + vColor.rgb * 0.85 + vec3(1.0, 0.3, 0.05) * lamp * 0.75;' });
const plainMat = (): THREE.MeshLambertMaterial => once('hut', () => new THREE.MeshLambertMaterial({ vertexColors: true }));
const lightMat = (): THREE.MeshBasicMaterial => once('hut light', () => new THREE.MeshBasicMaterial({ color: 0xffc061 }));

// ---------------------------------------------------------------- shapes

const tint = (g: THREE.BufferGeometry, color: number): THREE.BufferGeometry => { const c = new THREE.Color(color), n = g.getAttribute('position').count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g.index ? g.toNonIndexed() : g; };
/** A paper lantern. */
const LANTERN = keep(mergeGeometries([
  tint(new THREE.LatheGeometry(Array.from({ length: 13 }, (_, i) => new THREE.Vector2(0.55 + 0.95 * Math.sin((i / 12) * Math.PI) ** 0.7 + (i % 2) * 0.07, (i / 12 - 0.5) * 2.5)), 18), 0xe0301c),
  tint(new THREE.CylinderGeometry(0.6, 0.6, 0.24, 14).translate(0, 1.34, 0), 0xd8a23a), tint(new THREE.CylinderGeometry(0.6, 0.6, 0.24, 14).translate(0, -1.34, 0), 0xd8a23a), tint(new THREE.CylinderGeometry(0.07, 0.16, 0.9, 6).translate(0, -1.85, 0), 0xe8b64a), tint(new THREE.TorusGeometry(0.28, 0.05, 6, 12).translate(0, 1.68, 0), 0xd8a23a),
])!);
/** An icicle, one metre from root to tip, with rings as they grow. */
const SPIKE = keep(((): THREE.BufferGeometry => { const g = new THREE.LatheGeometry(Array.from({ length: 12 }, (_, i) => { const t = i / 11; return new THREE.Vector2((1 - t) ** 0.8 * (1 + 0.16 * Math.sin(i * 2.6)) + 0.015, t); }), 9), p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + 0.16 * Math.sin(a * 2 + p.getY(i) * 4) + 0.1 * Math.sin(a * 3 + 1); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return g; })());
/** A tower of ice, one high, with broken sides. */
const TOWER = keep(((): THREE.BufferGeometry => { const g = new THREE.BoxGeometry(0.3, 1.04, 0.3, 5, 14, 5).translate(0, 0.5, 0), p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 - 0.2 * y + 0.12 * Math.sin(y * 9) + 0.1 * Math.sin(y * 21 + 2); p.setXYZ(i, x * k + 0.02 * Math.sin(y * 13 + z * 20), y + 0.03 * Math.sin(x * 30) * y, z * k + 0.02 * Math.sin(y * 11 + x * 24)); } g.computeVertexNormals(); return g; })());
const ROUND = keep(((): THREE.BufferGeometry => { const g = new THREE.SphereGeometry(1, 30, 20), p = g.getAttribute('position'), v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(1 + 0.05 * Math.sin(v.x * 5 + v.y * 3) * Math.sin(v.z * 6) + 0.025 * Math.sin(v.y * 13) * Math.sin(v.x * 11)); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; })());

interface Puff { at: V3; v: V3; t: number; life: number; size: number; grow: number; a: number; seed: number }
const PUFFS = 720;

export class Frost extends Outside<Mountain> {
  protected readonly soil = snowMat();
  private balls: { k: Ball; mesh: THREE.Mesh }[] = [];
  private falling: { s: Slide; mesh: THREE.Mesh }[] = [];
  private towers: { t: Timber; group: THREE.Object3D }[] = [];
  private bears: Ursine[] = [];
  private puffs: Puff[] = []; private next = 0; private cloud: THREE.Points;
  private clods: THREE.InstancedMesh; private ring: THREE.Mesh; private sparkle: THREE.Points;
  private smoke: V3[] = []; private nextSmoke = 0;
  /** 1 under the sky, 0 under the ice. */
  open = 1;

  constructor(land: Mountain, rnd: () => number) {
    super(land);
    this.ground();
    this.sea();
    planting(land.plants, (q, run) => this.jobs.push({ q, run }), (mesh, far, from) => this.part(mesh, far, from), firMat());
    for (const s of land.stones) this.jobs.push({ q: s.q - 800, run: () => { const g = STONES[s.kind].clone(); g.userData = {}; const m = new THREE.Mesh(this.paint(g, null, s.at, s.r, s.ice), snowMat()); m.position.copy(s.at); m.scale.set(s.r * 1.04, s.r * 0.96, s.r * 1.04); m.rotation.y = s.at.x; m.castShadow = m.receiveShadow = true; this.part(m, 300 + s.r * 110, -Infinity, new THREE.Sphere(s.at, s.r)); } });
    this.ice();
    for (const s of land.shafts) { const h = s.y1 - s.y0 + 70, g = new THREE.CylinderGeometry(s.r * 0.9, s.r * 1.7, h, 26, 1, true).translate(0, -h / 2, 0), m = new THREE.Mesh(g, beamMat()); m.position.set(s.x, s.y1 - 2, s.z); m.renderOrder = 4; this.part(m, 420, -Infinity, new THREE.Sphere(V(s.x, s.y0, s.z), 50)); }
    for (const t of land.timbers) this.tower(t);
    for (const s of land.slides) { const ice = land.icicles.has(s), m = ice ? new THREE.InstancedMesh(SPIKE, icicleMat(), 1) : new THREE.Mesh(STONES[Math.floor(s.r) % 4], clodMat(false)); if (m instanceof THREE.InstancedMesh) { const day = land.day(s.from.x, s.from.y, s.from.z); m.setMatrixAt(0, O.matrix.identity()); m.setColorAt(0, this.A.setRGB(day, day, day)); m.frustumCulled = false; m.scale.set(s.r * 0.8, s.r * 3.4, s.r * 0.8); m.rotation.x = Math.PI; } else m.scale.setScalar(s.r); m.castShadow = true; this.falling.push({ s, mesh: m }); this.root.add(m); }
    for (const k of land.balls) { const mesh = new THREE.Mesh(ROUND, clodMat(false)); mesh.castShadow = mesh.receiveShadow = true; this.balls.push({ k, mesh }); this.root.add(mesh); }
    for (const b of land.bears) { const u = new Ursine(b); this.bears.push(u); this.root.add(u.group); }
    this.floes(land.floes);
    this.huts();
    this.birds(rnd, [[0, 0.16], [3, 0.4], [6, 0.56], [6, 0.68], [6, 0.78]]);
    this.strew(rnd, (way) => (way === 'blue' || way === 'seracs' ? 7 : 9), (p) => land.floor(p.x, p.y, p.z) + 5, () => new THREE.Mesh(LANTERN, lampMat()));
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PUFFS * 3), 3)); g.setAttribute('puff', new THREE.BufferAttribute(new Float32Array(PUFFS * 3), 3));
    this.cloud = new THREE.Points(g, powderMat());
    this.cloud.renderOrder = 6;
    this.clods = new THREE.InstancedMesh(STONES[1], clodMat(false), 90);
    this.clods.castShadow = true;
    const d = new THREE.BufferGeometry();
    d.setAttribute('position', new THREE.BufferAttribute(Float32Array.from({ length: 1300 * 3 }, () => rnd() * 90), 3));
    this.sparkle = new THREE.Points(d, dustMat());
    this.ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), ringMat());
    this.ring.renderOrder = 7;
    for (const o of [this.cloud, this.clods, this.sparkle, this.ring]) { o.frustumCulled = false; this.root.add(o); }
    this.ready(rnd, [snowMat(), clodMat(true), clodMat(false), waterMat(), mistMat(), beamMat()], [firMat(), leafMat(), icicleMat()]);
  }

  // -------------------------------------------------------------- what stays where it is

  protected paint(g: THREE.BufferGeometry, nook: ArrayLike<number> | null, stone: V3 | null = null, k = 1, ice = false): THREE.BufferGeometry {
    const p = g.getAttribute('position'), rock = new Float32Array(p.count * 3), soil = new Float32Array(p.count * 3), { land } = this, whole = stone && land.spot(stone.x, stone.z);
    for (let i = 0; i < p.count; i++) {
      const x = stone ? stone.x + p.getX(i) * k : p.getX(i), y = stone ? stone.y + p.getY(i) * k : p.getY(i), z = stone ? stone.z + p.getZ(i) * k : p.getZ(i), s = whole || land.spot(x, z), r = land.rivers[s.way][s.i];
      rock.set([r.rock.r, r.rock.g, r.rock.b], i * 3);
      const under = nook || stone ? land.under(x, y, z) : 0;
      soil.set([ice ? 1 : stone ? 0 : r.soil.r * (1 - smoothstep(s.d - s.half - s.bank - s.run, 40, 170)), under, under ? land.day(x, y, z) : 1], i * 3);
    }
    g.setAttribute('rock', new THREE.BufferAttribute(rock, 3)); g.setAttribute('soil', new THREE.BufferAttribute(soil, 3));
    if (!g.getAttribute('nook')) g.setAttribute('nook', new THREE.BufferAttribute(new Float32Array(p.count).fill(1), 1));
    return g;
  }
  /** The caves are further down than one sees from above. */
  protected reach(x: number, z: number, size: number, ends: [number, number]): void { for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) { const d = this.land.deep(x + (i / 6) * size, z + (j / 6) * size); if (d) { ends[0] = Math.min(ends[0], d[0]); ends[1] = Math.max(ends[1], d[1]); } } }

  private sea(): void {
    const g = new THREE.PlaneGeometry(1900, 1700, 40, 40).rotateX(-Math.PI / 2).translate(0, 0, SEA_Z - 820), n = g.getAttribute('position').count, flow = new Float32Array(n * 4), edge = new Float32Array(n * 2), rock = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { flow.set([0, -0.2, 0.15, 0.01], i * 4); edge.set([60, 0], i * 2); rock.set([0.3, 0.36, 0.42], i * 3); }
    g.setAttribute('flow', new THREE.BufferAttribute(flow, 4)); g.setAttribute('edge', new THREE.BufferAttribute(edge, 2)); g.setAttribute('rock', new THREE.BufferAttribute(rock, 3));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, waterMat());
    m.receiveShadow = true;
    this.part(m, 2600);
  }
  /** All icicles, in groups. */
  private ice(): void {
    const groups = new Map<string, typeof this.land.spikes>();
    for (const s of this.land.spikes) { const key = `${Math.floor(s.at.z / 90)}`, l = groups.get(key); if (l) l.push(s); else groups.set(key, [s]); }
    for (const list of groups.values()) this.jobs.push({ q: list.reduce((a, s) => Math.min(a, s.q), Infinity) - 500, run: () => {
      const m = new THREE.InstancedMesh(SPIKE, icicleMat(), list.length), o = new THREE.Object3D(), d = V(), up = V(0, 1, 0);
      list.forEach((s, i) => { d.copy(s.tip).sub(s.at); const l = d.length(); o.position.copy(s.at); o.quaternion.setFromUnitVectors(up, d.divideScalar(l)); o.scale.set(s.r, l, s.r); o.updateMatrix(); m.setMatrixAt(i, o.matrix); const day = this.land.day(s.at.x, s.at.y, s.at.z); m.setColorAt(i, this.A.setRGB(day, day, day)); });
      m.castShadow = true;
      m.computeBoundingSphere();
      this.part(m, 420);
    } });
  }
  private tower(t: Timber): void {
    const group = new THREE.Group();
    if (this.land.seracs.has(t)) { const m = new THREE.Mesh(TOWER, clodMat(true)); m.scale.setScalar(t.h); m.castShadow = m.receiveShadow = true; group.add(m); }
    else { const m = new THREE.InstancedMesh(shape('fir', false), firMat(), 1); m.setMatrixAt(0, new THREE.Matrix4().makeScale(t.h * 1.1, t.h, t.h * 1.1)); m.setColorAt(0, this.A.setHex(0x33502f)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; group.add(m); }
    group.position.copy(t.foot);
    this.towers.push({ t, group });
    this.root.add(group);
  }
  private floes(list: readonly Floe[]): void {
    const parts: THREE.BufferGeometry[] = [];
    for (const f of list) {
      const n = 9 + Math.floor(f.seed % 5), s = new THREE.Shape(Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, r = f.r * (0.9 + 0.1 * Math.sin(f.seed + i * 1.9)); return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r); }));
      parts.push(new THREE.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: true, bevelSize: 0.45, bevelThickness: 0.35, bevelSegments: 1, curveSegments: 1 }).rotateX(-Math.PI / 2).translate(f.at.x, -0.6, f.at.z));
    }
    const g = mergeGeometries(parts)!, n = g.getAttribute('position').count, rock = new Float32Array(n * 3).fill(0.3), soil = new Float32Array(n * 3), nook = new Float32Array(n).fill(1);
    for (let i = 0; i < n; i++) soil.set([1, 0, 1], i * 3);
    g.setAttribute('rock', new THREE.BufferAttribute(rock, 3)); g.setAttribute('soil', new THREE.BufferAttribute(soil, 3)); g.setAttribute('nook', new THREE.BufferAttribute(nook, 1));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, snowMat());
    m.castShadow = m.receiveShadow = true;
    this.part(m, 2600);
  }
  /** Huts with a light in the window, and a snowman whom somebody took trouble over. */
  private huts(): void {
    const { land } = this;
    for (const [way, k, side, yaw] of [[0, 0.625, -62, 0.5], [3, 0.3, 66, -0.7], [3, 0.58, -72, 0.9], [5, 0.25, 38, -0.6], [5, 0.62, -36, 0.8], [5, 0.655, -44, 0.3]]) {
      const at = land.over(way, k, side, 0), logs: THREE.BufferGeometry[] = [], white: THREE.BufferGeometry[] = [], light: THREE.BufferGeometry[] = [];
      at.y = land.ground(at.x, at.z) - 0.8;
      const box = (to: THREE.BufferGeometry[], color: number, x: number, y: number, z: number, w: number, h: number, d: number, tip = 0): void => { to.push(tint(new THREE.BoxGeometry(w, h, d).rotateZ(tip).translate(x, y, z), color)); };
      box(logs, 0x4a4038, 0, 0.6, 0, 12.6, 3, 9.6);
      for (let i = 0; i < 7; i++) logs.push(tint(new THREE.CylinderGeometry(0.42, 0.42, 12.8, 7).rotateZ(Math.PI / 2).translate(0, 2.4 + i * 0.78, 4.5), i % 2 ? 0x6b4527 : 0x5c3a20), tint(new THREE.CylinderGeometry(0.42, 0.42, 12.8, 7).rotateZ(Math.PI / 2).translate(0, 2.4 + i * 0.78, -4.5), 0x5c3a20), tint(new THREE.CylinderGeometry(0.42, 0.42, 9.6, 7).rotateX(Math.PI / 2).translate(6, 2.4 + i * 0.78, 0), i % 2 ? 0x6b4527 : 0x5c3a20), tint(new THREE.CylinderGeometry(0.42, 0.42, 9.6, 7).rotateX(Math.PI / 2).translate(-6, 2.4 + i * 0.78, 0), 0x5c3a20));
      const gable = new THREE.Shape([new THREE.Vector2(-5, 0), new THREE.Vector2(5, 0), new THREE.Vector2(0, 4.4)]);
      logs.push(tint(new THREE.ExtrudeGeometry(gable, { depth: 12, bevelEnabled: false }).translate(0, 7.3, -6).rotateY(Math.PI / 2), 0x6b4527));
      for (const s of [-1, 1]) { white.push(tint(new THREE.BoxGeometry(14.4, 1.3, 7.8).rotateX(s * 0.72).translate(0, 9.9, s * 2.75), 0xb7c5d8)); box(light, 0, s * 3.3, 4.8, 4.9, 1.7, 1.7, 0.2); box(light, 0, s * 3.3, 4.8, -4.9, 1.7, 1.7, 0.2); light.push(tint(new THREE.BoxGeometry(0.2, 1.7, 1.7).translate(s * 6.4, 4.8, 1.9), 0)); }
      box(logs, 0x8c2f24, 0, 3.9, 4.95, 2, 4.2, 0.24); box(logs, 0x5f5a58, 3.6, 11.6, -1.6, 1.6, 5, 1.6); box(white, 0xb7c5d8, 3.6, 14.3, -1.6, 2, 0.6, 2);
      const yawed = (l: THREE.BufferGeometry[], mat: THREE.Material): void => { const g = mergeGeometries(l.map((q) => { q.deleteAttribute('uv'); return q; }))!.rotateY(yaw).translate(at.x, at.y, at.z); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; this.part(m, 1500); };
      yawed([...logs, ...white], plainMat()); yawed(light, lightMat());
      this.smoke.push(V(3.6, 15, -1.6).applyAxisAngle(V(0, 1, 0), yaw).add(at));
    }
    for (const [way, k, side, size] of [[0, 0.605, 40, 1], [3, 0.315, 52, 1.5], [3, 0.63, -50, 1.3], [5, 0.67, 30, 1]]) {
      const at = land.over(way, k, side, 0), c = land.reach(way, k), l: THREE.BufferGeometry[] = [];
      at.y = land.ground(at.x, at.z) - 0.6;
      for (const [y, r] of [[2.3, 2.7], [5.9, 2], [8.8, 1.45]]) l.push(tint(new THREE.SphereGeometry(r, 20, 14).translate(0, y, 0), 0xc2cede));
      l.push(tint(new THREE.ConeGeometry(0.26, 1.9, 8).rotateX(Math.PI / 2).translate(0, 8.8, 2.1), 0xd8641c), tint(new THREE.CylinderGeometry(1.75, 1.75, 0.2, 18).translate(0, 9.9, 0), 0x22252b), tint(new THREE.CylinderGeometry(1.1, 1.15, 1.7, 18).translate(0, 10.8, 0), 0x22252b), tint(new THREE.CylinderGeometry(1.19, 1.19, 0.4, 18).translate(0, 10.25, 0), 0xb0301f), tint(new THREE.TorusGeometry(1.35, 0.36, 8, 18).rotateX(Math.PI / 2).translate(0, 7.6, 0), 0xb0301f), tint(new THREE.BoxGeometry(0.7, 2.3, 0.3).rotateZ(0.2).translate(0.9, 6.5, 1.7), 0xb0301f));
      for (const s of [-1, 1]) l.push(tint(new THREE.SphereGeometry(0.2, 8, 6).translate(s * 0.5, 9.3, 1.28), 0x17181b), tint(new THREE.CylinderGeometry(0.1, 0.16, 3.6, 6).rotateZ(s * -1.05).translate(s * 3, 6.9, 0), 0x4a3524));
      for (const y of [5.3, 6.1]) l.push(tint(new THREE.SphereGeometry(0.2, 8, 6).translate(0, y, 1.98), 0x17181b));
      const g = mergeGeometries(l.map((q) => { q.deleteAttribute('uv'); return q; }))!.scale(size, size, size).rotateY(Math.atan2(-c.ux, -c.uz) + side * 0.008).translate(at.x, at.y, at.z), m = new THREE.Mesh(g, plainMat());
      g.computeBoundingSphere();
      m.castShadow = m.receiveShadow = true;
      this.part(m, 900);
    }
  }

  // -------------------------------------------------------------- what moves

  /** One more cloud of powder. */
  blow(at: V3, v: V3, size: number, life: number, a = 0.5, grow = 1.8): void { const p = (this.puffs[this.next] ??= { at: V(), v: V(), t: 0, life: 1, size: 1, grow: 1, a: 1, seed: Math.random() }); this.next = (this.next + 1) % PUFFS; p.at.copy(at); p.v.copy(v); p.t = 0; p.life = life; p.size = size; p.a = a; p.grow = grow; }

  lit(p: V3, out: THREE.Color): THREE.Color { const d = this.land.day(p.x, p.y, p.z); return out.setRGB(0.1 + 0.3 * d, 0.28 + 0.4 * d, 0.36 + 0.42 * d); }

  update(dt: number, p: V3, eye: V3): void {
    super.update(dt, p, eye);
    const t = cave.uTime.value, { land } = this, R = Math.random;
    for (const { t: k, group } of this.towers) { group.visible = k.foot.distanceToSquared(p) < 900 * 900; if (group.visible) group.quaternion.setFromUnitVectors(UP, D.copy(k.tip).sub(k.foot).normalize()); }
    for (const { s, mesh } of this.falling) { mesh.visible = s.state !== 'gone' && s.from.distanceToSquared(p) < 500 * 500; mesh.position.copy(s.at); if (this.land.icicles.has(s)) mesh.position.y += s.r * 1.5; else if (s.state === 'falls') { mesh.rotation.x += dt * 3; mesh.rotation.z += dt * 1.7; } }
    for (const { k, mesh } of this.balls) {
      mesh.visible = k.state !== 'burst' && k.at.distanceToSquared(p) < 900 * 900;
      if (!mesh.visible) continue;
      mesh.position.copy(k.at);
      mesh.scale.setScalar(k.state === 'rolls' ? k.rod.r0 : k.r * 0.45);
      if (k.state === 'rolls') { mesh.quaternion.setFromAxisAngle(D.set(k.to.z - k.from.z, 0, k.from.x - k.to.x).normalize(), k.turn); if (R() < dt * 40) this.blow(D.copy(k.at).setY(k.at.y - k.rod.r0 * 0.7).add(E.set((R() - 0.5) * k.r, 0, (R() - 0.5) * k.r)), E.set((R() - 0.5) * 5, 3 + R() * 4, (R() - 0.5) * 5), 5 + R() * 5, 1.1, 0.4); }
    }
    for (const b of this.bears) { const d = b.is.at.distanceTo(p); b.group.visible = d < 480; if (b.group.visible) b.move(t, d, (x, z) => land.floor(x, b.is.at.y, z)); }
    this.slide(dt, p);
    if (t > this.nextSmoke) { this.nextSmoke = t + 0.28; for (const s of this.smoke) if (s.distanceToSquared(p) < 500 * 500) this.blow(s, V(1.6 + R(), 3.2, 0.5), 2.2, 4.5, 0.3, 3); }
    // Snow that the wind takes off the ridge.
    if (p.z > -700 && R() < dt * 26) { const s = land.steps[Math.min(land.ways[0].to, Math.floor(R() * 84))]; if (s.at.distanceToSquared(p) < 420 * 420) { const g = D.copy(s.at).add(E.set((R() - 0.5) * 24, 0, (R() - 0.5) * 10)); g.y = land.ground(g.x, g.z) + 1.5; this.blow(g, V(15 + R() * 9, 2 + R() * 3, -3), 7 + R() * 8, 2.6, 0.26, 2.6); } }
    const at = this.cloud.geometry.getAttribute('position') as THREE.BufferAttribute, puff = this.cloud.geometry.getAttribute('puff') as THREE.BufferAttribute;
    this.puffs.forEach((q, i) => {
      q.t += dt;
      const u = q.t / q.life;
      if (u >= 1) { puff.setXYZ(i, 0, 0, 0); return; }
      q.v.multiplyScalar(Math.exp(-0.9 * dt));
      q.at.addScaledVector(q.v, dt);
      at.setXYZ(i, q.at.x, q.at.y, q.at.z);
      puff.setXYZ(i, q.size * lerp(1, q.grow, Math.sqrt(u)), q.a * smoothstep(u, 0, 0.1) * (1 - u) ** 0.8, q.seed);
    });
    at.needsUpdate = puff.needsUpdate = true;
    dustMat().uniforms.uEye.value.copy(eye);
    dustMat().uniforms.uOpen.value = this.open;
    this.ring.visible = this.open > 0.03;
    const sun = D.copy(world.uSunDir.value);
    this.ring.position.copy(eye).addScaledVector(sun, 2400);
    this.ring.scale.setScalar(2400 * 2 * Math.tan(0.384) * 1.24);
    this.ring.lookAt(eye);
  }

  private clodAt = Array.from({ length: 90 }, () => ({ u: Math.random(), v: Math.random(), r: Math.random(), turn: Math.random() * 6 }));
  /** The avalanches: clouds that boil up at the front, and lumps of snow that tumble in them. */
  private slide(dt: number, p: V3): void {
    const { land } = this, R = Math.random, o = O;
    let n = 0;
    const lump = (x: number, z: number, high: number, r: number, turn: number): void => { if (n >= 90) return; o.position.set(x, land.ground(x, z) + high, z); o.rotation.set(turn, turn * 0.6, 0); o.scale.setScalar(r); o.updateMatrix(); this.clods.setMatrixAt(n++, o.matrix); };
    for (const s of land.slips) {
      if (s.state === 'waits' || (s.state === 'lies' && s.t > 7)) continue;
      const c = land.reach(s.way, s.k), runs = s.state === 'runs', h = s.rods[0].r0, put = (v: number, e: number): V3 => D.set(c.x - c.uz * v * s.side + c.ux * e, 0, c.z + c.ux * v * s.side + c.uz * e);
      if (Math.hypot(c.x - p.x, c.z - p.z) > 700) continue;
      const many = runs ? dt * 150 : dt * 24 * Math.max(0, 1 - s.t / 3);
      for (let i = R() < many % 1 ? -1 : 0; i < Math.floor(many); i++) { const g = put(s.across + R() * 42 - 3, (R() - 0.5) * 74); g.y = land.ground(g.x, g.z) + h * (0.3 + R() * 1.05); const out = runs ? -17 : -2; this.blow(g, E.set(-c.uz * s.side * out + (R() - 0.5) * 8, 4 + R() * 8, c.ux * s.side * out + (R() - 0.5) * 8), 15 + R() * 15, 2.2 + R() * 1.3, 0.8); }
      for (const q of this.clodAt.slice(0, 44)) { q.turn += runs ? dt * 7 : 0; const g = put(s.across + q.u * 30 - 2, (q.v - 0.5) * 68); lump(g.x, g.z, runs ? h * (0.3 + 0.7 * Math.abs(Math.sin(q.turn * 0.6))) : 0.6, 1.2 + q.r * 2.8, q.turn); }
    }
    const a = land.chase;
    if (a.state === 'runs') {
      const river = land.rivers[a.way], all = river[river.length - 1].s, q0 = land.steps[land.ways[a.way].from].q, far = (land.steps[land.ways[a.way].to].q - q0) / all;
      const put = (v: number, back: number): V3 | null => { const s = (a.s + 62 * (v / 90) ** 2 - back) / far; if (s < 0) return null; const c = river[Math.min(river.length - 1, Math.floor(s / (river[1].s - river[0].s)))]; return D.set(c.x - c.uz * v, 0, c.z + c.ux * v); };
      const many = dt * 210;
      for (let i = R() < many % 1 ? -1 : 0; i < Math.floor(many); i++) { const g = put((R() * 2 - 1) * 98, R() * 60), c = this.land.reach(a.way, clamp(a.s / far / all, 0, 1)); if (!g) continue; g.y = land.ground(g.x, g.z) + 4 + R() * 24; this.blow(g, E.set(c.ux * a.v * 0.9, 5 + R() * 8, c.uz * a.v * 0.9), 20 + R() * 20, 2 + R() * 1.4, 0.85); }
      for (const q of this.clodAt.slice(44)) { q.turn += dt * 7; const g = put((q.v * 2 - 1) * 92, q.u * 30); if (g) lump(g.x, g.z, 2 + 9 * Math.abs(Math.sin(q.turn * 0.6)), 1.4 + q.r * 3, q.turn); }
    }
    this.clods.count = n;
    this.clods.visible = n > 0;
    if (n) this.clods.instanceMatrix.needsUpdate = true;
  }

  /** Where the gate belongs. */
  get gate(): Reach { const r = this.land.rivers[6]; return r.reduce((a, b) => (Math.abs(b.z - GATE_Z) < Math.abs(a.z - GATE_Z) ? b : a)); }
}
const UP = V(0, 1, 0), D = V(), E = V(), O = new THREE.Object3D();
