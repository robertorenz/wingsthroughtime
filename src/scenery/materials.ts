import * as THREE from 'three';
import { leafTexture, noiseTexture, tileTexture, type Tile } from './textures';

/** Values every scenery shader reads; the game updates them once a frame. */
export const world = {
  uTime: { value: 0 },
  /** Ground travelled, so patterns stay glued to the scrolling land. */
  uScroll: { value: 0 },
  uNoise: { value: null as THREE.Texture | null },
  uSky: { value: new THREE.Color(0xa9c9e2) },
  uSunDir: { value: new THREE.Vector3(0.43, 0.8, 0.43) },
  uSunCol: { value: new THREE.Color(0xfff2dd) },
  /** How much snow lies on the ground: 0 to 1. */
  uSnow: { value: 0 },
};
/** Every noise tile size used below divides this, so wrapping the scroll is invisible. */
export const SCROLL_WRAP = 7200;

type Patch = { vertPars?: string; vert?: string; fragPars?: string; color?: string; normal?: string; light?: string };

/** Lambert material with extra shader code spliced in at fixed points. */
function patched(key: string, params: THREE.MeshLambertMaterialParameters, p: Patch): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial(params);
  m.userData.shared = true;
  m.customProgramCacheKey = () => key;
  m.onBeforeCompile = (s) => {
    world.uNoise.value ??= noiseTexture();
    Object.assign(s.uniforms, world);
    const pars = 'uniform float uTime,uScroll;varying vec3 vG;varying vec3 vWorld;\n';
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\n${pars}${p.vertPars ?? ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        ${p.vert ?? ''}
        vec4 gw = modelMatrix * vec4(transformed, 1.0);
        vWorld = gw.xyz; vG = vec3(gw.x, gw.y, gw.z - uScroll);`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${pars}uniform sampler2D uNoise;uniform float uSnow;uniform vec3 uSky,uSunDir,uSunCol;${p.fragPars ?? ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${p.color ?? ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${p.normal ?? ''}`)
      .replace('#include <opaque_fragment>', `${p.light ?? ''}\n#include <opaque_fragment>`);
  };
  return m;
}

const cache = new Map<string, THREE.MeshLambertMaterial>();
const once = (key: string, make: () => THREE.MeshLambertMaterial): THREE.MeshLambertMaterial => {
  let m = cache.get(key);
  if (!m) cache.set(key, (m = make()));
  return m;
};

/** Slow cloud shadows drifting over the land. */
const CLOUD_SHADE = 'diffuseColor.rgb *= mix(0.72, 1.0, smoothstep(0.3, 0.55, texture2D(uNoise, vG.xz / 900.0 + uTime * 0.0022).r));';

/**
 * Land. aPlot = crop-row wave vector (xy), row strength (z), field edge (w);
 * aCell = position in the field in metres from its nearest sides;
 * aKind 0 soil and grass, 1 flower meadow, 2 snow.
 */
export const groundMat = (): THREE.MeshLambertMaterial => once('ground', () => patched('sc-ground', { vertexColors: true }, {
  vertPars: 'attribute vec4 aPlot;attribute vec4 aCell;attribute float aKind;varying vec4 vPlot;varying vec4 vCell;varying float vKind;varying float vRow;',
  vert: 'vPlot = aPlot; vCell = aCell; vKind = aKind; vRow = dot(position.xz, aPlot.xy);',
  fragPars: `varying vec4 vPlot;varying vec4 vCell;varying float vKind;varying float vRow;
    float h21(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }`,
  color: `
    vec3 nA = texture2D(uNoise, vG.xz / 300.0).rgb, nB = texture2D(uNoise, vG.xz / 60.0).rgb, nC = texture2D(uNoise, vG.xz / 9.0).rgb;
    float soft = vKind > 1.5 ? 0.35 : 1.0;
    float fw = fwidth(vRow);
    diffuseColor.rgb *= 1.0 + sin(vRow + (nB.b - 0.5) * 0.9) * vPlot.z * (1.0 - smoothstep(0.7, 2.6, fw));
    diffuseColor.rgb *= 1.0 + soft * ((nA.r - 0.5) * 0.55 + (nB.b - 0.5) * 0.5 + (nC.g - 0.5) * 0.75);
    // A warm-cool drift keeps large greens from looking like one paint pot.
    diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(1.1, 1.0, 0.82), vec3(0.9, 1.0, 1.02), nA.b), soft);
    float edge = min(min(vCell.x, vCell.y), min(vCell.z, vCell.w)) + (nB.g - 0.5) * 2.4;
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.085, 0.145, 0.04) * (0.7 + nC.g * 0.6), vPlot.w * (1.0 - smoothstep(0.8, 2.0, edge)));
    if (vKind > 0.5 && vKind < 1.5) {
      vec2 cell = floor(vG.xz * 2.4); float r = h21(cell);
      float swathe = smoothstep(0.5, 0.75, nB.r);
      float near = 1.0 - smoothstep(0.35, 1.1, fwidth(vG.x) * 2.4 + fwidth(vG.z) * 1.0);
      vec3 petal = nA.b > 0.56 ? vec3(0.86, 0.6, 0.08) : nA.b > 0.44 ? vec3(0.8, 0.78, 0.7) : vec3(0.7, 0.09, 0.05);
      float dot_ = step(0.76, r) * step(length(fract(vG.xz * 2.4) - 0.5), 0.4);
      diffuseColor.rgb = mix(diffuseColor.rgb, petal, swathe * mix(0.24, dot_, near));
    }
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.74, 0.8, 0.88) * (0.9 + nC.g * 0.2), uSnow * 0.92 * smoothstep(0.42, 0.6, nB.r * 0.5 + nA.b * 0.35 + nC.b * 0.15));
    ${CLOUD_SHADE}`,
}));

