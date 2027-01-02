import * as THREE from 'three';
import { town } from './mason';
import { world } from './materials';
import { haze } from './sparks';
import { noiseTexture } from './textures';

/** Fog that lies on the water: a few sheets of it, one above the other, thick over the sea and thin over the land. */
export class FogBank {
  readonly root = new THREE.Group();
  private dense = { value: 1 };

  /** `shore` is how far it is to the water, and `top` how high the fog comes. */
  constructor(private shore: (x: number, z: number) => number, private ground: (x: number, z: number) => number, readonly top: number, sheets = 5) {
    world.uNoise.value ??= noiseTexture();
    const n = 90, size = 7200, g = new THREE.PlaneGeometry(size, size, n, n).rotateX(-Math.PI / 2), p = g.getAttribute('position'), thick = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) thick[i] = 1 - THREE.MathUtils.smoothstep(shore(p.getX(i), p.getZ(i)), -60, 190);
    g.setAttribute('aThick', new THREE.BufferAttribute(thick, 1));
    for (let i = 0; i < sheets; i++) {
      const k = (i + 0.5) / sheets, m = new THREE.ShaderMaterial({
        uniforms: { ...town, ...haze, uNoise: world.uNoise, uSunCol: world.uSunCol, uDense: this.dense, uK: { value: k } },
        vertexShader: 'attribute float aThick; varying vec3 vAt; varying float vThick; void main(){ vThick = aThick; vec4 p = modelMatrix * vec4(position, 1.0); vAt = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
        fragmentShader: `uniform sampler2D uNoise; uniform float uNow, uDense, uK; uniform vec3 uHazeC, uMidC, uSunCol; uniform vec2 uHaze; varying vec3 vAt; varying float vThick;
          void main(){ vec2 p = vAt.xz; float n = texture2D(uNoise, p / 900.0 + vec2(0.0, -uNow * 0.0022) + uK * 0.06).r * 0.6 + texture2D(uNoise, p / 260.0 + vec2(uNow * 0.003, -uNow * 0.006) - uK * 0.1).b * 0.4;
            float a = smoothstep(0.4 + uK * 0.26, 0.74 + uK * 0.24, n + vThick * 0.34 - 0.1) * vThick * uDense, d = distance(cameraPosition, vAt), fog = smoothstep(uHaze.x, uHaze.y, d);
            a *= 0.52 * smoothstep(0.0, 26.0, abs(cameraPosition.y - vAt.y)) * smoothstep(6.0, 60.0, d);
            vec3 c = mix(uMidC * 0.82, vec3(0.86, 0.87, 0.86), 0.45 + 0.5 * uK) * (0.72 + 0.4 * n) + uSunCol * 0.07 * uK; gl_FragColor = vec4(mix(c, uHazeC, fog), a);
            #include <colorspace_fragment>
          }`,
        transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true,
      }), q = new THREE.Mesh(g, m);
      q.position.y = 3 + (top - 3) * k; q.renderOrder = 3 + i * 0.01; q.frustumCulled = false; this.root.add(q);
    }
  }
  /** How thick it is altogether, 0 to 1. */
  set density(v: number) { this.dense.value = v; }
  get density(): number { return this.dense.value; }
  /** How deep in it somebody is, 0 to 1. */
  at(p: THREE.Vector3): number { return this.density * (1 - THREE.MathUtils.smoothstep(this.shore(p.x, p.z), -60, 150)) * THREE.MathUtils.clamp((this.top - 3 - p.y + this.ground(p.x, p.z) * 0) / 16, 0, 1); }
}
