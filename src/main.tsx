import { Frequencies } from "./Ornaments";
import { fullTools } from "./layout";
import { Magic } from "./Magic";
import { shared, receive, type Profile } from "./card";
import { fx, ink } from "./effects";
import { useRef, useState, useEffect, useCallback } from "react";
import { createRoot } from "react-dom/client";
import { Canvas } from "@react-three/fiber";
import { gsap } from "gsap";
import { album, type Photo } from "./album";
import {
  Trash2,
  Maximize,
  Minimize,
  Hand,
  ImagePlus,
  Heart,
  RotateCcw,
  Orbit,
  TreePine,
  X,
  ChevronsRight,
  Snowflake,
} from "lucide-react";
import { Scene, state as s } from "./Scene";
import { config as C } from "./config";
import { play, volume, chime } from "./music";
import { hands } from "./hands";
import "@fontsource/great-vibes/latin.css";
import "@fontsource/noto-serif-sc/400.css";
import "./style.css";
import "./nocturne.css";
document.body.classList.toggle("simple", !fullTools);
document.body.style.background = C.colors.night;
document.body.style.color = C.colors.snow;
const webgl = !!document.createElement("canvas").getContext("webgl2");

const samples = C.samples.map(([id, text], i) => ({
  url: "/" + id + ".jpg",
  date: "2025-12-" + (21 + i),
  text,
}));
const fingers = new Map<number, number[]>();
let distance = 0,
  last = 0,
  idle = 0,
  timeout = 0;
let hold = 0,
  originX = 0,
  originY = 0,
  originT = 0,
  held = false;