/** Banks, shoulders and ballast: ribbons whose edge frays into the grass. aShore 0 = middle, 1 = rim. */
export const soilMat = (): THREE.MeshLambertMaterial => once('soil', () => patched('sc-soil', {
  vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4,
}, {
  vertPars: 'attribute float aShore;varying float vShore;',
  vert: 'vShore = aShore;',
  fragPars: 'varying float vShore;',
  color: `vec3 nB = texture2D(uNoise, vG.xz / 36.0).rgb, nC = texture2D(uNoise, vG.xz / 6.0).rgb;
    if (vShore > 0.62 + nB.g * 0.45 + (nC.r - 0.5) * 0.3) discard;
    diffuseColor.rgb *= 1.0 + (nB.b - 0.5) * 0.6 + (nC.g - 0.5) * 0.8;`,
}));

/** Tarmac with wheel tracks and a dashed centre line. aLane = metres across, metres along. */
export const roadMat = (): THREE.MeshLambertMaterial => once('road', () => patched('sc-road', {
  color: 0x7d7f80, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8,
}, {
  vertPars: 'attribute vec2 aLane;varying vec2 vLane;',
  vert: 'vLane = aLane;',
  fragPars: 'varying vec2 vLane;',
  color: `vec3 nB = texture2D(uNoise, vG.xz / 36.0).rgb, nC = texture2D(uNoise, vG.xz / 6.0).rgb;
    float a = abs(vLane.x);
    if (a > 4.75 + nC.r * 0.6) discard;
    diffuseColor.rgb *= 0.9 + (nB.r - 0.5) * 0.4 + (nC.g - 0.5) * 0.45;
    diffuseColor.rgb *= 1.0 - 0.2 * smoothstep(0.55, 0.0, abs(abs(a - 2.4) - 0.8));
    float w = fwidth(vLane.x), l = fwidth(vLane.y);
    float on = 1.0 - smoothstep(0.2, 0.2 + w, a);
    float d = abs(fract(vLane.y / 13.0) - 0.5) * 13.0;
    on *= 1.0 - smoothstep(2.6, 2.6 + l, d);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.78, 0.75, 0.64), on * (0.65 + nC.g * 0.35));`,
}));

/** The same lane before anyone paved it: two worn ruts and a strip of grass between them. */
export const trackMat = (): THREE.MeshLambertMaterial => once('track', () => patched('sc-track', {
  color: 0x9c835a, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8,
}, {
  vertPars: 'attribute vec2 aLane;varying vec2 vLane;',
  vert: 'vLane = aLane;',
  fragPars: 'varying vec2 vLane;',
  color: `vec3 nB = texture2D(uNoise, vG.xz / 36.0).rgb, nC = texture2D(uNoise, vG.xz / 6.0).rgb;
    float a = abs(vLane.x);
    if (a > 3.5 + nC.r * 1.3) discard;
    diffuseColor.rgb *= 0.86 + (nB.r - 0.5) * 0.5 + (nC.g - 0.5) * 0.6;
    float rut = 1.0 - smoothstep(0.25, 0.75, abs(a - 1.5));
    diffuseColor.rgb *= 1.0 - 0.34 * rut;
    float turf = (1.0 - smoothstep(0.35, 0.8, a + (nC.b - 0.5) * 0.7)) * smoothstep(0.35, 0.6, nB.g + nC.r * 0.2);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.22, 0.07), turf * 0.75);`,
}));

