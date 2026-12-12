import { Crystal, Flourish, ThemeScene } from "./Ornaments";
import { ChevronDown } from "lucide-react";
import { fullTools } from "./layout";
import { useEffect, useRef, useState } from "react";
import {
  Palette,
  Mail,
  Film,
  Camera,
  PenLine,
  Snowflake,
  Orbit,
  Heart,
  Wind,
  X,
  Scan,
  Share2,
  ChevronLeft,
  Music,
  Download,
  BookHeart,
  Stars,
  Clapperboard,
} from "lucide-react";
import { gsap } from "gsap";
import { fx } from "./effects";
import { initial, themes, share, shared, type Profile } from "./card";
import type { Photo } from "./album";
import { config as C } from "./config";
import { state as s } from "./Scene";
import { movie, save, type Output } from "./movie";
import { shake, listen } from "./sensors";
import { music, chime } from "./music";
import "./magic.css";
const today = new Date();
const christmas = today.getMonth() === 11 && today.getDate() === 25;
const local = () => {
  try {
    return {
      ...initial,
      ...JSON.parse(localStorage.getItem("xmas-profile") || "{}"),
    };
  } catch {
    return initial;
  }
};
let tunnelTimer = 0,
  starTimer = 0,
  count = 0,
  sequence: number[] = [],
  wishing = 0;
