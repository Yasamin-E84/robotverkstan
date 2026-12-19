import * as T from "three";
import {
  robot,
  group,
  box,
  ball,
  cyl,
  star,
  lights,
  shadow,
  shades,
} from "./models.js";

export const tracks = [
  {
    name: "Skogsruset",
    icon: "trees",
    length: 440,
    land: 0x8cd556,
    side: 0x299c63,
    sky: 0x75d8ff,
    fog: 0xd3f7ff,
    road: 0x506585,
    rim: 0xf35743,
    curves: [7, 34, 3, 18],
    hill: 1.3,
  },
  {
    name: "Isracet",
    icon: "snow",
    length: 520,
    land: 0xd7f3ff,
    side: 0x78c3e7,
    sky: 0x98b7ff,
    fog: 0xe5ecff,
    road: 0x48769a,
    rim: 0x8d62df,
    curves: [10, 23, 4, 14],
    hill: 2.45,
  },
  {
    name: "Ökenrallyt",
    icon: "sun",
    length: 600,
    land: 0xffcb70,
    side: 0xd97b4a,
    sky: 0xffb576,
    fog: 0xffe4ba,
    road: 0x664e64,
    rim: 0xff674f,
    curves: [14, 29, 6, 16],
    hill: 3.45,
  },
  {
    name: "Godisgalaxen",
    icon: "candy",
    length: 685,
    land: 0xe39ecb,
    side: 0xa167ec,
    sky: 0x8768d7,
    fog: 0xffd0ed,
    road: 0x493f80,
    rim: 0x16cfcb,
    curves: [9, 20, 7, 17],
    hill: 2.3,
  },
];
const lane = 3.52,
  PI = Math.PI,
  clamp = T.MathUtils.clamp;

