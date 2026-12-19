import * as T from "three";
import { group, box, star, shadow, cyl, ball } from "./models.js";
// A dot is a gap. S is home, * a star, B a button, and = a bridge.
export const levels = [
  ["Första turen", ["S--*"]],
  ["Svängen", ["..--*", "..-..", "S-*.."]],
  ["Blomsterön", ["*-.-*", ".-.-.", ".-S-.", "..-..", "..*.."]],
  ["Blå bron", ["..B..", "..-..", "S--=*", ".-...", ".*..."]],
  ["Sjöstaden", ["*--..*", "..-..-", "B-S-=-", ".....-", ".*----"]],
  [
    "Stjärnön",
    ["*--.*--*", "..-.-..-", "B.-.-..-", "---.=---", "..-.-..-", "*---S..*"],
  ],
  ["Nyckeln", ["..K..", "..-..", "S--D*"]],
  ["Vinden", ["*--..K", "..-..-", "*-D---", "....-.", "....S."]],
  ["Två lås", ["*--...*", "..D...D", "..--S--", "..-....", "K---*.."]],
  ["Fjärilen", ["*--..-*", "-.-..D-", "D.-..-.", "-.--S--", "K--...*"]],
  ["Hamnen", ["K--..B", "..-..-", "S--D--", ".....=", "*----*"]],
  ["Fyrtornet", ["*---D-*", "....-..", "K--.-..", "..=.-..", "B---S-*"]],
  [
    "Över ån",
    ["*--..K.", "..D..-.", "..--=--", "..-...-", "S--.*.-", "..B.---"],
  ],
  [
    "Piratskeppet",
    ["*--.B--*", "..-.-...", "..--D--*", "..-.=...", "K--.---*", "..S....."],
  ],
  [
    "Slottsbron",
    ["*--..--*", "-.=..D..", "-.--S-..", "-.-.-...", "*.B.-=-*", "....K..."],
  ],
  ["Två nycklar", ["K--...*", "..-...F", "S--D---", ".....-.", "*F---Q."]],
  [
    "Sagoskogen",
    ["*---.K-*", "...F.-..", "Q-.---..", ".-.-.D..", ".--S.---", "...*...*"],
  ],
  [
    "Regnbågen",
    [
      "*--D--B",
      "......-",
      "Q--=---",
      "F.....-",
      "*--.K=-",
      "..-...-",
      "..*.S--",
    ],
  ],
  [
    "Labyrinten",
    [
      "*--.K--*",
      "..F.-..-",
      "B--.-..D",
      "-.-.=..-",
      "-.---.Q-",
      "..-.-..-",
      "*-S.*..*",
    ],
  ],
  [
    "Stjärnfest",
    [
      "*--..--*",
      "..F..D..",
      "Q---.-B.",
      "...D..-.",
      "*--S--K.",
      "..-..-..",
      "*--..=-*",
    ],
  ],
];
// K opens round D locks, Q opens square F locks. Both keys are reusable.
function keyModel(parent, square) {
  const obj = group(parent, 0, 0.31, 0);
  const tone = square ? 0x04805b : 0xe63663;
  obj.rotation.x = -0.965;
  obj.rotation.z = -0.78;
  if (square) {
    for (let s of [-1, 1]) {
      box(obj, tone, s * 0.163, 0.186, 0, 0.105, 0.414, 0.124, 0.04);
      box(obj, tone, 0, 0.186 + s * 0.156, 0, 0.378, 0.112, 0.124, 0.04);
    }
  } else {
    const mesh = ball(obj, tone, 0, 0.18, 0, 0.23, 0.23, 0.065);
    cyl(obj, 0xfff9d7, 0, 0.18, 0.058, 0.107, 0.033, "z");
  }
  box(obj, tone, 0, -0.19, 0, 0.119, 0.511, 0.114, 0.032);
  for (let j = 0; j < 2; j++)
    box(obj, tone, 0.078, -0.384 + j * 0.155, 0, 0.218, 0.107, 0.112, 0.028);
  return obj;
}
function lockModel(parent, square) {
  const obj = group(parent, 0, 0.32, 0);
  obj.rotation.x = -0.87;
  const tone = square ? 0x04805b : 0xe63663;
  const shackle = 0x4c526e;
  for (let s of [-1, 1])
    box(obj, shackle, 0.172 * s, 0.19, 0, 0.092, 0.291, 0.126, 0.04);
  box(obj, shackle, 0, 0.326, 0, 0.418, 0.098, 0.124, 0.047);
  if (square) box(obj, tone, 0, -0.09, 0.018, 0.612, 0.545, 0.227, 0.064);
  else cyl(obj, tone, 0, -0.09, 0.018, 0.313, 0.219, "z");
  if (square) box(obj, 0xfff9d7, 0, -0.044, 0.149, 0.17, 0.17, 0.043, 0.01);
  else cyl(obj, 0xfff9d7, 0, -0.044, 0.15, 0.091, 0.042, "z");
  box(obj, 0xfff9d7, 0, -0.16, 0.147, 0.081, 0.171, 0.039, 0.013);
  return obj;
}

