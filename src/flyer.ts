import * as THREE from 'three';
import type { Mood } from './strange';

/**
 * Flying in three dimensions: the aircraft turns, climbs and dives through a place that stays where it is, with
 * the camera behind its tail. `Inside` flies along a way through something, `Hunter` wherever it likes, and shoots.
 */

const { clamp, damp } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);

/** Metres a second: with the brake on, as it comes, and flat out. */
export const SPEED = { slow: 27, usual: 43, fast: 66 };
/** Half the wingspan that every aircraft is drawn at in there, and how far forward its nose is. */
export const HALF = 4.3;
export const STEEPEST = 1.38;
const TURN = 1.35, TILT = 1.15;

export interface Stick { x: number; y: number; fast: boolean; slow: boolean; /** The guns, and whatever else is under the wings. */ fire?: boolean; rocket?: boolean }

/** What the game shows of the weapons of an aircraft that has its own in there. */
export interface Arms { /** 0 to 100. */ heat: number; jammed: boolean; rockets: number; /** How much of the next one is ready. */ next: number; /** The guns have just fired. */ firing: boolean }

/** What the game needs to know of any such flight. */
export interface Flown {
  readonly yaw: number; readonly pitch: number; readonly roll: number; readonly speed: number;
  readonly forward: V3;
  /** How far one can see. */
  readonly sight: number;
  /** In daylight: how far round about things cast shadows. */
  readonly shade: number;
  readonly scene: { readonly root: THREE.Group };
  readonly arms?: Arms;
  fly(dt: number, stick: Stick): void;
  watch(cam: THREE.PerspectiveCamera, dt: number): void;
  /** For the gauge at the top: a label, how full the bar is, and the figure beside it. */
  gauge(): { label: string; share: number; value: string };
  mood(): Mood;
  text(have: number, marks: readonly number[]): string;
  /** Take what it has put on the screen away. */
  close(): void;
}

/** The map: how large it is, and how much of the country is on it. */
export const MAP = 168;

/** The aircraft itself, its camera, and the round map in the corner. */
export abstract class Flyer {
  yaw = 0; pitch = 0; roll = 0;
  speed = SPEED.usual;
  protected turn = 0; protected tilt = 0;
  protected slowed = 0;
  protected fwd = V(0, 0, -1);
  protected look = { yaw: 0, pitch: 0, back: 1, roll: 0 };
  private chart: HTMLCanvasElement | null = null;
  private nextMap = 0;
  /** Where it is so bright that words need something dark behind them. */
  protected readonly bright: boolean = false;
  get forward(): V3 { return this.fwd; }

  protected point(): void {
    const c = Math.cos(this.pitch);
    this.fwd.set(-Math.sin(this.yaw) * c, Math.sin(this.pitch), -Math.cos(this.yaw) * c);
  }
  protected face(d: V3): void {
    this.yaw = Math.atan2(-d.x, -d.z);
    this.pitch = clamp(Math.asin(d.y), -STEEPEST, STEEPEST);
    this.point();
  }

  /** The stick that turns it towards a direction. */
  protected towards(to: V3): Stick {
    const turn = Math.atan2(Math.sin(Math.atan2(-to.x, -to.z) - this.yaw), Math.cos(Math.atan2(-to.x, -to.z) - this.yaw)), tilt = Math.asin(to.y) - this.pitch;
    return { x: Math.abs(turn) < 0.05 ? 0 : clamp(-turn * 4, -1, 1), y: Math.abs(tilt) < 0.03 ? 0 : clamp(tilt * 4, -1, 1), fast: false, slow: false };
  }

  /** One step of flying. `settle` is what the nose does when it is left alone. */
  protected steer(dt: number, stick: Stick, p: V3, settle: (dt: number) => void, pace: typeof SPEED = SPEED): void {
    this.slowed = Math.max(0, this.slowed - dt / 1.8);
    this.speed = damp(this.speed, (stick.fast ? pace.fast : stick.slow ? pace.slow : pace.usual) * (1 - this.slowed * 0.45), 1.7, dt);
    // Slower is tighter, but not by much: nobody should have to think about it.
    const grip = clamp(1.12 - (this.speed - pace.usual) * 0.006, 0.9, 1.25);
    this.turn = damp(this.turn, -stick.x * TURN * grip, 6, dt);
    this.tilt = damp(this.tilt, stick.y * TILT * grip, 7, dt);
    this.yaw += this.turn * dt;
    this.pitch = clamp(this.pitch + this.tilt * dt, -STEEPEST, STEEPEST);
    if (!stick.y) settle(dt);
    this.roll = damp(this.roll, this.turn * 0.72, 7, dt);
    this.point();
    p.addScaledVector(this.fwd, this.speed * dt);
  }

