const tracks = [
  ["Disco", [392, 523, 659, 523, 784, 659, 587, 523]],
  ["Pingvinen", [440, 440, 587, 659, 587, 440, 392, 440]],
  ["Snurren", [330, 392, 494, 659, 784, 659, 494, 392]],
  ["Robotsteg", [330, 494, 330, 392, 330, 494, 659, 494]],
  ["Kaninhopp", [523, 659, 784, 659, 523, 659, 784, 1047]],
  ["Vågen", [523, 587, 659, 698, 784, 698, 659, 523]],
];
let pool = [],
  last = -1;
// Shuffle a whole set before repeating any dance.
export function pickDance() {
  if (!pool.length) {
    pool = tracks.map((_, i) => i);
    for (let i = pool.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      [pool[j], pool[i]] = [pool[i], pool[j]];
    }
    if (pool.at(-1) === last)
      [pool[0], pool[pool.length - 1]] = [pool[pool.length - 1], pool[0]];
  }
  last = pool.pop();
  return tracks[last];
}
export function poseDance(player, p, calm) {
  const { root, head, arms, legs, elbows } = player;
  const beat = p * Math.PI * 8,
    a = Math.sin(beat),
    b = Math.cos(beat),
    s = Math.sin(beat / 2);
  const slow = Math.sin(Math.PI * p),
    m = Math.min(1, p * 8, (1 - p) * 8) * (calm ? 0.24 : 1);
  const hop = (1 - b) * 0.5;
  let lean = 0,
    turn = 0,
    x = 0,
    rise = 0,
    nod = 0;
  for (let i = 0; i < 2; i++) {
    const d = i ? 1 : -1;
    let arm = 0,
      forearm = 0,
      leg = 0,
      swing = 0,
      bend = 0;
    switch (last) {
      case 0:
        lean = 0.155 * s;
        turn = -0.48 * s;
        rise = 0.145 * hop;
        arm = 1.03 + 0.94 * d * s;
        leg = 0.5 * s * d;
        forearm = 0.23;
        nod = 0.13 * a;
        break;
      case 1:
        x = 0.48 * s;
        lean = -0.225 * s;
        arm = 0.51 + 0.28 * a;
        leg = Math.max(0, -s * d) * -0.88;
        rise = 0.16 * Math.abs(s);
        swing = -0.33;
        break;
      case 2:
        turn = calm
          ? 0.86 * s
          : Math.PI * 2 * (p - Math.sin(p * 2 * Math.PI) / (2 * Math.PI));
        arm = 1.35 + 0.16 * a;
        leg = 0.35 * d * s;
        rise = 0.17 * hop;
        lean = 0.062 * a;
        break;
      case 3: {
        const tick = Math.tanh(5 * s);
        arm = 0.61 + 0.49 * tick * d;
        forearm = 0.41;
        turn = 0.51 * tick;
        leg = tick * d * 0.54;
        swing = -0.59 + 0.59 * tick * d;
        bend = -1.4;
        nod = 0.19 * Math.tanh(a * 4);
        rise = 0.09 * hop;
        break;
      }
      case 4:
        rise = 0.52 * hop;
        arm = 1.46 * hop + 0.22;
        leg = -0.75 * hop;
        lean = 0.1 * s;
        forearm = 0.42 * hop;
        nod = -0.16 * hop;
        break;
      case 5:
        x = 0.32 * s;
        arm = 1.12 + 0.61 * Math.sin(beat + 1.6 * d);
        forearm = 0.47 + 0.46 * Math.cos(beat + 1.6 * d);
        lean = 0.17 * s;
        turn = -0.32 * a;
        rise = 0.2 * Math.abs(s);
        leg = 0.39 * d * s;
        bend = -0.39;
        break;
    }
    arms[i].rotation.set(m * swing, 0, d * (0.139 + arm * m));
    elbows[i].rotation.set(-0.018 + bend * m, 0, d * m * forearm);
    legs[i].rotation.x = leg * m;
  }
  root.position.set(m * x, m * rise, 0);
  root.rotation.z = m * lean;
  root.rotation.y = last === 2 && !calm ? turn : turn * m;
  head.rotation.x = nod * m;
  head.rotation.z = -lean * 1.38 * m;
  if (player.rotor) player.rotor.rotation.y = 0.35 + slow * (calm ? 0.4 : 7);
  return m * rise;
}
