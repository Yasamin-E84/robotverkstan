import { createRace, tracks } from "./race.js";
import * as T from "three";
import { playground } from "./park.js";
import { group, lights, robot, platform, shadow, shades } from "./models.js";
import { levels, field } from "./board.js";
import { pickDance, poseDance } from "./dance.js";
import { friends, pet, food, cottage, meadow } from "./rescue.js";
import { icon } from "./icons.js";
const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s)),
  by = (id) => document.getElementById(id);
const tap = (id, fn) => (by(id).onclick = fn);
const set = (id, text) => (by(id).textContent = text);
const say = (text) => set("live", text);
const parts = ["Huvud", "Kropp", "Armar", "Ben", "Glasögon"],
  colors = ["Gul", "Blå", "Grön", "Röd", "Lila", "Rosa"];
const variants = [
  ["Kompis", "Katt", "Stjärnögon", "Propeller", "Keps", "Kanin"],
  ["Blixt", "Batteri", "Stjärna", "Högtalare", "Hjärta", "Musik"],
  ["Klor", "Boxhandskar", "Magneter", "Borrar", "Raketer", "Vantar"],
  ["Skor", "Hjul", "Tassar", "Skärmar och hjul", "Stövlar", "Rymdskor"],
  [
    "Utan glasögon",
    "Runda glasögon",
    "Fyrkantiga glasögon",
    "Stjärnglasögon",
    "Hjärtglasögon",
    "Solglasögon",
  ],
];
const storageKey = "robotverkstan-v1";
let found = Array(friends.length).fill(false),
  mission = null;
let garage = [null, null, null];
let ids = [0, 0, 0, 0, 0],
  paint = [0, 0, 0, 0, 3],
  linked = true,
  mute = true,
  quiet = matchMedia("(prefers-reduced-motion: reduce)").matches,
  won = Array(levels.length).fill(false);
try {
  const data = JSON.parse(localStorage.getItem(storageKey));
  const valid = (a) =>
    Array.isArray(a) &&
    (a.length === 4 || a.length === 5) &&
    a.every((n) => Number.isInteger(n) && n >= 0 && n < 6);
  if (data && valid(data.ids) && valid(data.paint)) {
    ids = data.ids;
    ids[4] ??= 0;
    paint = data.paint;
    paint[4] ??= 3;
    linked = !!data.linked;
    quiet = !!data.quiet;
    mute = !!data.mute;
    if (Array.isArray(data.garage) && data.garage.length === 3)
      garage = data.garage.map((g) =>
        g && valid(g.ids) && valid(g.paint)
          ? {
              ...g,
              ids: [...g.ids.slice(0, 4), g.ids[4] ?? 0],
              paint: [...g.paint.slice(0, 4), g.paint[4] ?? 3],
            }
          : null,
      );
    if (Array.isArray(data.found)) found = found.map((_, i) => !!data.found[i]);
    if (Array.isArray(data.won)) won = won.map((_, i) => Boolean(data.won[i]));
  }
} catch {}
function save() {
  try {
    localStorage.setItem(
      storageKey,
      JSON.stringify({ ids, paint, linked, quiet, mute, won, garage, found }),
    );
    savedOk = true;
  } catch {
    savedOk = false;
  }
}
let ctx;
const voices = new Set();
function silence() {
  for (const tone of voices) {
    try {
      tone.stop();
    } catch {}
  }
  voices.clear();
}
function sound(notes = [440], duration = 0.099) {
  if (mute) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    notes.forEach((hz, i) => {
      const osc = ctx.createOscillator(),
        v = ctx.createGain();
      let t = ctx.currentTime + i * duration;
      osc.type = "sine";
      osc.frequency.value = hz;
      v.gain.setValueAtTime(0.0001, t);
      v.gain.exponentialRampToValueAtTime(0.059, t + 0.021);
      v.gain.exponentialRampToValueAtTime(0.0001, t + duration + 0.126);
      voices.add(osc);
      osc.onended = () => voices.delete(osc);
      osc.connect(v).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + duration + 0.14);
    });
  } catch {}
}
// Short synthesized effects. A brief cooldown keeps impacts from piling up.
const fxLast = new Map();
function effect(kind) {
  if (mute) return;
  const now = performance.now(),
    gap = kind === "impact" ? 170 : kind === "roll" ? 260 : 58;
  if (now - (fxLast.get(kind) ?? -1000) < gap) return;
  fxLast.set(kind, now);
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    function glide(hz, end, duration, vol = 0.036, delay = 0, type = "sine") {
      let o = ctx.createOscillator(),
        v = ctx.createGain(),
        t = ctx.currentTime + delay;
      o.type = type;
      o.frequency.setValueAtTime(hz, t);
      o.frequency.exponentialRampToValueAtTime(end, t + duration);
      v.gain.setValueAtTime(0.0001, t);
      v.gain.exponentialRampToValueAtTime(vol, t + 0.009);
      v.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      o.connect(v).connect(ctx.destination);
      voices.add(o);
      o.onended = () => voices.delete(o);
      o.start(t);
      o.stop(t + duration + 0.02);
    }
    switch (kind) {
      case "turbo":
        glide(112, 777, 0.76, 0.039, 0, "triangle");
        glide(145, 942, 0.57, 0.029, 0.111);
        break;
      case "start":
        glide(161, 521, 0.72, 0.038, 0, "triangle");
        glide(523, 1047, 0.43, 0.043);
        break;
      case "jump":
        glide(210, 886, 0.47, 0.041);
        break;
      case "star":
        glide(748, 840, 0.18, 0.032);
        glide(1047, 1319, 0.22, 0.035, 0.076);
        break;
      case "steer":
        glide(363, 222, 0.134, 0.02);
        break;
      case "bump":
      case "land":
        glide(129, 49, 0.246, 0.052, 0, "triangle");
        break;
      case "kick":
        glide(223, 46, 0.241, 0.093);
        glide(560, 107, 0.113, 0.033, 0, "triangle");
        break;
      case "grab":
        glide(228, 512, 0.28, 0.054);
        glide(520, 730, 0.148, 0.033, 0.093);
        break;
      case "place":
        glide(436, 218, 0.157, 0.047, 0, "triangle");
        glide(309, 197, 0.147, 0.028);
        break;
      case "roll":
        glide(119, 146, 0.36, 0.012);
        break;
      case "impact":
        glide(344, 172, 0.086, 0.035, 0, "triangle");
        break;
    }
  } catch {}
}

for (let tag of all("i[data-i]")) tag.outerHTML = icon(tag.dataset.i);
const canvas = $("#world"),
  dialog = $("#dialog");
let renderer;
try {
  renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
} catch {
  document.body.innerHTML =
    "<dialog open><h2>3D är avstängt</h2><p>Öppna spelet i en webbläsare med WebGL 2, till exempel Safari eller Chrome.</p></dialog>";
  throw Error("WebGL2 required");
}
renderer.setClearColor(0, 0);
const scene = new T.Scene(),
  cam = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 150),
  stage = group(scene),
  turntable = group(scene),
  ray = new T.Raycaster();
lights(scene);
platform(stage);
let player,
  footShade,
  tab = 0,
  angle = -0.19,
  desired = angle,
  drag,
  activity = "",
  started = 0,
  t = 0,
  previous = 0,
  dirty = true,
  board = null,
  level = 0,
  route = [],
  motion = null,
  pending = null,
  done = false;
