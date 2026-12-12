import { fx } from "./effects";
import { soundtrack, syncRecording } from "./music";
import { themes } from "./card";
export type Output = { url: string; name: string };
export function save(result: Output) {
  const a = document.createElement("a");
  a.href = result.url;
  a.download = result.name;
  a.click();
}
export function movie(
  aspect: number,
  duration: number,
  done: (o: Output | null) => void,
) {
  if (fx.frame) return;
  const canvas = document.createElement("canvas"),
    w = (canvas.width = 1080),
    h = (canvas.height = Math.round(w / aspect)),
    c = canvas.getContext("2d")!;
  const output = (b: Blob | null) => {
    if (!b?.size) return done(null);
    const result = {
      url: URL.createObjectURL(b),
      name:
        "Christmas-" +
        Date.now() +
        "." +
        (b.type.includes("mp4") ? "mp4" : duration ? "webm" : "png"),
    };
    done(result);
  };
  let recorder: MediaRecorder | undefined,
    timer = 0,
    stopped = false;
  const stop = () => {
    if (stopped) return;
    stopped = true;
    clearTimeout(timer);
    fx.frame = null;
    if (recorder?.state === "recording") recorder.stop();
  };
  if (duration) {
    const type = [
      "video/mp4;codecs=avc1.42E028,mp4a.40.2",
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/mp4",
      "video/webm",
    ].find((v) => MediaRecorder.isTypeSupported(v));
    if (!type) throw Error();
    const stream = canvas.captureStream(30);
    stream.addTrack(soundtrack());
    recorder = new MediaRecorder(stream, {
      mimeType: type,
      videoBitsPerSecond: 8500000,
    });
    const parts: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size) parts.push(e.data);
    };
    recorder.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      output(new Blob(parts, { type: recorder!.mimeType || type }));
    };
    recorder.onerror = () => {
      stop();
      stream.getTracks().forEach((t) => t.stop());
      done(null);
    };
  }
  fx.frame = (src) => {
    const k = Math.max(w / src.width, h / src.height),
      dw = src.width * k,
      dh = src.height * k;
    c.drawImage(src, (w - dw) / 2, (h - dh) / 2, dw, dh);
    const sx = dw / innerWidth,
      sy = dh / innerHeight;
    for (const el of [
      ...document.querySelectorAll<HTMLElement>(".memory"),
    ].sort((a, b) => +a.style.zIndex - +b.style.zIndex)) {
      const img = el.querySelector("img")!;
      if (!img.naturalWidth || !+el.style.opacity) continue;
      const mat = new DOMMatrix(getComputedStyle(el).transform);
      const box = el.getBoundingClientRect(),
        side = Math.min(img.naturalWidth, img.naturalHeight);
      c.save();
      c.globalAlpha = +el.style.opacity;
      c.translate(
        w / 2 + (box.x + box.width / 2 - innerWidth / 2) * sx,
        h / 2 + (box.y + box.height / 2 - innerHeight / 2) * sy,
      );
      c.transform(mat.a * sx, mat.b * sy, mat.c * sx, mat.d * sy, 0, 0);
      const a = el.offsetWidth;
      c.fillStyle = "#fff5e3";
      c.fillRect(-a / 2, -a * 0.55, a, a * 1.1);
      c.drawImage(
        img,
        (img.naturalWidth - side) / 2,
        (img.naturalHeight - side) / 2,
        side,
        side,
        -a * 0.45,
        -a * 0.5,
        a * 0.9,
        a * 0.9,
      );
      c.restore();
    }
    const layer = document.querySelector<HTMLCanvasElement>("#effects");
    if (layer) c.drawImage(layer, (w - dw) / 2, (h - dh) / 2, dw, dh);
    c.save();
    c.fillStyle = themes[fx.theme][1];
    c.textAlign = "center";
    c.shadowColor = "#160910";
    c.shadowBlur = 13;
    c.font = '126px "Great Vibes", "Noto Serif SC"';
    c.fillText(
      document.querySelector("header h1")?.textContent || "Merry Christmas",
      w / 2,
      h * 0.108,
      w * 0.88,
    );
    c.fillStyle = "#fff5da";
    c.font = '37px "Noto Serif SC"';
    c.fillText(
      document.querySelector("header p")?.textContent || "",
      w / 2,
      h * 0.155,
      w * 0.88,
    );
    const caption = document.querySelector(".caption")?.textContent;
    if (caption) {
      c.fillStyle = "#090e1cc9";
      c.beginPath();
      c.roundRect(0.05 * w, h * 0.842, w * 0.9, 80, 40);
      c.fill();
      c.fillStyle = "#fff5df";
      c.font = '32px "Noto Serif SC"';
      c.fillText(caption, w / 2, h * 0.842 + 52, w * 0.84);
    }
    c.restore();
    if (!duration) {
      stop();
      canvas.toBlob(output, "image/png");
    } else if (recorder!.state === "inactive" && !timer) {
      try {
        syncRecording(duration);
        recorder!.start(500);
        timer = window.setTimeout(stop, duration * 1000);
      } catch {
        stop();
        done(null);
      }
    }
  };
  return stop;
}