function later(fn: () => void, ms: number) {
  sequence.push(window.setTimeout(fn, ms));
}
function clearTimers() {
  sequence.forEach(clearTimeout);
  sequence = [];
}
function TypeLetter({ text }: { text: string }) {
  const [n, tick] = useState(0);
  useEffect(() => {
    const i = setInterval(
      () =>
        tick((v) => {
          if (v >= text.length) clearInterval(i);
          return v + 1;
        }),
      68,
    );
    return () => clearInterval(i);
  }, [text]);
  return (
    <div className="letter" onClick={() => tick(text.length)}>
      {text.slice(0, n)}
      <span>▏</span>
    </div>
  );
}
type Props = {
  photos: Photo[];
  profile?: Profile;
  mode: string;
  change: (v: string, auto?: boolean) => void;
  toast: (t: string) => void;
  upload: () => void;
  ready: boolean;
};
export function Magic({
  photos,
  mode,
  change,
  toast,
  upload,
  ready,
  profile,
}: Props) {
  const [menu, show] = useState(""),
    [card, set] = useState<Profile>(() => (shared ? initial : local())),
    [pure, clean] = useState(false),
    [drawing, draw] = useState(false),
    [shakeOn, toggleShake] = useState(false),
    [caption, say] = useState(""),
    [letter, write] = useState(false),
    [link, url] = useState(""),
    [pending, wait] = useState(false),
    [wish, dream] = useState(""),
    [mic, hear] = useState(false),
    [ratio, crop] = useState(9 / 16),
    [duration, lengthOf] = useState(15),
    [result, out] = useState<Output | null>(null),
    [recording, record] = useState(false),
    [song, track] = useState(C.musicTitle),
    [invite, inviteWish] = useState(false);
  const audio = useRef<HTMLInputElement>(null),
    stopMic = useRef<() => void>(() => {}),
    stopFilm = useRef<() => void>(() => {}),
    collected = useRef(new Set<number>()),
    pureTimer = useRef(0);
  function update(edit: Partial<Profile>) {
    set((old) => ({ ...old, ...edit }));
    url("");
  }
  useEffect(() => {
    if (profile) set(profile);
  }, [profile]);
  useEffect(() => {
    fx.theme = card.theme;
    if (!shared)
      try {
        localStorage.setItem("xmas-profile", JSON.stringify(card));
      } catch {}
  }, [card]);
  useEffect(() => url(""), [photos]);
  useEffect(() => {
    if (ready && christmas) {
      fx.rain = fx.time;
      toast("圣诞快乐，今天的星光只为你亮起。");
    }
  }, [ready]);
  useEffect(() => {
    if (shakeOn) return shake(storm);
  }, [shakeOn]);
  useEffect(() => {
    fx.writing = drawing;
    fx.blocked = !!menu || letter || !!wishing || fx.tunnel >= 0;
    document.body.classList.toggle(
      "pure",
      pure || drawing || recording || !!caption,
    );
  }, [menu, letter, pure, drawing, recording, caption]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") fx.action("exit");
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(
    () => () => {
      if (result) URL.revokeObjectURL(result.url);
    },
    [result],
  );
  function leave() {
    stopMic.current();
    hear(false);
    show("");
    write(false);
    inviteWish(false);
  }
  function endTunnel() {
    clearInterval(tunnelTimer);
    fx.tunnel = -1;
    s.freeze = false;
    say("");
  }
  useEffect(() => {
    if (!pure) return;
    const wake = () => {
      const el = document.querySelector<HTMLElement>(".ghost");
      if (el) {
        el.style.animation = "none";
        clearTimeout(pureTimer.current);
        pureTimer.current = window.setTimeout(() => {
          el.style.animation = "";
        }, 1800);
      }
    };
    window.addEventListener("pointerdown", wake);
    return () => window.removeEventListener("pointerdown", wake);
  }, [pure]);
  function exit() {
    leave();
    clean(false);
    draw(false);
    clearTimers();
    gsap.killTweensOf(fx, "wishLight");
    fx.wishLight = 1;
    say("");
    fx.blocked = false;
    wishing = 0;
    document.body.classList.remove("darkwish");
    if (fx.tunnel >= 0) {
      endTunnel();
      change("tree");
    }
    if (recording) stopFilm.current();
  }
  function storm() {
    fx.storm = 1;
    gsap.to(fx, {
      storm: 0,
      duration: 8,
      ease: "power1.in",
      overwrite: "auto",
    });
    chime(0);
  }
  function fire() {
    s.fire = s.time;
    chime(0);
  }
  function wishNow() {
    leave();
    change("tree");
    gsap.fromTo(
      fx,
      { wishLight: 1 },
      { wishLight: 0, duration: 1.5, repeat: 1, yoyo: true, repeatDelay: 0.86 },
    );
    wishing = 1;
    fx.blocked = true;
    document.body.classList.add("darkwish");
    say("✦");
    later(() => {
      document.body.classList.remove("darkwish");
      fx.rain = fx.time;
      fire();
      say(wish || "你的愿望，圣诞老人已经收到了。");
    }, 2300);
    later(() => {
      say("Your wish has been received.");
      chime(1);
    }, 5300);
    later(() => {
      wishing = 0;
      fx.blocked = false;
      say("");
    }, 8400);
  }
  function startTunnel(film = false) {
    leave();
    clearInterval(tunnelTimer);
    s.freeze = true;
    const start = performance.now();
    function step() {
      const t = (performance.now() - start) / 1000;
      if (t >= photos.length * 3 && !film) {
        endTunnel();
        change("tree");
        return;
      }
      const u = t % 3,
        idx = Math.floor(t / 3);
      const blend = Math.min(1, Math.max(0, (u - 1.68) / 1.32));
      fx.tunnel = ((idx + blend * blend * (3 - 2 * blend)) % photos.length) * 3;
      const p = photos[Math.round(fx.tunnel / 3) % photos.length];
      say([p.date, p.text].filter(Boolean).join("  ·  ") || "Our Memories");
    }
    step();
    tunnelTimer = window.setInterval(step, 40);
  }
  function swap(i: number) {
    leave();
    change("cloud");
    later(() => {
      update({ theme: i });
      change("tree");
      chime(0);
    }, 1200);
  }
  function capture(sec: number, snapshot = false) {
    if (fx.frame) return;
    leave();
    clean(false);
    draw(false);
    if (sec) {
      clearTimers();
      change("tree");
      s.zoom = 0.96;
      s.angle = 0;
      fx.stroke = [];
      fx.film = true;
      record(true);
    }
    const restore = (o: Output | null) => {
      fx.film = false;
      record(false);
      if (sec) {
        clearTimers();
        endTunnel();
        change("tree");
        s.zoom = 1;
      }
      if (!o) return toast("此浏览器无法完成导出，请尝试新版 Chrome");
      out(o);
      show("作品预览");
      if (snapshot) save(o);
    };
    try {
      stopFilm.current = movie(ratio, sec, restore) || (() => {});
      if (sec) {
        const beat = (fraction: number, f: () => void) =>
          later(f, fraction * sec * 1000);
        gsap.to(s, {
          angle: Math.PI * 2,
          duration: sec * 0.62,
          ease: "sine.inOut",
          overwrite: "auto",
        });
        beat(0.08, () => {
          change("cloud");
          chime(0);
        });
        beat(0.23, () => {
          change("tree");
          s.zoom = 1;
        });
        beat(0.33, () => {
          change("cloud");
          startTunnel(true);
        });
        beat(0.61, () => {
          endTunnel();
          change("heart");
          fx.kiss = fx.time;
          chime(2);
        });
        beat(0.79, () => {
          change("tree");
          fx.rain = fx.time;
        });
        beat(0.9, () => {
          fire();
          storm();
        });
      }
    } catch {
      restore(null);
    }
  }
  fx.action = (a) => {
    if (a === "exit" || a === "reset") {
      exit();
      if (a === "reset") {
        fx.aurora = 0;
        fx.swirl = 0;
        fx.stroke = [];
        fx.storm = 0;
      }
      return;
    }
    if (!ready || recording || wishing) return;
    if (a === "menu") show("圣诞魔法");
    if (a === "wish") show("吹气许愿");
    if (a === "star") {
      clearTimeout(starTimer);
      inviteWish(true);
      if (++count >= 5) {
        fx.rain = fx.time;
        count = 0;
        toast("解锁彩蛋 · 金色流星雨");
      }
      starTimer = window.setTimeout(() => {
        inviteWish(false);
        count = 0;
      }, 4300);
    }
    if (a.startsWith("gift")) {
      collected.current.add(+a.slice(4));
      if (collected.current.size === 5) {
        collected.current.clear();
        write(true);
        fx.rain = fx.time;
        chime(1);
      }
    }
    if (a === "pink") {
      draw(false);
      swap(1);
      toast("解锁彩蛋 · 樱花粉");
    }
    if (a === "kiss") {
      leave();
      fx.kiss = fx.time;
      chime(2);
    }
    if (a === "snap") {
      fire();
      later(() => capture(0, true), 520);
    }
    if (a === "aurora") {
      fx.aurora = 1 - fx.aurora;
      storm();
      toast(fx.aurora ? "极光降临" : "极光隐去");
    }
    if (a === "spin" && fx.swirl < 0.1) {
      gsap.to(fx, { swirl: 1, duration: 0.86, yoyo: true, repeat: 1 });
      chime(1);
    }
    if (a === "sky") {
      swap(3);
      toast("解锁彩蛋 · 银河星云");
    }
  };
  const actions = [
    [Palette, "变换主题", () => show("变换主题")],
    [BookHeart, "专属定制", () => show("专属定制")],
    [Wind, "吹气许愿", () => show("吹气许愿")],
    [
      Mail,
      "圣诞情书",
      () => {
        leave();
        write(true);
        chime(2);
      },
    ],
    [
      Orbit,
      "时光隧道",
      () => {
        change("cloud");
        startTunnel();
      },
    ],
    [
      PenLine,
      "星光手写",
      () => {
        leave();
        draw(true);
      },
    ],
    [Heart, "飞吻爱心", () => fx.action("kiss")],
    [Snowflake, "摇一摇", () => show("摇一摇")],
    [
      Scan,
      "纯净拍摄",
      () => {
        leave();
        clean(true);
      },
    ],
    [Share2, "赠送贺卡", () => show("赠送贺卡")],
    [Stars, "彩蛋指南", () => show("彩蛋指南")],
    [Clapperboard, "记录奇迹", () => show("记录奇迹")],
  ] as const;
  const days = card.date
    ? Math.floor(
        (Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) -
          Date.parse(card.date)) /
          86400000,
      ) + 1
    : 0;
  const names = [card.from, card.to].filter(Boolean).join(" & ");
  const title = mode === "heart" ? names || C.love : C.title;
  const line =
    mode === "heart" && days > 0
      ? "这是我们在一起的第 " + days + " 天"
      : (card.to && mode !== "heart" ? card.to + "，" : "") + card.note;
  useEffect(() => {
    document.documentElement.style.setProperty(
      "--champagne",
      themes[card.theme][1],
    );
  }, [card.theme]);
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("track-title", { detail: song }));
  }, [song, ready]);
  if (!ready) return null;
  return (
    <>
      <header
        className={mode === "heart" ? "love" : ""}
        style={
          {
            "--accent": themes[card.theme][1],
            "--nameSize": Math.min(8, 99 / title.length) + "vw",
          } as React.CSSProperties
        }
      >
        <h1>{title}</h1>
        <p className={line.length > 18 ? "long" : ""}>
          <Flourish />
          {line}
          <Flourish />
        </p>
      </header>
      <div className="studio">
        <button
          className="glass"
          aria-label="圣诞魔法"
          onClick={() => show("圣诞魔法")}
        >
          <Crystal />
          <span>圣诞魔法</span>
          <ChevronDown className="drop" />
        </button>
        {fullTools && (
          <button
            className="glass"
            aria-label="记录奇迹"
            onClick={() => show("记录奇迹")}
          >
            <Film />
            <span>记录奇迹</span>
          </button>
        )}
      </div>
      {invite && !menu && (
        <button className="invite glass" onClick={() => show("吹气许愿")}>
          ✦ 许个愿
        </button>
      )}
      {caption && <div className="caption">{caption}</div>}
      {(pure || drawing || caption || recording) && (
        <button
          className={"quit glass " + (pure ? "ghost" : "")}
          onClick={exit}
        >
          {recording
            ? "结束录制"
            : drawing
              ? "结束书写"
              : pure
                ? "退出纯净"
                : "返回"}{" "}
          <X />
        </button>
      )}
      {letter && (
        <section className="paper" onClick={() => write(false)}>
          <div onClick={(e) => e.stopPropagation()}>
            <button aria-label="收起情书" onClick={() => write(false)}>
              <X />
            </button>
            <h2>With Love</h2>
            <TypeLetter
              text={
                (card.to || "亲爱的你") +
                "，\n\n" +
                card.letter +
                "\n\n" +
                (card.from || "一直陪着你的人")
              }
            />
          </div>
        </section>
      )}
      {menu && (
        <section className="veil" onClick={leave}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={menu}
            className="panel"
            data-page={menu}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bar">
              {menu !== "圣诞魔法" ? (
                <button
                  aria-label="返回菜单"
                  onClick={() => {
                    leave();
                    show("圣诞魔法");
                  }}
                >
                  <ChevronLeft />
                </button>
              ) : (
                <Crystal />
              )}
              <h2>{menu}</h2>
              <button aria-label="关闭菜单" onClick={leave}>
                <X />
              </button>
            </div>
            {menu === "圣诞魔法" && (
              <div className="library">
                {[
                  [0, 1, 3, 9],
                  [2, 5, 6, 7],
                  [4, 8, 11, 10],
                ].map((list, j) => (
                  <div className="chapter" key={j}>
                    <h3>{["圣诞贺卡", "互动体验", "回放与拍摄"][j]}</h3>
                    <div className="tiles">
                      {list.map((i) => {
                        const [Icon, text, fn] = actions[i];
                        return (
                          <button key={text} onClick={fn}>
                            <Icon />
                            {text}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {menu === "变换主题" && (
              <div className="tiles">
                {themes.map(([name], i) => (
                  <button
                    key={name}
                    aria-pressed={i === card.theme}
                    onClick={() => swap(i)}
                  >
                    <ThemeScene palette={themes[i]} index={i} />
                    {name}
                  </button>
                ))}
              </div>
            )}
            {menu === "专属定制" && (
              <>
                <div className="pair">
                  <label>
                    送给
                    <input
                      maxLength={10}
                      placeholder="收信人的名字"
                      value={card.to}
                      onChange={(e) => update({ to: e.target.value })}
                    />
                  </label>
                  <label>
                    署名
                    <input
                      maxLength={10}
                      placeholder="你的名字"
                      value={card.from}
                      onChange={(e) => update({ from: e.target.value })}
                    />
                  </label>
                </div>
                <label>
                  在一起的日期
                  <input
                    type="date"
                    value={card.date}
                    onChange={(e) => update({ date: e.target.value })}
                  />
                </label>
                <label>
                  圣诞祝福
                  <input
                    maxLength={36}
                    value={card.note}
                    onChange={(e) => update({ note: e.target.value })}
                  />
                </label>
                <label>
                  写给对方的信
                  <textarea
                    rows={4}
                    maxLength={500}
                    value={card.letter}
                    onChange={(e) => update({ letter: e.target.value })}
                  />
                </label>
                <div className="pair">
                  <button
                    onClick={() => {
                      leave();
                      upload();
                    }}
                  >
                    上传合照
                  </button>
                  <button onClick={() => audio.current?.click()}>
                    <Music />{" "}
                    {song === C.musicTitle
                      ? "Last Christmas"
                      : song.slice(0, 10)}
                  </button>
                </div>
                <input
                  type="file"
                  hidden
                  accept="audio/*"
                  ref={audio}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file)
                      try {
                        await music(file);
                        track(file.name);
                      } catch {
                        track(C.musicTitle);
                        toast("音频无法播放");
                      }
                  }}
                />
                {song !== C.musicTitle && (
                  <button
                    onClick={() => {
                      music();
                      track(C.musicTitle);
                    }}
                  >
                    恢复《{C.musicTitle}》
                  </button>
                )}
                <small>
                  自选音乐仅在本次页面播放，录制时请使用有权分享的音乐。
                </small>
                <button
                  className="gold"
                  onClick={() => {
                    leave();
                    change("heart");
                  }}
                >
                  预览专属爱心
                </button>
              </>
            )}
            {menu === "吹气许愿" && (
              <>
                <div className="poem">
                  闭上眼睛，许一个愿望。
                  <br />
                  然后，轻轻吹一口气。
                </div>
                <input
                  placeholder="写下心愿，也可以留在心里"
                  maxLength={32}
                  value={wish}
                  onChange={(e) => dream(e.target.value)}
                />
                <button
                  className="gold"
                  onClick={() => {
                    if (mic) {
                      stopMic.current();
                      hear(false);
                      return;
                    }
                    try {
                      hear(true);
                      stopMic.current = listen(wishNow, () => {
                        hear(false);
                        toast("麦克风不可用，可点下方按钮许愿");
                      });
                    } catch {
                      hear(false);
                      toast("请使用 HTTPS 或手动许愿");
                    }
                  }}
                >
                  {mic ? "正在聆听 · 点击停止" : "开启麦克风"}
                </button>
                <small>仅在本机检测气流声强，环境噪音也可能触发。</small>
                <button onClick={wishNow}>轻触送出心愿</button>
              </>
            )}
            {menu === "摇一摇" && (
              <>
                <div className="poem">轻摇手机，让雪落满整片夜空。</div>
                <button
                  className="gold"
                  onClick={async () => {
                    try {
                      if (!shakeOn) {
                        const motion = DeviceMotionEvent as any;
                        if (
                          motion.requestPermission &&
                          (await motion.requestPermission()) !== "granted"
                        )
                          throw Error();
                      }
                      toggleShake(!shakeOn);
                      leave();
                      if (!shakeOn) storm();
                    } catch {
                      toast("运动传感器不可用，请手动降雪");
                    }
                  }}
                >
                  {shakeOn ? "关闭摇一摇" : "启用摇一摇"}
                </button>
                <button
                  onClick={() => {
                    storm();
                    leave();
                  }}
                >
                  立即降雪
                </button>
              </>
            )}
            {menu === "彩蛋指南" && (
              <div className="guide">
                <strong>打开手势控制后</strong>
                <br />
                张掌散开，握拳聚合，捏合放大照片。左右移动手掌旋转，单指写字，双手比心，合十许愿。嘟嘴后放松送出飞吻，比耶拍下烟花。
                <br />
                <br />
                <strong>藏在雪夜里</strong>
                <br />
                {!fullTools && (
                  <a className="advanced" href={"?full=1" + location.hash}>
                    打开完整版，体验以下场景彩蛋 ↗
                  </a>
                )}
                点星星五次看流星雨，长按树身三秒看极光。快速横扫树身卷起旋风，双击天空进入银河，长按天空许愿。用星光手写画出闭合爱心解锁粉色主题，拆完五份礼物收到一封信。12
                月 25 日有特别祝福。
              </div>
            )}
            {menu === "赠送贺卡" && (
              <>
                <div className="guide">
                  包含当前主题、名字、日期、祝福、情书和 {photos.length}{" "}
                  张照片，不含音乐和摄像头画面。点生成后将加密内容保存至本站 7
                  天，拿到完整链接的人都能打开。
                </div>
                {["localhost", "127.0.0.1"].includes(location.hostname) && (
                  <small>
                    当前是本机地址，仅适合本机预览。部署到公网后再生成对外链接。
                  </small>
                )}
                {link ? (
                  <>
                    <textarea
                      readOnly
                      value={link}
                      onFocus={(e) => e.target.select()}
                    />
                    <button
                      className="gold"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(link);
                          toast("已复制贺卡链接");
                        } catch {
                          toast("请长按上方链接复制");
                        }
                      }}
                    >
                      复制链接
                    </button>
                  </>
                ) : (
                  <button
                    disabled={pending}
                    className="gold"
                    onClick={async () => {
                      wait(true);
                      try {
                        url(await share(card, photos));
                      } catch (e) {
                        toast((e as Error).message);
                      } finally {
                        wait(false);
                      }
                    }}
                  >
                    {pending ? "正在封装…" : "生成加密链接"}
                  </button>
                )}
              </>
            )}
            {menu === "记录奇迹" && (
              <>
                <div className="pair">
                  {[9 / 16, 3 / 4].map((r, i) => (
                    <button
                      key={i}
                      aria-pressed={r === ratio}
                      onClick={() => crop(r)}
                    >
                      <div className="frame" style={{ aspectRatio: r }} />
                      {i ? "3:4" : "9:16"}
                    </button>
                  ))}
                </div>
                <div className="pair">
                  {[15, 30].map((n) => (
                    <button
                      key={n}
                      aria-pressed={n === duration}
                      onClick={() => lengthOf(n)}
                    >
                      {n} 秒
                    </button>
                  ))}
                </div>
                <small>
                  自动合成照片与音乐。录制期间请保持页面在前台，摄像头画面不会入镜。
                </small>
                <button className="gold" onClick={() => capture(duration)}>
                  <Film />
                  开始录制
                </button>
                <button onClick={() => capture(0)}>
                  <Camera />
                  生成高清壁纸
                </button>
              </>
            )}
            {menu === "作品预览" && result && (
              <>
                {result.name.endsWith("png") ? (
                  <img src={result.url} />
                ) : (
                  <video src={result.url} controls playsInline />
                )}
                <button className="gold" onClick={() => save(result)}>
                  <Download />
                  保存到本地 · {result.name.split(".").pop()?.toUpperCase()}
                </button>
              </>
            )}
          </div>
        </section>
      )}
    </>
  );
}