const thumbs = new Map();
function layout() {
  if (race) {
    let w = innerWidth,
      h = innerHeight,
      r = Math.min(devicePixelRatio || 1, 1.6, Math.sqrt(1520000 / (w * h)));
    Object.assign(canvas.style, {
      left: "0",
      top: "0",
      width: w + "px",
      height: h + "px",
    });
    renderer.setSize(Math.round(w * r), Math.round(h * r), false);
    race.resize(w, h);
    dirty = true;
    return;
  }
  const rect = by("viewport").getBoundingClientRect();
  let w = Math.max(1, rect.width),
    h = Math.max(1, rect.height),
    r = Math.min(devicePixelRatio || 1, 2, Math.sqrt(1700000 / (w * h)));
  Object.assign(canvas.style, {
    left: rect.x + "px",
    top: rect.y + "px",
    width: w + "px",
    height: h + "px",
  });
  renderer.setSize(Math.round(w * r), Math.round(h * r), false);
  let height = board
    ? Math.max(board.rows * 0.884 + 1.61, ((board.cols + 0.66) * h) / w)
    : Math.max(7.48, (7.46 * h) / w);
  if (mission) height = Math.max(8.4, (10.16 * h) / w);
  if (park) height = Math.max(11.88, (15.48 * h) / w);
  const pitch = park ? 0.862 : mission ? 0.798 : board ? 1.015 : 0.214;
  const center = park ? 0.82 : mission ? 0.58 : board ? 0.43 : 2.19;
  cam.left = (-height * w) / h / 2;
  cam.right = -cam.left;
  cam.top = height / 2;
  cam.bottom = -cam.top;
  cam.position.set(0, center + Math.sin(pitch) * 26, Math.cos(pitch) * 26);
  cam.lookAt(0, center, 0);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  dirty = true;
}
function preview(part, id, color) {
  let idKey = part + "-" + id + "-" + color;
  if (part === 4) idKey += "-" + ids[0] + "-" + paint[0];
  if (part === 0) idKey += "-" + ids[4] + "-" + paint[4];
  if (!thumbs.has(idKey)) {
    let s = new T.Scene();
    lights(s);
    let types = [...ids],
      hues = [...paint];
    types[part] = id;
    hues[part] = color;
    let obj = robot(s, types, hues, part === 4 ? 0 : part);
    let cam2 = new T.OrthographicCamera(-2.1, 2.1, 1.6, -1.6, 0.1, 40);
    const mid = new T.Box3().setFromObject(obj.root);
    const center = mid.getCenter(new T.Vector3()),
      size = mid.getSize(new T.Vector3());
    obj.root.position.copy(center).multiplyScalar(-1);
    let h = Math.max(size.y + 0.38, size.x / 1.27 + 0.35);
    if (part === 2) h += 0.2;
    cam2.top = h / 2;
    cam2.bottom = -cam2.top;
    cam2.right = h * 0.646;
    cam2.left = -cam2.right;
    cam2.position.set(
      part === 4 ? 0 : part === 3 ? 5.8 : part === 2 ? 5 : 2.6,
      part === 3 ? 4.3 : 1.83,
      11,
    );
    cam2.lookAt(0, 0, 0);
    cam2.updateProjectionMatrix();
    renderer.setSize(220, 170, false);
    renderer.render(s, cam2);
    if (thumbs.size > 100) thumbs.delete(thumbs.keys().next().value);
    thumbs.set(idKey, canvas.toDataURL("image/png"));
    dirty = true;
  }
  return thumbs.get(idKey);
}
function makeButton(parent, label, content, fn) {
  let b = document.createElement("button");
  b.setAttribute("aria-label", label);
  b.innerHTML = content;
  b.onclick = fn;
  by(parent).append(b);
  return b;
}
const press = (b, value) => b.setAttribute("aria-pressed", String(value));
parts.forEach((label, i) => {
  makeButton(
    "tabs",
    label,
    icon(["head", "chest", "fist", "feet", "glasses"][i]) + label,
    () => {
      tab = i;
      controls();
      sound([415 + i * 40]);
    },
  );
});
colors.forEach((label, i) => {
  let b = makeButton("colors", label, icon("check"), () => {
    if (tab === 4) {
      paint[4] = i;
      if (!ids[4]) ids[4] = 1;
    } else if (linked) paint.fill(i, 0, 4);
    else paint[tab] = i;
    change();
    sound([330 + i * 45]);
  });
  b.style.setProperty("--swatch", shades[i]);
});
for (let i = 0; i < 6; i++)
  makeButton(
    "parts",
    "",
    '<img alt="" draggable="false">' + icon("check"),
    () => {
      ids[tab] = i;
      change();
      sound([523, 659]);
      say(variants[tab][i]);
    },
  );
function controls() {
  by("link").hidden = tab === 4;
  set("paintLabel", tab === 4 ? "Färg på bågarna" : "Färg");
  all("#tabs button").forEach((b, i) => press(b, tab === i));
  all("#parts button").forEach((b, i) => {
    b.setAttribute("aria-label", variants[tab][i]);
    press(b, ids[tab] === i);
    let pic = preview(tab, i, paint[tab]);
    if (b.firstChild.src !== pic) b.firstChild.src = pic;
  });
  all("#colors button").forEach((b, i) => press(b, paint[tab] === i));
  press(by("link"), linked);
  layout();
}
function setup() {
  if (player) player.root.removeFromParent();
  if (footShade) footShade.removeFromParent();
  player = robot(turntable, ids, paint);
  footShade = group(turntable);
  shadow(footShade, 0, 0.019, 0.15, 3.92, 2.18, 0.39);
  for (let sign of [-1, 1])
    shadow(footShade, sign * 0.58, 0.023, 0.134, 1.7, 1.85, 0.43);
  angle = desired = board ? 0 : -0.19;
  activity = "";
  dirty = true;
}
function change() {
  setup();
  controls();
  save();
  act("pop");
}
tap("link", () => {
  linked = !linked;
  if (linked) paint.fill(paint[tab], 0, 4);
  change();
});
tap("random", () => {
  ids = ids.map(() => Math.floor(Math.random() * 6));
  paint = paint.map(() => Math.floor(Math.random() * 6));
  if (linked) paint.fill(paint[0], 0, 4);
  change();
  sound([392, 523, 659]);
});
function act(name) {
  if (activity === "dance") silence();
  activity = name;
  started = t;
  dirty = true;
  if (name === "dance") {
    let [name, tune] = pickDance();
    say(name);
    sound(tune, 0.315);
  }
  if (name === "jump") sound([330, 494, 659], 0.077);
  if (name === "wave") sound([587, 784]);
}
for (let b of all("[data-act]")) b.onclick = () => act(b.dataset.act);
function turn(sign) {
  desired += (sign * Math.PI) / 4;
  dirty = true;
  sound([350]);
}
tap("ccw", () => turn(-1));
tap("cw", () => turn(1));
let programming = false,
  sequence = [];
