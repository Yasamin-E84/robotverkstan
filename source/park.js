import * as C from "cannon-es";
import * as T from "three";
import { box, ball, cyl, group, shadow, star } from "./models.js";

const clamp = T.MathUtils.clamp;
const colors = [0xff6046, 0xffbe22, 0x14bea7, 0x3694ff, 0xa480eb, 0xff76ae];
const dims = {
  ball: [1.15, 1.15, 1.15],
  block: [1.04, 1.04, 1.04],
  domino: [0.22, 1.47, 0.76],
};
const V = C.Vec3;
const fence = 0x355b84;
const cream = 0xfffadc;

const G = 19;
const step = 1 / 90;
const maximum = 44;

function fieldArt(root) {
  box(root, 0x33547d, 0, -0.511, 0, 14.78, 0.7, 11.79, 0.34);
  box(root, 0x55bca4, 0, -0.21, 0, 14.78, 0.361, 11.79, 0.166);
  box(root, 0x65cc9f, 0, -0.084, 0, 14.12, 0.166, 11.15, 0.078);
  for (let i = -3; i <= 3; i += 2)
    box(root, 0x75d8a2, i * 2, 0.001, 0, 2, 0.009, 11, 0);
  for (let d of [-1, 1]) {
    box(root, fence, 7.16 * d, 0.17, 0, 0.392, 0.63, 11.65, 0.169);
    box(root, 0xfff5cf, 7.16 * d, 0.455, 0, 0.376, 0.135, 11.55, 0.063);
    box(root, fence, 0, 0.17, 5.666 * d, 14.46, 0.63, 0.369, 0.167);
    box(root, 0xfff5cf, 0, 0.46, 5.666 * d, 14.3, 0.132, 0.359, 0.06);
    for (let j = -2; j <= 2; j++) {
      if (j || d === 1)
        box(
          root,
          0xffac29,
          j * 2.72,
          0.464,
          d * 5.66,
          1.02,
          0.171,
          0.37,
          0.063,
        );
      box(root, 0xffac29, d * 7.167, 0.465, j * 2.29, 0.39, 0.163, 0.85, 0.053);
    }
    box(root, 0xc5f7ce, d * 6.6, 0.007, 0, 0.061, 0.01, 10.26, 0);
    box(root, 0xc5f7ce, 0, 0.008, d * 5.11, 13.23, 0.01, 0.063, 0);
  }
  const ring = (x, z, r, c) => {
    let g = new T.Mesh(
      new T.RingGeometry(r - 0.06, r, 56),
      new T.MeshBasicMaterial({ color: c }),
    );
    g.rotation.x = -Math.PI / 2;
    g.position.set(x, 0.019, z);
    root.add(g);
    return g;
  };
  ring(0, 0, 1.58, 0xbdedc6);
  box(root, 0xc1ebc4, 0, 0.012, 0, 13.22, 0.012, 0.065, 0);
  for (let d of [-1, 1]) {
    box(root, 0xc5f7ce, d * 2.69, 0.014, -4.01, 0.061, 0.008, 2.22, 0);
    box(root, cream, d * 2.01, 1.18, -4.68, 0.189, 2.36, 0.21);
    for (let i = 0; i < 3; i++)
      box(
        root,
        0xff5346,
        d * 2.01,
        0.32 + i * 0.78,
        -4.68,
        0.204,
        0.362,
        0.221,
        0.06,
      );
    box(root, cream, d * 2.01, 2.28, -5.05, 0.178, 0.176, 0.907);
  }
  box(root, 0xc5f7ce, 0, 0.011, -2.91, 5.42, 0.012, 0.066, 0);
  box(root, cream, 0, 2.288, -4.66, 4.149, 0.198, 0.227);
  for (let j = -5; j <= 5; j++)
    box(root, 0xdef1fe, j * 0.352, 1.33, -5.376, 0.027, 1.77, 0.027, 0);
  for (let j = 0; j < 5; j++)
    box(root, 0xdef1fe, 0, 0.657 + j * 0.377, -5.371, 3.997, 0.026, 0.027, 0);
  for (let i = -2; i <= 2; i++)
    box(root, 0xff5346, i * 0.785, 2.288, -4.66, 0.391, 0.205, 0.249, 0.052);

  const pointer = ring(0, 0, 0.425, 0xfffced);
  pointer.visible = false;
  const magnet = ring(0, 0, 1.44, 0xb454e4);
  magnet.visible = false;
  const liftRing = ring(0, 0, 0.82, 0xfff06e);
  liftRing.visible = false;
  return { pointer, magnet, liftRing };
}
function makeBall(g, color) {
  const r = 0.575;
  ball(g, 0xfffcdf, 0, 0, 0, r);
  for (let i = 0; i < 3; i++) {
    let axis = group(g);
    if (i === 1) axis.rotation.x = Math.PI / 2;
    if (i === 2) axis.rotation.z = Math.PI / 2;
    for (let d of [-1, 1])
      cyl(axis, color, 0, r * 0.911 * d, 0, 0.231, 0.083, "y", 0.231, 5);
  }
}

