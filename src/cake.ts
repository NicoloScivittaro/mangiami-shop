import * as T from "three";
import { colors, type CakeRequest } from "./model";
type Piece = { group: T.Group; y: number; order: number };
function spongeTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const x = c.getContext("2d")!;
  x.fillStyle = "#deaa66";
  x.fillRect(0, 0, 256, 128);
  let seed = 29;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 3200; i++) {
    const r = random() * 1.7 + 0.2;
    x.fillStyle = random() > 0.4 ? "#bc824748" : "#ffdfa750";
    x.beginPath();
    x.ellipse(random() * 256, random() * 128, r, r * 0.65, 0, 0, Math.PI * 2);
    x.fill();
  }
  const texture = new T.CanvasTexture(c);
  texture.colorSpace = T.SRGBColorSpace;
  texture.wrapS = T.RepeatWrapping;
  texture.repeat.set(3, 1);
  return texture;
}
function makeCake() {
  const root = new T.Group(),
    pieces: Piece[] = [],
    sponge = new T.MeshStandardMaterial({
      color: 0xe5b778,
      map: spongeTexture(),
      roughness: 0.88,
    }),
    cream = new T.MeshStandardMaterial({ color: 0xdb8fa6, roughness: 0.73 }),
    icing = new T.MeshStandardMaterial({ color: 0xf1dfbf, roughness: 0.57 }),
    chocolate = new T.MeshStandardMaterial({
      color: 0x412018,
      roughness: 0.24,
    }),
    cherry = new T.MeshStandardMaterial({ color: 0x9b1835, roughness: 0.25 }),
    stem = new T.MeshStandardMaterial({ color: 0x655332, roughness: 0.7 });
  const mesh = (
    g: T.BufferGeometry,
    m: T.Material,
    parent: T.Object3D,
    x = 0,
    y = 0,
    z = 0,
  ) => {
    const o = new T.Mesh(g, m);
    o.position.set(x, y, z);
    o.castShadow = true;
    o.receiveShadow = true;
    parent.add(o);
    return o;
  };
  const add = (y: number, order: number) => {
    const group = new T.Group();
    group.position.y = y;
    root.add(group);
    pieces.push({ group, y, order });
    return group;
  };
  const plate = add(-0.1, 0);
  mesh(
    new T.CylinderGeometry(1.35, 1.3, 0.07, 96),
    new T.MeshStandardMaterial({ color: 0xf5ead7, roughness: 0.4 }),
    plate,
  );
  mesh(
    new T.CylinderGeometry(0.18, 0.45, 0.4, 64),
    new T.MeshStandardMaterial({ color: 0xf5ead7, roughness: 0.45 }),
    plate,
    0,
    -0.23,
  );
  mesh(
    new T.CylinderGeometry(0.65, 0.7, 0.05, 64),
    new T.MeshStandardMaterial({ color: 0xf5ead7, roughness: 0.45 }),
    plate,
    0,
    -0.45,
  );
  for (let i = 0; i < 3; i++) {
    const group = add(0.1 + i * 0.38, 1 + i * 2);
    mesh(new T.CylinderGeometry(1, 1, 0.25, 96), sponge, group);
    if (i < 2) {
      const filling = add(0.29 + i * 0.38, 2 + i * 2);
      mesh(new T.CylinderGeometry(1.025, 1.025, 0.15, 96), cream, filling);
      for (let j = 0; j < 48; j++) {
        const a = (j / 48) * Math.PI * 2;
        const dollop = mesh(
          new T.SphereGeometry(0.075, 12, 8),
          cream,
          filling,
          Math.cos(a) * 0.97,
          0,
          Math.sin(a) * 0.97,
        );
        dollop.scale.y = 0.9;
      }
    }
  }
  const coat = add(0.48, 6);
  mesh(new T.CylinderGeometry(1.045, 1.045, 0.97, 96, 1, true), icing, coat);
  mesh(new T.CylinderGeometry(1.045, 1.045, 0.045, 96), icing, coat, 0, 0.5);
  const top = add(1.05, 7),
    fruit = new T.Group(),
    ribbons = new T.Group(),
    flowers = new T.Group();
  top.add(fruit, ribbons, flowers);
  // Continuous piped spirals, rather than stacked rings, give the cream a handmade finish.
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    const spiral = new T.CatmullRomCurve3(Array.from({length:65},(_,j)=>{
      const t=j/64,angle=t*Math.PI*5;
      return new T.Vector3(Math.cos(a)*.94+Math.cos(angle)*.085*(1-t),t*.15,Math.sin(a)*.94+Math.sin(angle)*.085*(1-t));
    }));
    mesh(new T.TubeGeometry(spiral,64,.026,8,false),cream,top);
    const base = mesh(
      new T.SphereGeometry(0.066, 10, 7),
      cream,
      coat,
      Math.cos(a) * 1.03,
      -0.47,
      Math.sin(a) * 1.03,
    );
    base.scale.y = 0.7;
  }
  for(let i=0;i<10;i++){
    const start=i/10*Math.PI*2;
    const drape=new T.CatmullRomCurve3(Array.from({length:33},(_,j)=>{
      const t=j/32,a=start+t*Math.PI*2/10;
      return new T.Vector3(Math.cos(a)*1.055,.3-Math.sin(t*Math.PI)*.22,Math.sin(a)*1.055);
    }));
    mesh(new T.TubeGeometry(drape,32,.018,7,false),cream,coat);
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.1,
      cx = Math.cos(a) * 0.62,
      cz = Math.sin(a) * 0.62;
    const f = mesh(
      new T.SphereGeometry(0.13, 20, 14),
      cherry,
      fruit,
      cx,
      0.13,
      cz,
    );
    f.scale.y = 0.95;
    const path = new T.CatmullRomCurve3([
      new T.Vector3(cx, 0.21, cz),
      new T.Vector3(cx + 0.04, 0.39, cz),
      new T.Vector3(cx + 0.17, 0.5, cz + 0.03),
    ]);
    mesh(new T.TubeGeometry(path, 16, 0.009, 5, false), stem, fruit);
  }
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const pts = Array.from({ length: 49 }, (_, j) => {
      const t = (j / 48) * Math.PI * 2;
      return new T.Vector3(
        Math.cos(a) * 0.3 + Math.cos(t) * 0.25,
        0.25 + Math.sin(t) * 0.3,
        Math.sin(a) * 0.3 + Math.sin(t) * 0.1,
      );
    });
    const curve = new T.CatmullRomCurve3(pts);
    const geo = new T.TubeGeometry(curve, 64, 0.035, 4, false);
    const ribbon = mesh(geo, chocolate, ribbons);
    ribbon.rotation.y = a;
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2,
      cx = Math.cos(a) * 0.58,
      cz = Math.sin(a) * 0.58;
    for (let j = 0; j < 5; j++) {
      const b = (j / 5) * Math.PI * 2;
      const petal = mesh(
        new T.SphereGeometry(0.065, 12, 8),
        icing,
        flowers,
        cx + Math.cos(b) * 0.075,
        0.07,
        cz + Math.sin(b) * 0.075,
      );
      petal.scale.set(1, 0.35, 1.35);
    }
    mesh(new T.SphereGeometry(0.035, 10, 8), chocolate, flowers, cx, 0.1, cz);
  }
  return { root, pieces, coat, fruit, ribbons, flowers, sponge, cream, icing };
}
export type CakeViewer = {
  progress: (p: number) => void;
  configure: (c: CakeRequest) => void;
  dispose: () => void;
};
export function createCake(host: HTMLElement, story = false): CakeViewer {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) {
    host.innerHTML =
      '<img src="/assets/hero.webp" alt="Torta illustrativa a strati"/>';
    host.dataset.renderer = "image-fallback";
    return { progress: () => {}, configure: () => {}, dispose: () => {} };
  }
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setClearColor(0xf7f0e6, 0);
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, innerWidth < 600 ? 1.25 : 1.7),
  );
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  host.append(renderer.domElement);
  host.dataset.renderer = "webgl";
  canvas.setAttribute("role", "img");
  canvas.setAttribute(
    "aria-label",
    story
      ? "Torta tridimensionale che si compone strato dopo strato"
      : "Anteprima tridimensionale illustrativa della torta",
  );
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(32, 1, 0.1, 30),
    cake = makeCake();
  scene.add(cake.root);
  cake.root.rotation.y = -0.28;
  scene.add(new T.HemisphereLight(0xffffff, 0xb9947b, 3));
  const light = new T.DirectionalLight(0xfff7e9, 4);
  light.position.set(-3, 6, 4);
  scene.add(light);
  const fill = new T.DirectionalLight(0xffffff, 1.1);
  fill.position.set(3, 2, -3);
  scene.add(fill);
  let p = story ? 0 : 1,
    scale = 1;
  const smooth = (v: number) => {
    const t = Math.max(0, Math.min(1, v));
    return t * t * (3 - 2 * t);
  };
  function draw() {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const explode = story && !reduce ? 1 - smooth((p - 0.08) / 0.8) : 0;
    cake.pieces.forEach(({ group, y, order }) => {
      group.position.y = y + order * 0.21 * explode;
    });
    cake.coat.visible = !story || p > 0.72 || reduce;
    const opacity = story && !reduce ? smooth((p - 0.72) / 0.2) : 1;
    cake.icing.transparent = opacity < 1;
    cake.icing.opacity = opacity;
    cake.coat.scale.set(1, Math.max(0.01, opacity), 1);
    cake.root.scale.setScalar(scale);
    camera.position.set(
      story ? 1.8 : 3.1,
      story ? 2 + explode * 0.4 : 3.1,
      (story ? 6.2 : 4.9) * Math.max(1, 0.9 / camera.aspect),
    );
    camera.lookAt(0, 0.48 + explode * 0.9, 0);
    renderer.render(scene, camera);
    host.dataset.progress = p.toFixed(3);
  }
  function resize() {
    const r = host.getBoundingClientRect();
    renderer.setSize(Math.max(1, r.width), Math.max(1, r.height), false);
    camera.aspect = r.width / Math.max(1, r.height);
    camera.updateProjectionMatrix();
    draw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  return {
    progress(v) {
      p = v;
      draw();
    },
    configure(c) {
      cake.icing.color.set(colors[c.color] || colors.Avorio);
      cake.cream.color.set(
        c.filling === "Cioccolato"
          ? "#704332"
          : c.filling === "Pistacchio"
            ? "#a5b87a"
            : c.filling === "Lampone"
              ? "#dc94a4"
              : "#f0d9ab",
      );
      cake.sponge.color.set(
        c.base === "Cacao"
          ? "#78503b"
          : c.base === "Mandorla"
            ? "#deb77d"
            : "#e5b778",
      );
      cake.fruit.visible = c.decoration === "Ciliegie";
      cake.ribbons.visible = c.decoration === "Fiocchi di cioccolato";
      cake.flowers.visible = c.decoration === "Fiori di zucchero";
      scale =
        c.portions === "6–8 persone"
          ? 0.84
          : c.portions === "16–20 persone"
            ? 1.1
            : 1;
      draw();
    },
    dispose() {
      observer.disconnect();
      renderer.dispose();
      cake.root.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          const materials = Array.isArray(o.material)
            ? o.material
            : [o.material];
          materials.forEach((m) => m.dispose());
        }
      });
      cake.sponge.map?.dispose();
    },
  };
}
