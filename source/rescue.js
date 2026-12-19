import * as T from "three";
import { group, ball, box, cyl, shadow } from "./models.js";

export const friends = [
  ["Kanin", "kaninen", "moroten"],
  ["Katt", "katten", "fisken"],
  ["Gris", "grisen", "äpplet"],
  ["Hund", "hunden", "benet"],
  ["Panda", "pandan", "bambun"],
  ["Mus", "musen", "osten"],
];
const milk = 0xfff5de,
  ink = 0x22283a,
  leaf = 0x449f40;
export function pet(parent, i) {
  const g = group(parent),
    fur = [0xfff5ee, 0xff9a39, 0xffa4aa, 0xd49054, 0xfcfcff, 0x98abc9][i];
  const ears = i === 4 ? ink : i === 3 ? 0x854831 : fur;
  const face = group(g, 0, 0.68, 0.03);
  face.rotation.x = -0.28;
  ball(g, fur, 0, 0.33, 0, 0.356, 0.356, 0.342);
  ball(g, milk, 0, 0.32, 0.156, 0.29, 0.28, 0.204);
  box(face, fur, 0, 0, 0, 1.03, 0.825, 0.828, 0.341);
  for (let d of [-1, 1]) {
    let x = d * 0.215,
      ear = group(face, d * (i === 0 ? 0.227 : 0.368), 0.31, -0.029);
    ear.rotation.z = -d * (i === 0 ? 0.2 : 0.42);
    if (i === 0) {
      ball(ear, fur, 0, 0.242, 0, 0.146, 0.436, 0.14);
      ball(ear, 0xffa4ab, 0, 0.26, 0.056, 0.091, 0.325, 0.103);
    } else if (i === 1 || i === 2) {
      cyl(ear, fur, 0, 0.074, 0, 0.025, 0.395, "y", 0.249, 4).rotation.y = 0.78;
      cyl(
        ear,
        0xff7985,
        0,
        0.068,
        0.087,
        0.015,
        0.211,
        "y",
        0.135,
        4,
      ).rotation.y = 0.78;
    } else if (i === 3) {
      ball(ear, ears, 0.163 * d, -0.291, 0, 0.182, 0.365, 0.25).rotation.z =
        0.51 * d;
    } else {
      ball(ear, ears, 0, 0.063, 0, 0.244, 0.241, 0.157);
      if (i === 5) ball(ear, 0xff9fba, 0, 0.074, 0.065, 0.182, 0.18, 0.122);
    }
    if (i === 4)
      ball(face, ink, x, 0.035, 0.358, 0.145, 0.19, 0.069).rotation.z =
        d * 0.47;
    if (i === 3 && d < 0) ball(face, ears, x, 0.02, 0.356, 0.151, 0.171, 0.074);
    ball(face, ink, x, 0.023, 0.429, 0.066, 0.082, 0.044);
    ball(face, 0xffffff, x - 0.016, 0.051, 0.466, 0.023);
    ball(face, 0xff8d8a, d * 0.313, -0.075, 0.379, 0.073, 0.038, 0.024);
    ball(g, i === 4 ? ink : fur, d * 0.206, 0.109, 0.182, 0.149, 0.11, 0.168);
    if (i === 2)
      ball(face, 0xa13d55, d * 0.063, -0.123, 0.538, 0.027, 0.043, 0.016);
    if (i === 1 || i === 5)
      for (let j = 0; j < 2; j++)
        box(
          face,
          0x614039,
          d * 0.423,
          -0.113 - j * 0.066,
          0.398,
          0.236,
          0.016,
          0.014,
          0.006,
        ).rotation.z = d * (0.14 - j * 0.32);
  }
  if (i === 2) ball(face, 0xff7e93, 0, -0.126, 0.426, 0.18, 0.126, 0.116);
  else {
    ball(face, milk, 0, -0.14, 0.408, 0.159, 0.102, 0.065);
    ball(
      face,
      i === 0 || i === 5 ? 0xfc7c8e : ink,
      0,
      -0.089,
      0.473,
      0.067,
      0.045,
      0.041,
    );
    if (i === 0 || i === 5)
      box(face, 0xffffff, 0, -0.225, 0.454, 0.092, 0.083, 0.031, 0.014);
  }
  return g;
}
export function food(parent, i) {
  let g = group(parent);
  g.rotation.x = -0.57;
  if (i === 0) {
    cyl(g, 0xff7814, 0, -0.052, 0, 0.209, 0.81, "y", 0.026);
    ball(g, 0xff7814, 0, 0.349, 0, 0.208, 0.07, 0.208);
    for (let d of [-1, 0, 1])
      ball(g, leaf, d * 0.107, 0.464, 0, 0.077, 0.217, 0.058).rotation.z =
        -d * 0.72;
    for (let k = 0; k < 3; k++)
      box(
        g,
        0xc94f10,
        ((k % 2) - 0.5) * 0.12,
        0.195 - k * 0.153,
        0.182 - k * 0.032,
        0.102,
        0.023,
        0.024,
        0.01,
      );
    g.rotation.z = -0.65;
  } else if (i === 1) {
    ball(g, 0x258be5, 0.078, 0, 0, 0.424, 0.281, 0.178);
    cyl(g, 0x25bfef, -0.373, 0, 0, 0.035, 0.289, "x", 0.264, 4);
    ball(g, ink, 0.268, 0.037, 0.138, 0.055);
    ball(g, 0x00d8ef, -0.057, -0.042, 0.142, 0.145, 0.085, 0.045);
  } else if (i === 2) {
    for (let d of [-1, 1])
      ball(g, 0xf83835, d * 0.136, 0, 0, 0.256, 0.343, 0.319).rotation.z =
        -d * 0.21;
    cyl(g, 0x783d22, 0, 0.344, 0, 0.042, 0.306);
    ball(g, leaf, 0.132, 0.427, 0, 0.189, 0.092, 0.062).rotation.z = 0.51;
    ball(g, milk, -0.208, 0.144, 0.262, 0.049, 0.065, 0.03);
  } else if (i === 3) {
    box(g, milk, 0, 0, 0, 0.722, 0.208, 0.205, 0.093);
    for (let d of [-1, 1])
      for (let s of [-1, 1]) ball(g, milk, 0.335 * d, 0.089 * s, 0, 0.143);
    g.rotation.z = 0.56;
  } else if (i === 4) {
    for (let d of [-1, 1]) {
      cyl(g, 0x71bd26, d * 0.111, 0, 0, 0.102, 0.921);
      for (let y of [-0.299, 0.041, 0.376])
        cyl(g, 0x2c893b, d * 0.111, y, 0, 0.109, 0.049);
      ball(g, leaf, 0.24 * d, 0.157 * d, 0, 0.106, 0.267, 0.059).rotation.z =
        -0.84 * d;
    }
    g.rotation.z = -0.43;
  } else {
    box(g, 0xffc529, 0, 0, 0, 0.791, 0.56, 0.476, 0.068);
    for (let [x, y, r] of [
      [-0.219, -0.081, 0.084],
      [0.172, -0.118, 0.061],
      [0.023, 0.11, 0.093],
      [0.279, 0.14, 0.041],
    ])
      cyl(g, 0xe58b08, x, y, 0.24, r, 0.021, "z");
    g.rotation.y = 0.47;
    g.rotation.z = 0.13;
  }
  return g;
}
export function cottage(parent) {
  const g = group(parent);
  box(g, 0xe04936, 0, 0.641, 0, 1.99, 1.3, 1.417, 0.055);
  for (let d of [-1, 1]) {
    box(g, milk, 0.942 * d, 0.654, 0.701, 0.126, 1.31, 0.113, 0.025);
    box(g, 0x275075, 0, 1.58, d * 0.45, 2.394, 0.191, 1.225, 0.071).rotation.x =
      d * 0.584;
    box(g, milk, d * 0.604, 0.795, 0.731, 0.388, 0.446, 0.087, 0.028);
    box(g, 0x90edff, d * 0.604, 0.795, 0.782, 0.292, 0.352, 0.031, 0.015);
    box(g, milk, d * 0.604, 0.795, 0.81, 0.041, 0.359, 0.021, 0.008);
  }
  box(g, 0x984731, 0.617, 1.789, -0.203, 0.333, 0.71, 0.355);
  box(g, milk, 0, 0.474, 0.753, 0.694, 0.958, 0.128);
  box(g, 0x087a7c, 0, 0.443, 0.831, 0.533, 0.921, 0.087);
  ball(g, 0xffc42e, 0.158, 0.429, 0.899, 0.051);
  for (let d of [-1, 1])
    ball(g, 0xffeb8a, 0.054 * d, 0.632, 0.885, 0.062, 0.102, 0.028).rotation.z =
      -0.69 * d;
  return g;
}
function fir(g, x, z, size) {
  const a = group(g, x, 0, z);
  a.scale.setScalar(size);
  cyl(a, 0x986748, 0, 0.27, 0, 0.12, 0.54);
  cyl(a, 0x147b64, 0, 0.828, 0, 0.084, 1.09, "y", 0.68, 9);
  cyl(a, 0x27ad79, 0, 1.313, 0, 0.038, 1.167, "y", 0.535, 9);
  shadow(a, 0, 0.012, 0, 1.51, 1.14, 0.2);
}
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [arr[j], arr[i]] = [arr[i], arr[j]];
  }
  return arr;
}
// The meadow has continuous movement. Walkable positions end at the porch and the tree line.
export function meadow(scene, index, party, found, hero) {
  const root = group(scene),
    targets = [],
    dancers = [],
    plates = [];
  const ground = box(root, 0xa6df65, 0, -0.194, 0, 9.42, 0.399, 7.61, 0.195);
  box(root, 0xa77445, 0, -0.482, 0, 9.287, 0.403, 7.47, 0.19);
  box(root, 0x75b550, 0, -0.277, 0, 9.425, 0.232, 7.617, 0.106);
  let home = cottage(root);
  home.position.set(0, 0, -2.815);
  shadow(root, 0, 0.022, -2.85, 3.42, 2.5, 0.24);
  const goalHome = new T.Vector3(0, 0, -1.32);
  for (let s of [-1, 1]) {
    fir(root, 3.982 * s, -2.85, 1.047);
    fir(root, 2.833 * s, -3.138, 0.739);
    fir(root, 4.198 * s, -1.93, 0.55);
    for (let j = 0; j < 4; j++) {
      const a = group(
        root,
        s * (3.234 + (j % 2) * 0.763),
        0.018,
        j < 2 ? 3.29 : -2.382,
      );
      for (let k = 0; k < 3; k++)
        ball(
          a,
          0x459e49,
          (k - 1) * 0.131,
          0.115,
          0,
          0.079,
          0.185,
          0.064,
        ).rotation.z = (1 - k) * 0.62;
      ball(a, j % 2 === 0 ? 0xff8796 : milk, 0.064, 0.251, 0, 0.12);
      ball(a, 0xffb100, 0.07, 0.306, 0.085, 0.057);
    }
  }
  for (let [x, z, w] of [
    [-2, 1, 1.25],
    [1, -0.3, 1.75],
    [3, 2, 1.03],
    [-2.56, -1.1, 0.83],
    [0.6, 2.31, 1.6],
  ])
    cyl(root, 0xb4e571, x, 0.007, z, w, 0.009, "y", w, 32).scale.z = 0.42;
  let actor,
    traveler,
    foodGoal,
    held,
    phase = 0,
    lead = 0;
  const loc = (x, z) => new T.Vector3(x, 0, z);
  let foot = loc(0, party ? 0.715 : 0.5);
  function target(obj, point, r = 1.2, height = 1.5) {
    let area = box(
      root,
      0xffffff,
      point.x,
      height / 2,
      point.z,
      r,
      height,
      r,
      0,
    );
    area.visible = false;
    obj.traverse((m) => {
      if (m.isMesh) {
        m.userData.goal = point;
        targets.push(m);
      }
    });
    area.userData.goal = point;
    targets.push(area);
    return area;
  }
  target(home, goalHome, 1.26, 0.72);
  if (party) {
    let seats = [
      [-2.32, 0.29],
      [2.32, 0.29],
      [-1.53, 2.389],
      [1.53, 2.389],
      [-3.54, 1.976],
      [3.54, 1.976],
    ];
    found.forEach((v, i) => {
      if (!v) return;
      let [x, z] = seats[dancers.length],
        a = pet(root, i);
      a.position.set(x, 0, z);
      a.scale.setScalar(1.27);
      dancers.push(a);
      shadow(root, x, 0.023, z, 1.61, 1, 0.29);
    });
  } else {
    let places = [
      [-3.1, -0.86],
      [-2.759, 1.95],
      [3.1, -0.86],
      [2.759, 1.95],
    ];
    const animalSpot = places.splice(index % 4, 1)[0];
    actor = loc(...animalSpot);
    traveler = group(root, actor.x, 0.021, actor.z);
    shadow(traveler, 0, 0.009, 0, 1.68, 1.35, 0.25);
    let buddy = pet(traveler, index);
    buddy.scale.setScalar(1.18);
    target(buddy, actor, 1.41, 1.39);
    let opts = shuffle([
      index,
      ...shuffle([0, 1, 2, 3, 4, 5].filter((i) => i !== index)).slice(0, 2),
    ]);
    opts.forEach((fi, j) => {
      let p = loc(...places[j]);
      let plate = group(root, p.x, 0, p.z);
      shadow(plate, 0, 0.029, 0, 1.593, 1.513, 0.257);
      cyl(plate, 0x349f99, 0, 0.108, 0, 0.654, 0.184);
      cyl(plate, 0xfff8db, 0, 0.195, 0, 0.592, 0.083);
      let treat = food(plate, fi);
      treat.position.y = 0.639;
      treat.scale.setScalar(1.09);
      let area = target(plate, p, 1.45, 1.13);
      plates.push({ plate, area, treat, p, fi });
      if (fi === index) foodGoal = p;
    });
    held = food(hero, index);
    held.scale.setScalar(2.12);
    held.position.set(1.72, 2.287, 1.023);
    held.visible = false;
  }
  targets.push(ground);
  let marker = group(root);
  marker.visible = false;
  cyl(marker, 0xf15d39, 0, 0, 0, 0.212, 0.305, "y", 0.012, 6);
  cyl(marker, 0xf15d39, 0, 0.215, 0, 0.102, 0.21);
  let destination = null;
  function goal() {
    return [foodGoal, actor, goalHome][phase];
  }
  function aim(x, z) {
    if (party) return;
    destination = loc(
      T.MathUtils.clamp(x, -3.81, 3.81),
      T.MathUtils.clamp(z, -1.39, 2.93),
    );
  }
  function steer(i) {
    if (party) return;
    const dest = destination || foot;
    aim(dest.x + [0, -0.84, 0, 0.84][i], dest.z + [-0.768, 0, 0.768, 0][i]);
  }
  function showHint() {
    if (party) return;
    marker.visible = true;
    marker.position.copy(goal());
    marker.position.y = [1.66, 2.39, 1.32][phase];
  }
  function tapAt(m, p) {
    if (party) return;
    const a = m.userData.goal || p;
    aim(a.x, a.z);
  }
  function follow() {
    const diff = foot.clone().sub(traveler.position);
    diff.y = 0;
    if (diff.length() > 1.3) {
      let back = diff.normalize().multiplyScalar(-1.3);
      traveler.position.copy(foot).add(back);
      traveler.position.y = 0.021;
      traveler.rotation.y = Math.atan2(-back.x, -back.z);
    }
  }
  function update(dt, time, calm, activity, started) {
    if (party) {
      dancers.forEach((pet, i) => {
        let dance = activity === "dance",
          t = time - started;
        let v = dance
          ? Math.min(1, t * 5, Math.max(0, (2.64 - t) * 6)) * (calm ? 0.19 : 1)
          : 0;
        pet.rotation.z = v * 0.241 * Math.sin(t * 9.5 + i * 0.61);
        pet.position.y = v * 0.436 * Math.abs(Math.sin(t * 4.75 + i * 0.39));
      });
      return {};
    }
    if (!destination || phase === 3) return {};
    let dx = destination.x - foot.x,
      dz = destination.z - foot.z,
      dist = Math.hypot(dx, dz);
    let f = Math.min(1, (dt * (calm ? 6.15 : 4.5)) / Math.max(0.001, dist));
    foot.lerp(destination, f);
    lead += dist * f;
    let result = {
      heading: Math.atan2(dx, dz),
      q: calm ? 0 : (lead / 1.16) % 1,
    };
    if (phase === 2) {
      follow();
      if (!calm)
        traveler.position.y = 0.021 + Math.abs(Math.sin(lead * 4.3)) * 0.086;
    }
    if (
      phase < 3 &&
      foot.distanceTo(goal()) <
        (phase === 2 ? 0.56 : phase === 1 ? 1.12 : 0.676)
    ) {
      marker.visible = false;
      destination = null;
      result.heading = 0;
      result.q = 0;
      phase++;
      result.phase = phase;
      if (phase === 1) {
        held.visible = true;
        for (let item of plates) {
          item.plate.visible = false;
          item.area.userData.goal = null;
          targets.splice(targets.indexOf(item.area), 1);
          item.plate.traverse((m) => {
            if (m.isMesh) targets.splice(targets.indexOf(m), 1);
          });
        }
      } else if (phase === 2) {
        held.visible = false;
        traveler.position.set(actor.x, 0.021, actor.z);
        traveler.rotation.y = actor.x > 0 ? -0.31 : 0.31;
      }
    } else if (f === 1) {
      if (phase === 2) {
        traveler.rotation.y = 0;
        traveler.position.y = 0.021;
      }
      destination = null;
      result.heading = 0;
      result.q = 0;
      if (
        phase === 0 &&
        plates.some((item) => foot.distanceTo(item.p) < 0.74)
      ) {
        showHint();
        result.wrong = true;
      }
    }
    return result;
  }
  return {
    root,
    targets,
    party,
    index,
    foot,
    steer,
    tapAt,
    showHint,
    update,
    busy: () => !!destination,
    stage: () => phase,
    dispose() {
      root.removeFromParent();
      held?.removeFromParent();
    },
  };
}
