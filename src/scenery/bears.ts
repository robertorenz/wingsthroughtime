import * as THREE from 'three';
import { Flesh, model, type Spot } from './flesh';
import { keep, lit } from './outside';
import type { Piece } from './rooms';
import type { Bear } from './summit';

/** Polar bears: one body, a head and four legs, in all the ways a bear can spend its day. Three times as large as life, to be seen from the air. */

const { sin, cos, PI, min } = Math;
const K = 3, FUR = 0xf7eed8, DARK = 0x1b1816;
const HIP: Spot = [0, 0.72, 0.62], NECK: Spot = [0, 1.06, -0.86];
const furMat = (): THREE.MeshLambertMaterial => lit('fur', { vertexColors: true }, { late: 'float rim = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.5); outgoingLight += vColor.rgb * (0.17 + rim * 0.4);' });
const made = new Map<string, THREE.BufferGeometry>();
const part = (name: string, make: () => [Flesh, Piece[], Spot]): THREE.BufferGeometry => {
  if (!made.has(name)) { const [f, bits, [x, y, z]] = make(); made.set(name, keep(model(f, bits, 0.06, K, [FUR, DARK]).translate(-x * K, -y * K, -z * K))); }
  return made.get(name)!;
};
const body = (): THREE.BufferGeometry => part('body', () => [new Flesh().as(0, 'hide', 0.24).egg(0, 1.0, 0.0, 0.43, 0.44, 0.9).egg(0, 1.06, 0.6, 0.46, 0.5, 0.52).egg(0, 1.06, -0.55, 0.4, 0.44, 0.46).egg(0, 1.12, 1.13, 0.09, 0.1, 0.11), [], HIP]);
const head = (): THREE.BufferGeometry => part('head', () => [
  new Flesh().as(0, 'hide', 0.14).rod([[0, 1.04, -0.78, 0.33], [0, 1.13, -1.32, 0.21]]).egg(0, 1.17, -1.5, 0.21, 0.19, 0.25).rod([[0, 1.13, -1.62, 0.125], [0, 1.05, -1.9, 0.085]]).as(0, 'hide', 0.03).eggs(0.155, 1.34, -1.42, 0.065, 0.075, 0.04).as(1, 'hide', 0.02).egg(0, 1.09, -1.985, 0.055, 0.042, 0.035),
  [1, -1].flatMap((s): Piece[] => [{ t: 'ball', x: 0.1 * s, y: 1.225, z: -1.69, a: 0.026, b: 0.026, c: 0.026, look: 'paint', color: DARK, ghost: true }]), NECK]);
const leg = (hind: boolean): THREE.BufferGeometry => part(hind ? 'hind' : 'fore', () => [
  new Flesh().as(0, 'hide', 0.12).rod(hind ? [[0, 0.86, 0, 0.27], [0, 0.46, 0.06, 0.17], [0, 0.13, 0.02, 0.14]] : [[0, 0.94, 0, 0.22], [0, 0.48, 0.03, 0.15], [0, 0.13, 0, 0.14]]).egg(0, 0.09, -0.08, 0.16, 0.09, 0.21).as(1, 'hide', 0.01).rods([[0.05, 0.05, -0.27, 0.018], [0.05, 0.03, -0.31, 0.01]]).rods([[0.11, 0.05, -0.24, 0.018], [0.11, 0.03, -0.28, 0.01]]), [], [0, 0.84, 0]]);

export class Ursine {
  readonly group = new THREE.Group();
  private tilt = new THREE.Group();
  private head: THREE.Mesh;
  private legs: THREE.Mesh[] = [];
  private seed: number;
  constructor(readonly is: Bear) {
    const mesh = (g: THREE.BufferGeometry): THREE.Mesh => { const m = new THREE.Mesh(g, furMat()); m.castShadow = m.receiveShadow = true; this.tilt.add(m); return m; };
    mesh(body());
    this.head = mesh(head());
    this.head.position.set(0, (NECK[1] - HIP[1]) * K, (NECK[2] - HIP[2]) * K);
    for (const [x, z] of [[0.24, -0.56], [-0.24, -0.56], [0.25, 0.62], [-0.25, 0.62]]) { const m = mesh(leg(z > 0)); m.position.set(x * K, (0.84 - HIP[1]) * K, (z - HIP[2]) * K); this.legs.push(m); }
    this.group.add(this.tilt);
    this.group.scale.setScalar(is.size);
    this.seed = (is.at.x * 7.3 + is.at.z * 3.1) % 10;
  }
  /** What it does at a time; `floor` is the height of the ground. */
  move(time: number, near: number, floor: (x: number, z: number) => number): void {
    const { is, legs, head: h, tilt, group } = this, t = time + this.seed, pose = is.pose, up = pose === 'begs' ? 1.28 + sin(t * 0.9) * 0.06 : pose === 'sits' ? 0.82 : 0, high = pose === 'lies' ? 0.42 : pose === 'sits' ? 0.44 : HIP[1];
    tilt.position.y = high * K;
    tilt.rotation.x = up;
    group.position.copy(is.at);
    group.rotation.y = is.yaw;
    if (pose === 'walks') {
      const r = (is.afloat ? 3.6 : 11) * min(1, is.size + 0.3), a = (t * 1.5) / r + this.seed;
      group.position.x += cos(a) * r; group.position.z += sin(a) * r;
      if (!is.afloat) group.position.y = floor(group.position.x, group.position.z);
      group.rotation.y = -a + PI;
    }
    legs.forEach((l, i) => {
      const s = i % 2 ? -1 : 1, hind = i > 1;
      l.rotation.set(0, 0, 0);
      if (pose === 'walks') l.rotation.x = sin(t * (3.4 / is.size ** 0.5) + (i === 0 || i === 3 ? 0 : PI)) * 0.42;
      else if (pose === 'lies') l.rotation.set(hind ? 1.35 : 1.45, 0, s * 0.2);
      else if (pose === 'sits') l.rotation.x = hind ? 0.62 : -up * 0.72;
      else if (pose === 'begs') l.rotation.set(hind ? -up : near < 130 ? 0.5 + sin(t * 5 + i * 2) * 0.35 : -0.5, 0, hind ? 0 : s * 0.25);
    });
    h.rotation.set(-up * 0.8 + (pose === 'lies' ? -0.18 : 0) + sin(t * 0.5) * 0.08, sin(t * 0.37) * 0.5, 0);
  }
}