/** Water: moving ripples, sky reflection, sun glitter, pale shallows and foam. aShore 1 = waterline. */
export const waterMat = (): THREE.MeshLambertMaterial => once('water', () => patched('sc-water', {
  polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8,
}, {
  vertPars: 'attribute float aShore;varying float vShore;',
  vert: 'vShore = aShore;',
  fragPars: 'varying float vShore;vec3 wN;',
  color: `vec2 r1 = texture2D(uNoise, vG.xz / 36.0 + vec2(uTime * 0.012, uTime * 0.02)).gb;
    vec2 r2 = texture2D(uNoise, vG.xz / 14.4 - vec2(uTime * 0.03, uTime * 0.017)).bg;
    vec2 rip = (r1 + r2 - 1.0);
    wN = normalize(vec3(rip.x * 0.42, 1.0, rip.y * 0.42));
    float shallow = smoothstep(0.45, 1.0, vShore);
    diffuseColor.rgb = mix(vec3(0.014, 0.075, 0.13), vec3(0.09, 0.25, 0.24), shallow);
    diffuseColor.rgb *= 0.85 + texture2D(uNoise, vG.xz / 300.0).r * 0.3;`,
  normal: 'normal = normalize((viewMatrix * vec4(wN, 0.0)).xyz);',
  light: `vec3 V = normalize(cameraPosition - vWorld);
    float F = 0.03 + 0.97 * pow(1.0 - max(dot(V, wN), 0.0), 5.0);
    outgoingLight = mix(outgoingLight, uSky, F * 0.72);
    outgoingLight += uSunCol * pow(max(dot(reflect(-V, wN), uSunDir), 0.0), 140.0) * 0.9;
    float foam = smoothstep(0.93, 1.0, vShore + rip.x * 0.16 + sin(uTime * 0.7 + vG.z * 0.06) * 0.02);
    outgoingLight = mix(outgoingLight, uSky * 0.25 + reflectedLight.directDiffuse * 2.0 + vec3(0.22), foam * 0.6);`,
}));

/**
 * The ground of the strange levels. aKind: 0 canyon rock, 1 sand, 2 floorboards, 3 tiles, 4 carpet,
 * 5 wallpaper, 6 the high Andes, 7 the floor and walls of a crater, 8 ice and snow, 9 plain paint. Whatever rises behind the player
 * sinks away, or it would stand between the aircraft and the camera.
 */