  /** Put the camera behind the tail, and never where it is `shut`. */
  protected chase(cam: THREE.PerspectiveCamera, dt: number, p: V3, shut: (x: number, y: number, z: number) => boolean, usual: number = SPEED.usual): void {
    const l = this.look;
    // The short way round.
    l.yaw = this.yaw + Math.atan2(Math.sin(l.yaw - this.yaw), Math.cos(l.yaw - this.yaw)) * Math.exp(-5 * dt);
    l.pitch = damp(l.pitch, this.pitch, 5, dt);
    l.roll = damp(l.roll, this.roll * 0.3, 4, dt);
    const tan = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), off = clamp((HALF * 1.45) / (tan * cam.aspect), 17, 27) + (this.speed - usual) * 0.1;
    const c = Math.cos(l.pitch), on = V(-Math.sin(l.yaw) * c, Math.sin(l.pitch), -Math.cos(l.yaw) * c), up = V(Math.sin(l.yaw) * Math.sin(l.pitch), c, Math.cos(l.yaw) * Math.sin(l.pitch));
    const to = on.clone().multiplyScalar(-off).addScaledVector(up, off * 0.3);
    let free = 1;
    for (let k = 0.25; k <= 1.001; k += 0.125) if (shut(p.x + to.x * k, p.y + to.y * k, p.z + to.z * k)) { free = Math.max(0.3, k - 0.125); break; }
    l.back = damp(l.back, free, free < l.back ? 16 : 2.5, dt);
    cam.position.copy(p).addScaledVector(to, l.back);
    cam.up.copy(up).applyAxisAngle(on, -l.roll);
    cam.lookAt(p.x + on.x * 24 + up.x * 1.5, p.y + on.y * 24 + up.y * 1.5, p.z + on.z * 24 + up.z * 1.5);
  }

  /** The small map, twenty times a second: `inner` draws with the pen where the aircraft is and the nose up, `over` on top of it all. */
  protected onMap(now: number, inner: (c: CanvasRenderingContext2D) => void, over?: (c: CanvasRenderingContext2D) => void, name = 'Map of what is near, with the way you are facing at the top'): void {
    if (now < this.nextMap || typeof document === 'undefined') return;
    this.nextMap = now + 50;
    if (!this.chart) {
      this.chart = Object.assign(document.createElement('canvas'), { id: 'cavemap', width: MAP * 2, height: MAP * 2 });
      this.chart.classList.toggle('bright', this.bright);
      this.chart.setAttribute('role', 'img');
      this.chart.setAttribute('aria-label', name);
      document.getElementById('app')?.append(this.chart);
    }
    const c = this.chart.getContext('2d')!;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, MAP * 2, MAP * 2);
    c.save();
    c.beginPath();
    c.arc(MAP, MAP, MAP - 3, 0, 7);
    c.fillStyle = 'rgba(19, 28, 38, 0.78)';
    c.fill();
    c.clip();
    c.translate(MAP, MAP * 1.28);
    c.rotate(this.yaw);
    c.lineCap = 'round';
    inner(c);
    c.restore();
    c.fillStyle = '#f4f8fb';
    c.beginPath();
    for (const [x, y] of [[0, -15], [11, 12], [0, 5], [-11, 12]]) c.lineTo(MAP + x, MAP * 1.28 + y);
    c.fill();
    c.strokeStyle = '#39516a';
    c.lineWidth = 4;
    c.beginPath();
    c.arc(MAP, MAP, MAP - 3, 0, 7);
    c.stroke();
    over?.(c);
  }

  /** Take the map off the screen. */
  close(): void {
    this.chart?.remove();
    this.chart = null;
  }
}