function displayCode() {
  by("program").hidden = !programming;
  by("play").classList.toggle("coding", programming);
  by("code").innerHTML =
    icon(programming ? "hand" : "route") + (programming ? "Styr" : "Koda");
  by("code").setAttribute(
    "aria-label",
    programming ? "Styr direkt" : "Programmera med pilar",
  );
  press(by("code"), programming);
  by("steps").innerHTML = Array.from(
    { length: 8 },
    (_, i) =>
      "<span>" +
      (i < sequence.length
        ? icon(["up", "west", "down", "east"][sequence[i]])
        : "") +
      "</span>",
  ).join("");
  if (programming && !sequence.length)
    by("steps").innerHTML = "<small>Välj pilar. Tryck på Kör.</small>";
  by("run").disabled = !sequence.length || !!motion;
  by("undo").disabled = by("run").disabled;
}
tap("code", () => {
  if (motion) return;
  programming = !programming;
  sequence = [];
  displayCode();
  updateGoal();
});
tap("undo", () => {
  sequence.pop();
  displayCode();
});
tap("run", () => {
  if (!sequence.length || motion) return;
  route = board.path(sequence);
  if (!route.length) {
    board.hint();
    sequence = [];
    displayCode();
    dirty = true;
    return;
  }
  beginStep();
  displayCode();
});
function savedPhoto(g) {
  let key = "saved" + g.ids.join("") + g.paint.join("");
  if (!thumbs.has(key)) {
    let s = new T.Scene();
    lights(s);
    let obj = robot(s, g.ids, g.paint);
    obj.root.rotation.y = -0.23;
    let c = new T.OrthographicCamera(-3.1, 3.1, 3.1, -3.1, 0.1, 40);
    c.position.set(0, 4.6, 16);
    c.lookAt(0, 2.68, 0);
    renderer.setSize(240, 240, false);
    renderer.render(s, c);
    thumbs.set(key, canvas.toDataURL());
    dirty = true;
  }
  return thumbs.get(key);
}
let savedOk = true;
function showGarage() {
  popup(
    "Mina robotar",
    '<p>Välj en plats för din robot.</p><div id="slots"></div><p id="storageNote"></p><button id="return" class="soft">Till verkstan</button>',
  );
  garage.forEach((g, i) => {
    let slot = document.createElement("div");
    slot.className = "slot";
    let image = document.createElement("button");
    image.className = "portrait";
    image.setAttribute(
      "aria-label",
      (g ? "Hämta robot " : "Spara på plats ") + (i + 1),
    );
    image.innerHTML = g
      ? '<img alt="" src="' + savedPhoto(g) + '">'
      : "<strong>" + (i + 1) + "</strong>";
    let btn = document.createElement("button");
    btn.textContent = g ? "Hämta" : "Spara";
    let saveHere = () => {
      garage[i] = { ids: [...ids], paint: [...paint], linked };
      save();
      sound([523, 659]);
      showGarage();
      set(
        "storageNote",
        savedOk
          ? "Sparad på plats " + (i + 1) + "!"
          : "Roboten sparas tills du stänger spelet.",
      );
    };
    let load = () => {
      ids = [...g.ids];
      paint = [...g.paint];
      linked = g.linked;
      dismiss();
      change();
      sound([659]);
    };
    btn.onclick = image.onclick = g ? load : saveHere;
    slot.append(image, btn);
    if (g) {
      let replace = document.createElement("button");
      replace.className = "replace";
      replace.textContent = "Ersätt";
      replace.onclick = () => {
        popup(
          "Ersätt robot " + (i + 1) + "?",
          '<p>Den gamla roboten byts ut mot den du precis byggde.</p><button id="yes" class="primary">Ja, spara</button><button id="no" class="soft">Avbryt</button>',
        );
        tap("yes", saveHere);
        tap("no", showGarage);
      };
      slot.append(replace);
    }
    by("slots").append(slot);
  });
  layout();
  renderer.render(scene, cam);
  tap("return", dismiss);
  if (!savedOk) set("storageNote", "Robotarna sparas tills du stänger spelet.");
}
tap("garage", showGarage);
function sync() {
  if (mute) silence();
  by("audio").innerHTML = icon(mute ? "off" : "on");
  by("audio").setAttribute(
    "aria-label",
    mute ? "Slå på ljud" : "Stäng av ljud",
  );
  document.body.classList.toggle("quiet", quiet);
  set("score", won.filter(Boolean).length + " / " + levels.length);
  dirty = true;
  save();
}
tap("audio", () => {
  mute = !mute;
  sync();
  sound([523, 659]);
});
function popup(heading, html) {
  clearDrive();
  set("title", heading);
  dialog.classList.toggle("courses", heading === "Välj bana");
  by("content").innerHTML = html;
  dialog.scrollTop = 0;
  if (!dialog.open) dialog.showModal();
}
function dismiss() {
  dialog.close();
  dirty = true;
}
tap("close", dismiss);
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) {
    let r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      dismiss();
  }
});
dialog.addEventListener("close", () => {
  if (!dialog.open && online?.phase === "lobby") leaveRoom();
  if (done && (board || mission) && !dialog.open) openWorkshop();
  if (race && !race.running() && by("ready").hidden && !dialog.open)
    openWorkshop();
});
function options() {
  popup(
    "Inställningar",
    '<button id="sfx" class="setting" aria-pressed="' +
      !mute +
      '">Ljud<span>' +
      (mute ? "Av" : "På") +
      '</span></button><button id="calm" class="setting" aria-pressed="' +
      quiet +
      '">Mindre rörelse<span>' +
      (quiet ? "På" : "Av") +
      '</span></button><button id="help" class="soft">' +
      icon("help") +
      'Så spelar du</button><button class="primary" id="resume">Fortsätt</button>',
  );
  tap("sfx", () => {
    mute = !mute;
    sync();
    sound([523, 659]);
    options();
    by("sfx").focus();
  });
  tap("calm", () => {
    quiet = !quiet;
    sync();
    options();
    by("calm").focus();
  });
  tap("resume", dismiss);
  tap("help", () => {
    popup(
      "Så spelar du",
      '<p>Spara dina robotar i garaget högst upp.</p><p>Välj en del och en färg. Glasögon har en egen färg. Välj första bilden för att ta av dem. Ta bort bocken vid ”Hela roboten” för att måla en del i taget.</p><p>Dra med fingret för att vrida roboten. Välj Stjärnjakt, Hjälp djur, Lekpark eller Rally. I rallyt styr du med pilarna. Hoppa över hindren och tryck på Turbo för att få fart!</p><p>I Hjälp djur hämtar du mat, matar djuret och visar vägen till det röda huset. Tryck i gräset eller använd pilarna. Alla djur du hjälpt kan dansa med dig!</p><p>Samla alla stjärnor! Tryck på en ruta eller använd pilarna. Den blå knappen höjer bron. Nycklar öppnar lås med samma form.</p><p>Välj Koda för att lägga flera pilar i rad och tryck på Kör. Tryck på stjärnan högst upp för att välja bana.</p><button id="ok" class="primary">Okej</button>',
    );
    tap("ok", dismiss);
  });
}
tap("options", options);
function choose() {
  popup("Välj bana", '<div class="levelgrid" id="choices"></div>');
  levels.forEach(([name], i) =>
    makeButton(
      "choices",
      "Bana " + (i + 1) + " " + name + (won[i] ? ", klar" : ""),
      "<strong>" +
        (i + 1) +
        icon("star") +
        "</strong><span>" +
        name +
        "</span>",
      () => start(i),
    )
      .querySelector(".star")
      .classList.toggle("empty", !won[i]),
  );
}
tap("stars", choose);
tap("levels", () => (mission ? petMenu() : choose));
function questPhoto(kind, index) {
  const key = kind + index;
  if (thumbs.has(key)) return thumbs.get(key);
  const s = new T.Scene();
  lights(s);
  const g =
    kind === "food"
      ? food(s, index)
      : kind === "pet"
        ? pet(s, index)
        : cottage(s);
  const mid = new T.Box3().setFromObject(g),
    c = mid.getCenter(new T.Vector3()),
    size = mid.getSize(new T.Vector3());
  g.position.sub(c);
  const r = Math.max(size.x, size.y) * 0.59;
  const camera = new T.OrthographicCamera(-r, r, r, -r, 0.1, 30);
  camera.position.set(kind === "food" ? 0 : 1, kind === "food" ? 5.5 : 3, 10);
  camera.lookAt(0, 0, 0);
  renderer.setSize(188, 188, false);
  renderer.render(s, camera);
  if (thumbs.size > 100) thumbs.delete(thumbs.keys().next().value);
  thumbs.set(key, canvas.toDataURL());
  layout();
  dirty = true;
  return thumbs.get(key);
}
function firstPet() {
  const i = found.indexOf(false);
  if (i === -1) petMenu();
  else rescueStart(i);
}
function petMenu() {
  popup(
    "Djurhjälpen",
    '<div id="pets"></div><button id="fiesta" class="primary">' +
      icon("note") +
      "Dansfest</button>",
  );
  friends.forEach(([name], i) =>
    makeButton(
      "pets",
      name + (found[i] ? ", hemma" : ""),
      '<img alt="" src="' +
        questPhoto("pet", i) +
        '"><span>' +
        name +
        (found[i] ? icon("heart") : "") +
        "</span>",
      () => rescueStart(i),
    ),
  );
  by("fiesta").hidden = !found.some(Boolean);
  tap("fiesta", () => rescueStart(0, true));
  renderer.render(scene, cam);
}
function rescueStart(i, party = false) {
  common(true);
  setup();
  document.body.classList.add("rescue");
  document.body.classList.toggle("party", party);
  mission = meadow(scene, i, party, found, turntable);
  turntable.scale.setScalar(party ? 0.602 : 0.345);
  turntable.position.copy(mission.foot);
  turntable.position.y = 0.035;
  angle = desired = 0;
  by("levels").setAttribute("aria-label", "Välj djur");
  set("levelName", party ? "Dansfest" : friends[i][0]);
  refreshMission();
  layout();
  if (party) act("dance");
  else sound([440, 587]);
}
function refreshMission() {
  let i = mission.index,
    phase = mission.stage(),
    [, animal, snack] = friends[i];
  const count = found.filter(Boolean).length;
  set("levelNum", count + " av 6 hemma");
  const words = [
    "Hämta " + snack + ".",
    "Ge " + snack + " till " + animal + ".",
    "Visa " + animal + " vägen hem.",
  ];
  set("instructions", mission.party ? "Dansa med dina vänner!" : words[phase]);
  if (!mission.party)
    by("questImage").src = questPhoto(["food", "pet", "house"][phase], i);
  set(
    "directions",
    mission.party ? "" : "Tryck i gräset eller använd pilarna.",
  );
}
function handleRescue(dt) {
  if (done) return 0;
  const result = mission.update(dt, t, quiet, activity, started);
  if (mission.party) return 0;
  turntable.position.copy(mission.foot);
  turntable.position.y = 0.037;
  if (result.heading != null) desired = result.heading;
  if (result.wrong) set("directions", "Följ den röda pilen.");
  if (result.phase === 3) {
    const i = mission.index;
    found[i] = true;
    done = true;
    save();
    sound([523, 659, 784, 1047], 0.146);
    const more = found.some((x) => !x);
    popup(
      more ? "Hemma igen!" : "Alla är hemma!",
      '<img id="rescued" alt="" src="' +
        questPhoto("pet", i) +
        '"><p>' +
        ["Kaninen", "Katten", "Grisen", "Hunden", "Pandan", "Musen"][i] +
        ' är hemma. Tack för hjälpen!</p><button class="primary" id="fiesta">' +
        icon("note") +
        'Dansfest</button><button id="moreAnimals" class="soft">' +
        icon("paw") +
        (more ? "Hjälp nästa djur" : "Välj djur") +
        '</button><button id="leave" class="soft">Till verkstan</button>',
    );
    tap("fiesta", () => rescueStart(0, true));
    tap("moreAnimals", firstPet);
    tap("leave", openWorkshop);
  } else if (result.phase) {
    refreshMission();
    sound(result.phase === 1 ? [523, 659] : [587, 784, 988]);
  }
  return result.q || 0;
}
tap("animals", firstPet);
tap("petList", petMenu);
tap("partyNext", firstPet);
tap("danceAgain", () => act("dance"));
tap("petHint", () => {
  mission.showHint();
  dirty = true;
  sound([659]);
});