function App() {
  const [profile, apply] = useState<Profile>();
  const gifts = useRef(new Set<number>());
  const [mode, setMode] = useState("tree"),
    [intro, setIntro] = useState(webgl),
    [hidden, hide] = useState(false),
    [full, setFull] = useState(false),
    [cam, camera] = useState(false),
    [notice, tell] = useState(""),
    [gift, setGift] = useState(-1),
    [vol, setVol] = useState(C.volume),
    [mute, muteIt] = useState(false),
    [photos, setPhotos] = useState<Photo[]>(samples),
    [pick, select] = useState(-1);
  const upload = useRef<HTMLInputElement>(null),
    video = useRef<HTMLVideoElement>(null);
  const active = photos[pick];
  const selected = useRef(pick);
  selected.current = pick;
  const [loaded, load] = useState(false);
  useEffect(() => {
    if (shared) {
      receive()
        .then(({ profile, photos }) => {
          apply(profile);
          setPhotos(photos);
        })
        .catch(() => toast("贺卡不存在、已过期或链接不完整"));
      return;
    }
    album()
      .then((saved) => {
        if (saved?.length) setPhotos(saved);
      })
      .catch(() => toast("本地存储不可用，本次修改仅保留到页面关闭"))
      .finally(() => load(true));
  }, []);
  useEffect(() => {
    if (!loaded) return;
    let timer = setTimeout(
      () =>
        album(photos).catch(() =>
          toast("无法保存到本地，请检查浏览器存储空间"),
        ),
      250,
    );
    return () => clearTimeout(timer);
  }, [photos, loaded]);
  function wake() {
    hide(false);
    clearTimeout(idle);
    idle = window.setTimeout(() => hide(true), 5000);
  }
  function toast(text: string) {
    tell(text);
    clearTimeout(timeout);
    timeout = window.setTimeout(() => tell(""), 3600);
  }
  function finish() {
    gsap.killTweensOf(s, "start");
    s.start = 1;
    setIntro(false);
    wake();
  }
  const ready = useCallback(() => {
    if (s.start < 1) {
      document.querySelector(".curtain")?.classList.add("rolling");
      gsap.to(s, {
        start: 1,
        duration: fullTools ? 6.9 : 4.2,
        ease: "none",
        onComplete: finish,
      });
    }
  }, []);
  const fire = useCallback(() => {
    if (fullTools) fx.action("star");
    s.fire = s.time;
    chime(0);
  }, []);
  const open = useCallback((i: number) => {
    s.open = i;
    chime(2);
    setTimeout(() => setGift(i), 560);
  }, []);
  function close() {
    if (fullTools && gift >= 0) {
      fx.action("gift" + gift);
      gifts.current.add(gift);
    }
    s.open = -1;
    setGift(-1);
    const card = document.querySelectorAll(".memory")[pick];
    if (active && card) {
      const b = card.getBoundingClientRect();
      gsap.to(".print", {
        x: b.x + b.width / 2 - innerWidth / 2,
        y: b.y + b.height / 2 - innerHeight / 2,
        scale: 0.11,
        opacity: 0.35,
        duration: 0.4,
        overwrite: true,
        onComplete: () => select(-1),
      });
    } else select(-1);
  }
  function change(m: string, auto = false) {
    clearTimeout(last);
    close();
    setMode(m);
    gsap.to(s, {
      spread: +(m === "cloud"),
      love: +(m === "heart"),
      duration: 1.58,
      ease: "power2.inOut",
      overwrite: "auto",
    });
    if (m === "tree") chime(1);
    if (auto) last = window.setTimeout(() => change("tree"), 2700);
  }
  useEffect(() => {
    s.freeze = !!active || gift >= 0;
  }, [active, gift]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && document.querySelector(".print,article"))
        document
          .querySelector<HTMLButtonElement>('button[aria-label="关闭"]')
          ?.click();
    };
    const fs = () => setFull(!!document.fullscreenElement);
    document.addEventListener("keydown", key);
    document.addEventListener("fullscreenchange", fs);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("fullscreenchange", fs);
    };
  }, []);
  useEffect(() => {
    if (cam)
      return hands(
        video.current!,
        (m, x, y) => {
          if (m === "ready")
            return toast(
              "已开启手势 · 张掌散开，握拳聚合，捏合看照片，双手比心",
            );
          if (m === "noFace") return toast("飞吻识别暂不可用，仍可使用手势");
          if (m === "snap" || m === "wish") return fx.action(m);
          if (m !== "photo") {
            if (selected.current >= 0) select(-1);
            return change(m);
          }
          let best = Infinity,
            index = -1;
          document.querySelectorAll<HTMLElement>(".memory").forEach((el, i) => {
            if (el.style.pointerEvents === "none") return;
            let b = el.getBoundingClientRect(),
              d = Math.hypot(
                b.x + b.width / 2 - innerWidth * x,
                b.y + b.height / 2 - innerHeight * y,
              );
            if (d < best) {
              index = i;
              best = d;
            }
          });
          if (index >= 0) focus(index);
        },
        () => {
          camera(false);
          toast("无法开启手势，请检查摄像头权限或设备");
        },
      );
  }, [cam]);
  function zoom(f: number) {
    s.zoom = Math.max(0.68, Math.min(2.5, s.zoom * f));
  }
  function update(edit: Partial<Photo>) {
    setPhotos(photos.map((p, i) => (pick === i ? { ...p, ...edit } : p)));
  }
  function focus(i: number) {
    const b = document.querySelectorAll(".memory")[i].getBoundingClientRect();
    select(i);
    requestAnimationFrame(() =>
      gsap.fromTo(
        ".print",
        {
          x: b.x + b.width / 2 - innerWidth / 2,
          y: b.y + b.height / 2 - innerHeight / 2,
          scale: 0.12,
          rotation: -8,
        },
        {
          x: 0,
          y: 0,
          scale: 1,
          rotation: 0,
          duration: 0.63,
          ease: "power3.out",
        },
      ),
    );
  }
  let tap = useRef(0);
  const [track, setTrack] = useState(C.musicTitle);
  useEffect(() => {
    const changed = (e: Event) => setTrack((e as CustomEvent<string>).detail);
    window.addEventListener("track-title", changed);
    return () => window.removeEventListener("track-title", changed);
  }, []);
  const buttons = [
    [ImagePlus, "上传照片", () => upload.current?.click(), false],
    [
      Hand,
      "手势控制",
      () => {
        if (!cam) toast("正在开启手势与飞吻识别 · 仅在本地处理");
        camera(!cam);
      },
      cam,
    ],
    [
      mode === "cloud" ? TreePine : Orbit,
      mode === "cloud" ? "聚合成树" : "粒子散开",
      () => change(mode === "cloud" ? "tree" : "cloud"),
      mode === "cloud",
    ],
    [
      Heart,
      "爱心模式",
      () => change(mode === "heart" ? "tree" : "heart"),
      mode === "heart",
    ],
    [
      RotateCcw,
      "重置场景",
      () => {
        change("tree");
        fx.action("reset");
        s.zoom = 1;
        gsap.to(s, {
          angle: Math.round(s.angle / 6.283) * 6.283,
          duration: 1.1,
        });
      },
      false,
    ],
  ] as const;
  return (
    <main
      className="fixed inset-0 overflow-hidden"
      onPointerMove={wake}
      onPointerDown={() => {
        wake();
        play(mute ? 0 : vol);
      }}
      onKeyDown={wake}
    >
      <div
        className={
          "world " +
          (webgl ? "" : "offline ") +
          (active || gift >= 0 ? "dim" : "")
        }
        onWheel={(e) => !fx.film && zoom(Math.exp(-e.deltaY * 0.001))}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          if (fx.film || fx.tunnel >= 0 || fx.blocked) return;
          if (fx.writing) {
            fx.next = true;
            ink(e.clientX, e.clientY);
            return;
          }
          held = false;
          clearTimeout(hold);
          originX = e.clientX;
          originY = e.clientY;
          originT = Date.now();
          const sky =
            Math.abs(originX / innerWidth - 0.5) >
              Math.min(0.39, (0.29 * innerHeight) / innerWidth) ||
            originY / innerHeight < 0.19;
          if (fullTools && !intro && !fingers.size)
            hold = window.setTimeout(
              () => {
                held = true;
                fx.action(sky ? "wish" : "aurora");
              },
              sky ? 900 : 3000,
            );
          s.drag = false;
          fingers.set(e.pointerId, [e.clientX, e.clientY]);
          if (fingers.size === 2) distance = 0;
        }}
        onPointerMove={(e) => {
          if (fx.film || fx.tunnel >= 0 || fx.blocked) return;
          if (fx.writing) {
            if (e.buttons) ink(e.clientX, e.clientY);
            return;
          }
          if (Math.hypot(e.clientX - originX, e.clientY - originY) > 8)
            clearTimeout(hold);
          s.x = (e.clientX / innerWidth) * 2 - 1;
          s.y = 1 - (e.clientY / innerHeight) * 2;
          let old = fingers.get(e.pointerId);
          if (!old) return;
          let dx = e.clientX - old[0];
          if (fingers.size > 1) {
            fingers.set(e.pointerId, [e.clientX, e.clientY]);
            let [a, b] = [...fingers.values()],
              d = Math.hypot(a[0] - b[0], a[1] - b[1]);
            if (distance && d) zoom(d / distance);
            distance = d;
            s.drag = true;
          } else if (s.drag || Math.abs(dx) > 3) {
            s.drag = true;
            s.angle += dx * 0.009;
            fingers.set(e.pointerId, [e.clientX, e.clientY]);
          }
        }}
        onPointerLeave={() => {
          s.x = 5;
          clearTimeout(hold);
          fingers.clear();
          s.drag = false;
        }}
        onPointerCancel={() => {
          s.drag = false;
          clearTimeout(hold);
          fingers.clear();
        }}
        onPointerUp={(e) => {
          clearTimeout(hold);
          fx.next = true;
          if (!fingers.delete(e.pointerId) || held) return;
          if (
            fullTools &&
            s.drag &&
            Math.abs(e.clientX - originX) > innerWidth * 0.3 &&
            Date.now() - originT < 420
          )
            fx.action("spin");
          if (fullTools && !s.drag && !intro) {
            if (Date.now() - tap.current < 320) {
              if (
                Math.abs(e.clientX / innerWidth - 0.5) >
                  Math.min(0.39, (0.29 * innerHeight) / innerWidth) ||
                e.clientY / innerHeight < 0.18
              )
                fx.action("sky");
              else if (Math.abs(e.clientY / innerHeight - 0.5) < 0.24)
                change("cloud", true);
            }
            tap.current = Date.now();
          }
          if (!fingers.size) setTimeout(() => (s.drag = false), 60);
        }}
      >
        {webgl ? (
          <Canvas
            dpr={[1, 1.65]}
            camera={{ fov: 40, position: [0, 1.65, 14] }}
            gl={{
              antialias: false,
              alpha: false,
              powerPreference: "high-performance",
            }}
          >
            <Scene fire={fire} open={open} ready={ready} />
          </Canvas>
        ) : (
          <div className="fallback">
            ✧<TreePine size={134} />
            此设备无法显示 3D 场景，仍可打开照片。
          </div>
        )}
        {photos.map((p, i) => (
          <button
            key={i}
            className="memory"
            aria-label={"查看照片 " + (i + 1)}
            onClick={() => {
              if (!intro && !fx.film && !fx.writing) focus(i);
            }}
          >
            <img src={p.url} />
          </button>
        ))}
      </div>
      <canvas id="effects" />
      {webgl && (
        <Magic
          photos={photos}
          mode={mode}
          change={change}
          toast={toast}
          upload={() => upload.current?.click()}
          ready={!intro}
          profile={profile}
        />
      )}
      {intro ? (
        <>
          <div className="curtain">
            <b>✦</b>
          </div>
          <button className="skip glass" onClick={finish}>
            跳过开场 <ChevronsRight size={15} />
          </button>
        </>
      ) : (
        <>
          <div className="controls flex gap-3">
            <div className="music">
              <button
                aria-label={mute ? "开启音乐" : "静音"}
                className="glass"
                onClick={() => {
                  if (mute && !vol) setVol(C.volume);
                  muteIt(!mute);
                  volume(mute ? vol || C.volume : 0);
                }}
              >
                <Frequencies quiet={mute} />
                <em>
                  {track === C.musicTitle
                    ? "Last Christmas"
                    : track.replace(/\.[^.]+$/, "")}
                </em>
              </button>
              <div className="slider">
                <div>
                  <input
                    aria-label="音量"
                    type="range"
                    min="0"
                    max="1"
                    step=".01"
                    value={vol}
                    onChange={(e) => {
                      let v = +e.target.value;
                      muteIt(!v);
                      setVol(v);
                      volume(v);
                    }}
                  />
                </div>
              </div>
            </div>
            <button
              aria-label={full ? "退出全屏" : "全屏"}
              className="glass"
              onClick={async () => {
                try {
                  if (document.fullscreenElement)
                    await document.exitFullscreen();
                  else await document.documentElement.requestFullscreen();
                } catch {
                  toast("当前浏览器不支持全屏");
                }
              }}
            >
              {full ? <Minimize /> : <Maximize />}
            </button>
          </div>
          <input
            ref={upload}
            hidden
            type="file"
            multiple
            accept="image/*"
            onChange={async (e) => {
              let list = [...(e.target.files || [])];
              e.target.value = "";
              let add: Photo[] = [];
              for (let f of list) {
                try {
                  let img = await createImageBitmap(f),
                    c = document.createElement("canvas"),
                    sc = Math.min(1, 1800 / Math.max(img.width, img.height));
                  c.width = img.width * sc;
                  c.height = img.height * sc;
                  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
                  img.close();
                  add.push({
                    url: c.toDataURL("image/jpeg", 0.9),
                    date: new Date(f.lastModified).toISOString().slice(0, 10),
                    text: "",
                  });
                } catch {
                  toast("无法读取照片，请选择 JPG 或 PNG");
                }
              }
              if (add.length) {
                change("tree");
                s.angle = 0;
                setPhotos([
                  ...add,
                  ...photos.filter((p) => !p.url.startsWith("/")),
                ]);
                toast("已挂上 " + add.length + " 张照片 · 点击照片写下回忆");
              }
            }}
          />
          <nav
            className={"glass " + (hidden ? "idle" : "")}
            aria-label="场景工具"
            onFocus={wake}
          >
            {buttons.map(([Icon, label, fn, on], i) =>
              webgl || !i ? (
                <button
                  key={i}
                  aria-label={label}
                  aria-pressed={on}
                  onClick={fn}
                >
                  <Icon />
                  <span>{label}</span>
                  <small>
                    {
                      [
                        "照片",
                        "手势",
                        mode === "cloud" ? "聚合" : "散开",
                        "爱心",
                        "重置",
                      ][i]
                    }
                  </small>
                </button>
              ) : null,
            )}
          </nav>
        </>
      )}
      <video muted playsInline ref={video} hidden={!cam} />
      {notice && <aside className="glass">{notice}</aside>}
      {(active || gift >= 0) && (
        <section onClick={close}>
          {active ? (
            <div className="print" onClick={(e) => e.stopPropagation()}>
              <img src={active.url} />
              <input
                type="date"
                aria-label="日期"
                value={active.date}
                onChange={(e) => update({ date: e.target.value })}
              />
              <input
                placeholder="写下一句回忆…"
                aria-label="回忆"
                maxLength={48}
                value={active.text}
                onChange={(e) => update({ text: e.target.value })}
              />
              {!active.url.startsWith("/") && (
                <button
                  className="remove"
                  aria-label="删除照片"
                  onClick={() => {
                    if (confirm("从本机删除这张照片和回忆？")) {
                      let left = photos.filter((_, i) => i !== pick);
                      setPhotos(left.length ? left : samples);
                      select(-1);
                    }
                  }}
                >
                  <Trash2 />
                </button>
              )}
            </div>
          ) : (
            <article>
              <Snowflake />
              <h1>{C.title}</h1>
              {gift % 2 === 1 && <img src={photos[gift % photos.length].url} />}
              {gift % 2 === 1
                ? photos[gift % photos.length].text || C.wishes[gift]
                : C.wishes[gift]}
              {fullTools && (
                <div style={{ fontSize: 12 }}>
                  已拆开 {new Set([...gifts.current, gift]).size} / 5 ·
                  集齐解锁情书
                </div>
              )}
            </article>
          )}
          <button aria-label="关闭" className="glass">
            <X />
          </button>
        </section>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
