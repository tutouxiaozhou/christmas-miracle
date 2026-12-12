import * as T from "three";
import { config as C } from "./config";
import vertexShader from "./tree.vert?raw";
import fragmentShader from "./glow.frag?raw";
export const R = Math.random,
  tau = Math.PI * 2;
export function points() {
  const pos: number[] = [],
    cloud: number[] = [],
    heart: number[] = [],
    info: number[] = [],
    tint: number[] = [];
  function add(k: number, x: number, y: number, z: number, color: number[]) {
    let a = R() * tau,
      b = Math.acos(2 * R() - 1),
      q = 2 + R() * 5;
    pos.push(x, y, z);
    info.push(k, R());
    tint.push(...color);
    cloud.push(
      q * Math.sin(b) * Math.cos(a),
      q * Math.cos(b) * 0.69,
      q * Math.sin(b) * Math.sin(a) * 0.76,
    );
    let hx, hy, hz;
    do {
      hx = R() * 2.4 - 1.2;
      hy = R() * 2.6 - 1.2;
      hz = R() * 2 - 1;
    } while (
      (hx * hx + hy * hy + hz * hz - 1) ** 3 -
        (hx * hx + 0.11 * hz * hz) * hy ** 3 >
      0
    );
    heart.push(hx * 2.63, hy * 2.35 - 0.33, hz * 1.34);
  }
  const gold = [1.9, 0.97, 0.29],
    warm = [2.3, 1.65, 0.79];
  for (let i = 0; i < 2800; i++)
    add(
      i < 1800 ? 4 : 3,
      R() * 32 - 16,
      R() * 15,
      i < 1800 ? R() * 20 - 9 : R() * 8 - 4,
      i < 1800 ? [0.9, 1, 1.2] : [1.4, 0.72, 0.18],
    );
  for (let i = 0; i < 1600; i++) add(5, R() - 0.5, R() - 0.5, 0, gold);
  for (let i = 0; i < 2400; i++) {
    let v = R(),
      a = v * 30 + 0.4,
      r = (1 - v) * 2.69 + 0.06 + R() * 0.045;
    add(
      2,
      r * Math.sin(a),
      v * 5.46 - 2.97 + R() ** 5 * 0.09,
      r * Math.cos(a),
      i % 6 ? [0.85, 0.39, 0.08] : warm,
    );
  }
  const pine = new T.Color(C.colors.pine);
  for (let i = 0; i < C.particles; i++) {
    let v = 1 - Math.sqrt(R()),
      a = R() * tau,
      layer = v * 9,
      branch = Math.sin(23 * a + Math.floor(layer) * 31);
    let r =
      (1 - v) *
      2.65 *
      (1 - 0.32 * (layer % 1)) *
      (0.96 + 0.08 * branch) *
      (0.38 + 0.68 * Math.sqrt(R()));
    let y = -3 + 5.54 * v + 0.13 * branch * (1 - v) + 0.16 * R(),
      s = R(),
      l = 0.35 + R() * 2;
    let col =
      s < 0.028
        ? gold
        : s < 0.042
          ? warm
          : s < 0.061
            ? [1.1, 0.045, 0.02]
            : s < 0.19
              ? [0.088, 0.047, 0.017]
              : [pine.r * l, pine.g * l * 1.26, pine.b * l * 1.13];
    add(s < 0.061 ? 1 : 0, r * Math.sin(a), y, r * Math.cos(a), col);
  }
  let geo = new T.BufferGeometry();
  for (let [key, arr] of Object.entries({
    position: pos,
    cloud,
    heart,
    info,
    tint,
  }))
    geo.setAttribute(
      key,
      new T.Float32BufferAttribute(arr, key === "info" ? 2 : 3),
    );
  const uniforms = {
    time: { value: 0 },
    lit: { value: 1 },
    palette: { value: 0 },
    swirl: { value: 0 },
    storm: { value: 0 },
    spread: { value: 0 },
    love: { value: 0 },
    turn: { value: 0 },
    start: { value: 0 },
    ratio: { value: 1 },
    mouse: { value: new T.Vector2(50, 50) },
    wind: { value: new T.Vector2() },
  };
  return new T.Points(
    geo,
    new T.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
}