export const oddMat = (): THREE.MeshLambertMaterial => once('odd', () => patched('sc-odd', { vertexColors: true, side: THREE.DoubleSide }, {
  vertPars: 'attribute float aKind;varying float vKind;varying float vUp;',
  vert: `vKind = aKind; vUp = normal.y;
    float back = smoothstep(-36.0, -4.0, (modelMatrix * vec4(transformed, 1.0)).z);
    if (aKind < 1.5 || (aKind > 5.5 && aKind < 8.5)) transformed.y = mix(transformed.y, min(transformed.y, 5.0), back);`,
  fragPars: 'varying float vKind;varying float vUp;float ember = 0.0;',
  color: `
    vec3 nA = texture2D(uNoise, vG.xz / 300.0).rgb, nB = texture2D(uNoise, vG.xz / 60.0).rgb, nC = texture2D(uNoise, vG.xz / 9.0).rgb;
    float grain = (nB.b - 0.5) * 0.5 + (nC.g - 0.5) * 0.7;
    if (vKind < 0.5) {
      float y = vG.y + (nB.r - 0.5) * 7.0 + (nA.b - 0.5) * 6.0;
      float b = fract(y / 11.0), t = fract(y / 3.1);
      vec3 rock = mix(vec3(0.42, 0.15, 0.07), vec3(0.72, 0.36, 0.17), smoothstep(0.1, 0.45, b));
      rock = mix(rock, vec3(0.8, 0.55, 0.33), smoothstep(0.62, 0.7, b) * smoothstep(0.98, 0.86, b));
      rock *= 0.86 + 0.2 * smoothstep(0.2, 0.5, t);
      vec3 wall = texture2D(uNoise, vec2(vG.z + vG.x, vG.y * 0.35) / 24.0).rgb;
      rock *= 1.0 + (wall.g - 0.5) * 0.9 + (wall.b - 0.5) * 0.5;
      rock = mix(rock, vec3(0.7, 0.44, 0.24), smoothstep(0.75, 0.97, vUp) * 0.8);
      diffuseColor.rgb *= rock * (1.0 + grain * 0.5);
    } else if (vKind < 1.5) diffuseColor.rgb *= 1.0 + grain * 0.8;
    else if (vKind < 2.5) {
      float col = floor(vG.x / 9.0), run = (vG.z + mod(col * 37.0, 80.0)) / 80.0, id = fract(sin(col * 12.9 + floor(run) * 78.2) * 437.5);
      vec3 w = texture2D(uNoise, vec2(vG.x / 9.0 + id, vG.z / 144.0)).rgb;
      diffuseColor.rgb *= 0.82 + id * 0.3 + (w.g - 0.5) * 0.7 + (w.r - 0.5) * 0.3;
      float gap = min(min(fract(vG.x / 9.0), 1.0 - fract(vG.x / 9.0)) * 9.0, min(fract(run), 1.0 - fract(run)) * 80.0);
      diffuseColor.rgb *= mix(0.42, 1.0, smoothstep(0.08, 0.3 + fwidth(vG.x), gap));
    } else if (vKind < 3.5) {
      vec2 q = vG.xz / 24.0; vec2 f = fract(q); float odd_ = mod(floor(q.x) + floor(q.y), 2.0);
      diffuseColor.rgb *= mix(vec3(1.0), vec3(0.36, 0.5, 0.56), odd_) * (1.0 + (nB.b - 0.5) * 0.14 + (nC.g - 0.5) * 0.14);
      float e = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)) * 24.0;
      diffuseColor.rgb = mix(vec3(0.42, 0.4, 0.36), diffuseColor.rgb, smoothstep(0.12, 0.35 + fwidth(vG.z) * 0.5, e));
    } else if (vKind < 4.5) {
      float pile = texture2D(uNoise, vG.xz / 4.0).g;
      vec2 q = fract(vG.xz / 40.0) - 0.5; float r = abs(q.x) + abs(q.y);
      diffuseColor.rgb *= (0.8 + pile * 0.4) * mix(1.0, 1.32, smoothstep(0.03, 0.02, abs(r - 0.32))) * mix(1.0, 0.76, step(r, 0.12));
    } else if (vKind < 5.5) {
      float s = fract(vG.z / 12.0);
      vec2 q = vec2(fract(vG.z / 12.0) - 0.5, fract(vG.y / 14.0 + 0.5 * step(0.5, fract(vG.z / 24.0))) - 0.5);
      diffuseColor.rgb *= (vG.y > 22.0 ? 1.0 - 0.09 * step(0.5, s) - 0.16 * step(length(q * vec2(1.0, 1.5)), 0.13) : 1.0);
      if (vG.y < 22.0) { float p = abs(fract(vG.z / 16.0) - 0.5) * 16.0; diffuseColor.rgb = mix(vec3(0.72, 0.68, 0.6), vec3(0.5, 0.47, 0.41), step(p, 0.5) + step(20.6, vG.y) * 0.5); }
      diffuseColor.rgb *= smoothstep(-6.0, 26.0, vG.y) * 0.35 + 0.65;
    } else if (vKind < 6.5) {
      vec3 wall = texture2D(uNoise, vec2(vG.z + vG.x * 0.6, vG.y * 0.7 + vG.x * 0.3) / 60.0).rgb;
      vec3 rock = vec3(0.27, 0.24, 0.23) * (1.0 + (wall.g - 0.5) * 1.1 + (wall.b - 0.5) * 0.8);
      vec3 low = mix(vec3(0.2, 0.2, 0.17), vec3(0.34, 0.32, 0.27), nB.r);
      vec3 c = mix(rock, low, smoothstep(0.72, 0.93, vUp) * smoothstep(20.0, 5.0, vG.y));
      float snow = smoothstep(4.0, 17.0, vG.y + (nB.r - 0.5) * 22.0 + (nA.b - 0.5) * 16.0 + (wall.r - 0.5) * 12.0) * smoothstep(0.32, 0.68, vUp + (wall.b - 0.5) * 0.3);
      diffuseColor.rgb *= mix(c * (1.0 + grain * 0.6), vec3(0.86, 0.91, 0.97), snow);
    } else if (vKind < 7.5) {
      vec3 wall = texture2D(uNoise, vec2(vG.z + vG.x * 0.7, vG.y * 0.6 + vG.x * 0.2) / 48.0).rgb;
      vec3 rock = mix(vec3(0.075, 0.066, 0.07), vec3(0.17, 0.12, 0.11), nB.r) * (1.0 + grain + (wall.g - 0.5) * 0.9);
      diffuseColor.rgb *= rock;
      float crack = 1.0 - smoothstep(0.0, 0.035, abs(texture2D(uNoise, vG.xz / 72.0).r - 0.5));
      ember = crack * smoothstep(0.42, 0.62, nA.b) * smoothstep(8.0, 1.0, vG.y) * (0.75 + 0.25 * sin(uTime * 1.7 + nA.r * 20.0));
      ember += (1.0 - smoothstep(0.0, 0.03, abs(wall.r - 0.5))) * smoothstep(0.55, 0.7, nA.r) * smoothstep(70.0, 6.0, vG.y) * 0.55;
    } else if (vKind < 8.5) {
      float layer = texture2D(uNoise, vec2((vG.z + vG.x) / 160.0, vG.y / 14.0)).r;
      diffuseColor.rgb *= (1.0 + grain * 0.22) * mix(0.72 + layer * 0.5, 1.0, smoothstep(0.35, 0.8, vUp));
    }`,
  light: 'outgoingLight += vec3(1.0, 0.27, 0.035) * ember;',
}));