tap("go", () => {
  let n = won.indexOf(false);
  start(n < 0 ? 0 : n);
});
tap("back", openWorkshop);
tap("restart", () => start(level));
let saveAfterBuild = false,
  modified = false,
  park = null,
  parkEditing = false,
  parkMode = "",
  parkAir = 0,
  parkGrip = 0,
  stateLifted = false,
  parkReach = 0,
  tipTimer = 0;
const areas = ["Lekpark", "Dominobana", "Fotboll", "Tom plan", "Min bana"];
const layoutKey = "robotverkstan-playground-v1";
let savedPark = null;
try {
  const data = JSON.parse(localStorage.getItem(layoutKey));
  const vector = (a, n) =>
    Array.isArray(a) &&
    a.length === n &&
    a.every((x) => Number.isFinite(x) && Math.abs(x) < 30);
  if (
    data &&
    vector(data.at, 3) &&
    Array.isArray(data.parts) &&
    data.parts.length <= 44 &&
    data.parts.every(
      (v) =>
        Array.isArray(v) &&
        ["ball", "block", "domino"].includes(v[0]) &&
        vector(v.slice(1, 5), 4) &&
        vector(v[5], 4) &&
        Number.isInteger(v[6]) &&
        v[6] >= 0 &&
        v[6] < 6,
    )
  )
    savedPark = data;
} catch {}
const gear = ["ball", "block", "domino", "erase"];
const driveTip = "Lyft hämtar närmaste sak. Håll på en sak för att välja den.";
const tips = {
  ball: "Tryck på planen för att lägga ut bollar.",
  block: "Tryck på en kloss för att bygga ett torn.",
  domino: "Ställ brickor på rad. Knuffa den första!",
  erase: "Tryck på det du vill ta bort.",
};
function parkMessage(text, temporary = false) {
  clearTimeout(tipTimer);
  set("parkTip", text);
  if (temporary)
    tipTimer = setTimeout(
      () => parkMessage(parkEditing ? tips[parkMode] : driveTip),
      2050,
    );
}
function parkNotify(event, value) {
  if (event === "empty")
    parkMessage("Här är det tomt! Välj Bygg för att lägga ut saker.", true);
  if (event === "handsFull")
    parkMessage("Sätt ner saken först. Tryck på Släpp.");
  if (event === "queue" && !value && saveAfterBuild) {
    saveAfterBuild = false;
    editPark(false);
    return;
  }
  if (event === "queue")
    parkMessage(
      saveAfterBuild
        ? "Bygger klart …"
        : value
          ? "Hämtar och bygger … " + value + " kvar"
          : tips[parkMode],
    );
  if (event === "grip" || event === "reset") {
    const phase = event === "reset" ? "idle" : value;
    press(
      by("grab"),
      phase === "hold" || phase === "fetch" || phase === "deliver",
    );
    by("grab").querySelector("span").textContent =
      phase === "hold"
        ? "Släpp"
        : phase === "fetch"
          ? "Lyfter …"
          : phase === "deliver"
            ? "Ställer …"
            : "Lyft";
    const messages = {
      deliver: "Roboten ställer ner den där du tryckte.",
      hold: "Tryck där du vill sätta ner den.",
      fetch: "Hämtar! Tryck där du vill sätta ner den.",
      shoot: "Siktar på mål …",
      idle: driveTip,
    };
    parkMessage(messages[phase]);
  }
  if (event === "mag" || event === "reset") {
    let on = event === "mag" && value;
    press(by("pull"), on);
    by("pull").querySelector("span").textContent = on ? "Puff!" : "Magnet";
    if (on) parkMessage("Tryck på Puff för att skicka iväg sakerna.");
    else parkMessage(parkEditing ? tips[parkMode] : driveTip);
  }
  if (event === "score" || event === "reset") {
    set("goals", value);
    if (event === "score")
      parkMessage(
        "Mål! " + value + " " + (value === 1 ? "träff" : "träffar") + "!",
        true,
      );
  }
  if (event === "modified") modified = true;
  if (event === "full") parkMessage("Fullt! Ta bort en sak först.", true);
  if (event === "high") parkMessage("Oj, så högt! Prova en annan plats.", true);
}
function openPark() {
  modified = false;
  common(true);
  setup();
  angle = desired = 0;
  document.body.classList.add("inPark");
  by("play").hidden = true;
  by("parkPanel").hidden = false;
  parkAir = 0;
  turntable.scale.setScalar(0.447);
  park = playground(scene, turntable, ids, parkNotify, sound, effect);
  switchPark(0, false);
  layout();
  sound([392, 523, 659]);
}
function selectTool(kind) {
  parkMode = kind;
  park.select(kind);
  all("#tools button").forEach((b, i) => press(b, kind === gear[i]));
  parkMessage(kind ? tips[kind] : driveTip);
  dirty = true;
}
function editPark(active) {
  if (park.busy()) {
    if (parkEditing) saveAfterBuild = true;
    parkMessage(parkEditing ? "Bygger klart …" : "Sätt ner saken först.");
    return;
  }
  let saved = false;
  if (!active && parkEditing && modified) {
    savedPark = park.snapshot();
    modified = false;
    park.setLayout(4);
    set("parkName", areas[4]);
    try {
      localStorage.setItem(layoutKey, JSON.stringify(savedPark));
      saved = true;
    } catch {}
  }
  parkEditing = active;
  by("tools").hidden = !active;
  by("parkPlay").hidden = active;
  by("editPark").innerHTML =
    icon(active ? "play" : "blocks") + (active ? "Kör" : "Bygg");
  press(by("editPark"), active);
  selectTool(active ? "block" : "");
  if (saved) parkMessage("Sparad som Min bana!", true);
}
function switchPark(i, reset = true) {
  saveAfterBuild = false;
  if (dialog.open) dismiss();
  modified = false;
  if (reset) park.reset(i, savedPark);
  set("parkName", areas[i]);
  editPark(i === 3);
  if (i === 1) parkMessage("Kör rakt ner för att välta brickorna.");
  if (i === 2) parkMessage("Tryck på Skjut så hämtar roboten en boll!");
  dirty = true;
}
tap("park", openPark);
tap("editPark", () => editPark(!parkEditing));
tap("rebuild", () => switchPark(park.layout()));
tap("layouts", () => {
  popup(
    "Välj lekplats",
    '<div id="areaList" class="levelgrid"></div><p>En ny lekplats börjar från början.</p>',
  );
  areas
    .slice(0, savedPark ? 5 : 4)
    .forEach((name, i) =>
      makeButton(
        "areaList",
        name,
        icon(["blocks", "domino", "goal", "plus", "save"][i]) + name,
        () => switchPark(i),
      ),
    );
});
tap("parkHelp", () => {
  popup(
    "Lekparken",
    '<p>Tryck dit roboten ska gå eller håll in en pil. Dra snabbt i en sak och släpp för att kasta den.</p><p>Tryck på Magnet för att dra till dig saker. Tryck på Puff för att skicka iväg dem igen.</p><p>Skjut hämtar en boll och skjuter på mål. Tryck på Lyft för att hämta närmaste sak. Vill du välja själv? Håll fingret på en boll, kloss eller dominobricka. Tryck sedan där du vill sätta ner den. Du kan också köra med pilarna och trycka på Släpp.</p><p>Välj Bygg och tryck på planen så hämtar roboten en sak från den turkosa plattan. Du kan välja flera platser i rad. Tryck på Kör när du är klar.</p><p>Välj en ny lekplats med de fyra rutorna. Återställ bygger upp den igen. När du bygger och väljer Kör sparas ditt senaste bygge som Min bana.</p><button id="resumePark" class="primary">Fortsätt</button>',
  );
  tap("resumePark", dismiss);
});
tap("shoot", () => park.shoot());
tap("grab", () => park.grab());
tap("leap", () => park.jump());
tap("pull", () => park.pulse());
gear.forEach((kind, i) => {
  const label = ["Boll", "Kloss", "Domino", "Ta bort"][i];
  makeButton("tools", label, icon(kind) + label, () => selectTool(kind));
});
const driveTimers = [];
function drive(i) {
  if (!park || parkEditing || dialog.open) return;
  clearTimeout(driveTimers[i]);
  park.key(i, true);
  dirty = true;
}
function releaseDrive(i) {
  clearTimeout(driveTimers[i]);
  park?.key(i, false);
}
["Upp", "Vänster", "Ner", "Höger"].forEach((label, i) => {
  const b = makeButton(
    "drive",
    label,
    icon(["up", "west", "down", "east"][i]),
    (e) => {
      if (e.detail === 0) {
        drive(i);
        driveTimers[i] = setTimeout(() => releaseDrive(i), 218);
      }
    },
  );
  let at = 0;
  b.onpointerdown = (e) => {
    at = performance.now();
    b.setPointerCapture(e.pointerId);
    drive(i);
  };
  b.onpointerup = () => {
    const left = 180 - (performance.now() - at);
    if (left > 0) driveTimers[i] = setTimeout(() => releaseDrive(i), left);
    else releaseDrive(i);
  };
  b.onpointercancel = () => releaseDrive(i);
  b.oncontextmenu = (e) => e.preventDefault();
});
function clearDrive() {
  if (!park) return;
  driveTimers.forEach(clearTimeout);
  park.stop();
  drag = null;
}
window.addEventListener("blur", clearDrive);
document.addEventListener("visibilitychange", clearDrive);
document.addEventListener("keyup", (e) => {
  const i = ["ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight"].indexOf(e.key);
  if (i >= 0) releaseDrive(i);
});
function parkPoint(e, start) {
  const r = canvas.getBoundingClientRect();
  ray.setFromCamera(
    {
      x: ((e.clientX - r.left) / r.width) * 2 - 1,
      y: 1 - ((e.clientY - r.top) / r.height) * 2,
    },
    cam,
  );
  park.point(ray, start, r.height / (cam.top - cam.bottom));
  dirty = true;
}
function updatePark(dt) {
  const state = park.update(dt, quiet);
  desired = state.heading;
  parkAir = state.air;
  parkGrip = state.grip;
  stateLifted = state.lifted;
  parkReach = state.reach;
  if (state.auto) angle = desired;
  return state.q;
}

