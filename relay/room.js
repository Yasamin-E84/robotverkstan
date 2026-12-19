import { DurableObject } from "cloudflare:workers";
const lengths = [440, 520, 600, 685];
export default {
  fetch(req, env) {
    const url = new URL(req.url),
      origin = req.headers.get("Origin");
    if (
      !["https://yasamin-e84.github.io", "null"].includes(origin) ||
      req.headers.get("Upgrade")?.toLowerCase() !== "websocket" ||
      !/^\/race\/[A-HJ-NP-Z2-9]{6}$/.test(url.pathname)
    )
      return new Response("Robotverkstan", { status: 404 });
    return env.ROOMS.getByName(url.pathname).fetch(req);
  },
};
export class RaceRoom extends DurableObject {
  peers(except) {
    return this.ctx
      .getWebSockets()
      .filter((w) => w !== except && w.readyState === 1);
  }
  send(data, except) {
    const json = JSON.stringify(data);
    for (const w of this.peers(except)) w.send(json);
  }
  lobby(except) {
    const team = this.peers(except)
      .map((w) => w.deserializeAttachment())
      .sort((a, b) => a.id - b.id);
    if (team.length)
      this.send(
        {
          type: "room",
          track: team[0].track,
          team: team.map(({ id, look }) => ({ id, look })),
        },
        except,
      );
  }
  fetch(req) {
    const q = new URL(req.url).searchParams,
      look = q.get("bot"),
      track = q.get("track");
    if (!/^[0-5]{10}$/.test(look)) return new Response(null, { status: 400 });
    const [client, ws] = Object.values(new WebSocketPair());
    const response = new Response(null, { status: 101, webSocket: client });
    const team = this.peers().map((w) => w.deserializeAttachment());
    const creating = track !== null;
    if (
      creating
        ? team.length || !/^\d$/.test(track) || Number(track) > 3
        : !team.length || team[0].start || team.length >= 4
    ) {
      ws.accept();
      ws.send(
        JSON.stringify({
          type: "error",
          why: !team.length ? "missing" : team[0].start ? "running" : "full",
        }),
      );
      ws.close(1000);
      return response;
    }
    const id = Math.max(0, ...team.map((p) => p.id)) + 1;
    this.ctx.acceptWebSocket(ws);
    ws.serializeAttachment({
      id,
      look,
      track: creating ? Number(track) : team[0].track,
      start: 0,
    });
    ws.send(JSON.stringify({ type: "hi", id, now: Date.now() }));
    this.lobby();
    return response;
  }
  webSocketMessage(ws, raw) {
    if (typeof raw !== "string" || raw.length > 128) {
      ws.close(1008);
      return;
    }
    let a;
    try {
      a = JSON.parse(raw);
    } catch {
      return;
    }
    const p = ws.deserializeAttachment(),
      now = Date.now();
    if (
      !Array.isArray(a) ||
      (typeof a[0] === "number" &&
        a[0] !== lengths[p.track] &&
        now - (p.last || 0) < 48)
    )
      return;
    if (typeof a[0] === "number") p.last = now;
    if (a[0] === "go") {
      const peers = this.peers(),
        team = peers.map((w) => w.deserializeAttachment());
      if (
        peers.length < 2 ||
        team.some(
          (t) => t.id < p.id || (t.start && !t.place && now - t.start < 80000),
        )
      )
        return;
      const start = now + 3600;
      peers.forEach((w, i) =>
        w.serializeAttachment({
          ...team[i],
          start,
          place: 0,
          dist: 0,
          finished: 0,
        }),
      );
      this.send({ type: "go", start, now });
      return;
    }
    if (a[0] === "ping" && now - (p.ping || 0) > 1000) {
      p.ping = now;
      ws.send(JSON.stringify({ type: "pong", now }));
      ws.serializeAttachment(p);
      return;
    }
    if (
      !p.start ||
      p.place ||
      now < p.start - 300 ||
      a.length !== 5 ||
      !a.every(Number.isFinite)
    )
      return;
    const [dist, x, h, tilt, boost] = a,
      limit = lengths[p.track];
    if (
      dist < p.dist ||
      dist > limit + 6 ||
      dist > (27 * (now - p.start)) / 1000 + 12 ||
      Math.abs(x) > 3.6 ||
      h < 0 ||
      h > 5 ||
      Math.abs(tilt) > 1 ||
      boost < 0 ||
      boost > 3
    )
      return;
    p.dist = dist;
    if (dist >= limit) {
      p.place = p.finished + 1;
      p.finished = p.place;
      for (const peer of this.peers(ws)) {
        const state = peer.deserializeAttachment();
        peer.serializeAttachment({ ...state, finished: p.place });
      }
      this.send({ type: "finish", id: p.id, place: p.place });
    }
    ws.serializeAttachment(p);
    this.send({ type: "move", id: p.id, a }, ws);
  }
  webSocketClose(ws) {
    const p = ws.deserializeAttachment();
    if (p.start) this.send({ type: "left", id: p.id }, ws);
    else this.lobby(ws);
  }
  webSocketError(ws) {
    ws.close(1011);
  }
}
