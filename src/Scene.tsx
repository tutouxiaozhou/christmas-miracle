import { useMemo, useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { AdaptiveEvents } from "@react-three/drei";
import * as T from "three";
import { points, tau, R } from "./points";
import { branches, star, shine, gift, snow, burst } from "./art";
import { sky } from "./sky";
import { fx as magic, drawFX } from "./effects";
import { themes } from "./card";
import { config as C } from "./config";
export const state = {
  spread: 0,
  love: 0,
  start: 0,
  angle: 0,
  speed: 0,
  zoom: 1,
  x: 5,
  y: 5,
  drag: false,
  fire: -10,
  time: 0,
  open: -1,
  freeze: false,
};
function build() {
  let group = new T.Group(),
    tree = points(),
    top = star(),
    halo = shine(),
    ground = snow(),
    fx = burst();
  let gifts = Array.from({ length: 5 }, (_, i) => gift(i));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -3.6;
  ground.renderOrder = -2;
  top.position.y = 2.86;
  halo.position.set(0, 2.86, 0.21);
  const balls = new T.InstancedMesh(
    new T.SphereGeometry(1, 20, 14),
    new T.MeshStandardMaterial({ metalness: 0.53, roughness: 0.19 }),
    108,
  );
  const items = Array.from({ length: 108 }, (_, i) => {
    let v = 1 - Math.sqrt((i + 0.8) / 109) * 0.98,
      a = i * 2.4,
      r = (1 - v) * 2.54 + 0.06;
    balls.setColorAt(
      i,
      new T.Color(["#ed1423", "#ffbc3b", "#e3ecff", "#da0910"][i % 4]),
    );
    return {
      a,
      r,
      y: v * 5.38 - 2.87,
      size: 0.048 + R() * 0.085,
      space: new T.Vector3().randomDirection().multiplyScalar(3 + R() * 3),
    };
  });
  const core = branches();
  group.add(
    core,
    tree,
    top,
    halo,
    balls,
    ground,
    fx.obj,
    ...gifts.map((g) => g.base),
  );
  const canvas = document.createElement("canvas"),
    bg = new T.CanvasTexture(canvas);
  bg.colorSpace = T.SRGBColorSpace;
  return { core, group, tree, top, halo, balls, items, gifts, fx, bg, canvas };
}
const S = state;
export function Scene({
  fire,
  open,
  ready,
}: {
  fire: () => void;
  open: (i: number) => void;
  ready: () => void;
}) {
  const obj = useMemo(build, []),
    { group, tree, top, halo, balls, items, gifts, fx, bg, canvas } = obj;
  const { scene, camera, size, gl, setDpr } = useThree();
  const theme = useRef(-1);
  const stats = useRef({ n: 0, last: 0, zoom: 1, first: true });
  useEffect(() => {
    bg.dispose();
    theme.current = -1;
    scene.background = bg;
  }, [size.width, size.height]);
  useEffect(() => {
    const ray = new T.Raycaster();
    function hit(e: MouseEvent) {
      if (
        magic.blocked ||
        magic.writing ||
        magic.film ||
        magic.tunnel >= 0 ||
        S.start < 1 ||
        S.drag ||
        S.freeze ||
        S.open >= 0
      )
        return;
      ray.setFromCamera(
        new T.Vector2(
          (e.clientX / innerWidth) * 2 - 1,
          1 - (e.clientY / innerHeight) * 2,
        ),
        camera,
      );
      if (top.visible && ray.ray.distanceToPoint(top.position) < 0.51) {
        fire();
        return;
      }
      gifts.some(({ base }, i) => {
        if (ray.intersectObject(base, true).length) {
          open(i);
          return true;
        }
      });
    }
    gl.domElement.addEventListener("click", hit);
    return () => {
      gl.domElement.removeEventListener("click", hit);
      bg.dispose();
      halo.material.map?.dispose();
      group.traverse((o) => {
        if (
          o instanceof T.Mesh ||
          o instanceof T.Points ||
          o instanceof T.Sprite
        ) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      balls.dispose();
    };
  }, [fire, open]);

  useFrame(({ gl }) => {
    const overlay = document.querySelector<HTMLCanvasElement>("#effects");
    if (overlay) drawFX(overlay);
    magic.frame?.(gl.domElement);
  }, 2);
  const dummy = useMemo(() => new T.Object3D(), []);
  useFrame((_, dt) => {
    const st = stats.current;
    halo.material.opacity = 0.69;
    if (st.first) {
      st.first = false;
      ready();
    }
    dt = Math.min(dt, 0.08);
    const t = (S.time += dt),
      aspect = size.width / size.height,
      mobile = aspect < 0.8,
      k = 1 - Math.exp(-dt * 6);
    if (++st.n === 90) {
      let fps = 90000 / (performance.now() - st.last);
      if (st.last && fps < (mobile ? 29 : 46) && gl.getPixelRatio() > 0.72) {
        setDpr(Math.max(0.72, gl.getPixelRatio() * 0.82));
        tree.geometry.setDrawRange(
          0,
          6800 +
            Math.max(
              20000,
              Math.round((tree.geometry.drawRange.count - 6800) * 0.8),
            ),
        );
      }
      st.n = 0;
      st.last = performance.now();
    }
    if (!isFinite(tree.geometry.drawRange.count))
      tree.geometry.setDrawRange(
        0,
        6800 + Math.min(C.particles, mobile ? C.mobile : C.particles),
      );
    if (!S.drag && !S.freeze) S.angle += dt * (0.049 + S.speed);
    st.zoom += (S.zoom - st.zoom) * k;
    camera.position.z = (14 * Math.max(1.063, 0.678 / aspect)) / st.zoom;
    camera.position.x += ((S.x > 2 ? 0 : S.x * 0.38) - camera.position.x) * k;
    camera.position.y +=
      (1.65 + (S.y > 2 ? 0 : S.y * 0.26) - camera.position.y) * k;
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    const u = tree.material.uniforms;
    for (let key of ["love", "spread", "start"] as const) u[key].value = S[key];
    u.ratio.value = gl.getPixelRatio() * Math.max(0.79, size.height / 930);
    u.turn.value = S.angle;
    u.lit.value = magic.wishLight;
    u.swirl.value = magic.swirl;
    u.storm.value = magic.storm;
    u.palette.value = magic.theme;
    if (theme.current !== magic.theme) {
      theme.current = magic.theme;
      const pal = themes[theme.current];
      for (let i = 0; i < items.length; i++)
        balls.setColorAt(i, new T.Color(pal[2 + (i % 3)]));
      balls.instanceColor!.needsUpdate = true;
      top.material.color.set(pal[1]);
      top.material.emissive.set(theme.current ? pal[2] : "#ff9614");
      halo.material.color.set(pal[1]);
      obj.core.material.color.set(
        ["#ffffff", "#ff9dae", "#9dcaff", "#b085ff", "#ffdfb5", "#ffffff"][
          theme.current
        ],
      );
      const ctx = canvas.getContext("2d")!;
      sky(canvas);
      if (theme.current) {
        ctx.fillStyle = [
          "",
          "#83284c49",
          "#1768a64d",
          "#592a995a",
          "#7a181b45",
          "#adcce024",
        ][theme.current];
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      bg.needsUpdate = true;
    }
    u.time.value = t;
    let m = u.mouse.value,
      dx = S.x * 5.1 * aspect - m.x,
      dy = S.y * 5.1 - m.y;
    u.wind.value.set(dx, dy).clampLength(0, 0.56);
    m.x += dx * k;
    m.y += dy * k;
    let show =
      Math.min(1, Math.max(0, (S.start - 0.81) * 7)) *
      (1 - S.love) *
      (1 - S.spread);
    if (S.start > 0.948 && S.start < 1 && S.fire < 0) S.fire = t;
    const c = obj.core;
    c.rotation.y = S.angle;
    c.position.y = 0.035 * Math.sin(t * 1.2);
    c.scale.setScalar(
      T.MathUtils.smoothstep(S.start, 0.48, 0.83) *
        Math.pow(Math.max(0, 1 - S.spread - S.love), 3),
    );
    c.visible = c.scale.x > 0.01;
    top.visible = halo.visible = show > 0.02;
    top.scale.setScalar(show * magic.wishLight);
    top.rotation.y = 0.49 * Math.sin(t);
    halo.scale.setScalar(
      (2.85 + 0.18 * Math.sin(2 * t) + Math.max(0, 1 - (t - S.fire)) * 5) *
        show,
    );
    fx.step(t - S.fire);
    items.forEach(({ a, r, y, size, space }, i) => {
      dummy.position
        .set(Math.sin(a) * r, y + 0.035 * Math.sin(t * 1.2), Math.cos(a) * r)
        .lerp(space, S.spread)
        .applyAxisAngle(T.Object3D.DEFAULT_UP, S.angle);
      dummy.scale.setScalar(
        size * (1 - S.love) * T.MathUtils.smoothstep(S.start, 0.5, 0.88),
      );
      dummy.updateMatrix();
      balls.setMatrixAt(i, dummy.matrix);
    });
    balls.instanceMatrix.needsUpdate = true;
    gifts.forEach(({ lid, base }, i) => {
      base.visible = S.start > 0.56;
      lid.position.y += ((S.open === i ? 1.75 : 0.78) - lid.position.y) * k;
      lid.rotation.z += ((S.open === i ? 0.48 : 0) - lid.rotation.z) * k;
    });
    let photos = document.querySelectorAll<HTMLElement>(".memory");
    photos.forEach((el, i) => {
      let n = photos.length,
        v = 0.67 - (0.55 * (i % 5)) / 4,
        a =
          S.angle +
          [-0.84, 0.87, -0.89, 0.62, 2.93][i % 5] +
          Math.floor(i / 5) * 2.62;
      if (n > 5) {
        v =
          0.71 -
          (0.62 * (i % Math.ceil(n / 3))) / Math.max(1, Math.ceil(n / 3) - 1);
        a = S.angle + i * 2.4 - 0.45;
      }
      let r = (1 - v) * 2.64 + 0.36,
        b = (tau * i) / n + S.angle;
      let vec = new T.Vector3(
        r * Math.sin(a),
        5.5 * v - 3.02,
        r * Math.cos(a),
      ).lerp(
        new T.Vector3(
          Math.cos(b) * Math.min(5, aspect * 4.1 + 0.42),
          Math.sin(b) * 2.53 + 0.14 * Math.sin(t + i),
          1.9 * Math.sin(b * 3),
        ),
        S.spread,
      );
      if (magic.tunnel >= 0) {
        const phase = magic.tunnel / 3;
        const q = ((((i - phase + n + 0.5) % n) + n) % n) - 0.5;
        const theta = q * 2.32 + phase * 0.71;
        const z = Math.min(1, Math.abs(q) * 2.34);
        const scale =
          0.8 +
          Math.max(0, 1 - z) *
            Math.min(4.1, (innerWidth / el.offsetWidth) * 0.66);
        el.style.cssText =
          "opacity:" +
          Math.min(1, Math.max(0, (q + 0.5) * 5), Math.max(0.2, 1 - q * 0.18)) +
          ";pointer-events:none;transform:translate(-50%,-50%) translate(" +
          Math.sin(theta) *
            z *
            Math.min(size.width * 0.31, size.height * 0.215) +
          "px," +
          Math.cos(theta) * z * size.height * 0.29 +
          "px) rotate(" +
          Math.sin(theta) * z * 19 +
          "deg) scale(" +
          scale +
          ");z-index:" +
          Math.round(100 - q * 3);
        return;
      }
      let scale = 14 / vec.distanceTo(camera.position);
      vec.project(camera);
      let visible =
        (1 - S.love) *
        Math.max(S.spread, T.MathUtils.smoothstep(Math.cos(a), -0.05, 0.32)) *
        T.MathUtils.smoothstep(S.start, 0.76, 1);
      el.style.cssText =
        "opacity:" +
        visible +
        ";pointer-events:" +
        (visible > 0.48 ? "auto" : "none") +
        ";transform:translate(-50%,-50%) translate(" +
        (vec.x * size.width) / 2 +
        "px," +
        (-vec.y * size.height) / 2 +
        "px) rotate(" +
        ((i % 2 ? 10 : -10) + 2 * Math.sin(i + t)) +
        "deg) scale(" +
        scale +
        ");z-index:" +
        Math.round(50 - vec.z * 40);
    });
  });
  return (
    <>
      <primitive object={group} />
      <hemisphereLight intensity={1.2} color="#e1eeff" groundColor="#bb8899" />
      <directionalLight position={[4, 7, 4]} intensity={2.1} color="#fff2ce" />
      <pointLight position={[-2, 0, 4]} intensity={24} color="#ffdfaa" />
      <pointLight position={[0, -2, 1]} intensity={16} color="#ffc668" />
      <AdaptiveEvents />
      <EffectComposer multisampling={0}>
        <Bloom
          mipmapBlur
          intensity={0.89}
          luminanceThreshold={0.58}
          radius={0.74}
        />
        <Vignette darkness={0.63} offset={0.29} />
      </EffectComposer>
    </>
  );
}
