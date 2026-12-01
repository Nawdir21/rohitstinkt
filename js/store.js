// Datenschicht: Firebase Realtime Database (live, mehrere Personen)
// oder LocalStore (Fallback ohne Konfiguration, synchronisiert nur Tabs im selben Browser).
//
// Datenmodell:
//   rooms/{room}/state            {map, match, round, startSide}
//   rooms/{room}/marks/{id}       {map, agent, x, y, callout, side, round, match, by, ts}
//   rooms/{room}/presence/{cid}   {name, ts}

const FB_VERSION = "10.12.2";

export const DEFAULT_STATE = (mapId) => ({ map: mapId, match: 1, round: 1, startSide: "atk" });

function cleanMark(m) {
  return {
    map: String(m.map),
    agent: String(m.agent),
    x: Math.round(Math.min(1, Math.max(0, m.x)) * 10000) / 10000,
    y: Math.round(Math.min(1, Math.max(0, m.y)) * 10000) / 10000,
    callout: String(m.callout || "").slice(0, 60),
    side: m.side === "def" ? "def" : "atk",
    round: Math.max(1, Math.min(99, Math.floor(m.round))),
    match: Math.max(1, Math.floor(m.match)),
    by: String(m.by || "").slice(0, 24),
  };
}

function snapToList(snap) {
  const out = [];
  if (!snap) return out;
  for (const [id, v] of Object.entries(snap)) {
    if (v && typeof v === "object") out.push({ ...v, id });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Firebase                                                            */
/* ------------------------------------------------------------------ */
export async function createFirebaseStore(config) {
  const base = `https://www.gstatic.com/firebasejs/${FB_VERSION}`;
  const appMod = await import(`${base}/firebase-app.js`);
  const db_ = await import(`${base}/firebase-database.js`);
  const app = appMod.initializeApp(config);
  const db = db_.getDatabase(app);
  if (config.emulatorHost) {
    db_.connectDatabaseEmulator(db, config.emulatorHost, config.emulatorPort || 9000);
  }

  let room = null;
  let presenceRef = null;
  const unsubs = [];
  const roomRef = (p = "") => db_.ref(db, `rooms/${room}${p ? "/" + p : ""}`);

  return {
    kind: "firebase",

    async join(roomCode, name, clientId) {
      room = roomCode;
      const pRef = roomRef(`presence/${clientId}`);
      presenceRef = pRef;
      const connRef = db_.ref(db, ".info/connected");
      unsubs.push(db_.onValue(connRef, (s) => {
        if (s.val() === true) {
          db_.onDisconnect(pRef).remove().then(() =>
            db_.set(pRef, { name: String(name).slice(0, 24), ts: db_.serverTimestamp() })
          ).catch(() => {});
        }
      }));
    },

    onConnection(cb) {
      unsubs.push(db_.onValue(db_.ref(db, ".info/connected"), (s) => cb(s.val() === true)));
    },

    onPresence(cb) {
      unsubs.push(db_.onValue(roomRef("presence"), (s) => cb(snapToList(s.val()))));
    },

    async initState(defaults) {
      await db_.runTransaction(roomRef("state"), (cur) => (cur && cur.map ? undefined : defaults));
    },

    onState(cb) {
      unsubs.push(db_.onValue(roomRef("state"), (s) => cb(s.val())));
    },

    // patchFn(cur) -> neuer Zustand oder undefined (= abbrechen). Atomar.
    async changeState(patchFn) {
      await db_.runTransaction(roomRef("state"), (cur) => {
        if (!cur) return undefined;
        const next = patchFn(cur);
        return next === undefined ? undefined : { ...cur, ...next };
      });
    },

    onMarks(mapId, cb, onError) {
      const q = db_.query(roomRef("marks"), db_.orderByChild("map"), db_.equalTo(mapId));
      return db_.onValue(q, (s) => cb(snapToList(s.val())), (err) => onError && onError(err));
    },

    async addMark(m) {
      const r = db_.push(roomRef("marks"));
      await db_.set(r, { ...cleanMark(m), ts: db_.serverTimestamp() });
      return r.key;
    },

    async moveMark(id, patch) {
      const c = cleanMark({ map: "", agent: "", round: 1, match: 1, ...patch });
      await db_.update(roomRef(`marks/${id}`), { x: c.x, y: c.y, callout: c.callout });
    },

    async removeMarks(ids) {
      if (!ids.length) return;
      const upd = {};
      for (const id of ids) upd[id] = null;
      await db_.update(roomRef("marks"), upd);
    },

    async exportRoom() {
      const s = await db_.get(roomRef());
      const v = s.val() || {};
      return { state: v.state || null, marks: snapToList(v.marks) };
    },

    leave() {
      while (unsubs.length) { try { unsubs.pop()(); } catch { /* ignore */ } }
      if (presenceRef) { db_.remove(presenceRef).catch(() => {}); presenceRef = null; }
    },
  };
}

/* ------------------------------------------------------------------ */
/* Lokal (localStorage + BroadcastChannel)                             */
/* ------------------------------------------------------------------ */
export function createLocalStore() {
  let room = null;
  let key = null;
  let chan = null;
  const listeners = new Set();

  const load = () => {
    try {
      const v = JSON.parse(localStorage.getItem(key) || "null");
      if (v && typeof v === "object") return { state: v.state || null, marks: v.marks || {} };
    } catch { /* ignore */ }
    return { state: null, marks: {} };
  };
  const save = (data) => {
    try { localStorage.setItem(key, JSON.stringify(data)); } catch { /* voll oder blockiert */ }
    if (chan) chan.postMessage("changed");
    emit();
  };
  const emit = () => { for (const fn of listeners) fn(); };
  const onStorage = (e) => { if (e.key === key) emit(); };
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  return {
    kind: "local",

    async join(roomCode) {
      room = roomCode;
      key = `vt:room:${room}`;
      if ("BroadcastChannel" in window) {
        chan = new BroadcastChannel(key);
        chan.onmessage = () => emit();
      }
      window.addEventListener("storage", onStorage);
    },

    onConnection(cb) { cb(true); },
    onPresence(cb) { cb([]); },

    async initState(defaults) {
      const d = load();
      if (!d.state || !d.state.map) { d.state = defaults; save(d); }
    },

    onState(cb) {
      const fn = () => cb(load().state);
      listeners.add(fn); fn();
    },

    async changeState(patchFn) {
      const d = load();
      if (!d.state) return;
      const next = patchFn(d.state);
      if (next === undefined) return;
      d.state = { ...d.state, ...next };
      save(d);
    },

    onMarks(mapId, cb) {
      const fn = () => cb(snapToList(load().marks).filter((m) => m.map === mapId));
      listeners.add(fn); fn();
      return () => listeners.delete(fn);
    },

    async addMark(m) {
      const d = load();
      const id = newId();
      d.marks[id] = { ...cleanMark(m), ts: Date.now() };
      save(d);
      return id;
    },

    async moveMark(id, patch) {
      const d = load();
      if (!d.marks[id]) return;
      const c = cleanMark({ ...d.marks[id], ...patch });
      d.marks[id] = { ...d.marks[id], x: c.x, y: c.y, callout: c.callout };
      save(d);
    },

    async removeMarks(ids) {
      const d = load();
      for (const id of ids) delete d.marks[id];
      save(d);
    },

    async exportRoom() {
      const d = load();
      return { state: d.state, marks: snapToList(d.marks) };
    },

    leave() {
      listeners.clear();
      window.removeEventListener("storage", onStorage);
      if (chan) { chan.close(); chan = null; }
    },
  };
}
