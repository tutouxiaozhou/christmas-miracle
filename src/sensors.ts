export function listen(on: () => void, fail: () => void) {
  let stream: MediaStream | undefined,
    stopped = false,
    id = 0;
  const ctx = new AudioContext();
  function end() {
    stopped = true;
    stream?.getTracks().forEach((t) => t.stop());
    cancelAnimationFrame(id);
    if (ctx.state !== "closed") void ctx.close();
  }
  navigator.mediaDevices
    .getUserMedia({
      audio: {
        noiseSuppression: false,
        echoCancellation: true,
        autoGainControl: false,
      },
    })
    .then((input) => {
      stream = input;
      if (stopped) return end();
      const meter = ctx.createAnalyser();
      meter.fftSize = 1024;
      ctx.createMediaStreamSource(input).connect(meter);
      const data = new Float32Array(meter.fftSize);
      let baseline = 0,
        frames = 0,
        loud = 0;
      function tick() {
        meter.getFloatTimeDomainData(data);
        let sum = 0;
        for (const v of data) sum += v * v;
        const rms = Math.sqrt(sum / data.length);
        if (++frames <= 20) baseline += rms / 20;
        else loud = rms > Math.max(0.032, baseline * 2.6) ? loud + 1 : 0;
        if (loud >= 6) {
          end();
          on();
        } else id = requestAnimationFrame(tick);
      }
      tick();
    })
    .catch(() => {
      if (!stopped) {
        end();
        fail();
      }
    });
  return end;
}
export function shake(on: () => void) {
  let last = 0,
    prev = 0;
  function motion(e: DeviceMotionEvent) {
    const a = e.accelerationIncludingGravity;
    if (!a) return;
    const mag = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
    if (prev && Math.abs(mag - prev) > 12 && Date.now() - last > 4500) {
      last = Date.now();
      on();
    }
    prev = mag;
  }
  window.addEventListener("devicemotion", motion);
  return () => window.removeEventListener("devicemotion", motion);
}
