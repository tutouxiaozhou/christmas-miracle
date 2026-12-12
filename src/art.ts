import * as T from "three";
import { R, tau } from "./points";
import { config as C } from "./config";
export function star() {
  let p: number[] = [];
  for (let i = 0; i < 10; i++) {
    function pt(k: number) {
      let a = (k * tau) / 10,
        r = k % 2 ? 0.19 : 0.44;
      return [Math.sin(a) * r, Math.cos(a) * r, 0];
    }
    p.push(
      0,
      0,
      0.17,
      ...pt(i),
      ...pt(i + 1),
      0,
      0,
      -0.17,
      ...pt(i + 1),
      ...pt(i),
    );
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  geo.computeVertexNormals();
  return new T.Mesh(
    geo,
    new T.MeshStandardMaterial({
      color: C.colors.gold,
      emissive: "#ff9614",
      emissiveIntensity: 0.72,
      metalness: 0.44,
      roughness: 0.28,
      side: T.DoubleSide,
    }),
  );
}
export function shine() {
  let c = document.createElement("canvas");
  c.width = c.height = 256;
  let ctx = c.getContext("2d")!;
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.translate(128, 128);
    ctx.scale(i === 1 ? 0.024 : 1, i === 2 ? 0.024 : 1);
    let g = ctx.createRadialGradient(0, 0, 0, 0, 0, 128);
    g.addColorStop(0, "white");
    g.addColorStop(0.2, "#ffbe5860");
    g.addColorStop(0.55, "#ffbe5814");
    g.addColorStop(1, "#ff921000");
    ctx.fillStyle = g;
    ctx.fillRect(-128, -128, 256, 256);
    ctx.restore();
  }
  const map = new T.CanvasTexture(c);
  return new T.Sprite(
    new T.SpriteMaterial({
      map,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
}
export function gift(i: number) {
  let base = new T.Group(),
    lid = new T.Group();
  const red = new T.MeshStandardMaterial({
    color: [C.colors.red, "#ceb180", "#0b463b", "#790e20", "#922231"][i],
    roughness: 0.31,
    metalness: 0.28,
  });
  const gold = new T.MeshStandardMaterial({
    color: i === 1 ? C.colors.red : "#e3ad62",
    roughness: 0.24,
    metalness: 0.48,
  });
  function box(
    g: T.Group,
    w: number,
    h: number,
    d: number,
    y: number,
    m = red,
  ) {
    let b = new T.Mesh(new T.BoxGeometry(w, h, d), m);
    b.position.y = y;
    g.add(b);
  }
  box(base, 1, 0.72, 1, 0.36);
  box(base, 0.16, 0.73, 1.01, 0.36, gold);
  box(base, 1.01, 0.73, 0.16, 0.36, gold);
  box(lid, 1.07, 0.2, 1.07, 0);
  box(lid, 0.17, 0.21, 1.08, 0, gold);
  box(lid, 1.08, 0.21, 0.17, 0, gold);
  for (let j = 0; j < 6; j++) {
    let b = new T.Mesh(new T.TorusGeometry(0.16, 0.037, 6, 24), gold);
    let a = (j * tau) / 6;
    b.scale.set(1, 0.56, 1);
    b.rotation.order = "YXZ";
    b.rotation.y = -a;
    b.rotation.z = 0.44;
    b.position.set(0.18 * Math.cos(a), 0.21, 0.18 * Math.sin(a));
    lid.add(b);
  }
  lid.position.y = 0.78;
  base.add(lid);
  let [x, z, s] = [
    [-2.31, 0.65, 0.84],
    [-1.62, 1.34, 0.57],
    [0.96, 1.53, 0.58],
    [1.81, 1.08, 0.91],
    [2.56, 0.48, 0.51],
  ][i];
  base.position.set(x, -3.58, z);
  base.scale.setScalar(s);
  base.rotation.y = i * 1.7 + 0.36;
  return { base, lid };
}
export function snow() {
  return new T.Mesh(
    new T.PlaneGeometry(80, 26),
    new T.ShaderMaterial({
      vertexShader:
        "varying vec2 p; void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec2 p;
void main(){
float r=length(p);
float n=fract(sin(dot(floor(p*70.),vec2(12.9898,78.233)))*43758.545);
float f=.55+.15*sin(p.x*.93+p.y*2.+sin(p.x*2.1))+.17*n;
vec3 col=vec3(.107,.162,.27)*f+vec3(.62,.345,.135)*exp(-pow(abs(r-2.55),2.)*.69)*.59;
col*=.23+.77*smoothstep(1.3,3.1,r);
col*=1.-.84*exp(-pow(abs(abs(p.x)-2.),2.)*2.-pow(abs(p.y+1.),2.)*8.);
gl_FragColor=vec4(col+step(.997,n)*.33,1.-smoothstep(1.,3.4,p.y));
}`,
      transparent: true,
      depthWrite: false,
    }),
  );
}
export function burst() {
  const p = new Float32Array(1300 * 3),
    v = Array.from({ length: 1300 }, () =>
      new T.Vector3().randomDirection().multiplyScalar(R() * 5),
    );
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(p, 3));
  let obj = new T.Points(
    geo,
    new T.PointsMaterial({
      color: "#ffb336",
      transparent: true,
      blending: T.AdditiveBlending,
      size: 0.045,
      depthWrite: false,
    }),
  );
  obj.frustumCulled = false;
  return {
    obj,
    step(t: number) {
      obj.visible = t < 2;
      if (!obj.visible) return;
      obj.material.opacity = (1 - t * 0.5) ** 2;
      v.forEach((d, i) => {
        let s = 1 - Math.exp(-t * 2);
        p[i * 3] = d.x * s;
        p[i * 3 + 1] = d.y * s - t * t * 0.85 + 2.89;
        p[i * 3 + 2] = d.z * s;
      });
      geo.attributes.position.needsUpdate = true;
    },
  };
}
// A dark, tapered core under each spray of lights gives the far side real occlusion.
export function branches() {
  const geo = new T.BufferGeometry(),
    pos: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  for (let layer = 0; layer < 10; layer++) {
    const base = pos.length / 3;
    for (let i = 0; i <= 152; i++) {
      let a = (i / 152) * tau,
        tip = 0.79 + 0.1 * Math.cos(19 * a + layer * 31) + R() * 0.07;
      for (let j = 0; j <= 10; j++) {
        let u = j / 10,
          v = layer / 10,
          r = (1 - v) * 2.62 * tip * (1 - u * 0.84);
        pos.push(
          Math.sin(a) * r,
          -2.94 +
            5.48 * v +
            (0.9 + 0.53 * (1 - v)) * u ** 1.8 * (1 - v ** 4) +
            0.16 * Math.cos(19 * a + layer * 31) * (1 - u) +
            R() * 0.062,
          r * Math.cos(a),
        );
        let l = (0.14 + R() * 0.66) * (1 - u * 0.72);
        colors.push(0.005 * l, 0.066 * l, 0.045 * l);
        let k = base + i * 11 + j;
        if (i && j) indices.push(k, k - 1, k - 11, k - 1, k - 12, k - 11);
      }
    }
  }
  geo.setIndex(indices);
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  return new T.Mesh(
    geo,
    new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
  );
}
