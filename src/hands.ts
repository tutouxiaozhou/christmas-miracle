import type {
  NormalizedLandmark as P,
  HandLandmarker,
} from "@mediapipe/tasks-vision";
import { fx, ink } from "./effects";
import type { FaceLandmarker } from "@mediapipe/tasks-vision";
import { state as s } from "./Scene";
const dist = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
export function recognize(h: P[][]) {
  if (!h.length) return "";
  const [p, q] = h,
    w = dist(p[0], p[9]);
  if (
    q &&
    dist(p[0], q[0]) < w * 0.83 &&
    dist(p[12], q[12]) < w * 0.68 &&
    dist(p[9], q[9]) < w * 0.66
  )
    return "wish";
  if (
    q &&
    dist(p[4], q[4]) < w * 0.69 &&
    dist(p[8], q[8]) < w * 0.73 &&
    Math.abs(p[4].y - p[8].y) > 0.32 * w
  )
    return "heart";
  let fingers = [8, 12, 16, 20].filter(
    (i) => dist(p[i], p[0]) > dist(p[i - 2], p[0]) * 1.23,
  ).length;
  if (fingers === 0) return "tree";
  if (dist(p[4], p[8]) < w * 0.36) return "photo";
  const up = (i: number) => dist(p[i], p[0]) > dist(p[i - 2], p[0]) * 1.23;
  if (fingers === 1 && up(8)) return "write";
  if (fingers === 2 && up(8) && up(12) && dist(p[8], p[12]) > w * 0.32)
    return "snap";
  return fingers === 4 ? "cloud" : "";
}
export function hands(
  video: HTMLVideoElement,
  on: (action: string, x: number, y: number) => void,
  error: () => void,
) {
  let face: FaceLandmarker | undefined,
    faceTime = 0,
    kiss = 0,
    cool = 0;
  let model: HandLandmarker | undefined,
    stream: MediaStream | undefined,
    off = false,
    frame = 0,
    last = 0,
    prev = "",
    since = 0,
    locked = "",
    until = 0,
    x = 0.5;
  function stop() {
    off = true;
    cancelAnimationFrame(frame);
    s.speed = 0;
    stream?.getTracks().forEach((t) => t.stop());
    face?.close();
    face = undefined;
    model?.close();
    model = undefined;
    video.srcObject = null;
  }
  async function init() {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 480, height: 360 },
      audio: false,
    });
    if (off) return stop();
    video.srcObject = stream;
    await video.play();
    const { HandLandmarker, FilesetResolver } =
      await import("@mediapipe/tasks-vision");
    model = await HandLandmarker.createFromOptions(
      await FilesetResolver.forVisionTasks("/wasm"),
      {
        baseOptions: { modelAssetPath: "/hand.task" },
        numHands: 2,
        runningMode: "VIDEO",
      },
    );
    if (off) return stop();
    on("ready", 0, 0);
    import("@mediapipe/tasks-vision")
      .then(async ({ FaceLandmarker }) => {
        const detector = await FaceLandmarker.createFromOptions(
          await FilesetResolver.forVisionTasks("/wasm"),
          {
            runningMode: "VIDEO",
            baseOptions: { modelAssetPath: "/face.task" },
            outputFaceBlendshapes: true,
          },
        );
        if (off) detector.close();
        else face = detector;
      })
      .catch(() => {
        if (!off) on("noFace", 0, 0);
      });

    function tick(t: number) {
      if (off) return;
      frame = requestAnimationFrame(tick);
      if (t - last < 65 || video.readyState < 2) return;
      last = t;
      try {
        if (fx.blocked || fx.film) {
          s.speed = 0;
          return;
        }
        if (face && t - faceTime > 155) {
          faceTime = t;
          const score =
            face
              .detectForVideo(video, t)
              .faceBlendshapes[0]?.categories.find(
                (c) => c.categoryName === "mouthPucker",
              )?.score || 0;
          if (score > 0.52 && !kiss) kiss = t;
          if (score < 0.32 && kiss) {
            if (t - kiss >= 130 && t - kiss < 2400 && t > cool) {
              cool = t + 2700;
              fx.action("kiss");
            }
            kiss = 0;
          }
        }
        const h = model!.detectForVideo(video, t).landmarks,
          p = h[0],
          action = recognize(h);
        if (action === "write") {
          ink((1 - p[8].x) * innerWidth, p[8].y * innerHeight);
          s.speed = 0;
          return;
        }
        if (p) {
          let nx = 1 - p[9].x;
          s.speed =
            s.speed * 0.64 +
            (Math.abs(nx - x) > 0.009
              ? Math.max(-1, Math.min(1, (nx - x) * 13))
              : 0);
          x = nx;
        } else s.speed *= 0.6;
        if (prev !== action) {
          prev = action;
          since = t;
        }
        if (!action && t - since > 230) locked = "";
        if (action && action !== locked && t > until && t - since > 220) {
          on(action, 1 - p[8].x, p[8].y);
          locked = action;
          until = t + 790;
        }
      } catch {
        stop();
        error();
      }
    }
    frame = requestAnimationFrame(tick);
  }
  init().catch(() => {
    if (!off) {
      stop();
      error();
    }
  });
  return stop;
}
