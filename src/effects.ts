import { themes } from "./card";
export const fx = {
  wishLight: 1,
  theme: 0,
  storm: 0,
  swirl: 0,
  aurora: 0,
  rain: -20,
  kiss: -20,
  time: 0,
  tunnel: -1,
  writing: false,
  blocked: false,
  film: false,
  stroke: [] as { x: number; y: number; t: number; move: boolean }[],
  next: true,
  frame: null as null | ((canvas: HTMLCanvasElement) => void),
  action: (_name: string) => {},
};
export function ink(x: number, y: number) {
  const list = fx.stroke,
    p = list.at(-1),
    t = performance.now();
  if (p && t - p.t < 150 && Math.hypot(x - p.x, y - p.y) < 2) return;
  list.push({ x, y, t, move: fx.next || !p || t - p.t > 290 });
  fx.next = false;
  let j = list.length - 1;
  while (j > 0 && !list[j].move) j--;
  const a = list[j],
    path = list.slice(j);
  if (path.length < 14 || Math.hypot(x - a.x, y - a.y) > 45) return;
  let xs = path.map((p) => p.x),
    ys = path.map((p) => p.y),
    left = Math.min(...xs),
    w = Math.max(...xs) - left,
    top = Math.min(...ys),
    h = Math.max(...ys) - top;
  if (Math.min(w, h) < 70) return;
  let mid = path.filter((p) => Math.abs(p.x - left - w * 0.5) < w * 0.1);
  if (
    mid.length &&
    Math.min(...mid.map((p) => p.y)) > top + h * 0.075 &&
    mid.some((p) => p.y > top + h * 0.86)
  ) {
    fx.next = true;
    fx.action("pink");
  }
}
const rand = (i: number) => Math.abs(Math.sin(i * 772.627) * 735.41) % 1;
export function drawFX(canvas: HTMLCanvasElement) {
  let w = innerWidth,
    h = innerHeight;
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const c = canvas.getContext("2d")!,
    t = (fx.time = performance.now() / 1000);
  c.clearRect(0, 0, w, h);
  c.save();
  if (fx.aurora || fx.theme === 2 || fx.theme === 3) {
    c.globalCompositeOperation = "screen";
    for (let j = 0; j < 2; j++) {
      const g = c.createLinearGradient(0, -h * 0.25, 0, h * 0.12);
      g.addColorStop(0, "transparent");
      g.addColorStop(0.66, j ? "#9566ff2b" : "#26ffcb33");
      g.addColorStop(1, "transparent");
      c.fillStyle = g;
      for (let x = 0; x < w; x += 4) {
        const y =
          (0.22 +
            0.08 * Math.sin(x * 0.008 + t * 0.39 + j * 2) +
            0.03 * Math.sin(x * 0.017 + t * 0.8)) *
          h;
        c.globalAlpha =
          0.45 + 0.32 * Math.sin(x * 0.07 + j + t) + 0.2 * rand(x);
        c.setTransform(1, 0, 0, 1, x, y);
        c.fillRect(0, -h * 0.25, 4, h * 0.37);
      }
    }
    c.resetTransform();
    c.globalAlpha = 1;
  }
  if (fx.theme === 3) {
    for (let i = 0; i < 3; i++) {
      const x = w * (i === 0 ? 0.15 : 0.76 + i * 0.055),
        y = h * (0.21 + i * 0.14) + Math.sin(t + i) * 9,
        r = 17 + i * 6;
      let g = c.createRadialGradient(x - r * 0.5, y - r * 0.5, 0, x, y, r);
      g.addColorStop(0, "#e8c5ff");
      g.addColorStop(1, "#281449");
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
      c.strokeStyle = "#dbb9ff99";
      c.beginPath();
      c.ellipse(x, y, r * 1.55, r * 0.22, -0.41, 0, 7);
      c.stroke();
    }
  }
  if (fx.theme === 4) {
    let g = c.createRadialGradient(w * 0.5, h, 1, w * 0.5, h, h * 0.51);
    g.addColorStop(
      0,
      "rgba(255,102,19," + (0.4 + 0.055 * Math.sin(t * 9)) + ")",
    );
    g.addColorStop(1, "transparent");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }
  if (fx.theme === 1 || fx.theme === 5 || fx.theme === 2 || fx.storm > 0) {
    const petals = fx.theme === 1;
    c.fillStyle = petals ? "#ffc3dd" : "#f1faff";
    for (let i = 0; i < 60 + fx.storm * 280; i++) {
      const a = t * (0.25 + rand(i) * 0.45) + i,
        r = 1 + rand(i + 7) * 3;
      c.globalAlpha = 0.3 + 0.53 * rand(i);
      c.beginPath();
      c.ellipse(
        rand(i + 4) * w + 25 * Math.sin(a),
        (rand(i + 8) * h + t * (18 + rand(i + 2) * 55)) % (h + 20),
        r,
        petals ? r * 2.3 : r,
        a,
        0,
        7,
      );
      c.fill();
    }
  }
  c.restore();
  for (let i = 0; i < 38; i++) {
    let u = (t - fx.rain - i * 0.088) * 1.32;
    if (u < 0 || u > 1) continue;
    const x = w * rand(i + 5) + w * (0.27 - u * 0.58),
      y = h * (u * 0.66 + rand(i) * 0.36);
    let g = c.createLinearGradient(x, y, x + w * 0.14, y - h * 0.16);
    g.addColorStop(0, "#fff7c9");
    g.addColorStop(1, "transparent");
    c.strokeStyle = g;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + w * 0.14, y - h * 0.16);
    c.stroke();
  }
  c.save();
  c.shadowBlur = 14;
  c.shadowColor = "#ff527e";
  for (let i = 0; i < 88; i++) {
    let u = (t - fx.kiss - i * 0.013) * 0.39;
    if (u < 0 || u > 1) continue;
    c.globalAlpha = 1 - u;
    c.fillStyle = i % 2 ? "#ff739b" : "#ffccc5";
    c.font = 17 + rand(i + 8) * 46 + "px serif";
    c.fillText(
      "♥",
      w * (0.49 + (rand(i) - 0.5) * Math.sqrt(u) * 1.5),
      h * (0.61 - u * (0.35 + rand(i + 7))),
    );
  }
  c.restore();
  const now = t * 1000;
  fx.stroke = fx.stroke.filter((p) => now - p.t < 7500);
  c.save();
  c.strokeStyle = "#fff0aa";
  c.fillStyle = "#ffdc79";
  c.lineCap = "round";
  c.lineWidth = 2.4;
  c.shadowColor = themes[fx.theme][1];
  c.shadowBlur = 9;
  fx.stroke.forEach((p, i, arr) => {
    c.globalAlpha = Math.min(1, (7500 - now + p.t) / 1700);
    if (!p.move && i) {
      c.beginPath();
      c.moveTo(arr[i - 1].x, arr[i - 1].y);
      c.lineTo(p.x, p.y);
      c.stroke();
    }
    c.fillRect(
      p.x + Math.sin(i * 62 + t) * 7,
      p.y + Math.cos(i * 17 + t) * 9,
      2,
      2,
    );
    if (i === arr.length - 1 && now - p.t < 300) {
      c.font = "29px serif";
      c.fillText("✦", p.x - 12, p.y + 10);
    }
  });
  c.restore();
}
