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
  if (done && (board || mission) && !dialog.open) openWorkshop();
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
      '<p>Spara dina robotar i garaget högst upp.</p><p>Välj en del och en färg. Glasögon har en egen färg. Välj första bilden för att ta av dem. Ta bort bocken vid ”Hela roboten” för att måla en del i taget.</p><p>Dra med fingret för att vrida roboten. Välj Stjärnjakt, Hjälp djur eller Lekpark.</p><p>I Hjälp djur hämtar du mat, matar djuret och visar vägen till det röda huset. Tryck i gräset eller använd pilarna. Alla djur du hjälpt kan dansa med dig!</p><p>Samla alla stjärnor! Tryck på en ruta eller använd pilarna. Den blå knappen höjer bron. Nycklar öppnar lås med samma form.</p><p>Välj Koda för att lägga flera pilar i rad och tryck på Kör. Tryck på stjärnan högst upp för att välja bana.</p><button id="ok" class="primary">Okej</button>',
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
let modified = false,
  park = null,
  parkEditing = false,
  parkMode = "",
  parkAir = 0,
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
const driveTip = "Tryck dit du vill gå. Dra och släpp för att kasta.";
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
  if (event === "mag" || event === "reset") {
    let on = event === "mag" && value;
    press(by("pull"), on);
    by("pull").querySelector("span").textContent = on ? "Skjut!" : "Magnet";
    if (on) parkMessage("Tryck på Skjut för att skicka iväg sakerna.");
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
  park = playground(scene, turntable, ids, parkNotify, sound);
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
  if (dialog.open) dismiss();
  modified = false;
  if (reset) park.reset(i, savedPark);
  set("parkName", areas[i]);
  editPark(i === 3);
  if (i === 1) parkMessage("Kör rakt ner för att välta brickorna.");
  if (i === 2) parkMessage("Sikta på målet och knuffa in bollen!");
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
    '<p>Tryck dit roboten ska gå eller håll in en pil. Dra snabbt i en sak och släpp för att kasta den.</p><p>Tryck på Magnet för att dra till dig saker. Tryck på Skjut för att skicka iväg dem igen.</p><p>Välj Bygg och tryck på planen för att lägga ut saker. Tryck på Kör när du är klar.</p><p>Välj en ny lekplats med de fyra rutorna. Återställ bygger upp den igen. När du bygger och väljer Kör sparas ditt senaste bygge som Min bana.</p><button id="resumePark" class="primary">Fortsätt</button>',
  );
  tap("resumePark", dismiss);
});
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
  park.point(ray, start);
  dirty = true;
}
function updatePark(dt) {
  const state = park.update(dt, quiet);
  desired = state.heading;
  parkAir = state.air;
  return state.q;
}

function common(playing) {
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
  if (!drag || drag.id !== e.pointerId) return;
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
  for (let wheel of wheels)
    if (motion || mission || park) wheel.rotation.x = 8 * q;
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
