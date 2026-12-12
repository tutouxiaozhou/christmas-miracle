import type { Photo } from "./album";
import { config } from "./config";
export const initial = {
  to: "",
  from: "",
  date: "",
  note: config.greeting,
  letter:
    "遇见你以后，冬天有了新的意义。\n愿我们一起走过很多个飘雪的夜晚，\n也一起迎接每一个明亮的清晨。",
  theme: 0,
};
export type Profile = typeof initial;
export const themes = [
  ["香槟金", "#ffdb99", "#bc1030", "#f3b44e", "#cdc8b8"],
  ["樱花粉", "#ffafd2", "#f85e92", "#ffa7c8", "#ffead5"],
  ["冰雪蓝", "#9ae2ff", "#4286ff", "#8adfff", "#f3ffff"],
  ["银河紫", "#c3a0ff", "#7543df", "#cb90ff", "#ffb4e8"],
  ["圣诞红", "#ffbd89", "#b30923", "#ffbe51", "#f52429"],
  ["月光白", "#e3efff", "#a0b7d1", "#e9f6ff", "#ffffff"],
];
export const shared = location.hash.startsWith("#card=");
function b64(bytes: Uint8Array) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 16384)
    s += String.fromCharCode(...bytes.subarray(i, i + 16384));
  return btoa(s);
}
function bytes(str: string) {
  return Uint8Array.from(atob(str), (c) => c.charCodeAt(0));
}
export async function share(profile: Profile, photos: Photo[]) {
  const data = await Promise.all(
    photos.map(async (p) => {
      if (p.url.startsWith("/")) return p;
      const img = new Image();
      img.src = p.url;
      await img.decode();
      const c = document.createElement("canvas"),
        k = Math.min(1, 960 / Math.max(img.width, img.height));
      c.width = img.width * k;
      c.height = img.height * k;
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      return { ...p, url: c.toDataURL("image/jpeg", 0.78) };
    }),
  );
  const secret = crypto.getRandomValues(new Uint8Array(32)),
    iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await crypto.subtle.importKey("raw", secret, "AES-GCM", false, [
    "encrypt",
  ]);
  const raw = new TextEncoder().encode(
    JSON.stringify({ profile, photos: data }),
  );
  if (raw.length > 2999900) throw Error("相册太大，请减少照片后再试");
  const payload = b64(
    new Uint8Array(
      await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, raw),
    ),
  );
  const res = await fetch("/api/card", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ payload }),
  });
  if (!res.ok) throw Error("分享服务不可用，请检查存储配置");
  const { id } = await res.json();
  if (!id) throw Error("未连接分享服务");
  return location.origin + "/#card=" + id + "." + b64(secret) + "." + b64(iv);
}
export async function receive() {
  const [id, k, v] = location.hash.slice(6).split(".");
  const res = await fetch("/api/card?id=" + encodeURIComponent(id));
  const key = await crypto.subtle.importKey("raw", bytes(k), "AES-GCM", false, [
    "decrypt",
  ]);
  const raw = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: bytes(v) },
    key,
    bytes((await res.json()).payload),
  );
  const { profile, photos } = JSON.parse(new TextDecoder().decode(raw));
  if (
    !Object.keys(initial).every(
      (key) => typeof profile[key] === typeof initial[key as keyof Profile],
    ) ||
    !themes[profile.theme] ||
    !Array.isArray(photos) ||
    !photos.length ||
    photos.some(
      (p) =>
        !/^data:image\/jpeg;base64,|^\/[a-zA-Z0-9-]+\.jpg$/.test(p.url) ||
        typeof p.text !== "string" ||
        typeof p.date !== "string",
    )
  )
    throw Error();
  return { profile: profile as Profile, photos: photos as Photo[] };
}