let race = null;
const timesKey = "robotverkstan-races-1";
const records = tracks.map(() => 0);
try {
  const list = JSON.parse(localStorage.getItem(timesKey));
  records.forEach((_, i) => {
    if (Number.isFinite(list?.[i]) && list[i] > 0) records[i] = list[i];
  });
} catch {}
const seconds = (n) => n.toFixed(1).replace(".", ",") + " s";
let online = null;
const address =
  "wss://robotverkstan-rally-84.pwvzvxulmp0yw4u-ov3ihdw92l2.workers.dev/race/";
function leaveRoom() {
  if (!online) return;
  const n = online;
  online = null;
  clearInterval(n.clock);
  clearTimeout(n.timeout);
  clearInterval(n.ping);
  n.socket?.close();
  document.body.classList.remove("online");
  by("markers").replaceChildren();
}
function roomError(why) {
  leaveRoom();
  openWorkshop();
  popup(
    "Robotrally",
    "<p>" + why + '</p><button id="retry" class="primary">Till rallyt</button>',
  );
  tap("retry", chooseTrack);
}
function enterCode() {
  popup(
    "Gå med",
    '<p>Skriv koden från din kompis.</p><input id="codeInput" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABC234" aria-label="Rumskod"><button id="joinNow" class="primary">Gå med</button><p id="badCode"></p>',
  );
  const field = by("codeInput");
  field.focus();
  field.oninput = () => {
    field.value = field.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
  };
  field.onkeydown = (e) => {
    if (e.key === "Enter") by("joinNow").click();
  };
  tap("joinNow", () => {
    if (/^[A-HJ-NP-Z2-9]{6}$/.test(field.value)) connectRoom(null, field.value);
    else set("badCode", "Kolla koden. Den har sex tecken.");
  });
}
function connectRoom(track, code) {
  sound([]);
  leaveRoom();
  if (!code) {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    code = Array.from(
      crypto.getRandomValues(new Uint8Array(6)),
      (n) => chars[n % 32],
    ).join("");
  }
  const n = (online = {
    team: [],
    code,
    phase: "lobby",
    placements: {},
    color(p) {
      return p.color;
    },
    markers(rivals, length) {
      for (const r of rivals) {
        let mark = by("marker" + r.id);
        if (mark) {
          mark.hidden = r.left;
          mark.style.left = Math.min(100, (r.dist * 100) / length) + "%";
        }
      }
    },
    grid(p) {
      return (n.team.indexOf(p) - (n.team.length - 1) / 2) * 2.68;
    },
    send(a) {
      if (n.socket?.readyState === 1) n.socket.send(JSON.stringify(a));
    },
  });
  popup("Kompisrally", "<p>Ansluter …</p>");
  const failed = () => {
    if (n === online)
      roomError("Kontakten med rummet bröts. Prova igen eller kör själv.");
  };
  n.timeout = setTimeout(failed, 10000);
  const socket = (n.socket = new WebSocket(
    address +
      code +
      "?bot=" +
      ids.join("") +
      paint.join("") +
      (track === null ? "" : "&track=" + track),
  ));
  socket.onclose = failed;
  socket.onmessage = (e) => {
    if (n !== online) return;
    const m = JSON.parse(e.data);
    if (m.type === "error") {
      roomError(
        m.why === "missing"
          ? "Hittar inte rummet. Kolla koden."
          : m.why === "running"
            ? "Loppet har redan startat."
            : "Rummet är fullt. Prova ett nytt rum.",
      );
      return;
    }
    if (m.type === "hi") {
      clearTimeout(n.timeout);
      n.id = m.id;
      n.timeout = setTimeout(() => {
        if (n === online)
          roomError("Rummet stängdes. Skapa ett nytt rum för att köra.");
      }, 600000);
      n.ping = setInterval(() => {
        if (n.phase === "lobby") {
          n.pingAt = performance.now();
          n.send(["ping"]);
        }
      }, 3000);
      return;
    }
    if (m.type === "pong") {
      n.latency = (performance.now() - n.pingAt) / 2;
      return;
    }
    if (m.type === "room") {
      n.team = m.team;
      n.track = m.track;
      n.team.forEach(
        (p, i) => (p.color = ["#f35948", "#208ee7", "#934adc", "#18915c"][i]),
      );
      const host = n.team[0].id === n.id;
      popup(
        "Kompisrally",
        "<p>" +
          tracks[n.track].name +
          " · " +
          n.team.length +
          ' av 4</p><p>Rumskod</p><strong id="roomCode">' +
          code +
          '</strong><div id="lineup">' +
          m.team
            .map(
              (p, i) =>
                '<span class="stat"><i class="racerDot" style="background:' +
                p.color +
                '"></i>' +
                icon("logo") +
                (p.id === n.id ? "Du" : "R" + (i + 1)) +
                "</span>",
            )
            .join("") +
          "</div>" +
          (host
            ? '<p>Ge koden till dina kompisar. De väljer Rally och Gå med.</p><button id="launch" class="primary" ' +
              (m.team.length < 2 ? "disabled" : "") +
              ">Starta loppet</button>"
            : "<p>Vänta på att din kompis startar loppet.</p>") +
          '<button class="soft" id="exitRoom">Lämna rummet</button>',
      );
      if (host) tap("launch", () => n.send(["go"]));
      tap("exitRoom", openWorkshop);
      return;
    }
    if (m.type === "go") {
      n.phase = "count";
      n.placements = {};
      n.result = null;
      clearTimeout(n.timeout);
      clearInterval(n.clock);
      const zero =
        performance.now() + m.start - m.now - Math.min(220, n.latency || 0);
      startRace(n.track, n);
      by("markers").innerHTML = n.team
        .filter((p) => p.id !== n.id)
        .map(
          (p) =>
            '<i id="marker' +
            p.id +
            '" style="background:' +
            p.color +
            '"></i>',
        )
        .join("");
      by("ready").disabled = true;
      function tick() {
        let t = Math.ceil((zero - performance.now()) / 1000);
        set("ready", Math.min(3, t));
        if (t <= 0) {
          clearInterval(n.clock);
          n.phase = "run";
          by("ready").disabled = false;
          goRace();
          n.frame = zero;
        }
      }
      n.clock = setInterval(tick, 40);
      tick();
      return;
    }
    if (m.type === "move") race?.receive(m.id, m.a);
    if (m.type === "finish") {
      n.placements[m.id] = m.place;
      liveResult();
    }
    if (m.type === "left") {
      race?.leave(m.id);
      n.team = n.team.filter((p) => p.id !== m.id);
      liveResult();
    }
  };
}
function liveResult() {
  const n = online;
  if (!n?.result || !n.placements[n.id]) return;
  clearTimeout(n.timeout);
  const result = n.result;
  if (n.phase !== "results") {
    n.phase = "results";
    raceResult({ ...result, lastPlace: n.placements[n.id] });
  }
  const host = n.team[0].id === n.id,
    done = n.team.every((p) => n.placements[p.id]);
  const el = by("raceAgain");
  if (!el) return;
  el.disabled = !done || !host || n.team.length < 2;
  el.textContent =
    n.team.length < 2
      ? "Bara du är kvar"
      : !done
        ? "Väntar på kompisar …"
        : host
          ? "Kör igen"
          : "Väntar på nytt lopp …";
  el.onclick = () => n.send(["go"]);
}
function finishLine(result) {
  if (!online) return raceResult(result);
  const n = online;
  n.result = result;
  const final = [tracks[n.track].length, 0, 0, 0, 0];
  n.timeout = setTimeout(() => {
    if (online === n) roomError("Kunde inte hämta resultatet.");
  }, 8000);
  if (!n.placements[n.id])
    setTimeout(() => {
      if (online === n && n.result === result) n.send(final);
    }, 250);
  liveResult();
}
function chooseTrack(friends = false) {
  leaveRoom();
  friends = friends === true;
  popup(
    friends ? "Välj bana för rummet" : "Robotrally",
    '<div id="tracks"></div>' +
      (friends
        ? "<p>Välj en bana så får du en rumskod att dela med dina kompisar.</p>"
        : '<p>Välj en bana för att köra själv. Styr med pilarna. Hoppa över hinder och kör på turkosa pilar för turbo!</p><div id="friends"><button class="primary" id="host">' +
          icon("flag") +
          'Skapa rum</button><button class="soft" id="join">Gå med</button></div><small>Spela tillsammans · 2–4 spelare</small>'),
  );
  if (!friends) {
    tap("host", () => chooseTrack(true));
    tap("join", enterCode);
  }
  tracks.forEach((track, i) => {
    const b = makeButton(
      "tracks",
      track.name,
      icon(track.icon) +
        "<strong>" +
        track.name +
        "</strong><small>" +
        (records[i] ? "Bäst " + seconds(records[i]) : track.length + " m") +
        "</small>",
      () => (friends ? connectRoom(i) : startRace(i)),
    );
    b.style.setProperty(
      "--track",
      ["#c3f2c8", "#cff0ff", "#ffe5b1", "#f2dafa"][i],
    );
  });
}