/** Molten rock, crusting over and breaking open again. aShore 1 = the edge. */
export const lavaMat = (): THREE.MeshLambertMaterial => once('lava', () => patched('sc-lava', { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }, {
  vertPars: 'attribute float aShore;varying float vShore;',
  vert: 'vShore = aShore;',
  fragPars: 'varying float vShore;',
  light: `float a = texture2D(uNoise, vG.xz / 36.0 + vec2(0.004, 0.022) * uTime).r, b = texture2D(uNoise, vG.xz / 14.4 - vec2(0.006, -0.03) * uTime).b, c = texture2D(uNoise, vG.xz / 90.0 + vec2(0.0, 0.01) * uTime).b;
    float heat = smoothstep(0.34, 0.66, a * 0.55 + b * 0.35 + c * 0.2 - vShore * vShore * 0.2);
    outgoingLight = mix(vec3(0.12, 0.018, 0.008), vec3(0.95, 0.17, 0.015), smoothstep(0.0, 0.4, heat));
    outgoingLight = mix(outgoingLight, vec3(1.0, 0.56, 0.08), smoothstep(0.4, 0.75, heat));
    outgoingLight = mix(outgoingLight, vec3(1.0, 0.88, 0.45), smoothstep(0.78, 1.0, heat));`,
}));

/** Leaves, bark, hedges and livestock: vertex colours over leaf clumps, swaying a little. */
export const floraMat = (): THREE.MeshLambertMaterial => once('flora', () => patched('sc-flora', {
  map: leafTexture(), vertexColors: true, alphaTest: 0.45, side: THREE.DoubleSide,
}, {
  vert: `#ifdef USE_INSTANCING
      float sway = max(transformed.y - 1.0, 0.0) * 0.012;
      transformed.x += sin(uTime * 1.5 + instanceMatrix[3][0] * 0.31 + instanceMatrix[3][2] * 0.17) * sway;
    #endif`,
  // Leaf cards carry the crown's normals, so both faces must shade alike.
  normal: 'normal = normalize(vNormal);',
  color: `diffuseColor.rgb *= 1.12;
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.8, 0.86, 0.92), uSnow * 0.75 * smoothstep(0.15, 0.75, dot(normalize(vNormal), (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz)));`,
}));

// ---------------------------------------------------------------- man-made surfaces

export type Surf = Tile | 'plain' | 'glass' | 'lit';

/** Textured surface for structures and vehicles; tinted by vertex colour. */
export const surfMat = (s: Surf): THREE.MeshLambertMaterial => once(s, () => {
  const m = new THREE.MeshLambertMaterial(
    s === 'glass' || s === 'lit' ? { color: 0x2b3b47 } :
    s === 'plain' ? { vertexColors: true } : { vertexColors: true, map: tileTexture(s) },
  );
  if (s === 'glass') m.emissive.set(0x16232d);
  if (s === 'lit') {
    m.emissive.set(0xffb04d);
    m.emissiveIntensity = 0; // off until nightfall
  }
  m.userData.shared = true;
  return m;
});

/** Lamps and windows: 0 by day, 1 at night. */
export function setNight(n: number): void {
  surfMat('lit').emissiveIntensity = n * 1.1;
}