const dirs = [
  [0, -1],
  [-1, 0],
  [0, 1],
  [1, 0],
];
const key = (x, y) => x + "," + y;
export function field(scene, idx) {
  const [name, map] = levels[idx],
    rows = map.length,
    cols = map[0].length;
  const root = group(scene),
    targets = [],
    tiles = new Map(),
    stars = new Map(),
    bridges = [];
  const keys = new Map(),
    locks = new Map(),
    open = new Set();
  function clickable(model, k) {
    model.traverse((m) => {
      if (m.isMesh) {
        m.userData.tile = k;
        targets.push(m);
      }
    });
  }
  function take(model) {
    model.removeFromParent();
    model.traverse((m) => {
      let index = targets.indexOf(m);
      if (index >= 0) targets.splice(index, 1);
    });
  }
  let button = null,
    pos,
    pressed = false;
  const point = (x, y) => [x - (cols - 1) / 2, y - (rows - 1) / 2];
  const baseColors = [
    0x9adc64, 0xa9eace, 0x94df76, 0xffcf79, 0x9adfe6, 0xb7aaed,
  ];
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const ch = map[y][x];
      if (ch === ".") continue;
      let k = key(x, y),
        [a, b] = point(x, y),
        t = group(root, a, 0, b);
      t.userData.tile = k;
      tiles.set(k, t);
      let bridge = ch === "=";
      if (bridge) bridges.push(t);
      let inner = group(t);
      t.userData.inner = inner;
      box(
        inner,
        bridge ? 0x276aab : 0x597487,
        0,
        -0.291,
        0,
        0.99,
        0.377,
        0.99,
        0.103,
      );
      box(
        inner,
        bridge ? 0x42a4fa : baseColors[idx % baseColors.length],
        0,
        -0.135,
        0,
        0.998,
        0.256,
        0.998,
        0.09,
      );
      box(
        inner,
        bridge ? 0x96e5ff : 0xfff4d7,
        0,
        -0.027,
        0,
        0.895,
        0.069,
        0.895,
        0.044,
      );
      if (bridge) {
        for (let s of [-1, 0, 1])
          box(inner, 0x2485d7, 0, 0.019, s * 0.245, 0.749, 0.038, 0.105, 0.018);
        inner.position.y = -0.42;
      }
      let clicker = box(t, 0xffffff, 0, -0.18, 0, 1, 0.386, 1, 0);
      clicker.visible = false;
      clicker.userData.tile = k;
      targets.push(clicker);
      if (ch === "S") pos = k;
      if ("KQDF".includes(ch)) {
        const pickup = "KQ".includes(ch),
          square = "QF".includes(ch);
        const model = (pickup ? keyModel : lockModel)(t, square);
        const map = pickup ? keys : locks;
        map.set(k, { model, tag: square ? "Q" : "K" });
        clickable(model, k);
      }
      if (ch === "B") {
        let puck = group(t);
        button = { k, puck };
        cyl(puck, 0x194568, 0, 0.062, 0, 0.406, 0.112);
        cyl(puck, 0x1591ff, 0, 0.148, 0, 0.354, 0.142);
        cyl(puck, 0xa6fffe, 0, 0.222, 0, 0.216, 0.02);
        cyl(puck, 0x1172da, 0, 0.238, 0, 0.133, 0.024);
      }
      if (ch === "*") {
        let prize = group(t);
        shadow(prize, 0, 0.028, 0, 0.86, 0.75, 0.28);
        let token = star(prize, 0, 0.451, 0, 0.357);
        token.rotation.x = -0.64;
        star(token, 0, 0, 0.433, 0.758, 0xffdf3d);
        token.traverse((m) => {
          if (m.isMesh) {
            m.userData.tile = k;
            targets.push(m);
          }
        });
        stars.set(k, { prize, token });
      }
    }
  const total = stars.size;
  const glow = box(root, 0x2ae9af, 0, 0.047, 0, 0.93, 0.066, 0.93, 0.056);
  glow.visible = false;
  const pointer = group(root);
  pointer.visible = false;
  cyl(pointer, 0xf66c38, 0, 0, 0, 0.196, 0.289, "y", 0.008, 5);
  cyl(pointer, 0xf66c38, 0, 0.198, 0, 0.091, 0.19);
  function place(k) {
    return tiles.get(k).position;
  }
  function near(k, d) {
    let [x, y] = k.split(",").map(Number);
    return key(x + dirs[d][0], y + dirs[d][1]);
  }
  function can(k) {
    return (
      tiles.has(k) &&
      !locks.has(k) &&
      (pressed || !bridges.includes(tiles.get(k)))
    );
  }
  function path(seq) {
    let k = pos,
      steps = [],
      collected = new Set(open),
      raised = pressed;
    for (let d of seq) {
      let next = near(k, d);
      if (locks.has(next) && !collected.has(locks.get(next).tag)) break;
      if (keys.has(next)) collected.add(keys.get(next).tag);
      if (!tiles.has(next) || (!raised && bridges.includes(tiles.get(next))))
        break;
      if (button?.k === next) raised = true;
      steps.push(next);
      k = next;
    }
    return steps;
  }
  function routes(goal) {
    const seen = new Set([pos]),
      queue = [[pos, []]];
    for (let [k, steps] of queue) {
      if (goal(k)) return steps;
      for (let i = 0; i < 4; i++) {
        let next = near(k, i);
        if (seen.has(next) || !can(next)) continue;
        seen.add(next);
        queue.push([next, [...steps, next]]);
      }
    }
    return [];
  }
  function objective() {
    const route = routes((k) => keys.has(k) || (!pressed && button?.k === k));
    return route[route.length - 1];
  }
  function message() {
    const target = objective();
    if (keys.has(target)) {
      const title = keys.get(target).tag === "Q" ? "fyrkantiga" : "runda";
      return "Hämta den " + title + " nyckeln!";
    }
    if (target) return "Gå till den blå knappen för att höja bron.";
    return idx === 0
      ? "Tryck på stjärnan eller använd pilarna."
      : "Samla alla stjärnor!";
  }
  function hint() {
    const target = objective();
    let first = routes((k) => (target ? k === target : stars.has(k)))[0];
    if (!first) return;
    glow.position.copy(place(first));
    glow.position.y = 0.048;
    glow.visible = true;
    pointer.position.copy(place(first));
    pointer.position.y = stars.has(first) || keys.has(first) ? 1.28 : 0.799;
    pointer.visible = true;
  }
  function arrive(k) {
    pos = k;
    glow.visible = pointer.visible = false;
    if (button?.k === k && !pressed) {
      pressed = true;
      button.puck.position.y = -0.127;
      for (let b of bridges) b.userData.inner.position.y = 0;
      return "bridge";
    }
    if (keys.has(k)) {
      const { model, tag } = keys.get(k);
      take(model);
      keys.delete(k);
      open.add(tag);
      for (let [slot, lock] of locks)
        if (lock.tag === tag) {
          take(lock.model);
          locks.delete(slot);
        }
      return "key";
    }
    if (stars.has(k)) {
      let p = stars.get(k).prize;
      p.removeFromParent();
      stars.delete(k);
      for (let i = targets.length - 1; i >= 0; i--)
        if (targets[i].userData.tile === k && targets[i].visible)
          targets.splice(i, 1);
      return stars.size ? "star" : "done";
    }
    return "step";
  }
  function animate(t) {
    for (let { token } of stars.values()) {
      token.position.y = 0.464 + Math.sin(t * 2) * 0.054;
      token.rotation.y = Math.sin(t * 1.7) * 0.27;
    }
  }
  return {
    name,
    root,
    cols,
    rows,
    targets,
    total,
    stars,
    place,
    arrive,
    hint,
    animate,
    path,
    current: () => pos,
    message,
    walkTo: (target) => routes((k) => k === target),
    step: (i) => {
      let to = near(pos, i);
      return can(to) ? [to] : [];
    },
  };
}