function drawRace(place, stars, fraction, charge, boost, speed = 0) {
  set("velocity", Math.round(speed * 3.6));
  by("rally").classList.toggle("faster", boost > 0);
  set("positionText", place + " / " + (online?.total || 3));
  set("collected", stars);
  by("meter").style.width = Math.min(100, fraction * 100) + "%";
  by("turbo").style.setProperty("--amount", 100 * (1 - charge / 5) + "%");
  by("turbo").classList.toggle("charging", charge > 0);
  by("turbo").classList.toggle("boost", boost > 0);
  by("turbo").setAttribute("aria-disabled", String(charge > 0));
}
function raceResult({ index, lastPlace, score, elapsed }) {
  const best = !records[index] || elapsed < records[index];
  if (best) {
    records[index] = elapsed;
    try {
      localStorage.setItem(timesKey, JSON.stringify(records));
    } catch {}
  }
  sound([523, 659, 784, 1047], 0.169);
  popup(
    lastPlace === 1 ? "Du vann!" : "I mål!",
    '<div class="reward">' +
      icon("trophy") +
      "</div><p>" +
      tracks[index].name +
      " · Plats " +
      lastPlace +
      " av " +
      (online?.total || 3) +
      "</p><p>" +
      seconds(elapsed) +
      " · " +
      score +
      " " +
      (score === 1 ? "stjärna" : "stjärnor") +
      "</p><p>" +
      (best ? "Nytt rekord!" : "Bästa tid " + seconds(records[index])) +
      '</p><button id="raceAgain" class="primary">' +
      icon("redo") +
      'Kör igen</button><button id="raceOther" class="soft">' +
      icon("map") +
      'Välj bana</button><button id="raceOut" class="soft">Till verkstan</button>',
  );
  tap("raceAgain", () => startRace(index));
  tap("raceOther", chooseTrack);
  tap("raceOut", openWorkshop);
}
function startRace(i, net = null) {
  common(true, net);
  sound([]);
  by("ready").disabled = false;
  by("ready").innerHTML = icon("flag") + "Starta!";
  if (net) {
    net.total = net.team.length;
    document.body.classList.add("online");
  }
  by("play").hidden = true;
  by("rally").hidden = false;
  document.body.classList.add("racing");
  by("ready").hidden = false;
  race = createRace(i, ids, paint, effect, drawRace, finishLine, net);
  set("trackName", tracks[i].name);
  drawRace(net ? 1 : 3, 0, 0, 0, 0);
  layout();
  dirty = true;
}
function goRace() {
  if (!race || by("ready").hidden || by("ready").disabled) return;
  by("ready").hidden = true;
  race.start();
  dirty = true;
}
tap("race", chooseTrack);
tap("trackMenu", chooseTrack);
tap("ready", goRace);
tap("speedLeft", () => race?.steer(-1));
tap("speedRight", () => race?.steer(1));
tap("raceJump", () => race?.jump());
tap("turbo", () => race?.turbo());
function drawCircuit(dt) {
  if (online?.phase === "run" && online.frame) {
    const now = performance.now();
    let time = Math.min(2, (now - online.frame) / 1000);
    online.frame = now;
    while (time > 0 && race.running()) {
      race.update(Math.min(time, 1 / 50), quiet);
      time -= 1 / 50;
    }
  } else if (!dialog.open) race.update(dt, quiet);
  renderer.render(race.scene, race.camera);
}

