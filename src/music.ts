import { config as C } from "./config";
const theme = new Audio(C.musicUrl);
theme.loop = true;
theme.preload = "auto";
let songGain: GainNode,
  player: HTMLAudioElement | undefined,
  bus: MediaStreamAudioDestinationNode;
let ac: AudioContext, gain: GainNode;
export function volume(v: number) {
  if (gain) gain.gain.setTargetAtTime(v, ac.currentTime, 0.04);
}
function note(n: number, delay = 0, len = 2.6, bell = false) {
  if (!ac || !n) return;
  const start = ac.currentTime + delay;
  [1, 2, bell ? 2.71 : 3, 4.01].forEach((h, i) => {
    const o = ac.createOscillator(),
      g = ac.createGain();
    o.frequency.value = 440 * 2 ** ((n - 69) / 12) * h;
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(0.17 / (1 + i * 3), start + 0.016);
    g.gain.exponentialRampToValueAtTime(0.0001, start + len / (1 + i * 0.42));
    o.connect(g).connect(bell ? gain : songGain);
    o.start(start);
    o.stop(start + len + 0.1);
  });
}
export function play(v: number) {
  if (ac) {
    void ac.resume();
    if (!player && theme.paused) void theme.play().catch(() => {});
    return;
  }
  ac = new AudioContext();
  gain = ac.createGain();
  gain.connect(ac.destination);
  bus = ac.createMediaStreamDestination();
  gain.connect(bus);
  songGain = ac.createGain();
  songGain.connect(gain);
  volume(v);
  ac.createMediaElementSource(theme).connect(songGain);
  void theme.play().catch(() => {});
}
export function syncRecording(seconds: number) {
  if (player) return;
  theme.currentTime = 0;
  const a = songGain.gain,
    now = ac.currentTime;
  a.cancelScheduledValues(now);
  a.setValueAtTime(1, now);
  a.setValueAtTime(1, now + seconds - 0.38);
  a.linearRampToValueAtTime(0, now + seconds - 0.018);
  a.linearRampToValueAtTime(1, now + seconds + 0.12);
}
export function chime(type: number) {
  [
    [84, 91, 96, 100],
    [72, 76, 79, 84, 88, 91],
    [64, 71, 76, 79],
  ][type].forEach((n, i) => note(n, i * 0.098, 2, true));
}
export function soundtrack() {
  return bus.stream.getAudioTracks()[0].clone();
}
export async function music(file?: File) {
  if (player) {
    player.pause();
    URL.revokeObjectURL(player.src);
    player.removeAttribute("src");
    player = undefined;
  }
  songGain.gain.cancelScheduledValues(ac.currentTime);
  songGain.gain.value = file ? 0 : 1;
  if (file) theme.pause();
  else await theme.play();
  if (file) {
    player = new Audio(URL.createObjectURL(file));
    player.loop = true;
    ac.createMediaElementSource(player).connect(gain);
    try {
      await player.play();
    } catch {
      await music();
      throw Error("音频无法播放");
    }
  }
}
