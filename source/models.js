import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
const geom = new Map(),
  mats = new Map();
export const shades = [
  "#ffb51b",
  "#3eacff",
  "#32cd92",
  "#ff574d",
  "#a682ff",
  "#ff80b0",
];
const ink = 0x213751,
  steel = 0x536d88,
  white = 0xf2fbff,
  rubber = 0x1b2d45,
  hot = 0xff5042,
  aqua = 0x32eee1;
function geo(key, fn) {
  if (!geom.has(key)) geom.set(key, fn());
  return geom.get(key);
}
function mat(c) {
  if (c?.isMaterial) return c;
  if (!mats.has(c))
    mats.set(
      c,
      new T.MeshPhongMaterial({ color: c, specular: 0x343f4e, shininess: 34 }),
    );
  return mats.get(c);
}
function light(c) {
  if (!mats.has("l" + c))
    mats.set("l" + c, new T.MeshBasicMaterial({ color: c }));
  return mats.get("l" + c);
}
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
function put(g, geometry, c, x, y, z) {
  let m = new T.Mesh(geometry, mat(c));
  g.add(m);
  m.position.set(x, y, z);
  return m;
}
export function box(g, c, x, y, z, w, h, d, r = 0.08) {
  return put(
    g,
    geo("b" + [w, h, d, r], () =>
      r
        ? new RoundedBoxGeometry(w, h, d, r > 0.2 ? 4 : 2, r)
        : new T.BoxGeometry(w, h, d),
    ),
    c,
    x,
    y,
    z,
  );
}
export function ball(g, c, x, y, z, w, h = w, d = w) {
  const m = put(
    g,
    geo("ball", () => new T.SphereGeometry(1, 24, 16)),
    c,
    x,
    y,
    z,
  );
  m.scale.set(w, h, d);
  return m;
}
export function cyl(g, c, x, y, z, r, h, axis = "y", r2 = r, n = 36) {
  let m = put(
    g,
    geo("c" + [r, r2, h, n], () => new T.CylinderGeometry(r, r2, h, n)),
    c,
    x,
    y,
    z,
  );
  if (axis === "z") m.rotation.x = Math.PI / 2;
  if (axis === "x") m.rotation.z = -Math.PI / 2;
  return m;
}
function rod(g, c, pts, r) {
  return put(
    g,
    geo(
      "r" + [...pts, r],
      () =>
        new T.TubeGeometry(
          new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))),
          18,
          r,
          8,
          false,
        ),
    ),
    c,
    0,
    0,
    0,
  );
}
function flat(g, c, x, y, z, w, h, r, d = 0.03) {
  let m = put(
    g,
    geo("f" + [w, h, r, d], () => {
      let a = w / 2 - r,
        b = h / 2 - r,
        s = new T.Shape();
      s.absarc(a, b, r, 0, Math.PI / 2);
      s.absarc(-a, b, r, Math.PI / 2, Math.PI);
      s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5);
      s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2);
      return new T.ExtrudeGeometry(s, {
        depth: d,
        bevelEnabled: false,
        curveSegments: 8,
      });
    }),
    c,
    x,
    y,
    z,
  );
  return m;
}
export function star(g, x, y, z, size = 1, c = 0xffb600) {
  const m = put(
    g,
    geo("star", () => {
      let s = new T.Shape();
      for (let i = 0; i < 10; i++) {
        let a = (i * Math.PI) / 5,
          r = i % 2 ? 0.52 : 1;
        s[i ? "lineTo" : "moveTo"](Math.sin(a) * r, Math.cos(a) * r);
      }
      s.closePath();
      return new T.ExtrudeGeometry(s, {
        depth: 0.28,
        bevelSize: 0.095,
        bevelThickness: 0.1,
        bevelSegments: 4,
      });
    }),
    c,
    x,
    y,
    z,
  );
  m.scale.setScalar(size);
  return m;
}
function bolt(g, c, x, y, z, size) {
  let m = put(
    g,
    geo("bolt", () => {
      let path = new T.Shape();
      path.moveTo(0.08, 0.98);
      for (let p of [
        [-0.75, -0.1],
        [-0.16, -0.1],
        [-0.36, -0.97],
        [0.79, 0.22],
        [0.15, 0.22],
        [0.57, 0.98],
      ])
        path.lineTo(...p);
      path.closePath();
      return new T.ExtrudeGeometry(path, {
        depth: 0.06,
        bevelSize: 0.035,
        bevelThickness: 0.035,
        bevelSegments: 2,
      });
    }),
    c,
    x,
    y,
    z,
  );
  m.scale.setScalar(size);
}
export function lights(scene) {
  scene.add(new T.HemisphereLight(0xfffcff, 0xd3e3ff, 1.85));
  for (let [x, y, z, col, v] of [
    [-5, 8, 5, 0xfff1d6, 2.05],
    [6, 3, -5, 0xdcf8ff, 2.4],
    [3, 1, 5, 0xb2dfff, 0.42],
  ]) {
    let l = new T.DirectionalLight(col, v);
    l.position.set(x, y, z);
    scene.add(l);
  }
}
function shadowMap() {
  let cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  let ctx = cv.getContext("2d"),
    gr = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "white");
  gr.addColorStop(0.55, "#ffffffa0");
  gr.addColorStop(1, "#fff0");
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(cv);
}
export function shadow(parent, x, y, z, w, d, opacity = 0.32) {
  if (!mats.has("shadow" + opacity))
    mats.set(
      "shadow" + opacity,
      new T.MeshBasicMaterial({
        map: geo("shadow", shadowMap),
        depthWrite: false,
        transparent: true,
        color: 0x1b3454,
        opacity,
      }),
    );
  let m = put(
    parent,
    geo("plane", () => new T.PlaneGeometry(1, 1)),
    mats.get("shadow" + opacity),
    x,
    y,
    z,
  );
  m.rotation.x = -Math.PI / 2;
  m.scale.set(w, d, 1);
  return m;
}
export function platform(g) {
  shadow(g, 0, -0.58, 0, 7.6, 6.9, 0.36);
  cyl(g, ink, 0, -0.426, 0, 2.85, 0.22, "y", 2.68, 96);
  cyl(g, steel, 0, -0.28, 0, 2.91, 0.19, "y", 2.85, 96);
  cyl(g, white, 0, -0.145, 0, 2.92, 0.16, "y", 2.92, 96);
  cyl(g, 0xc7e4f4, 0, -0.045, 0, 2.82, 0.07, "y", 2.92, 96);
  cyl(g, 0x92c4d9, 0, -0.014, 0, 2.47, 0.024, "y", 2.47, 96);
  cyl(g, 0xe7f7ff, 0, -0.004, 0, 2.39, 0.012, "y", 2.39, 96);
  for (let i = 0; i < 16; i++) {
    let a = group(g);
    a.rotation.y = (i * Math.PI) / 8;
    box(a, ink, 0, -0.282, 2.881, 0.57, 0.145, 0.09, 0.041);
    box(a, light(0x51f6f9), 0, -0.273, 2.931, 0.4, 0.062, 0.012, 0.01);
    box(
      a,
      i % 4 === 0 ? 0xffad13 : 0x6b9db8,
      0,
      -0.004,
      2.63,
      i % 4 === 0 ? 0.5 : 0.095,
      0.014,
      0.14,
      0.012,
    );
  }
}
function face(h, v, ref) {
  let screenZ = v === 3 ? 1.055 : 1,
    cy = v === 1 ? -0.08 : 0;
  let w = v === 3 ? 2.05 : 2.37,
    H = v === 4 ? 1.18 : 1.43;
  flat(h, ink, 0, cy, screenZ - 0.18, w + 0.09, H + 0.09, 0.6, 0.19);
  flat(h, 0x0d2339, 0, cy, screenZ, w, H, 0.55, 0.022);
  let glow = light(0x64fff0);
  for (let s of [-1, 1]) {
    let x = s * (v === 3 ? 0.44 : 0.52),
      eye = group(h, x, cy + 0.08, screenZ + 0.03);
    ref.eyes.push(eye);
    if (v === 2) star(eye, 0, 0, 0, 0.185, light(0xffe468));
    else if (v === 5) {
      rod(
        eye,
        glow,
        [
          [-0.15, -0.05, 0],
          [0, 0.13, 0],
          [0.15, -0.05, 0],
        ],
        0.056,
      );
    } else {
      flat(eye, glow, 0, 0, 0, 0.244, 0.397, 0.12, 0.024);
      flat(
        eye,
        light(0xc2fff9),
        -0.019,
        0.095,
        0.024,
        0.13,
        0.112,
        0.055,
        0.002,
      );
    }
    flat(
      h,
      light(0xff8d89),
      s * (v === 3 ? 0.674 : 0.797),
      cy - (ref.wearing ? 0.386 : 0.179),
      screenZ + 0.026,
      0.229,
      0.091,
      0.045,
      0.01,
    );
  }
  if (ref.wearing) cy -= 0.088;
  rod(
    h,
    glow,
    [
      [-0.18, cy - 0.143, screenZ + 0.038],
      [-0.093, cy - 0.226, screenZ + 0.038],
      [0, cy - 0.239, screenZ + 0.038],
      [0.093, cy - 0.226, screenZ + 0.038],
      [0.18, cy - 0.143, screenZ + 0.038],
    ],
    0.041,
  );
  for (let s of [-1, 1])
    ball(h, glow, s * 0.18, cy - 0.143, screenZ + 0.038, 0.041);
}
function head(g, v, c, ref) {
  const h = group(g, 0, 3.855, 0);
  ref.head = h;
  if (v === 3) ball(h, c, 0, 0.01, 0, 1.44, 1.16, 1.026);
  else
    box(
      h,
      c,
      0,
      0,
      0,
      v === 2 ? 3 : 2.85,
      v === 1 ? 1.8 : 1.96,
      1.91,
      v === 2 ? 0.28 : 0.55,
    );
  for (let s of [-1, 1]) {
    cyl(h, ink, 1.432 * s, 0, 0, 0.452, 0.2, "x");
    cyl(h, v === 4 ? hot : c, 1.564 * s, 0, 0, 0.384, 0.175, "x");
    cyl(h, white, 1.656 * s, 0, 0, 0.204, 0.03, "x");
    if (v === 1) {
      let ear = group(h, 0.91 * s, 0.939, -0.02);
      ear.rotation.z = -s * 0.54;
      box(ear, c, 0, 0, 0, 0.62, 0.84, 0.55, 0.19);
      flat(ear, 0xff908c, 0, 0.089, 0.276, 0.36, 0.43, 0.126);
    }
    if (v === 2) {
      cyl(h, steel, s * 1.07, 1, 0, 0.13, 0.36);
      ball(h, aqua, s * 1.07, 1.25, 0, 0.18);
    }
    if (v === 5) {
      let ear = group(h, 1.12 * s, 0.6, 0);
      ear.rotation.z = -s * 0.62;
      box(ear, c, 0, 0.27, 0, 0.42, 1.36, 0.51, 0.21);
      box(ear, white, 0, 0.36, 0.21, 0.22, 0.79, 0.12, 0.06);
    }
  }
  if (v === 0) {
    cyl(h, ink, 0, 1, 0, 0.205, 0.14);
    cyl(h, steel, 0, 1.245, 0, 0.072, 0.48);
    ball(h, hot, 0, 1.535, 0, 0.24);
    ball(h, light(0xffe5cf), -0.073, 1.635, 0.178, 0.05);
  }
  if (v === 3) {
    cyl(h, ink, 0, 1.15, 0, 0.11, 0.28);
    ref.rotor = box(h, hot, 0, 1.32, 0, 1.84, 0.092, 0.28, 0.046);
    ref.rotor.rotation.y = 0.35;
    ball(h, white, 0, 1.352, 0, 0.142);
  }
  if (v === 4) {
    box(h, 0xf55440, 0, 0.755, 0, 2.95, 0.48, 2.08, 0.23);
    box(h, hot, 0, 0.57, 0.896, 2.76, 0.143, 0.96, 0.071);
    box(h, white, 0, 1.015, 0, 0.45, 0.061, 1.634, 0.03);
  }
  face(h, v, ref);
}
function body(g, v, c) {
  cyl(g, rubber, 0, 2.907, 0, 0.435, 0.602);
  cyl(g, steel, 0, 2.85, 0, 0.454, 0.114);
  box(g, rubber, 0, 1.202, 0, 1.45, 0.467, 1.028, 0.22);
  if (v === 2) ball(g, c, 0, 2, 0, 1.17, 0.936, 0.9);
  else box(g, c, 0, 2, 0, 2.078, 1.61, 1.41, v === 3 ? 0.14 : 0.39);
  box(g, steel, 0, 2, -0.737, 1.31, 1.127, 0.435, 0.178);
  for (let s of [-1, 1]) {
    box(g, ink, s * 0.378, 2, -0.956, 0.32, 0.652, 0.041, 0.025);
    for (let i = 0; i < 3; i++)
      box(
        g,
        white,
        s * 0.378,
        1.815 + i * 0.179,
        -0.988,
        0.233,
        0.042,
        0.021,
        0.008,
      );
  }
  if (v === 0 || v === 2 || v === 4) {
    let z = v === 2 ? 0.84 : 0.689;
    cyl(g, white, 0, 2, z, 0.528, 0.092, "z", 0.546);
    cyl(g, ink, 0, 2, z + 0.065, 0.44, 0.089, "z");
    if (v === 0) bolt(g, light(0xffcc28), 0, 2, z + 0.119, 0.329);
    if (v === 2) star(g, 0, 2, z + 0.12, 0.303, light(0xffdf4a));
    if (v === 4) {
      for (let s of [-1, 1])
        flat(
          g,
          light(0xff6868),
          s * 0.093,
          2,
          z + 0.12,
          0.299,
          0.502,
          0.148,
        ).rotation.z = -s * 0.72;
    }
  } else {
    flat(g, ink, 0, 2, 0.7, 1.56, 0.968, 0.225);
    if (v === 1) {
      for (let i = 0; i < 3; i++)
        flat(
          g,
          light([0x55f3b3, 0x77f795, 0xd7ff62][i]),
          -0.407 + i * 0.407,
          2,
          0.74,
          0.3,
          0.542,
          0.066,
        );
    }
    if (v === 3) {
      for (let s of [-1, 1]) {
        cyl(g, steel, s * 0.388, 2, 0.75, 0.301, 0.061, "z");
        cyl(g, light(aqua), s * 0.388, 2, 0.79, 0.197, 0.031, "z");
        cyl(g, ink, s * 0.388, 2, 0.82, 0.086, 0.041, "z");
      }
    }
    if (v === 5) {
      for (let i = 0; i < 7; i++)
        flat(
          g,
          light([aqua, 0xff7676, 0xffcf36][i % 3]),
          -0.579 + i * 0.193,
          1.984,
          0.741,
          0.106,
          [0.24, 0.43, 0.61, 0.39, 0.259, 0.65, 0.33][i],
          0.049,
        );
    }
  }
}
function arm(g, v, c, s, ref) {
  let a = group(g, s * 1.167, 2.416, 0);
  ref.arms.push(a);
  ball(a, ink, 0, 0, 0, 0.343);
  let limb = group(a, s * 0.241, 0, 0);
  box(limb, v === 3 ? white : c, 0, -0.052, 0, 0.721, 0.655, 0.96, 0.279);
  cyl(limb, steel, 0, -0.506, 0, 0.219, 0.577);
  for (let j = 0; j < 3; j++)
    cyl(limb, ink, 0, -0.307 - j * 0.14, 0, 0.256, 0.072);
  let b = group(limb, 0, -0.673, 0);
  ref.elbows.push(b);
  box(b, c, 0, -0.165, 0, 0.665, 0.57, 0.816, 0.197);
  cyl(b, ink, 0, -0.469, 0, 0.273, 0.156);
  if (v === 0 || v === 2) {
    for (let t of [-1, 1]) {
      let jaw = group(b, t * 0.148, -0.51, 0);
      rod(
        jaw,
        v === 0 ? steel : hot,
        [
          [0, 0, 0],
          [0.112 * t, -0.128, 0],
          [0.114 * t, -0.271, 0],
          [0.049 * t, -0.378, 0],
        ],
        v === 0 ? 0.108 : 0.153,
      );
      ball(
        jaw,
        v === 0 ? steel : hot,
        0.049 * t,
        -0.378,
        0,
        v === 0 ? 0.108 : 0.153,
      );
    }
    if (v === 2) box(b, white, 0, -0.713, 0, 0.387, 0.153, 0.153, 0.044);
  } else if (v === 1) {
    box(b, hot, 0, -0.747, 0, 0.826, 0.742, 0.867, 0.307);
    ball(b, hot, -s * 0.349, -0.657, 0.242, 0.21);
  } else if (v === 3) {
    for (let i = 0; i < 4; i++)
      cyl(
        b,
        i % 2 ? ink : steel,
        0,
        -0.59 - 0.152 * i,
        0,
        0.347 - 0.072 * i,
        0.212,
        "y",
        0.213 - 0.066 * i,
      );
  } else if (v === 4) {
    cyl(b, steel, 0, -0.696, 0, 0.31, 0.363);
    cyl(b, white, 0, -0.894, 0, 0.382, 0.098);
    cyl(b, light(aqua), 0, -0.955, 0, 0.29, 0.091);
  } else {
    ball(b, white, 0, -0.78, 0, 0.38, 0.384, 0.275);
    for (let k = -1; k <= 1; k++)
      ball(b, white, k * 0.23, -1.04 + 0.04 * k * k, 0, 0.142, 0.241, 0.188);
    ball(b, white, -s * 0.363, -0.822, 0.093, 0.151, 0.24, 0.171);
  }
}
function leg(g, v, c, s, ref) {
  let a = group(g, s * 0.573, 1.206, 0);
  ref.legs.push(a);
  cyl(a, steel, 0, -0.413, 0, 0.286, 0.878);
  cyl(a, ink, 0, -0.4, 0, 0.344, 0.187);
  if (v === 1 || v === 3) {
    let wh = group(a, 0, -0.671, 0);
    ref.wheels.push(wh);
    cyl(wh, ink, 0, 0, 0, 0.536, 0.821, "x");
    cyl(wh, c, s * 0.395, 0, 0, 0.392, 0.114, "x");
    cyl(wh, white, s * 0.46, 0, 0, 0.175, 0.045, "x");
    for (let i = 0; i < 12; i++) {
      let arc = group(wh);
      arc.rotation.x = (i * Math.PI) / 6;
      box(arc, steel, 0, 0.51, 0, 0.719, 0.071, 0.103, 0.031);
    }
    if (v === 3) box(a, c, 0, -0.26, 0, 1.042, 0.411, 1.458, 0.195);
  } else {
    let color = c;
    box(a, ink, 0, -1.077, 0.15, 1.026, 0.255, 1.458, 0.119);
    box(a, color, 0, -0.817, 0.139, 1.011, 0.557, 1.44, 0.236);
    if (v === 0 || v === 4)
      box(
        a,
        v === 4 ? white : steel,
        0,
        -0.831,
        0.852,
        0.514,
        0.111,
        0.044,
        0.022,
      );
    if (v === 2) {
      for (let j = -1; j <= 1; j++)
        ball(a, white, j * 0.289, -0.939, 0.787, 0.158, 0.152, 0.248);
    }
    if (v === 4) box(a, c, 0, -0.48, 0, 0.872, 0.581, 1.053, 0.206);
    if (v === 5) {
      cyl(a, white, 0, -0.632, 0, 0.462, 0.3);
      box(a, light(aqua), 0, -1.071, 0.878, 0.706, 0.098, 0.043, 0.017);
      box(a, white, 0, -0.777, 0.752, 0.927, 0.334, 0.251, 0.118);
    }
  }
}
// Each frame follows the head. Its bridge and temples are separate solid pieces.
function glasses(head, type, color, model) {
  const frames = group(
    head,
    0,
    (model === 1 ? -0.08 : 0) + (type === 4 ? 0.179 : 0.143),
    model === 3 ? 1.213 : 1.153,
  );
  frames.userData.type = 4;
  const spacing = model === 3 ? 0.459 : 0.526;
  const rim = shades[color];
  const dark = type === 5;
  const frameShape = geo("frame" + type, () => {
    const outline = new T.Shape();
    function loop(r, reverse) {
      let path = reverse ? new T.Path() : outline;
      const count = type === 3 ? 10 : 80;
      for (let j = 0; j < count; j++) {
        let a = (2 * Math.PI * j) / count;
        let x = Math.sin(a),
          y = Math.cos(a);
        if (type === 2 || dark) {
          x = Math.sign(x) * Math.pow(Math.abs(x), 0.46);
          y = Math.sign(y) * Math.pow(Math.abs(y), 0.46) * 0.8;
          if (dark) x *= 1 + 0.115 * y;
        } else if (type === 3) {
          const scale = j % 2 ? 0.72 : 1.064;
          x *= scale;
          y *= scale;
        } else if (type === 4) {
          x = x ** 3;
          y =
            (13 * y -
              5 * Math.cos(2 * a) -
              2 * Math.cos(3 * a) -
              Math.cos(4 * a) +
              2.6) /
            16;
        }
        path[j ? "lineTo" : "moveTo"](r * x, r * y);
      }
      path.closePath();
      if (reverse) outline.holes.push(path);
    }
    loop(type === 1 ? 0.425 : 0.452, false);
    loop(type === 1 ? 0.347 : 0.371, true);
    return new T.ExtrudeGeometry(outline, {
      depth: 0.07,
      bevelSize: 0.016,
      bevelThickness: 0.016,
      bevelSegments: 3,
    });
  });
  if (model === 3) frames.scale.x = 0.914;
  if (model === 4) frames.scale.y = 0.86;
  for (let sign of [-1, 1]) {
    let x = sign * (model === 3 ? spacing / 0.914 : spacing);
    let eye = group(frames, x, 0, 0);
    put(eye, frameShape, rim, 0, 0, 0);
    if (dark) {
      flat(eye, 0x152238, 0, 0.018, 0.002, 0.82, 0.612, 0.184, 0.03);
      for (let i = 0; i < 2; i++)
        box(
          eye,
          light(i ? 0x6c9dc1 : 0xa6cfeb),
          -0.126 + i * 0.133,
          0.057,
          0.048,
          i ? 0.046 : 0.078,
          0.304,
          0.018,
          0.008,
        ).rotation.z = -0.58;
    } else {
      const shine =
        type === 3
          ? [-0.165, 0.134]
          : type === 4
            ? [-0.194, 0.158]
            : [-0.208, 0.148];
      ball(
        eye,
        light(0xe3fbff),
        ...shine,
        0.07,
        0.031,
        0.065,
        0.015,
      ).rotation.z = -0.61;
    }
    let reach = model === 3 ? 1.563 : 1.45;
    box(
      frames,
      rim,
      (sign * (reach + 0.918)) / 2,
      0.094,
      0.007,
      reach - 0.86,
      0.118,
      0.132,
      0.055,
    );
    box(frames, rim, sign * reach, 0.094, -0.544, 0.115, 0.12, 1.206, 0.05);
    ball(frames, white, sign * 1.05, 0.096, 0.083, 0.043);
  }
  rod(
    frames,
    rim,
    [
      [-0.182, 0.012, 0.04],
      [0, 0.095, 0.04],
      [0.182, 0.012, 0.04],
    ],
    0.055,
  );
}

export function robot(parent, ids, colors, only = -1) {
  let root = group(parent),
    ref = {
      wearing: ids[4],
      root,
      arms: [],
      elbows: [],
      legs: [],
      eyes: [],
      wheels: [],
    };
  for (let i = 0; i < 4; i++) {
    if (only !== -1 && i !== only) continue;
    let part = group(root);
    part.userData.type = i;
    let v = ids[i],
      c = shades[colors[i]];
    if (i === 0) {
      head(part, v, c, ref);
      if (ids[4]) glasses(ref.head, ids[4], colors[4], v);
    }
    if (i === 1) body(part, v, c);
    if (i === 2)
      for (let s of only === 2 ? [1] : [-1, 1]) arm(part, v, c, s, ref);
    if (i === 3) for (let s of [-1, 1]) leg(part, v, c, s, ref);
  }
  return ref;
}