export function playground(scene, hero, ids, notify, sound, effect) {
  const world = new C.World({ gravity: new V(0, -G, 0), allowSleep: true });
  world.solver.iterations = 14;
  world.broadphase = new C.SAPBroadphase(world);
  world.defaultContactMaterial.friction = 0.4;
  world.defaultContactMaterial.restitution = 0.035;
  world.defaultContactMaterial.contactEquationStiffness = 1e7;
  const root = group(scene),
    { pointer, magnet, liftRing } = fieldArt(root);
  const pieces = [],
    keys = new Set(),
    hits = [];
  let target = null,
    contact = null,
    picked = null,
    dest = null,
    tool = "",
    counter = 0,
    goals = 0,
    mag = false,
    magTime = 0;
  let lag = 0,
    travelled = 0,
    rotation = 0,
    layout = 0,
    jumpWait = 0,
    grounded = false;
  let ballMat = new C.Material({ friction: 0.24, restitution: 0.66 });
  const solid = new C.Material({ friction: 0.54, restitution: -1 });
  const dominoMat = new C.Material({ friction: 0.56, restitution: 0.01 });
  const robotMat = new C.Material({ friction: 0, restitution: 0.16 });
  world.addContactMaterial(
    new C.ContactMaterial(ballMat, solid, {
      friction: 0.26,
      restitution: 0.67,
    }),
  );
  function fixed(x, y, z, w, h, d) {
    const body = new C.Body({
      mass: 0,
      position: new V(x, y, z),
      shape: new C.Box(new V(w / 2, h / 2, d / 2)),
      material: solid,
    });
    world.addBody(body);
  }
  fixed(0, -0.45, 0, 16, 0.9, 13);
  for (let s of [-1, 1]) {
    fixed(s * 7.3, 3, 0, 0.6, 9, 13);
    fixed(0, 3, s * 5.8, 16, 9, 0.6);
    fixed(2.01 * s, 1.17, -4.68, 0.19, 2.34, 0.21);
  }
  const player = new C.Body({
    mass: 6.5,
    fixedRotation: true,
    shape: new C.Box(new V(0.482, 0.88, 0.465)),
    material: robotMat,
    allowSleep: false,
    linearDamping: 0.09,
  });
  world.addBody(player);
  const shade = shadow(root, 0, 0.034, 0, 2.25, 1.7, 0.32);

  const rolling = ids[3] === 1 || ids[3] === 3;
  let recent = null,
    job = null,
    grip = 0,
    stride = 0,
    queue = [];
  const depot = group(root, -5.92, 0.045, 3.84);
  cyl(depot, 0x1f8096, 0, 0, 0, 0.929, 0.088);
  cyl(depot, 0x61ebe2, 0, 0.045, 0, 0.79, 0.024);
  for (const d of [-1, 1])
    box(
      depot,
      cream,
      0,
      0.073,
      0,
      d === 1 ? 0.94 : 0.21,
      0.026,
      d === 1 ? 0.21 : 0.94,
      0.01,
    );
  depot.visible = false;
  const busy = () => Boolean(job);
  function setGrab(phase) {
    notify("grip", phase);
  }
  function approach(x, z, shot = false) {
    const p = player.position;
    let best = Infinity,
      goal;
    const a = shot ? Math.atan2(-x, -4.7 - z) : Math.atan2(x - p.x, z - p.z);
    for (let j = 0; j < 16; j++) {
      const ang = a + ((j % 2 ? 1 : -1) * Math.ceil(j / 2) * Math.PI) / 8;
      const tx = x - 1.24 * Math.sin(ang),
        tz = z - 1.24 * Math.cos(ang);
      if (Math.abs(tx) > 6.46 || Math.abs(tz) > 4.91) continue;
      const penalty = pieces.some(
        (o) =>
          o !== job.toy &&
          Math.hypot(o.body.position.x - tx, o.body.position.z - tz) < 1.14,
      )
        ? 25
        : 0;
      const cost = penalty + j * 0.25;
      if (cost < best) {
        best = cost;
        goal = { x: tx, z: tz, ang };
      }
    }
    return goal || { x: 0, z: 0, ang: a };
  }
  function freeze(toy) {
    const b = toy.body;
    world.removeBody(b);
    b.velocity.setZero();
    b.angularVelocity.setZero();
    b.force.setZero();
    b.torque.setZero();
    b.wakeUp();
  }
  function carry(toy, to = null, shot = false) {
    stop();
    mag = false;
    magnet.visible = false;
    notify("mag", false);
    recent = null;
    freeze(toy);
    job = {
      toy,
      to,
      shot,
      phase: "get",
      clock: 0,
      from: toy.body.position.clone(),
    };
    job.goal = approach(job.from.x, job.from.z, shot);
    if (!tool) setGrab(shot ? "shoot" : "fetch");
    if (to) mark(to);
  }
  function mark(to) {
    pointer.visible = true;
    pointer.position.set(to.x, 0.038, to.z);
  }
  function supply() {
    const to = queue.shift();
    const toy = add(
      to.kind,
      depot.position.x,
      depot.position.z,
      dims[to.kind][1] / 2 + 0.12,
      to.theta,
    );
    carry(toy, to);
    notify("modified");
    notify("queue", queue.length + 1);
  }
  function build(kind, x, z) {
    if (queue.length + pieces.length >= maximum) {
      notify("full");
      return;
    }
    x = clamp(x, -6.37, 6.37);
    z = clamp(z, -4.85, 4.85);
    let last = queue.at(-1) || job?.to,
      previous = pieces.at(-1);
    if (!last && previous)
      last = { kind: previous.kind, ...previous.body.position };
    let theta = 0;
    if (kind === "domino" && last?.kind === kind) {
      let dx = x - last.x,
        dz = z - last.z;
      if (Math.hypot(dx, dz) < 1.5 && Math.abs(dz) > Math.abs(dx)) {
        theta = Math.PI / 2;
        if (
          !queue.length &&
          previous?.kind === kind &&
          pieces.at(-2)?.kind !== kind
        ) {
          previous.theta = theta;
          previous.body.quaternion.setFromAxisAngle(new V(0, 1, 0), theta);
          previous.body.aabbNeedsUpdate = true;
        }
      }
    }
    queue.push({ kind, x, z, theta });
    if (!job) supply();
    else notify("queue", queue.length + 1);
  }
  function drop(x, z) {
    job.to = { x: clamp(x, -6.37, 6.37), z: clamp(z, -4.85, 4.85) };
    mark(job.to);
    setGrab("deliver");
    if (job.phase === "get") return;
    job.goal = approach(job.to.x, job.to.z);
    job.phase = "deliver";
    job.clock = 0;
  }
  function grab() {
    if (job) {
      if (job.phase === "hold")
        drop(job.toy.body.position.x, job.toy.body.position.z);
      return;
    }
    if (!pieces.length) {
      notify("empty");
      return;
    }
    // A single tap always does something. Prefer a toy the player just tapped.
    const p = player.position;
    const distance = ({ body: { position: r } }) =>
      Math.hypot(r.x - p.x, r.z - p.z);
    const nearest = pieces.reduce((best, o) =>
      distance(o) < distance(best) ? o : best,
    );
    const chosen =
      recent && recent.until > performance.now() && pieces.includes(recent.obj)
        ? recent.obj
        : nearest;
    carry(chosen);
    job.autoPick = true;
  }

  // Let a child change the selected toy while the robot is still on its way.
  function changePickup(toy) {
    if (job.toy === toy) {
      job.autoPick = false;
      return;
    }
    const b = job.toy.body;
    b.position.copy(job.from);
    b.aabbNeedsUpdate = true;
    world.addBody(b);
    b.wakeUp();
    grip = 0;
    carry(toy);
  }

  // Give thin dominoes a finger-sized touch target. An exact hit always wins.
  function nearby(ray, pixelsPerUnit) {
    let found,
      best = Infinity;
    for (const toy of pieces) {
      const distance = ray.ray.distanceToPoint(toy.node.position);
      const radius = Math.max(
        25 / pixelsPerUnit,
        toy.kind === "domino" ? 0.65 : 0.77,
      );
      if (distance <= radius && distance < best) {
        found = toy;
        best = distance;
      }
    }
    return found;
  }
  function shoot() {
    if (job) {
      if (job.phase === "hold" && job.toy.kind === "ball") prepareShot();
      else if (job.phase === "hold") notify("handsFull");
      return;
    }
    let p = player.position;
    const dist = (t) =>
      Math.hypot(t.body.position.x - p.x, t.body.position.z - p.z);
    let ball = pieces
      .filter((t) => t.kind === "ball")
      .sort((a, b) => dist(a) - dist(b))[0];
    if (!ball) {
      if (pieces.length >= maximum) {
        notify("full");
        return;
      }
      ball = add("ball", 0, 0.25, 0.61);
    }
    carry(ball, null, true);
  }
  function prepareShot() {
    const p = player.position;
    let x = clamp(p.x, -4.6, 4.6),
      z = clamp(p.z, 0.9, 4.78);
    job.goal = { x, z, ang: Math.atan2(-x, -4.78 - z) };
    job.shot = true;
    job.phase = "deliver";
    job.clock = 0;
    setGrab("shoot");
  }
  function height(to, toy) {
    let [w, h, d] = dims[toy.kind];
    if (toy.theta) [w, d] = [d, w];
    let base = 0;
    for (const o of pieces) {
      if (o === toy) continue;
      o.body.updateAABB();
      const { lowerBound: a, upperBound: b } = o.body.aabb;
      if (
        to.x + w * 0.47 > a.x &&
        to.x - w * 0.47 < b.x &&
        to.z + d * 0.47 > a.z &&
        to.z - d * 0.47 < b.z
      )
        base = Math.max(base, b.y);
    }
    return base + h / 2 + 0.018;
  }
  function putDown() {
    const { toy, shot } = job,
      b = toy.body,
      r = b.position;
    b.quaternion.setFromAxisAngle(new V(0, 1, 0), toy.theta);
    if (shot) {
      const dx = -r.x,
        dz = -4.86 - r.z,
        d = Math.hypot(dx, dz),
        t = d / 15;
      b.velocity.set(dx / t, Math.min(4.4, t * G * 0.45), dz / t);
      b.angularVelocity.set(-11, 0, -3);
      toy.cool = 0;
      effect("kick");
    } else effect("place");
    b.aabbNeedsUpdate = true;
    world.addBody(b);
    b.wakeUp();
    player.collisionFilterMask = -1;
    player.aabbNeedsUpdate = true;
    job = null;
    pointer.visible = false;
    grip = 0;
    stride = 0;
    if (queue.length) supply();
    else if (tool) notify("queue", 0);
    else setGrab("idle");
  }
  function handleJob(calm) {
    const p = player.position,
      j = job,
      manual = j.phase === "hold",
      b = j.toy.body;
    j.clock += step;
    let r = b.position;
    if (!manual) {
      player.collisionFilterMask = 0;
      player.velocity.setZero();
      p.y = 0.89;
      const { x, z, ang } = j.goal,
        dx = x - p.x,
        dz = z - p.z,
        dist = Math.hypot(dx, dz);
      const speed =
        (rolling ? 9.3 : 7.8) *
        (calm ? 0.73 : 1) *
        (j.autoPick && j.phase === "get" ? 0.66 : 1);
      const amt = Math.min(dist, speed * step);
      stride = 0;
      if (dist > 0.001) {
        p.x += (dx * amt) / dist;
        p.z += (dz * amt) / dist;
        travelled += amt;
        stride = amt / step;
      }
      const a = dist > 0.43 ? Math.atan2(dx, dz) : ang;
      rotation +=
        Math.atan2(Math.sin(a - rotation), Math.cos(a - rotation)) * 0.23;
      if (dist > 0.01) j.clock = 0;
    } else {
      stride = 0;
      if (j.showAngle !== undefined) {
        const turn = j.showAngle - rotation;
        rotation += Math.atan2(Math.sin(turn), Math.cos(turn)) * 0.105;
      }
    }
    const lifting = !tool && !j.shot;
    const reach = j.shot && j.phase === "deliver" ? 1.29 : 1.06;
    const hand = new V(
      p.x + reach * Math.sin(rotation),
      p.y + (lifting ? 0.43 : 0.18),
      p.z + reach * Math.cos(rotation),
    );
    if (j.phase === "get") {
      grip = clamp(j.clock * (lifting ? 2.45 : 4), 0, 1);
      j.from.lerp(hand, grip, r);
      if (grip === 1) {
        effect("grab");
        j.clock = 0;
        if (j.shot) prepareShot();
        else if (j.to) {
          j.goal = approach(j.to.x, j.to.z);
          j.phase = "deliver";
        } else {
          j.phase = "hold";
          // Keep a pickup visible when the robot would otherwise hide it.
          if (Math.cos(rotation) < -0.55) {
            const side =
              Math.abs(p.x) > 5
                ? -Math.sign(p.x)
                : Math.sin(rotation) < 0
                  ? -1
                  : 1;
            j.showAngle = side * (p.z > 4 ? 1.64 : 1.08);
          }
          player.collisionFilterMask = -1;
          setGrab("hold");
        }
      }
    } else {
      grip = 1;
      r.copy(hand);
      b.quaternion.setFromAxisAngle(new V(0, 1, 0), rotation + Math.PI / 2);
      if (manual) return;
      if (j.clock > 0.1 && !j.shot) {
        const amount = clamp((j.clock - 0.1) * 5, 0, 1),
          h = height(j.to, j.toy);
        if (h > 5.18) {
          notify("high");
          j.to.x = clamp(hand.x, -6, 6);
          j.to.z = clamp(hand.z, -4, 4);
        }
        hand.lerp(new V(j.to.x, Math.min(h, 5.15), j.to.z), amount, r);
        grip = 1 - amount * 0.4;
      }
      if (j.clock >= (j.shot ? 0.24 : 0.31)) putDown();
    }
  }

  function clearPiece(p) {
    if (picked === p) picked = null;
    pieces.splice(pieces.indexOf(p), 1);
    for (let m of p.meshes) hits.splice(hits.indexOf(m), 1);
    p.node.removeFromParent();
    p.blob.removeFromParent();
    world.removeBody(p.body);
  }
  function add(kind, x, z, y, theta = 0) {
    const [w, h, d] = dims[kind];
    x = clamp(x, -6.37, 6.37);
    z = clamp(z, -4.85, 4.85);
    const sphere = kind === "ball",
      tile = kind === "domino";
    const shape = sphere
      ? new C.Sphere(w / 2)
      : new C.Box(new V(w / 2, h / 2, d / 2));
    const b = new C.Body({
      mass: sphere ? 0.64 : tile ? 0.55 : 0.95,
      material: sphere ? ballMat : tile ? dominoMat : solid,
      shape,
      position: new V(x, y, z),
      linearDamping: sphere ? 0.24 : 0.09,
      angularDamping: sphere ? 0.48 : 0.28,
      sleepSpeedLimit: 0.15,
      sleepTimeLimit: 0.56,
    });
    b.quaternion.setFromAxisAngle(new V(0, 1, 0), theta);
    world.addBody(b);
    let node = group(root),
      color = colors[counter++ % colors.length];
    if (sphere) makeBall(node, 0x285882);
    else if (tile) {
      box(node, color, 0, 0, 0, w, h, d, 0.047);
      for (let s of [-1, 1]) {
        for (let j of [-1, 1])
          cyl(
            node,
            cream,
            s * (w / 2 + 0.006),
            0.32 * j,
            0,
            0.104,
            0.019,
            "x",
            0.104,
            12,
          );
        box(node, cream, 0, 0.031, (s * d) / 2, 0.179, 0.051, 0.018, 0.007);
      }
    } else {
      box(node, color, 0, 0, 0, w, h, d, 0.091);
      for (let s of [-1, 1])
        star(node, 0, 0, s * 0.527, 0.25, cream).rotation.y =
          s > 0 ? 0 : Math.PI;
      cyl(node, cream, 0, 0.523, 0, 0.225, 0.019, "y", 0.225, 20);
    }
    const p = {
      kind,
      theta,
      palette: (counter - 1) % colors.length,
      body: b,
      node,
      blob: shadow(root, x, 0.031, z, 1.34 + w * 0.44, 1.34 + d * 0.34, 0.255),
      meshes: [],
      cool: 0,
    };
    node.traverse((m) => {
      if (m.isMesh) {
        m.userData.piece = p;
        hits.push(m);
        p.meshes.push(m);
      }
    });
    b.addEventListener("collide", (e) => {
      if (Math.abs(e.contact.getImpactVelocityAlongNormal()) > 1.55)
        effect("impact");
    });
    pieces.push(p);
    p.node.position.copy(b.position);
    p.node.quaternion.copy(b.quaternion);
    return p;
  }
  function stop() {
    target = null;
    contact = null;
    pointer.visible = false;
    keys.clear();
    if (picked) {
      picked.body.velocity.setZero();
      picked.body.angularVelocity.setZero();
      picked = null;
    }
  }
  function reset(i = layout, previous = null) {
    queue = [];
    job = null;
    grip = stride = 0;
    player.collisionFilterMask = -1;
    recent = null;
    layout = i;
    stop();
    mag = false;
    magnet.visible = false;
    goals = 0;
    jumpWait = 0;
    rotation = 0;
    tool = "";
    for (const p of [...pieces]) clearPiece(p);
    player.position.set(0, 0.89, 3.65);
    player.velocity.setZero();
    player.force.setZero();
    player.aabbNeedsUpdate = true;
    counter = 0;
    if (i === 4 && previous) {
      player.position.set(...previous.at);
      player.aabbNeedsUpdate = true;
      for (const [kind, x, y, z, theta, q, palette] of previous.parts) {
        counter = palette;
        const toy = add(kind, x, z, y, theta);
        toy.body.position.set(x, y, z);
        toy.body.quaternion.set(...q);
        toy.body.aabbNeedsUpdate = true;
      }
    }
    if (i === 0) {
      add("ball", 0, 0.19, 0.581);
      for (let l = 0; l < 3; l++)
        for (let n = 0; n < 3 - l; n++)
          add(
            "block",
            -4.22 + (n - 1 + 0.5 * l) * 1.085,
            -1.36,
            0.523 + l * 1.045,
          );
      for (let n = 0; n < 7; n++)
        add("domino", 4.4, 3.42 - n * 1.054, 0.74, Math.PI / 2);
      add("ball", -4.2, 2.45, 0.581);
    } else if (i === 1) {
      // Continuous curves let one domino strike the face of the next.
      for (let i = 0; i < 7; i++)
        add("domino", -5.35, -2.65 + i * 0.82, 0.74, Math.PI / 2);
      for (let j = 1; j <= 7; j++) {
        const a = (j * Math.PI) / 7;
        add(
          "domino",
          -3.55 - 1.8 * Math.cos(a),
          2.27 + 1.8 * Math.sin(a),
          0.74,
          a - Math.PI / 2,
        );
      }
      for (let i = 1; i <= 5; i++)
        add("domino", -1.75, 2.27 - i * 0.82, 0.74, Math.PI / 2);
      for (let j = 1; j <= 7; j++) {
        const a = (j * Math.PI) / 7;
        add(
          "domino",
          0.05 - 1.8 * Math.cos(a),
          -1.83 - 1.8 * Math.sin(a),
          0.74,
          Math.PI / 2 - a,
        );
      }
      for (let i = 1; i <= 5; i++)
        add("domino", 1.85, -1.83 + i * 0.82, 0.74, Math.PI / 2);
      for (let j = 1; j <= 7; j++) {
        const a = (j * Math.PI) / 7;
        add(
          "domino",
          3.65 - 1.8 * Math.cos(a),
          2.27 + 1.8 * Math.sin(a),
          0.74,
          a - Math.PI / 2,
        );
      }
      for (let i = 1; i <= 6; i++)
        add("domino", 5.45, 2.27 - i * 0.82, 0.74, Math.PI / 2);
      player.position.set(-5.35, 0.89, -4.27);
    } else if (i === 2) {
      for (let s of [-1, 0, 1]) add("ball", s * 3.61, 0.25, 0.581);
    }
    notify("reset", goals);
    update(0, true);
  }
  function aim(x, z) {
    target = [clamp(x, -6.45, 6.45), clamp(z, -4.94, 4.94)];
    pointer.position.set(target[0], 0.027, target[1]);
    pointer.visible = true;
  }
  const dirs = [
    [0, -1],
    [-1, 0],
    [0, 1],
    [1, 0],
  ];
  function key(i, down) {
    if (down) {
      keys.add(i);
      target = null;
      pointer.visible = false;
    } else keys.delete(i);
  }
  function jump() {
    if (job || jumpWait > 0 || !grounded) return;
    effect("jump");
    player.velocity.y = 8.19;
    jumpWait = 0.35;
    grounded = false;
    sound([330, 523, 784], 0.083);
  }
  function pulse() {
    if (job) return;
    setGrab("idle");
    mag = !mag;
    magTime = 0;
    magnet.visible = mag;
    notify("mag", mag);
    sound(mag ? [294, 440, 588] : [588, 440, 294]);
    for (const { body: b } of pieces) {
      b.wakeUp();
      if (!mag) {
        let dx = b.position.x - player.position.x,
          dz = b.position.z - player.position.z,
          d = Math.hypot(dx, dz) || 1;
        if (d < 5.6) b.velocity.set((dx * 10) / d, 3.65, (dz * 10) / d);
      }
    }
  }
  const plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
  function project(ray, level = 0) {
    plane.constant = -level;
    return ray.ray.intersectPlane(plane, new T.Vector3());
  }
  function point(ray, start, pixelsPerUnit) {
    let pos = project(ray);
    if (!pos) return;
    if (start) {
      const exact = ray.intersectObjects(hits, false)[0]?.object.userData.piece;
      const obj =
        exact ||
        (!tool && !job?.shot && job?.phase !== "hold"
          ? nearby(ray, pixelsPerUnit)
          : null);
      if (
        !tool &&
        job &&
        !job.shot &&
        (job.phase === "get" || job.phase === "hold")
      ) {
        if (job.phase === "get" && job.autoPick && obj && !job.to) {
          changePickup(obj);
          return;
        }
        if (obj === job.toy && job.phase === "get") return;
        const spot = obj && obj !== job.toy ? obj.body.position : pos;
        drop(spot.x, spot.z);
        return;
      }
      if (job && (!tool || tool === "erase")) return;
      if (tool) {
        if (tool === "erase") {
          if (obj) {
            clearPiece(obj);
            notify("modified");
          }
          return;
        }
        let { x, z } = obj && obj !== job?.toy ? obj.body.position : pos;
        if (Math.abs(x) > 7.22 || Math.abs(z) > 5.73) return;
        build(tool, x, z);
        return;
      }
      if (obj) {
        contact = {
          obj,
          pos,
          since: performance.now(),
          exact: Boolean(exact),
          threshold: Math.max(0.13, 10 / pixelsPerUnit),
        };
        target = null;
        pointer.visible = false;
        return;
      }
      recent = null;
    }
    if (tool || job) return;
    if (contact) {
      if (pos.distanceTo(contact.pos) < contact.threshold) return;
      picked = contact.obj;
      contact = null;
      picked.body.wakeUp();
      dest = project(ray, 1.82);
      mag = false;
      magnet.visible = false;
      notify("mag", false);
      return;
    }
    if (picked) dest = project(ray, 1.82);
    else aim(pos.x, pos.z);
  }
  function checkHold() {
    if (contact && performance.now() - contact.since >= 410) carry(contact.obj);
  }
  function release() {
    checkHold();
    if (contact) {
      recent = { obj: contact.obj, until: performance.now() + 2500 };
      if (!contact.exact) {
        aim(contact.pos.x, contact.pos.z);
        contact = null;
        return;
      }
      const p = contact.obj.body.position;
      let dx = p.x - player.position.x,
        dz = p.z - player.position.z,
        d = Math.hypot(dx, dz) || 1;
      aim(p.x + (dx / d) * 0.53, p.z + (dz / d) * 0.53);
      contact = null;
      return;
    }
    if (picked) {
      const v = picked.body.velocity;
      if (dest) {
        v.x = clamp(
          (dest.x - picked.body.position.x) * 13 + v.x * 0.47,
          -13,
          13,
        );
        v.z = clamp(
          (dest.z - picked.body.position.z) * 13 + v.z * 0.47,
          -13,
          13,
        );
      }
      const spd = Math.hypot(v.x, v.z);
      if (spd > 1.7) {
        v.x *= 1.12;
        v.z *= 1.12;
        v.y = 1.68;
      } else v.setZero();
      picked = null;
    }
  }
  function stepWorld(calm) {
    const p = player.position,
      v = player.velocity;
    let dx = 0,
      dz = 0;
    if (keys.size) {
      for (let k of keys) {
        dx += dirs[k][0];
        dz += dirs[k][1];
      }
    } else if (target) {
      dx = target[0] - p.x;
      dz = target[1] - p.z;
    }
    const dist = Math.hypot(dx, dz),
      speed = (ids[3] === 1 || ids[3] === 3 ? 7.55 : 6.13) * (calm ? 0.77 : 1);
    if (job && job.phase !== "hold") {
      v.setZero();
    } else if (dist > 0.114) {
      const heading = Math.atan2(dx, dz);
      if (job?.phase === "hold") {
        job.showAngle = heading;
      } else rotation = heading;
      const gain = Math.min(speed, dist * (rolling && target ? 4.5 : 9)) / dist;
      v.x += (dx * gain - v.x) * (rolling ? 0.114 : 0.248);
      v.z += (dz * gain - v.z) * (rolling ? 0.114 : 0.248);
    } else {
      v.x *= rolling && !target ? 0.908 : 0.62;
      v.z *= rolling && !target ? 0.908 : 0.62;
      if (target) {
        target = null;
        pointer.visible = false;
      }
    }
    if (picked && dest) {
      const b = picked.body,
        at = b.position;
      b.wakeUp();
      b.velocity.set(
        clamp((clamp(dest.x, -6.38, 6.38) - at.x) * 19, -13, 13),
        clamp((1.82 - at.y) * 24 + 0.34, -8, 8),
        clamp((clamp(dest.z, -4.84, 4.84) - at.z) * 19, -13, 13),
      );
      b.angularVelocity.scale(0.4, b.angularVelocity);
    }
    jumpWait = Math.max(0, jumpWait - step);
    magTime += step;
    for (let toy of pieces) {
      let b = toy.body,
        r = b.position;
      if (job?.toy === toy) continue;
      if (mag && picked !== toy) {
        const dx = p.x - r.x,
          dz = p.z - r.z,
          d = Math.hypot(dx, dz) || 1;
        b.wakeUp();
        const gain = Math.min(12, Math.max(0, (d - 0.89) * 6)) / d;
        b.velocity.x += (dx * gain - b.velocity.x) * 0.093;
        b.velocity.z += (dz * gain - b.velocity.z) * 0.093;
      }
      toy.cool = Math.max(0, toy.cool - step);
      // Apply a high contact impulse to tip a domino instead of ploughing it along the floor.
      if (
        toy.kind === "domino" &&
        !toy.cool &&
        toy !== picked &&
        !mag &&
        Math.abs(b.quaternion.x) + Math.abs(b.quaternion.z) < 0.08 &&
        p.y < 2.05 &&
        Math.hypot(r.x - p.x, r.z - p.z) < 1.025 &&
        (r.x - p.x) * v.x + (r.z - p.z) * v.z > 1.22
      ) {
        b.wakeUp();
        toy.cool = 0.85;
        if (layout === 1) {
          target = null;
          pointer.visible = false;
          v.scale(0.46, v);
        }
        let d = Math.hypot(v.x, v.z);
        b.applyImpulse(
          new V((1.17 * v.x) / d, 0, (1.17 * v.z) / d),
          new V(0, 0.687, 0),
        );
      }
      if (
        toy.kind === "ball" &&
        toy !== picked &&
        !toy.cool &&
        Math.abs(r.x) < 1.53 &&
        r.y < 1.91 &&
        r.z < -4.47 &&
        b.velocity.z < 0
      ) {
        toy.cool = 1.25;
        goals++;
        notify("score", goals);
        sound([523, 659, 784, 1047], 0.112);
        r.y = 2.73;
        b.velocity.set((r.x < 0 ? 1 : -1) * 2.3, 3.1, 7.4);
        b.angularVelocity.set(5, 0, 1);
      }
      if (Math.abs(r.x) > 7.5 || Math.abs(r.z) > 6.34 || r.y < -1.5) {
        r.set(0, 2.4, 1.57);
        b.velocity.setZero();
        b.wakeUp();
      }
      if (r.y > 4.92 && b.velocity.y > 0) b.velocity.y = 0;
    }
    if (job) handleJob(calm);
    if (rolling && (stride > 1 || Math.hypot(v.x, v.z) > 1)) effect("roll");
    world.step(step);
    // Help a struck tile pivot, even when the solver absorbs a light contact on a slow device.
    if (!mag) {
      for (let toy of pieces) {
        if (
          toy.kind !== "domino" ||
          toy === picked ||
          toy === job?.toy ||
          toy.cool
        )
          continue;
        const b = toy.body;
        if (Math.hypot(b.quaternion.x, b.quaternion.z) > 0.16) continue;
        for (let c of world.contacts) {
          if (c.bi !== b && c.bj !== b) continue;
          let other = c.bi === b ? c.bj : c.bi;
          if (
            !other.mass ||
            other === player ||
            other === picked?.body ||
            other.position.y < 0.24
          )
            continue;
          if (Math.hypot(other.quaternion.x, other.quaternion.z) < 0.137)
            continue;
          let dx = b.position.x - other.position.x,
            dz = b.position.z - other.position.z,
            d = Math.hypot(dx, dz);
          if (d < 0.17 || d > 1.78) continue;
          let nx = Math.cos(toy.theta),
            nz = -Math.sin(toy.theta);
          let side = nx * dx + nz * dz;
          if (Math.abs(side) < 0.23) continue;
          let power = Math.sign(side) * 0.87;
          b.wakeUp();
          b.applyImpulse(new V(nx * power, 0, nz * power), new V(0, 0.68, 0));
          toy.cool = 0.88;
          break;
        }
      }
    }
    grounded = false;
    for (const c of world.contacts) {
      if (
        (c.bi === player && c.ni.y < -0.61) ||
        (c.bj === player && c.ni.y > 0.61)
      )
        grounded = true;
    }
    travelled += Math.hypot(v.x, v.z) * step;
  }
  function update(dt, calm) {
    checkHold();
    lag += Math.min(0.07, dt);
    while (lag >= step) {
      stepWorld(calm);
      lag -= step;
    }
    const pos = player.position;
    hero.position.set(pos.x, Math.max(0.028, pos.y - 0.854), pos.z);
    shade.position.set(pos.x, 0.032, pos.z);
    magnet.position.set(pos.x, 0.034, pos.z);
    magnet.scale.setScalar(calm ? 1 : 1 + Math.sin(magTime * 4) * 0.094);
    liftRing.visible = Boolean(
      job && !tool && !job.shot && job.phase !== "deliver",
    );
    if (liftRing.visible) {
      const r = job.toy.body.position;
      liftRing.position.set(r.x, 0.055, r.z);
    }
    for (const p of pieces) {
      p.node.position.copy(p.body.position);
      p.node.quaternion.copy(p.body.quaternion);
      p.blob.position.set(p.body.position.x, 0.033, p.body.position.z);
    }
    return {
      heading: rotation,
      lifted: job && !tool && !job.shot,
      reach: job?.toy.kind === "domino" ? 0.25 : 0.09,
      grip,
      auto: Boolean(job),
      q:
        stride > 0.38 || Math.hypot(player.velocity.x, player.velocity.z) > 0.38
          ? (travelled / 2.26) % 1
          : 0,
      air: Math.max(0, pos.y - 0.89),
    };
  }
  function snapshot() {
    return {
      at: player.position.toArray(),
      parts: pieces.map(({ body, kind, theta, palette }) => [
        kind,
        ...body.position.toArray(),
        theta,
        body.quaternion.toArray(),
        palette,
      ]),
    };
  }
  function select(kind) {
    stop();
    tool = kind;
    depot.visible = Boolean(kind);
    setGrab("idle");
    if (kind && mag) {
      mag = false;
      magnet.visible = false;
      notify("mag", false);
    }
  }
  reset(0);
  return {
    point,
    grab,
    shoot,
    busy,
    release,
    update,
    snapshot,
    select,
    jump,
    pulse,
    key,
    reset,
    stop,
    layout: () => layout,
    setLayout: (i) => (layout = i),
    dispose() {
      stop();
      root.traverse((m) => {
        if (m.geometry?.type === "RingGeometry") {
          m.geometry.dispose();
          m.material.dispose();
        }
      });
      root.removeFromParent();
    },
  };
}
