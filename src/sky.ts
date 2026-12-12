// Paint distant scenery once. Moving snow and light are rendered in WebGL.
export function sky(canvas: HTMLCanvasElement) {
  let seed = 14;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const h = (canvas.height = 1600),
    w = (canvas.width = Math.round((h * innerWidth) / innerHeight)),
    c = canvas.getContext("2d")!;
  const g = c.createLinearGradient(0, 0, 0, h);
  ["#02030a", "#060e20", "#101e35", "#36465c", "#1f3045"].forEach((v, i) =>
    g.addColorStop(i / 4, v),
  );
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  function mist(x: number, y: number, s: number, col: string) {
    const a = c.createRadialGradient(x, y, 0, x, y, s);
    a.addColorStop(0, col);
    a.addColorStop(1, "transparent");
    c.fillStyle = a;
    c.fillRect(x - s, y - s, s * 2, s * 2);
  }
  for (let i = 0; i < 420; i++) {
    const x = r() * w;
    mist(
      x,
      980 - (x / w) * 740 + (r() - 0.5) * 430,
      50 + r() * 300,
      "rgba(103,146,197,.018)",
    );
  }
  for (let i = 0; i < w * 0.77; i++) {
    const x = r() * w,
      y = r() * 1250,
      s = r() ** 6 * 2 + 0.5;
    c.fillStyle = "rgba(255,249,228," + (0.11 + 0.66 * r()) + ")";
    c.beginPath();
    c.arc(x, y, s, 0, 7);
    c.fill();
    if (s > 2.26) {
      mist(x, y, 15, "#ffdeb970");
      if (r() < 0.24) {
        c.fillStyle = "#fff4d6bb";
        c.fillRect(x - 0.65, y - 10, 1.3, 20);
        c.fillRect(x - 7, y - 0.65, 14, 1.3);
      }
    }
  }
  mist(w / 2, 896, 765, "#96877335");
  mist(w / 2, 529, 326, "#ffc68312");
  for (let l = 0; l < 4; l++) {
    let n = 0;
    for (let i = 0; i < w; i++) {
      const x = i - w / 2,
        d = (Math.abs(x) / w) * 2;
      n = n * 0.985 + r() * 5 - 2.5;
      const y =
        1210 +
        l * 32 -
        d * (195 - l * 42) +
        n +
        Math.sin(x / 132 + l) * 50 +
        Math.cos(x / 57) * 18;
      c.fillStyle = ["#2b3c54", "#1e2e45", "#102038", "#071323"][l];
      c.fillRect(i, y, 1, h);
      if (l < 2) {
        c.fillStyle = "#a0b3cd24";
        c.fillRect(i, y, 1, r() * 4 + 7 + 7 * Math.cos(x / 16));
      } else if (r() < 0.32) {
        const s = (0.15 + r()) * (l == 2 ? 76 : 48 + d ** 5 * 250);
        for (let j = 0; j < s; j += 2) {
          let b = j * 0.16 * (0.4 + r());
          c.fillRect(i - b, y - s + j, b * 2 + 1, 3);
        }
      }
    }
  }
  for (let i = 0; i < w / 13; i++) {
    let x = r() * w,
      y =
        1210 -
        52 * Math.abs(x / w - 0.5) * 2 +
        r() * 22 +
        25 * Math.sin(x / 132);
    if (Math.sin(x / 71) < 0) continue;
    mist(x, y, 21, "#ffad5377");
    c.fillStyle = "#ffe4ad";
    c.fillRect(x, y, 2 + r() * 4, 4);
  }
}