// Group identical scenery meshes into instanced draws. The distant scenery fades into the sky.
function landscape(scene, map, index, center, floor, own) {
  let seed = 451 + index;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const arrays = new Map(),
    temp = new T.Object3D(),
    color = new T.Color();
  const types = {
    brick: new T.BoxGeometry(),
    orb: new T.SphereGeometry(1, 10, 7),
    cone: new T.ConeGeometry(1, 1, 8),
    rock: new T.CylinderGeometry(0.76, 1, 1, 8),
    post: new T.CylinderGeometry(1, 1, 1, 10),
  };
  function item(type, col, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    temp.position.set(x, y, z);
    temp.scale.set(w, h, d);
    temp.rotation.set(rx, ry, rz);
    temp.updateMatrix();
    if (!arrays.has(type)) arrays.set(type, []);
    arrays.get(type).push([temp.matrix.clone(), col]);
  }
  const vertices = [],
    rgb = [];
  function quad(x1, x2, a, b, ya, yb, c) {
    color.set(c);
    for (let [x, s, h] of [
      [x1, a, ya],
      [x2, a, ya],
      [x2, b, yb],
      [x1, a, ya],
      [x2, b, yb],
      [x1, b, yb],
    ]) {
      vertices.push(center(s) + x, floor(s) + h, -s);
      rgb.push(color.r, color.g, color.b);
    }
  }
  const end = map.length;
  for (let z = -30; z < end + 145; z += 2) {
    quad(-150, 150, z, z + 2, -0.14, -0.14, map.land);
    quad(-5.93, 5.93, z, z + 2, 0, 0, map.road);
    for (let s of [-1, 1]) {
      quad(s * 5.55, s * 5.71, z, z + 2, 0.014, 0.014, 0xfff9dc);
      if (z % 6 === 0)
        quad(s * 1.69, s * 1.83, z, z + 2.36, 0.018, 0.018, 0xd2e4ee);
      quad(
        s * 5.86,
        s * 6.57,
        z,
        z + 2,
        0.05,
        0.05,
        z % 4 ? map.rim : 0xfffceb,
      );
      const slope = (center(z + 2) - center(z)) / 2;
      if (z % 4 === 0) {
        item(
          "brick",
          z % 8 ? map.side : 0xf3fbff,
          center(z) + s * 6.68,
          floor(z) + 0.32,
          -z,
          0.32,
          0.68,
          4.1 * Math.hypot(1, slope),
          0,
          -Math.atan(slope),
        );
      }
      if (z % 12 === 0) {
        let x = center(z) + s * 7.5,
          y = floor(z);
        item("post", 0xf3fbff, x, y + 1.5, -z, 0.064, 3, 0.064);
        item(
          "brick",
          z % 24 ? map.rim : 0xffcd27,
          x + s * 0.47,
          y + 2.63,
          -z,
          0.98,
          0.64,
          0.064,
        );
      }
      if (z % 6 === 0) {
        let x = center(z) + s * (8.8 + random() * 5),
          y = floor(z) - 0.28,
          k = 0.67 + random() * 1.09;
        if (index < 2) {
          item(
            "post",
            0x86605c,
            x,
            y + 0.85 * k,
            -z,
            0.277 * k,
            1.72 * k,
            0.277 * k,
          );
          for (let l = 0; l < 3; l++) {
            let r = (1.78 - 0.356 * l) * k;
            item(
              "cone",
              index === 1
                ? [0x39869d, 0x84cde4, 0xf4fbff][l]
                : [0x148965, 0x1ba673, 0x53c766][l],
              x,
              y + (2.1 + l * 1.13) * k,
              -z,
              r,
              2.71 * k,
              r,
            );
          }
        } else if (index === 2) {
          if (z % 18) {
            item(
              "rock",
              z % 12 ? 0xd96744 : 0xf4934c,
              x,
              y + 1.66 * k,
              -z,
              1.96 * k,
              3.9 * k,
              1.74 * k,
            );
            item(
              "rock",
              0xffbb63,
              x,
              y + 3.71 * k,
              -z,
              1.55 * k,
              0.36 * k,
              1.46 * k,
            );
          } else {
            item(
              "post",
              0x228662,
              x,
              y + 1.74 * k,
              -z,
              0.36 * k,
              3.55 * k,
              0.36 * k,
            );
            for (let side of [-1, 1]) {
              item(
                "brick",
                0x228662,
                x + side * 0.57 * k,
                y + 1.35 * k,
                -z,
                1.22 * k,
                0.419 * k,
                0.55 * k,
              );
              item(
                "post",
                0x228662,
                x + side * 1.03 * k,
                y + 1.91 * k,
                -z,
                0.264 * k,
                1.46 * k,
                0.264 * k,
              );
            }
          }
        } else {
          item(
            "post",
            0xfff8e1,
            x,
            y + 1.95 * k,
            -z,
            0.18 * k,
            3.9 * k,
            0.18 * k,
          );
          const sweet = [0xfb4785, 0x36e4ce, 0xffba25, 0xc36aff][
            Math.floor(random() * 4)
          ];
          item("orb", sweet, x, y + 3.94 * k, -z, 1.56 * k, 1.55 * k, 0.71 * k);
          item(
            "orb",
            0xfff1da,
            x,
            y + 3.94 * k,
            -z + 0.41 * k,
            1.13 * k,
            1.13 * k,
            0.44 * k,
          );
          item(
            "orb",
            sweet,
            x,
            y + 3.94 * k,
            -z + 0.71 * k,
            0.65 * k,
            0.65 * k,
            0.31 * k,
          );
        }
      }
      if (z % 14 === 0) {
        let x = center(z) + s * (21 + random() * 16),
          k = 6 + random() * 14;
        if (index === 1 || index === 2) {
          item("cone", map.side, x, k * 0.39, -z, k * 0.72, k * 1.64, k * 0.72);
          if (index === 1)
            item(
              "cone",
              0xf4fcff,
              x,
              k * 0.967,
              -z,
              k * 0.232,
              k * 0.514,
              k * 0.232,
            );
        } else item("orb", map.side, x, 0, -z, 13, k * 0.66, 14);
        item("orb", 0xfff8ec, x * 0.77, 18 + random() * 8, -z, 7, 2.8, 3.5);
      }
    }
  }
  for (let marker of [0, end]) {
    for (let i = 0; i < 14; i++)
      for (let j = 0; j < 2; j++)
        quad(
          -5.6 + i * 0.8,
          -4.8 + i * 0.8,
          marker + j * 0.79,
          marker + (j + 1) * 0.79,
          0.035,
          0.035,
          (i + j) % 2 ? 0x142b49 : 0xfbffef,
        );
  }
  function arch(z) {
    for (let s of [-1, 1])
      item(
        "post",
        0xffd449,
        center(z) + s * 5.88,
        floor(z) + 3,
        -z,
        0.253,
        6,
        0.253,
      );
    for (let i = 0; i < 18; i++)
      for (let j = 0; j < 2; j++)
        item(
          "brick",
          (i + j) % 2 ? 0x172447 : 0xfffcf3,
          center(z) + (i - 8.5) * 0.68,
          floor(z) + 5.39 + j * 0.68,
          -z,
          0.685,
          0.684,
          0.44,
        );
  }
  arch(end);
  let geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
  const roadMat = new T.MeshBasicMaterial({
    vertexColors: true,
    side: T.DoubleSide,
  });
  scene.add(new T.Mesh(geo, roadMat));
  own.push(geo, roadMat);
  let mat = new T.MeshLambertMaterial();
  own.push(mat, ...Object.values(types));
  for (let [type, arr] of arrays) {
    let batch = new T.InstancedMesh(types[type], mat, arr.length);
    arr.forEach(([matrix, c], i) => {
      batch.setMatrixAt(i, matrix);
      batch.setColorAt(i, color.set(c));
    });
    scene.add(batch);
    own.push(batch);
  }
}
export function createRace(index, ids, paint, fx, display, finish, net) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(58, 1, 0.045, 161),
    map = tracks[index],
    own = [];
  const [a, b, c, d] = map.curves;
  const center = (s) => a * Math.sin(s / b) + c * Math.sin(s / d);
  const floor = (s) => map.hill * (Math.sin(s / 23) + 0.44 * Math.sin(s / 12));
  const yaw = (s) => -Math.atan((center(s + 1) - center(s - 1)) * 0.5);
  lights(scene);
  scene.fog = new T.Fog(map.fog, 32, 106);
  const sky = document.createElement("canvas");
  sky.width = 8;
  sky.height = 512;
  const brush = sky.getContext("2d"),
    grad = brush.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#" + map.sky.toString(16));
  grad.addColorStop(0.51, "#" + map.fog.toString(16));
  brush.fillStyle = grad;
  brush.fillRect(0, 0, 8, 512);
  scene.background = new T.CanvasTexture(sky);
  scene.background.colorSpace = T.SRGBColorSpace;
  own.push(scene.background);
  landscape(scene, map, index, center, floor, own);
  const hazard = [],
    pickups = [];
  function roadside(s, x = 0) {
    let g = group(scene, center(s) + x, floor(s), -s);
    g.rotation.y = yaw(s);
    g.rotateX(Math.atan((floor(s + 1) - floor(s - 1)) * 0.5));
    return g;
  }
  function obstacle(kind, s, spot) {
    let x = spot * lane,
      g = roadside(s, x);
    hazard.push({ kind, s, x, g });
    if (kind === "ramp" || kind === "pad") {
      let rise = kind === "ramp" ? 1.46 : 0;
      let platform = group(g, 0, rise / 2 + 0.051, 0);
      platform.rotation.x = Math.atan(rise / 5);
      box(
        platform,
        rise ? 0xff9237 : 0x10dfdb,
        0,
        0,
        0,
        3.32,
        0.172,
        5.26,
        0.067,
      );
      for (let t of [-1, 1]) {
        box(platform, 0xfff6d5, t * 1.586, 0.107, 0, 0.103, 0.059, 5.04, 0.015);
        if (rise)
          box(g, 0xdf6233, t * 1.498, 0.67, -2.36, 0.17, 1.45, 0.224, 0.055);
        for (let j = -1; j <= 1; j++)
          box(
            platform,
            0xfff9da,
            t * 0.57,
            0.134,
            j * 1.31,
            1.45,
            0.094,
            0.337,
            0.042,
          ).rotation.y = -t * 0.56;
      }
    } else {
      box(g, 0xe94a4b, 0, 0.532, 0, 2.53, 0.82, 0.52, 0.13);
      for (let j = -1; j <= 1; j++)
        box(
          g,
          0xfff7dd,
          0.695 * j,
          0.515,
          0.27,
          0.294,
          0.712,
          0.046,
          0.022,
        ).rotation.z = -0.49;
      for (let t of [-1, 1])
        box(g, 0x304456, t * 0.93, 0.128, 0, 0.58, 0.264, 0.76, 0.06);
    }
  }
  const patterns = [
    [0, -1, 1, 1, 0, -1, 0, 1, -1, 0],
    [0, 1, 1, -1, 0, 1, -1, -1, 0, 1, 0],
    [-1, 1, 0, -1, 0, 1, -1, 0, 1, 1, 0, -1],
    [1, 0, -1, 1, 0, -1, -1, 0, 1, -1, 1, 0, 1],
  ][index];
  let j = 0;
  for (let s = 21; s < map.length - 16; s += index === 0 ? 33 : 28, j++) {
    let pos = patterns[j % patterns.length],
      kind = j % 4 === 0 ? "ramp" : j % 4 === 2 ? "bar" : "pad";
    if (j > 4 && index > 0 && j % 5 === 0) kind = "ramp";
    obstacle(kind, s, pos);
    if (index > 1 && j % 3 === 2) obstacle("bar", s, pos === 1 ? -1 : 1);
    for (let k = 0; k < 3; k++) {
      let z = s + (kind === "ramp" ? 6 : 3) + k * 4.55,
        height = kind === "ramp" ? [2.58, 3.41, 2.64][k] : 1.04;
      const starLane = kind === "bar" ? (pos === 0 ? -1 : 0) : pos;
      let coin = star(
        scene,
        center(z) + starLane * lane,
        floor(z) + height,
        -z,
        0.576,
        0xffbc0a,
      );
      star(coin, 0, 0, 0.39, 0.728, 0xffe944);
      pickups.push({ s: z, x: starLane * lane, coin, taken: false });
    }
  }
  function driver(types, hues, x, other) {
    const g = group(scene),
      rig = group(g),
      car = group(rig),
      shade = shadow(scene, 0, 0, 0, 3.39, 2.97, 0.43);
    const body = robot(car, types, hues);
    body.root.scale.setScalar(0.42);
    const wheeled = body.wheels.length > 0;
    let wheels = [...body.wheels];
    if (!wheeled) {
      body.root.position.y = 0.49;
      box(car, shades[hues[1]], 0, 0.373, 0, 1.79, 0.418, 2.03, 0.163);
      for (let side of [-1, 1])
        for (let z of [-0.612, 0.612]) {
          let wheel = group(car, side * 0.904, 0.318, z);
          cyl(wheel, 0x192838, 0, 0, 0, 0.322, 0.354, "x");
          cyl(wheel, 0xeffffe, side * 0.18, 0, 0, 0.156, 0.029, "x");
          wheels.push(wheel);
        }
    }
    let jets = [];
    for (let side of [-1, 1]) {
      let jet = group(
        car,
        side * 0.49,
        wheeled ? 0.62 : 0.405,
        wheeled ? -0.478 : -1.067,
      );
      cyl(jet, 0x273c5b, 0, 0, 0, 0.179, 0.24, "z");
      cyl(jet, 0x59faff, 0, 0, -0.12, 0.134, 0.034, "z");
      let fire = group(jet);
      ball(fire, 0x30efff, 0, 0, -0.58, 0.123, 0.118, 0.54);
      ball(fire, 0xffe451, 0, 0, -0.333, 0.09, 0.092, 0.24);
      jets.push(fire);
    }
    for (let n = 0; n < 2; n++) {
      body.arms[n].rotation.x = -0.76;
      body.elbows[n].rotation.x = -0.61;
    }
    return {
      g,
      rig,
      car,
      body,
      shade,
      wheels,
      jets,
      other,
      x,
      dist: other ? 5 + other * 1.5 : 0,
      h: 0,
      vy: 0,
      tilt: 0,
      boost: 0,
      speed: 0,
    };
  }
  const me = driver(ids, paint, 0, 0);
  const rivals = net
    ? net.team
        .filter((p) => p.id !== net.id)
        .map((p, i) => {
          const look = p.look.split("").map(Number);
          let bot = driver(look.slice(0, 5), look.slice(5), 0, i + 1);
          bot.id = p.id;
          bot.dist = 0;
          const badge = group(bot.g, 0, 3.25, 0);
          ball(badge, net.color(p), 0, 0, 0, 0.29);
          cyl(badge, 0xffffff, 0, 0, 0, 0.319, 0.085, "y");
          bot.x = net.grid(p);
          return bot;
        })
    : [
        driver([1, 4, 1, 1, 0], [5, 5, 5, 5, 0], -lane, 1),
        driver([3, 1, 0, 3, 0], [1, 1, 1, 1, 0], lane, 2),
      ];
  let elapsed = 0,
    mode = "ready",
    laneGoal = 0,
    cool = 0,
    score = 0,
    slow = 0,
    lastPlace = 3,
    airJump = false;
  me.g.visible = me.shade.visible = false;
  const visor = group(camera);
  scene.add(camera);
  // A little control yoke and painted robot hands at the bottom of the visor.
  const hub = group(visor);
  box(hub, 0x172f4e, 0, 0, 0, 1.53, 0.16, 0.15, 0.055);
  box(hub, shades[paint[1]], 0, 0.016, 0, 0.74, 0.343, 0.204, 0.088);
  box(hub, 0x1a374d, 0, 0.042, 0.104, 0.547, 0.177, 0.036, 0.016);
  const cells = [];
  for (let i = -2; i <= 2; i++)
    cells.push(
      box(hub, 0x55eee6, i * 0.097, 0.042, 0.126, 0.068, 0.099, 0.023, 0.01),
    );
  for (const side of [-1, 1]) {
    const hand = group(hub, side * 0.637, 0.031, 0);
    box(hand, 0x1a3152, 0, 0, 0, 0.178, 0.6, 0.189, 0.076);
    box(hand, 0xf6b23c, 0, 0.27, 0, 0.148, 0.08, 0.16, 0.038);
    box(
      hand,
      shades[paint[2]],
      side * 0.074,
      -0.067,
      0.097,
      0.371,
      0.34,
      0.291,
      0.111,
    );
    for (let i = -1; i <= 1; i++)
      box(
        hand,
        0xe7f6ff,
        -side * 0.049,
        i * 0.085 - 0.046,
        0.228,
        0.207,
        0.077,
        0.069,
        0.029,
      );
    cyl(hand, 0x173653, side * 0.12, -0.3, 0.117, 0.136, 0.213);
    cyl(hand, shades[paint[2]], side * 0.12, -0.405, 0.117, 0.188, 0.23);
  }
  if (net) {
    me.x = net.grid(net.team.find((p) => p.id === net.id));
    laneGoal = clamp(Math.round(me.x / lane), -1, 1);
  }
  let sent = 0;
  function setCamera() {
    const s = me.dist,
      eye = 1.73;
    camera.position.set(center(s) + me.x, floor(s) + eye + me.h, -s);
    camera.lookAt(
      center(s + 10) + me.x * 0.85,
      floor(s + 10) + 0.49 + me.h * 0.54,
      -s - 10,
    );
    const f = Math.tan((camera.fov * PI) / 360);
    const scale = f * Math.min(0.52, camera.aspect * 0.49);
    visor.position.set(0, -f + 0.135 * scale, -1);
    visor.scale.setScalar(scale);
    hub.rotation.z = me.tilt * 0.45;
    for (let i = 0; i < 5; i++)
      cells[i].visible = me.speed > i * 4.6 || i === 0;
  }
  function receive(id, a) {
    const r = rivals.find((r) => r.id === id);
    if (r) r.sample = a;
  }
  function show(r, calm) {
    let s = r.dist;
    if (r !== me)
      r.g.visible = r.shade.visible =
        !r.left &&
        s > me.dist + 0.95 &&
        s < me.dist + 85 &&
        (s - me.dist > 2.8 || Math.abs(r.x - me.x) > 1.73);
    r.g.position.set(center(s) + r.x, floor(s) + r.h + 0.045, -s);
    r.g.rotation.y = PI + yaw(s) + r.tilt * 0.39;
    r.rig.rotation.z = -r.tilt * 0.34;
    r.rig.rotation.x =
      -Math.atan((floor(s + 1) - floor(s - 1)) * 0.5) -
      clamp(r.vy * 0.039, -0.22, 0.322);
    r.shade.position.set(center(s) + r.x, floor(s) + 0.074, -s);
    r.shade.rotation.x =
      -PI / 2 + Math.atan((floor(s + 1) - floor(s - 1)) * 0.5);
    for (let wheel of r.wheels) wheel.rotation.x = s * 3.89;
    r.jets.forEach((jet) => {
      jet.visible = r.boost > 0;
      jet.scale.z = calm ? 1.1 : 1.5 + 0.2 * Math.sin(elapsed * 25);
    });
    r.body.head.rotation.z = 0.24 * r.tilt;
    if (r.body.rotor) r.body.rotor.rotation.y = calm ? 0.42 : elapsed * 9;
  }
  function steer(dir) {
    if (mode !== "go") return;
    laneGoal = clamp(laneGoal + dir, -1, 1);
    fx("steer");
  }
  function jump() {
    if (mode !== "go" || me.h > 0.02 || me.vy > 0) return;
    me.vy = 9.75;
    airJump = true;
    fx("jump");
  }
  function turbo() {
    if (mode !== "go" || cool > 0) return;
    me.boost = 2.46;
    cool = 5;
    fx("turbo");
  }
  function update(dt, calm) {
    if (mode === "go") {
      elapsed += dt;
      cool = Math.max(0, cool - dt);
      slow = Math.max(0, slow - dt);
      let diff = lane * laneGoal - me.x;
      me.x += clamp(diff * (1 - Math.exp(-7.6 * dt)), -dt * 11, dt * 11);
      me.tilt +=
        (clamp(-diff * 0.24, -0.56, 0.56) - me.tilt) * Math.min(1, dt * 8);
      const before = me.dist;
      for (let r of [me, ...rivals]) {
        if (net && r.other) {
          if (r.sample) {
            const [d, x, h, tilt, boost] = r.sample,
              k = 1 - Math.exp(-dt * 17);
            r.dist += (d - r.dist) * k;
            r.x += (x - r.x) * k;
            r.h += (h - r.h) * k;
            r.tilt = tilt;
            r.boost = boost;
          }
          continue;
        }
        r.boost = Math.max(0, r.boost - dt);
        if (r.other) {
          let lead = r.dist - me.dist;
          const base = 14.06 + index * 0.61 + (r.other === 1 ? 1.16 : 0);
          r.speed +=
            (base +
              1.52 * Math.sin(elapsed * 0.99 + r.other * 3) -
              clamp(lead * 0.076, -3.6, 4.2) -
              r.speed) *
            Math.min(1, dt * 2.6);
          r.x =
            (r.other === 1 ? -1 : 1) *
            (lane + 0.37 * Math.sin(elapsed * 1.3 + r.other));
          if (Math.abs(lead) < 3 && Math.abs(r.x - me.x) < 1.87)
            r.x -= Math.sign(r.x) * 1.9;
        } else {
          const speed =
            (me.boost > 0 ? 25.4 : 15.34) +
            (!net && me.body.wheels.length ? 0.44 : 0);
          r.speed +=
            ((slow > 0 ? 9.4 : speed) - r.speed) * Math.min(1, dt * 3.3);
        }
        let prior = r.dist;
        r.dist += r.speed * dt;
        if (r.vy || r.h > 0) {
          r.vy -= 22 * dt;
          r.h += r.vy * dt;
          if (r.h <= 0) {
            r.h = 0;
            r.vy = 0;
            if (!r.other && airJump) {
              fx("land");
              airJump = false;
            }
          }
        }
        for (let ob of hazard) {
          let ds = r.dist - ob.s;
          if (ds < -3 || ds > 4 || Math.abs(r.x - ob.x) > 1.69) continue;
          if (ob.kind === "ramp") {
            if (ds >= -2.5 && ds < 2.5 && r.h <= (ds + 2.5) * 0.292 + 0.08) {
              r.h = (ds + 2.5) * 0.292;
              r.vy = 0;
            }
            if (ds >= 2.5 && prior < ob.s + 2.5 && r.h < 1.68) {
              r.h = 1.46;
              r.vy = 9.46;
              r.boost = Math.max(r.boost, 0.67);
              if (!r.other) {
                airJump = true;
                fx("jump");
              }
            }
          } else if (ds >= 0 && prior < ob.s && r.h < 0.8) {
            if (ob.kind === "pad") {
              r.boost = 1.65;
              if (!r.other) {
                cool = 0;
                fx("turbo");
              }
            } else if (!r.other && r.boost <= 0) {
              slow = 0.72;
              r.speed = 8.4;
              fx("bump");
            }
          }
        }
      }
      for (let p of pickups) {
        if (
          !p.taken &&
          p.s >= before &&
          p.s < me.dist &&
          Math.abs(me.x - p.x) < 1.68 &&
          Math.abs(me.h + 1.08 - (p.coin.position.y - floor(p.s))) < 1.92
        ) {
          p.taken = true;
          score++;
          fx("star");
        }
      }
      if (net && (elapsed >= sent || me.dist >= map.length)) {
        sent = elapsed + 0.099;
        net.send(
          [Math.min(map.length, me.dist), me.x, me.h, me.tilt, me.boost].map(
            (n) => +n.toFixed(3),
          ),
        );
      }
      lastPlace =
        1 +
        rivals.filter((o) => !o.left && (o.sample?.[0] ?? o.dist) > me.dist)
          .length;
      if (net) net.markers(rivals, map.length);
      display(lastPlace, score, me.dist / map.length, cool, me.boost, me.speed);
      if (me.dist >= map.length) {
        mode = "finish";
        finish({ index, lastPlace, score, elapsed });
      }
    }
    for (let item of [...hazard, ...pickups]) {
      let obj = item.g || item.coin;
      obj.visible =
        !item.taken && item.s > me.dist - 13 && item.s < me.dist + 107;
      if (item.coin && obj.visible) {
        // Collect stars without letting them fill the visor as they pass the camera.
        obj.scale.setScalar(0.56 * clamp((item.s - me.dist - 0.7) / 4.8, 0, 1));
        obj.rotation.y =
          yaw(item.s) + (calm ? 0 : Math.sin(elapsed * 2.7 + item.s) * 0.42);
      }
    }
    for (let r of [me, ...rivals]) show(r, calm);
    setCamera();
  }
  return {
    scene,
    camera,
    steer,
    jump,
    turbo,
    update,
    receive,
    leave(id) {
      for (let r of rivals) if (r.id === id) r.left = true;
    },
    start() {
      mode = "go";
      fx("start");
    },
    running: () => mode === "go",
    resize(w, h) {
      camera.aspect = w / h;
      camera.fov = w / h < 0.67 ? 94 : w / h < 1 ? 81 : 69;
      camera.updateProjectionMatrix();
      setCamera();
    },
    dispose() {
      for (let res of own) res.dispose();
      scene.clear();
    },
  };
}