function common(playing, net) {
  if (!net) leaveRoom();
  if (race) {
    race.dispose();
    race = null;
    by("rally").hidden = true;
    document.body.classList.remove("racing");
  }
  if (park) {
    clearDrive();
    park.dispose();
    park = null;
    clearTimeout(tipTimer);
  }
  by("parkPanel").hidden = true;
  document.body.classList.remove("inPark");
  if (activity === "dance") silence();
  if (mission) {
    mission.dispose();
    mission = null;
  }
  document.body.classList.remove("rescue", "party");
  by("levels").setAttribute("aria-label", "Välj bana");
  done = false;
  programming = false;
  sequence = [];
  displayCode();
  route = [];
  motion = pending = null;
  drag = null;
  activity = "";
  if (dialog.open) dismiss();
  if (board) {
    board.root.removeFromParent();
    board = null;
  }
  document.body.classList.toggle("playing", playing);
  by("play").hidden = by("back").hidden = !playing;
  by("build").hidden = playing;
  stage.visible = !playing;
}
function openWorkshop() {
  common(false);
  turntable.scale.setScalar(1);
  turntable.position.set(0, 0, 0);
  setup();
  controls();
}
function start(i) {
  common(true);
  level = i;
  board = field(scene, i);
  setup();
  turntable.scale.setScalar(0.275);
  turntable.position.copy(board.place(board.current()));
  turntable.position.y = 0.017;
  set("levelNum", "Bana " + (i + 1) + " av " + levels.length);
  set("levelName", board.name);
  updateGoal();
  layout();
  sound([392, 523]);
  dirty = true;
}
function updateGoal() {
  by("progress").innerHTML = icon("star").repeat(board.total);
  let count = board.total - board.stars.size;
  all("#progress .star").forEach((b, i) =>
    b.classList.toggle("empty", i >= count),
  );
  by("progress").setAttribute(
    "aria-label",
    count + " av " + board.total + " stjärnor",
  );
  set("instructions", board.message());
}
function finish() {
  done = true;
  won[level] = true;
  sync();
  sound([523, 659, 784, 1047], 0.16);
  let allDone = won.every(Boolean),
    next = won.indexOf(false, level + 1);
  if (next < 0) next = won.indexOf(false);
  popup(
    allDone ? "Alla banor klara!" : "Bra jobbat!",
    '<div class="reward">' +
      icon(allDone ? "trophy" : "star") +
      "</div><p>Du hittade alla stjärnor på bana " +
      (level + 1) +
      '!</p><button class="primary" id="next">' +
      (allDone ? "Bygg mer" : "Nästa bana") +
      icon("right") +
      '</button><button id="again" class="soft">' +
      icon("redo") +
      'Spela igen</button><button id="other" class="soft">' +
      (allDone ? "Välj bana" : "Till verkstan") +
      "</button>",
  );
  tap("next", () => (allDone ? openWorkshop() : start(next)));
  tap("again", () => start(level));
  tap("other", allDone ? choose : openWorkshop);
}
function queue(data) {
  if (mission && !done && !dialog.open) {
    mission.steer(data);
    dirty = true;
    return;
  }
  if (!board || done || dialog.open) return;
  if (programming) {
    if (!motion && typeof data === "number" && sequence.length < 8) {
      sequence.push(data);
      displayCode();
      sound([360 + data * 55]);
    }
    return;
  }
  if (motion) {
    pending = data;
    route = [];
    return;
  }
  route = typeof data === "number" ? board.step(data) : board.walkTo(data);
  if (!route.length) {
    board.hint();
    dirty = true;
    return;
  }
  beginStep();
}
function beginStep() {
  const target = route.shift(),
    from = board.place(board.current()),
    to = board.place(target);
  motion = { target, from, to, time: t };
  desired = Math.atan2(to.x - from.x, to.z - from.z);
  dirty = true;
}
function move() {
  let { target, from, to, time } = motion,
    q = Math.min((t - time) / (quiet ? 0.153 : 0.36), 1);
  turntable.position.lerpVectors(from, to, q);
  turntable.position.y = 0.021;
  if (q < 1) return q;
  motion = null;
  let outcome = board.arrive(target);
  if (outcome === "done") {
    updateGoal();
    finish();
    return 0;
  }
  if (outcome === "star") {
    sound([659, 880]);
    updateGoal();
  } else if (outcome === "key") {
    sound([523, 784, 1047]);
    updateGoal();
  } else if (outcome === "bridge") {
    sound([392, 494, 587]);
    updateGoal();
  } else sound([245], 0.05);
  if (programming) {
    sequence.shift();
    if (!route.length) sequence = [];
    displayCode();
    if (route.length) {
      by("run").disabled = true;
      by("undo").disabled = true;
    }
  }
  if (pending !== null) {
    let next = pending;
    pending = null;
    queue(next);
  } else if (route.length) beginStep();
  else desired = 0;
  return 0;
}
["Upp", "Vänster", "Ner", "Höger"].forEach((label, i) =>
  makeButton("pad", label, icon(["up", "west", "down", "east"][i]), () =>
    queue(i),
  ),
);
tap("hint", () => {
  if (!motion) {
    board.hint();
    dirty = true;
    sound([659]);
  }
});
document.addEventListener("keydown", (e) => {
  if (dialog.open || e.altKey || e.metaKey || e.ctrlKey) return;
  if (race) {
    if (e.key === "Escape") {
      openWorkshop();
      return;
    }
    if (
      [
        "ArrowRight",
        "ArrowLeft",
        "ArrowUp",
        "Space",
        "ShiftLeft",
        "ShiftRight",
        "Enter",
      ].includes(e.code)
    ) {
      e.preventDefault();
      if (e.repeat) return;
      if (!by("ready").hidden) {
        goRace();
        return;
      }
      if (e.code === "ArrowLeft") race.steer(-1);
      else if (e.code === "ArrowRight") race.steer(1);
      else if (e.code.startsWith("Shift")) race.turbo();
      else race.jump();
    }
    return;
  }
  let i = ["ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight"].indexOf(e.key);
  if (i >= 0) {
    e.preventDefault();
    if (park) drive(i);
    else if (board || mission) queue(i);
    else if (i === 1 || i === 3) turn(i - 2);
  }
  if (
    park &&
    !parkEditing &&
    e.code === "Space" &&
    document.activeElement?.tagName !== "BUTTON"
  ) {
    e.preventDefault();
    park.jump();
  }
  if (e.key === "Escape" && (board || mission || park)) openWorkshop();
});
function hit(e, objects) {
  const r = canvas.getBoundingClientRect();
  ray.setFromCamera(
    {
      x: ((e.clientX - r.left) / r.width) * 2 - 1,
      y: 1 - ((e.clientY - r.top) / r.height) * 2,
    },
    cam,
  );
  return ray.intersectObjects(objects, true)[0]?.object;
}
canvas.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0) return;
  canvas.setPointerCapture(e.pointerId);
  if (race) {
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    return;
  }
  if (park) {
    drag = { id: e.pointerId };
    parkPoint(e, true);
    return;
  }
  drag = {
    x: e.clientX,
    y: e.clientY,
    base: angle,
    id: e.pointerId,
    moved: false,
  };
};
canvas.onpointermove = (e) => {
  if (!drag || drag.id !== e.pointerId || race) return;
  if (park) {
    parkPoint(e, false);
    return;
  }
  let dx = e.clientX - drag.x;
  if (Math.hypot(dx, e.clientY - drag.y) > 7) drag.moved = true;
  if (!board && !mission && drag.moved) {
    angle = desired = drag.base + (dx * 6) / canvas.clientWidth;
    dirty = true;
  }
};
canvas.onpointercancel = () => {
  drag = null;
  park?.stop();
};
canvas.onpointerup = (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  if (race) {
    let dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    drag = null;
    if (dy < -32 && Math.abs(dy) > Math.abs(dx)) race.jump();
    else if (Math.abs(dx) > 26) race.steer(Math.sign(dx));
    return;
  }
  if (park) {
    park.release();
    drag = null;
    return;
  }
  let moved = drag.moved;
  drag = null;
  if (moved) return;
  if (mission) {
    if (mission.party) {
      act("dance");
      return;
    }
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(
      {
        x: ((e.clientX - r.left) / r.width) * 2 - 1,
        y: 1 - ((e.clientY - r.top) / r.height) * 2,
      },
      cam,
    );
    let m = ray.intersectObjects(mission.targets, false)[0];
    if (m) {
      mission.tapAt(m.object, m.point);
      dirty = true;
    }
  } else if (board) {
    let m = hit(e, board.targets);
    if (m && !programming) queue(m.userData.tile);
  } else {
    let m = hit(e, [player.root]);
    while (m && m.userData.type === undefined) m = m.parent;
    if (m) {
      tab = m.userData.type;
      controls();
      sound([480]);
      act("pop");
    }
  }
};
function pose(q, dt) {
  let a = t - started,
    L = { jump: 0.88, dance: 2.64, wave: 1.83, pop: 0.34 }[activity] || 0;
  if (a >= L) activity = "";
  let p = activity ? Math.min(a / L, 1) : 0,
    envelope = Math.sin(Math.PI * p),
    bounce = activity === "jump" ? 4 * p * (1 - p) : 0;
  let dance = activity === "dance" ? envelope : 0,
    wave = activity === "wave" ? Math.min(1, p * 7, (1 - p) * 7) : 0;
  let sway = dance * Math.sin(5 * Math.PI * p),
    walk = motion || mission || park ? Math.sin(q * 2 * Math.PI) : 0;
  let lift = motion || mission || park ? Math.sin(q * Math.PI) * 0.32 : 0;
  if (player.wheels.length) {
    walk = 0;
    lift = 0;
  }
  let amount = quiet ? 0.19 : 1;
  if (!board) {
    cam.zoom = 1 - bounce * 0.14 * amount;
    cam.updateProjectionMatrix();
  } else if (cam.zoom !== 1) {
    cam.zoom = 1;
    cam.updateProjectionMatrix();
  }
  angle +=
    Math.atan2(Math.sin(desired - angle), Math.cos(desired - angle)) *
    (quiet ? 1 : Math.min(1, dt * 13));
  if (Math.abs(Math.sin((angle - desired) / 2)) < 0.001) angle = desired;
  turntable.rotation.y = angle;
  const { root, head, arms, legs, elbows, eyes, wheels } = player;
  if (player.rotor)
    player.rotor.rotation.y = 0.35 + amount * (bounce * 7 + dance * 6);
  root.position.x = 0;
  root.rotation.z = amount * (sway * 0.22 - wave * 0.081);
  root.rotation.y = amount * dance * Math.sin(p * 4 * Math.PI) * 0.66;
  root.position.y =
    amount * (bounce * 0.82 + lift + Math.abs(sway) * 0.24 + wave * 0.087);
  let size = activity === "pop" ? 0.065 * envelope : 0;
  root.scale.setScalar(1 + amount * size);
  head.rotation.x = board || mission || park ? -0.322 : 0;
  head.rotation.z =
    amount *
    (wave * 0.247 -
      sway * 0.37 +
      (board || quiet ? 0 : 0.029 * Math.sin(t * 1.39)));
  head.position.y = 3.855 + (board || quiet ? 0 : 0.038 * Math.sin(t * 2.02));
  footShade.scale.setScalar(1 - amount * 0.44 * bounce);
  for (let i = 0; i < 2; i++) {
    let sign = i ? 1 : -1;
    let w = i ? wave : 0;
    arms[i].rotation.z =
      sign *
      (0.139 +
        w * 1.87 +
        amount *
          (bounce * 0.91 +
            dance * 0.91 +
            sway * 0.72 * sign +
            w * 0.27 * Math.cos(p * 9 * Math.PI)));
    arms[i].rotation.x = amount * (walk * sign * 0.689 - w * 0.24);
    elbows[i].rotation.z =
      sign * w * (0.59 + amount * 0.51 * Math.sin(p * 9 * Math.PI));
    elbows[i].rotation.x = -0.018 - dance * 0.42;
    legs[i].rotation.x =
      amount * (bounce * 0.42 * sign - walk * sign * 0.65 + sway * sign * 0.42);
    eyes[i].scale.y = !quiet && !board && t % 5.2 > 5.046 ? 0.13 : 1;
  }
  if (wheels.length && (board || mission || park)) {
    const pos = turntable.position;
    if (player.lastPos) {
      const dist = pos.distanceTo(player.lastPos);
      for (const wheel of wheels)
        wheel.rotation.x += dist / (turntable.scale.x * 0.54);
      player.lastPos.copy(pos);
    } else player.lastPos = pos.clone();
  }
  if (park) for (const arm of arms) arm.scale.y = 1 + parkReach * parkGrip;
  if (park && parkGrip > 0) {
    for (let i = 0; i < 2; i++) {
      arms[i].rotation.x = -parkGrip * (stateLifted ? 1.72 : 1.4);
      arms[i].rotation.z = (i ? -1 : 1) * 0.095 * parkGrip;
      elbows[i].rotation.x = -0.33 * parkGrip;
    }
  }
  if (park) {
    footShade.visible = false;
    for (let i = 0; i < 2; i++)
      arms[i].rotation.z += (i ? 1 : -1) * Math.min(1, parkAir) * 0.87;
  }
  if (activity === "dance") {
    const rise = poseDance(player, p, quiet);
    footShade.scale.setScalar(1 - rise * 0.45);
    if (!mission) {
      cam.zoom = 1 - 0.16 * rise;
      cam.updateProjectionMatrix();
    }
  }
}
function frame(ms) {
  requestAnimationFrame(frame);
  if (document.hidden) return;
  let delta = (ms - previous) / 1000;
  if (race) {
    if (!dirty && (dialog.open || !race.running() || delta < 1 / 58)) return;
    previous = ms;
    drawCircuit(Math.min(delta, 0.091));
    dirty = false;
    return;
  }
  const idle =
    !park &&
    !mission?.busy() &&
    !motion &&
    !activity &&
    angle === desired &&
    !drag;
  if (
    !dirty &&
    (dialog.open ||
      delta < (idle ? 1 / 19 : 1 / 48) ||
      (quiet &&
        !park &&
        !mission?.busy() &&
        !activity &&
        !motion &&
        angle === desired))
  )
    return;
  previous = ms;
  let dt = Math.min(delta, 0.065);
  t += dt;
  const q = park
    ? updatePark(dt)
    : mission
      ? handleRescue(dt)
      : motion
        ? move()
        : 0;
  if (board) board.animate(quiet ? 0 : t);
  pose(q, dt);
  renderer.render(scene, cam);
  dirty = false;
}
window.addEventListener("resize", layout);
new ResizeObserver(layout).observe(by("viewport"));
canvas.addEventListener("webglcontextrestored", () => {
  dirty = true;
});
setup();
controls();
sync();
requestAnimationFrame(frame);
