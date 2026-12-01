import { firebaseConfig } from "./config.js";
import { createFirebaseStore, createLocalStore, DEFAULT_STATE } from "./store.js";
import { STRATS, ECON, BUY_LABEL, FULL_BUY, LOSS_BONUS, MAX_CREDITS } from "./strats.js";

/* ================================================================== */
/* Konstanten & Zustand                                                */
/* ================================================================== */
const API = "https://valorant-api.com/v1";
const CACHE_KEY = "vt:apicache:v1";
const CACHE_MS = 12 * 60 * 60 * 1000;
const ROOM_RE = /^[a-z0-9-]{3,32}$/;
const ROLE_ORDER = ["Duelist", "Initiator", "Controller", "Sentinel"];
const ROLE_DE = { Duelist: "Duellanten", Initiator: "Initiatoren", Controller: "Controller", Sentinel: "Wächter" };
const SIDE_DE = { atk: "Angriff", def: "Verteidigung" };
const HEAT_N = 200;
const HEAT_SIGMA = 0.018;

const $ = (id) => document.getElementById(id);

const S = {
  maps: [], mapById: new Map(),
  agents: [], agentById: new Map(),
  store: null, storePromise: null,
  room: null, name: null,
  clientId: getClientId(),
  state: null,
  view: "round",
  heatMap: null, heatSide: "all", heatScope: "match", heatAgents: new Set(), showGlow: false,
  overlay: false, matchSel: null,
  stratMap: null, stratTab: "atk", stratSel: 0,
  mapsOpen: (() => { try { return localStorage.getItem("vt:mapsOpen") === "1"; } catch { return false; } })(),
  showCallouts: true,
  marks: [], marksMap: null, unsubMarks: null,
  selectedAgent: null,
  myMarks: [],
  popupMarkId: null,
  interacting: false, pendingRender: false,
  renderedMap: null,
};

function getClientId() {
  try {
    let id = sessionStorage.getItem("vt:cid");
    if (!id) { id = "c" + Math.random().toString(36).slice(2, 12); sessionStorage.setItem("vt:cid", id); }
    return id;
  } catch { return "c" + Math.random().toString(36).slice(2, 12); }
}
const lsGet = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } };

/* ================================================================== */
/* Hilfsfunktionen                                                     */
/* ================================================================== */
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined && text !== null) e.textContent = String(text);
  return e;
}
function safeImg(url) {
  return typeof url === "string" && url.startsWith("https://") ? url : "";
}
function bgUrl(url) {
  const u = safeImg(url);
  return u ? `url("${u.replace(/["\\]/g, "")}")` : "none";
}
function clamp01(v) { return Math.min(1, Math.max(0, v)); }
function flip(side) { return side === "atk" ? "def" : "atk"; }

// Seite der GEGNER in Runde r. Halbzeit nach 12 Runden, Overtime ab 25 wechselt jede Runde.
function sideForRound(round, startSide) {
  if (round <= 12) return startSide;
  if (round <= 24) return flip(startSide);
  return (round - 25) % 2 === 0 ? startSide : flip(startSide);
}
function ago(ts) {
  if (typeof ts !== "number") return "gerade eben";
  const s = Math.max(0, Math.round((Date.now() - ts) / 1000));
  if (s < 10) return "gerade eben";
  if (s < 60) return `vor ${s} s`;
  if (s < 3600) return `vor ${Math.floor(s / 60)} min`;
  const d = new Date(ts);
  return d.toLocaleString("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}
let toastTimer = null;
function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
}
function normRoom(v) {
  return String(v || "").trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

/* ================================================================== */
/* Spieldaten laden (valorant-api.com)                                 */
/* ================================================================== */
function calloutLabel(sup, reg) {
  sup = String(sup || "").trim();
  reg = String(reg || "").trim();
  if (sup === "Attacker Side") return `Attacker ${reg}`;
  if (sup === "Defender Side") return `Defender ${reg}`;
  if (!sup || reg.toLowerCase().startsWith(sup.toLowerCase())) return reg;
  return `${sup} ${reg}`;
}

function parseMaps(raw) {
  const maps = [];
  for (const m of raw || []) {
    if (!m || !m.uuid || !m.displayIcon || !m.tacticalDescription) continue;
    if (!m.xMultiplier || !m.yMultiplier || !Array.isArray(m.callouts) || m.callouts.length === 0) continue;
    const callouts = [];
    for (const c of m.callouts) {
      if (!c || !c.location) continue;
      const x = c.location.y * m.xMultiplier + m.xScalarToAdd;
      const y = c.location.x * m.yMultiplier + m.yScalarToAdd;
      if (!Number.isFinite(x) || !Number.isFinite(y) || x < -0.05 || x > 1.05 || y < -0.05 || y > 1.05) continue;
      callouts.push({ name: calloutLabel(c.superRegionName, c.regionName), site: c.regionName === "Site", x: clamp01(x), y: clamp01(y) });
    }
    if (!callouts.length) continue;
    maps.push({
      id: m.uuid, name: m.displayName, icon: m.displayIcon,
      thumb: m.listViewIcon || m.splash || "", sites: m.tacticalDescription, callouts,
    });
  }
  maps.sort((a, b) => a.name.localeCompare(b.name));
  return maps;
}

function parseAgents(raw) {
  const seen = new Set();
  const agents = [];
  for (const a of raw || []) {
    if (!a || !a.uuid || !a.isPlayableCharacter || !a.displayName) continue;
    if (seen.has(a.displayName)) continue;
    seen.add(a.displayName);
    agents.push({
      id: a.uuid, name: a.displayName,
      role: (a.role && a.role.displayName) || "Sonstige",
      icon: a.displayIconSmall || a.displayIcon || "",
    });
  }
  const ri = (r) => { const i = ROLE_ORDER.indexOf(r); return i < 0 ? 99 : i; };
  agents.sort((a, b) => ri(a.role) - ri(b.role) || a.name.localeCompare(b.name));
  return agents;
}

async function fetchJson(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = await r.json();
  if (!j || !Array.isArray(j.data)) throw new Error("Unerwartete Antwort");
  return j.data;
}

async function loadGameData() {
  let cached = null;
  try { cached = JSON.parse(lsGet(CACHE_KEY) || "null"); } catch { cached = null; }
  if (cached && Date.now() - cached.t < CACHE_MS && cached.maps?.length && cached.agents?.length) {
    return { maps: cached.maps, agents: cached.agents };
  }
  try {
    const [rm, ra] = await Promise.all([
      fetchJson(`${API}/maps`),
      fetchJson(`${API}/agents?isPlayableCharacter=true`),
    ]);
    const maps = parseMaps(rm);
    const agents = parseAgents(ra);
    if (!maps.length || !agents.length) throw new Error("Keine Maps/Agenten erhalten");
    lsSet(CACHE_KEY, JSON.stringify({ t: Date.now(), maps, agents }));
    return { maps, agents };
  } catch (err) {
    if (cached && cached.maps?.length && cached.agents?.length) return { maps: cached.maps, agents: cached.agents };
    throw err;
  }
}

function nearestCallout(map, x, y) {
  let best = null, bd = Infinity;
  for (const c of map.callouts) {
    const d = (c.x - x) ** 2 + (c.y - y) ** 2;
    if (d < bd) { bd = d; best = c; }
  }
  return best ? best.name : "";
}

/* ================================================================== */
/* Lobby / Raum                                                        */
/* ================================================================== */
let dataPromise = null;

function getStore() {
  if (!S.storePromise) {
    S.storePromise = (firebaseConfig ? createFirebaseStore(firebaseConfig) : Promise.resolve(createLocalStore()))
      .catch((err) => { S.storePromise = null; throw err; });
  }
  return S.storePromise;
}

function showLobby(errorMsg) {
  $("lobby").hidden = false;
  $("loading").hidden = true;
  $("in-name").value = S.name || lsGet("vt:name") || "";
  const urlRoom = new URLSearchParams(location.search).get("room");
  $("in-room").value = S.room || normRoom(urlRoom) || "";
  const e = $("lobby-error");
  e.hidden = !errorMsg;
  e.textContent = errorMsg || "";
}

async function joinRoom(room, name) {
  $("lobby").hidden = true;
  $("loading").hidden = false;
  $("loading-text").textContent = "Lade Maps & Agenten…";
  try {
    const data = await dataPromise;
    S.maps = data.maps; S.agents = data.agents;
    S.mapById = new Map(S.maps.map((m) => [m.id, m]));
    S.agentById = new Map(S.agents.map((a) => [a.id, a]));
  } catch (err) {
    dataPromise = loadGameData();
    showLobby(`Spieldaten konnten nicht geladen werden (${err.message}). Prüfe die Internetverbindung und versuche es erneut.`);
    return;
  }
  $("loading-text").textContent = "Verbinde mit Raum…";
  let store;
  try {
    store = await getStore();
  } catch (err) {
    showLobby(`Verbindung zur Datenbank fehlgeschlagen (${err.message}). Prüfe js/config.js.`);
    return;
  }
  S.store = store;
  S.room = room; S.name = name;
  S.state = null; S.marks = []; S.marksMap = null; S.myMarks = [];
  S.heatMap = null; S.heatAgents.clear(); S.selectedAgent = null; S.renderedMap = null;
  lsSet("vt:name", name);
  const url = new URL(location.href);
  url.searchParams.set("room", room);
  history.replaceState(null, "", url);

  $("room-label").textContent = room;
  $("me-label").textContent = name;
  $("mode-badge").hidden = store.kind !== "local";
  if (store.kind === "local") {
    $("mode-badge").title = "Firebase ist nicht konfiguriert. Daten bleiben nur in diesem Browser. Siehe README.";
  }

  buildAgentPalette();
  buildMapLists();
  const defMap = (S.maps.find((m) => m.name === "Ascent") || S.maps[0]).id;
  try {
    await store.join(room, name, S.clientId);
    store.onConnection((on) => {
      const c = $("conn");
      c.className = "conn " + (on ? "on" : "off");
      c.title = on ? "Verbunden" : "Keine Verbindung – Änderungen werden nachgereicht";
    });
    store.onPresence((list) => {
      if (store.kind === "local") { $("online").textContent = ""; return; }
      const names = list.map((p) => String(p.name || "?"));
      $("online").textContent = `${list.length} online`;
      $("online").title = names.join(", ");
    });
    await withTimeout(store.initState(DEFAULT_STATE(defMap)), 15000);
    store.onState((st) => onState(st, defMap));
  } catch (err) {
    store.leave();
    showLobby(`Raum konnte nicht geöffnet werden (${err.message || err}).`);
    return;
  }
  $("loading").hidden = true;
  render();
}

function withTimeout(p, ms) {
  return Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("Zeitüberschreitung")), ms))]);
}

function leaveRoom() {
  if (S.unsubMarks) { S.unsubMarks(); S.unsubMarks = null; }
  if (S.store) S.store.leave();
  S.state = null;
  closePopup();
  showLobby();
}

function sanitizeState(st, defMap) {
  if (!st || typeof st !== "object") return null;
  const round = Math.floor(Number(st.round));
  const match = Math.floor(Number(st.match));
  return {
    map: S.mapById.has(st.map) ? st.map : defMap,
    match: match >= 1 ? match : 1,
    round: round >= 1 && round <= 99 ? round : 1,
    startSide: st.startSide === "def" ? "def" : "atk",
  };
}

function onState(raw, defMap) {
  const st = sanitizeState(raw, defMap);
  if (!st) return;
  const prev = S.state;
  S.state = st;
  if (prev && (prev.round !== st.round || prev.match !== st.match)) {
    closePopup();
    if (prev.match !== st.match) toast(`Neues Spiel #${st.match} gestartet`);
    else toast(`Runde ${st.round} – Gegner im ${SIDE_DE[sideForRound(st.round, st.startSide)]}`);
  }
  ensureMarksSub();
  render();
}

function viewMapId() {
  if (!S.state) return null;
  if (S.view === "alltime" && S.heatMap && S.mapById.has(S.heatMap)) return S.heatMap;
  if (S.view === "strats" && S.stratMap && S.mapById.has(S.stratMap)) return S.stratMap;
  return S.state.map;
}

function ensureMarksSub() {
  const mapId = viewMapId();
  if (!mapId || mapId === S.marksMap) return;
  if (S.unsubMarks) S.unsubMarks();
  S.marks = [];
  S.marksMap = mapId;
  S.unsubMarks = S.store.onMarks(mapId, (list) => {
    S.marks = list.filter((m) =>
      m.map === mapId && S.agentById.has(m.agent) &&
      Number.isFinite(m.x) && Number.isFinite(m.y) &&
      Number.isFinite(m.round) && Number.isFinite(m.match));
    render();
  }, (err) => toast(`Lesefehler: ${err.message || err}`));
}

/* ================================================================== */
/* Rendering                                                           */
/* ================================================================== */
function render() {
  if (!S.state) return;
  if (S.interacting) { S.pendingRender = true; return; }
  S.pendingRender = false;
  renderControls();
  renderStage();
  renderSide();
}

function currentSide() { return sideForRound(S.state.round, S.state.startSide); }

function buildMapLists() {
  const list = $("map-list");
  list.replaceChildren();
  for (const m of S.maps) {
    const b = el("button", "map-btn");
    b.type = "button";
    b.dataset.map = m.id;
    b.style.backgroundImage = bgUrl(m.thumb);
    b.title = `${m.name} (${m.sites})`;
    b.append(el("span", "", m.name));
    list.append(b);
  }
  for (const id of ["sel-heat-map", "sel-strat-map"]) {
    const sel = $(id);
    sel.replaceChildren();
    for (const m of S.maps) {
      const o = el("option", "", m.name);
      o.value = m.id;
      sel.append(o);
    }
  }
}

function buildAgentPalette() {
  const wrap = $("agent-list");
  wrap.replaceChildren();
  const byRole = new Map();
  for (const a of S.agents) {
    if (!byRole.has(a.role)) byRole.set(a.role, []);
    byRole.get(a.role).push(a);
  }
  for (const [role, list] of byRole) {
    const g = el("div", "role-group");
    g.append(el("h3", "", ROLE_DE[role] || role));
    const grid = el("div", "agent-grid");
    for (const a of list) {
      const b = el("button", "agent");
      b.type = "button";
      b.dataset.agent = a.id;
      b.title = a.name;
      b.setAttribute("aria-label", a.name);
      b.style.backgroundImage = bgUrl(a.icon);
      grid.append(b);
    }
    g.append(grid);
    wrap.append(g);
  }
}

function renderControls() {
  const st = S.state;
  for (const b of $("map-list").children) b.classList.toggle("active", b.dataset.map === st.map);
  $("match-label").textContent = `#${st.match}`;
  $("round-label").textContent = st.round;
  $("btn-round-dec").disabled = st.round <= 1;
  $("btn-round-inc").disabled = st.round >= 99;
  $("btn-next-round").disabled = st.round >= 99;
  $("btn-next-quick").disabled = st.round >= 99;
  const side = currentSide();
  for (const b of $("side-seg").children) b.classList.toggle("active", b.dataset.side === side);
  for (const b of $("view-seg").children) b.classList.toggle("active", b.dataset.view === S.view);
  $("alltime-filters").hidden = S.view !== "alltime";
  $("map-current").textContent = S.mapById.get(st.map)?.name || "–";
  $("map-list").hidden = !S.mapsOpen;
  $("map-toggle").setAttribute("aria-expanded", String(S.mapsOpen));
  $("overlay-label").hidden = S.view !== "round";
  $("chk-overlay").checked = S.overlay;
  const strats = S.view === "strats";
  const eco = strats && S.stratTab === "eco";
  $("strats-bar").hidden = !strats;
  $("sel-strat-map").value = viewMapId();
  $("sel-strat-map").disabled = eco;
  for (const b of $("strat-seg").children) b.classList.toggle("active", b.dataset.tab === S.stratTab);
  $("stage-wrap").hidden = eco;
  $("econ").hidden = !eco;
  $("agents-sec").hidden = strats;
  $("strats-sec").hidden = !strats || eco;
  document.querySelector(".panel.right").hidden = eco;
  document.querySelector(".layout").classList.toggle("no-right", eco);
  $("match-sec").hidden = S.view !== "alltime";
  $("chk-callouts").parentElement.hidden = eco;
  $("sel-heat-map").value = viewMapId();
  $("sel-heat-side").value = S.heatSide;
  $("sel-heat-scope").value = S.heatScope;
  $("chk-glow").checked = S.showGlow;
  $("chk-callouts").checked = S.showCallouts;
  $("round-summary-sec").hidden = S.view !== "round";
  $("stats-sec").hidden = S.view !== "alltime";
  $("btn-next-quick").hidden = strats;
  $("agents-title").textContent = S.view === "round" ? "Agenten – auf die Map ziehen" : "Agenten – Filter für Heatmap";
  $("agents-help").textContent = S.view === "round"
    ? (matchMedia("(max-width: 760px)").matches
      ? "Agent unten aus der Leiste nach oben auf die Map ziehen – oder antippen und dann auf die Map tippen. Mehrfach pro Runde = Laufweg."
      : "Ziehen & ablegen oder antippen und dann auf die Map tippen. Mehrfach pro Runde = Laufweg.")
    : "Antippen, um die Heatmap auf bestimmte Agenten zu filtern (mehrere möglich). Ziehen markiert weiterhin in der aktuellen Runde.";
  const fl = $("heat-agent-filter-label");
  fl.textContent = S.heatAgents.size === 0
    ? "Agent-Filter: alle (rechts anklicken)"
    : "Agent-Filter: " + [...S.heatAgents].map((id) => S.agentById.get(id)?.name || "?").join(", ");
  $("stage").classList.toggle("placing", !!S.selectedAgent);
}

function roundMarks() {
  const st = S.state;
  return S.marks.filter((m) => m.map === st.map && m.match === st.match && m.round === st.round);
}

function heatMarks(ignoreAgentFilter = false) {
  return S.marks.filter((m) =>
    (S.heatSide === "all" || m.side === S.heatSide) &&
    (S.heatScope === "all" || m.match === S.state.match) &&
    (ignoreAgentFilter || S.heatAgents.size === 0 || S.heatAgents.has(m.agent)));
}

function renderStage() {
  const map = S.mapById.get(viewMapId());
  if (!map) return;
  const img = $("minimap");
  if (S.renderedMap !== map.id) {
    img.src = safeImg(map.icon);
    img.alt = `Minimap ${map.name}`;
    const co = $("callouts");
    co.replaceChildren();
    for (const c of map.callouts) {
      const d = el("div", "callout" + (c.site ? " site" : ""), c.name);
      d.style.left = `${c.x * 100}%`;
      d.style.top = `${c.y * 100}%`;
      co.append(d);
    }
    S.renderedMap = map.id;
    resetZoom();
  }
  $("callouts").hidden = !S.showCallouts;
  $("callouts").classList.toggle("dim", S.view === "alltime");

  const markers = $("markers");
  const trails = $("trails");
  markers.replaceChildren();
  trails.replaceChildren();
  const title = $("view-title");
  title.replaceChildren();
  const hint = $("stage-hint");

  if (S.view === "round") {
    clearHeat();
    const side = currentSide();
    title.append(`${map.name} · Spiel #${S.state.match} · Runde ${S.state.round} · Gegner: `);
    title.append(el("span", side, SIDE_DE[side]));
    const marks = roundMarks();
    if (S.overlay) {
      // Heatmap unter der aktuellen Runde (Filter aus dem Heatmap-Reiter), ohne die aktuelle Runde selbst
      const hm = heatMarks().filter((m) => !(m.match === S.state.match && m.round === S.state.round));
      if (S.showGlow) drawHeat(hm);
      renderClusters(markers, map, hm, true);
    }
    const groups = groupByAgent(marks);
    for (const [agentId, list] of groups) {
      const agent = S.agentById.get(agentId);
      if (list.length > 1) {
        const pl = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
        pl.setAttribute("points", list.map((m) => `${m.x * 1000},${m.y * 1000}`).join(" "));
        pl.setAttribute("fill", "none");
        pl.setAttribute("stroke", list[list.length - 1].side === "def" ? "#4aa8ff" : "#ff7a45");
        pl.setAttribute("stroke-width", "4");
        pl.setAttribute("stroke-dasharray", "10 8");
        pl.setAttribute("stroke-linecap", "round");
        pl.setAttribute("opacity", "0.8");
        pl.setAttribute("vector-effect", "non-scaling-stroke");
        trails.append(pl);
      }
      list.forEach((m, i) => {
        const latest = i === list.length - 1;
        const d = el("div", `marker ${m.side}${latest ? "" : " old"}`);
        d.dataset.id = m.id;
        d.style.left = `${m.x * 100}%`;
        d.style.top = `${m.y * 100}%`;
        d.style.backgroundImage = bgUrl(agent.icon);
        d.style.zIndex = latest ? "3" : "2";
        d.title = `${agent.name} – ${m.callout || nearestCallout(map, m.x, m.y)} – ${ago(m.ts)}${m.by ? " – von " + m.by : ""}`;
        if (list.length > 1) d.append(el("span", "num", i + 1));
        if (S.freshId === m.id) d.classList.add("fresh");
        markers.append(d);
      });
    }
    S.freshId = null;
    hint.textContent = S.selectedAgent
      ? `Tippe auf die Map, um ${S.agentById.get(S.selectedAgent)?.name || ""} zu platzieren (Esc = abbrechen)`
      : marks.length ? "" : "Agent auf die Map ziehen, um eine Gegnerposition zu markieren";
  } else if (S.view === "alltime") {
    const marks = heatMarks();
    title.append(`${map.name} · ${marks.length} Markierung${marks.length === 1 ? "" : "en"}`);
    lastHeatMarks = marks;
    if (S.showGlow) drawHeat(marks); else clearHeat();
    renderClusters(markers, map, marks, false);
    hint.textContent = marks.length ? "" : "Noch keine Daten für diese Auswahl";
  } else {
    clearHeat();
    hint.textContent = "";
    if (S.stratTab === "eco") { title.append("Economy"); return; }
    const strat = currentStrat(map);
    title.append(`${map.name} · Strats · `);
    title.append(el("span", S.stratTab, S.stratTab === "atk" ? "Angriff" : "Verteidigung"));
    if (strat) drawStrat(map, strat, trails, markers);
  }
}

// Cluster-Icons: gleicher Agent an (fast) gleicher Stelle. Deckkraft 20 % pro Markierung, ab 5x voll.
function renderClusters(container, map, marks, ghost) {
  const clusters = clusterMarks(marks).sort((a, b) => a.n - b.n);
  for (const c of clusters) {
    const a = S.agentById.get(c.agent);
    const sideCls = c.sides.size > 1 ? "mixed" : [...c.sides][0];
    const d = el("div", `hmark ${sideCls}${ghost ? " ghost" : ""}`);
    d.style.left = `${c.x * 100}%`;
    d.style.top = `${c.y * 100}%`;
    const face = el("div", "face");
    face.style.backgroundImage = bgUrl(a.icon);
    face.style.opacity = String(Math.min(1, 0.2 * c.n) * (ghost ? 0.75 : 1));
    d.append(face);
    if (c.n > 1) d.append(el("span", "num", c.n));
    d.title = `${a.name} · ${nearestCallout(map, c.x, c.y)} · ${c.n}×`;
    container.append(d);
  }
}

/* ---------------- Strats ---------------- */
const ROUTE_COLORS = ["#ff7a45", "#ffd36b", "#3ddc97", "#c9b8ff", "#4aa8ff"];
const SVGNS = "http://www.w3.org/2000/svg";

function stratData(map) { return map ? STRATS[map.name] || null : null; }
function stratListFor(map) {
  const d = stratData(map);
  if (!d) return [];
  return (S.stratTab === "def" ? d.def : d.atk) || [];
}
function currentStrat(map) {
  const list = stratListFor(map);
  if (!list.length) return null;
  if (S.stratSel >= list.length) S.stratSel = 0;
  return list[S.stratSel];
}
function calloutPos(map, name) {
  return map.callouts.find((c) => c.name === name) || null;
}

function drawStrat(map, strat, svg, container) {
  const defs = document.createElementNS(SVGNS, "defs");
  ROUTE_COLORS.forEach((col, i) => {
    const mk = document.createElementNS(SVGNS, "marker");
    mk.setAttribute("id", `arr-${i}`);
    mk.setAttribute("viewBox", "0 0 10 10");
    mk.setAttribute("refX", "7");
    mk.setAttribute("refY", "5");
    mk.setAttribute("markerWidth", "4");
    mk.setAttribute("markerHeight", "4");
    mk.setAttribute("orient", "auto-start-reverse");
    const p = document.createElementNS(SVGNS, "path");
    p.setAttribute("d", "M0,0 L10,5 L0,10 z");
    p.setAttribute("fill", col);
    mk.append(p);
    defs.append(mk);
  });
  svg.append(defs);
  const isDef = S.stratTab === "def";
  (strat.routes || []).forEach((route, i) => {
    const pts = route.map((n) => calloutPos(map, n)).filter(Boolean);
    if (pts.length < 2) return;
    const ci = i % ROUTE_COLORS.length;
    const pl = document.createElementNS(SVGNS, "polyline");
    pl.setAttribute("points", pts.map((p) => `${p.x * 1000},${p.y * 1000}`).join(" "));
    pl.setAttribute("fill", "none");
    pl.setAttribute("stroke", ROUTE_COLORS[ci]);
    pl.setAttribute("stroke-width", "6");
    pl.setAttribute("stroke-linejoin", "round");
    pl.setAttribute("stroke-linecap", "round");
    if (isDef) pl.setAttribute("stroke-dasharray", "14 10");
    pl.setAttribute("marker-end", `url(#arr-${ci})`);
    pl.setAttribute("opacity", "0.95");
    svg.append(pl);
    const start = document.createElementNS(SVGNS, "circle");
    start.setAttribute("cx", String(pts[0].x * 1000));
    start.setAttribute("cy", String(pts[0].y * 1000));
    start.setAttribute("r", "7");
    start.setAttribute("fill", ROUTE_COLORS[ci]);
    svg.append(start);
  });
  for (const [name, n] of strat.positions || []) {
    const p = calloutPos(map, name);
    if (!p) continue;
    const d = el("div", "spos", n);
    d.style.left = `${p.x * 100}%`;
    d.style.top = `${p.y * 100}%`;
    d.title = `${name}: ${n} Spieler`;
    container.append(d);
  }
}

function renderStratsPanel() {
  const map = S.mapById.get(viewMapId());
  const data = stratData(map);
  const list = $("strat-list");
  list.replaceChildren();
  $("strats-title").textContent = `Strats ${map ? map.name : ""} – ${S.stratTab === "def" ? "Verteidigung" : "Angriff"}`;
  $("strat-note").textContent = data ? data.note : "Für diese Map gibt es noch keine Strats.";
  const pb = $("strat-pistol");
  pb.replaceChildren();
  if (data && data.pistol) {
    pb.append(el("b", "", "Pistol-Runde"), el("span", "", S.stratTab === "def" ? data.pistol.def : data.pistol.atk));
  }
  const strats = stratListFor(map);
  const cur = currentStrat(map);
  strats.forEach((s, i) => {
    const b = el("button", "strat-card" + (s === cur ? " active" : ""));
    b.type = "button";
    b.dataset.idx = String(i);
    b.append(el("div", "sname", s.name));
    const chips = el("div", "chips");
    chips.append(el("span", "chip type", s.type));
    for (const k of s.buy || []) chips.append(el("span", `chip b-${k}`, BUY_LABEL[k] || k));
    b.append(chips);
    if (s === cur) {
      b.append(el("div", "sdesc", s.desc));
      const ol = el("ol");
      for (const st of s.steps || []) ol.append(el("li", "", st));
      b.append(ol);
      if ((s.routes || []).length) {
        b.append(el("div", "route-legend", S.stratTab === "def"
          ? "Gestrichelte Linien = Rotationen, Zahlen = Spieler pro Position"
          : "Farbige Pfeile = Laufwege der Gruppen"));
      }
    }
    list.append(b);
  });
}

/* ---------------- Economy ---------------- */
function econRecommendation() {
  const round = S.state ? S.state.round : 2;
  if (round === 1 || round === 13) return { id: "pistol", title: "Pistol-Runde", text: `Runde ${round}: Alle haben 800 Credits. Skills oder Light Shield sind meist besser als eine teure Pistole.` };
  if (round >= 25) return { id: "ot", title: "Overtime – Full Buy", text: "In der Overtime hat jeder dasselbe Startgeld: voll kaufen und die beste Strat spielen." };
  const c = Math.max(0, Math.min(MAX_CREDITS, Math.floor(Number($("eco-credits").value) || 0)));
  const loss = Math.max(0, Math.min(3, Number($("eco-loss").value) || 0));
  if (c >= FULL_BUY) {
    const op = c >= 5700 ? " Mit 5700+ ist auch ein Operator + Heavy Shield drin." : "";
    return { id: "full", title: "Full Buy", text: `Mit Ø ${c} Credits kann jeder Gewehr + Heavy Shield kaufen.${op} Wer mehr hat, droppt für Teammates.` };
  }
  const bonus = LOSS_BONUS[Math.min(loss, 2)];
  const spendable = Math.min(c, c + bonus - FULL_BUY);
  if (spendable >= 0) {
    return { id: "eco", title: "Eco / Save", text: `Diese Runde höchstens ${spendable} Credits ausgeben. Auch bei einer Niederlage (+${bonus}) reicht es nächste Runde für Full Buy (${FULL_BUY}).` };
  }
  return { id: "force", title: "Force / Half Buy", text: `Sparen bringt nichts: Selbst mit Loss-Bonus (+${bonus}) kämen nur ${Math.min(MAX_CREDITS, c + bonus)} Credits zusammen – unter ${FULL_BUY}. Jetzt Force kaufen (SMG/Shotgun/Bulldog + Light Shield) und als Team zusammen spielen.` };
}

function renderEcon() {
  const rec = econRecommendation();
  const r = $("eco-result");
  r.replaceChildren(el("div", "er-title", rec.title), el("div", "er-text", rec.text));
  const wrap = $("econ-cards");
  wrap.replaceChildren();
  for (const e of ECON) {
    const card = el("div", "econ-card" + (e.id === rec.id ? " rec" : ""));
    card.append(el("h3", "", e.title), el("div", "when", e.when), el("h4", "", "Kaufen"));
    const ub = el("ul");
    for (const x of e.buy) ub.append(el("li", "", x));
    card.append(ub, el("h4", "", "Tipps"));
    const ut = el("ul");
    for (const x of e.tips) ut.append(el("li", "", x));
    card.append(ut);
    wrap.append(card);
  }
}

/* ---------------- Positionen pro Agent (Spielverlauf) ---------------- */
function renderMatchOverview() {
  const map = S.mapById.get(viewMapId());
  const sel = $("sel-match");
  const matches = [...new Set(S.marks.map((m) => m.match))].sort((a, b) => b - a);
  if (!matches.includes(S.state.match)) matches.unshift(S.state.match);
  const want = S.matchSel && matches.includes(S.matchSel) ? S.matchSel : S.state.match;
  sel.replaceChildren();
  for (const n of matches) {
    const o = el("option", "", n === S.state.match ? `Spiel #${n} (aktuell)` : `Spiel #${n}`);
    o.value = String(n);
    sel.append(o);
  }
  sel.value = String(want);
  const ul = $("match-overview");
  ul.replaceChildren();
  const marks = S.marks.filter((m) => m.match === want &&
    (S.heatSide === "all" || m.side === S.heatSide) &&
    (S.heatAgents.size === 0 || S.heatAgents.has(m.agent)));
  if (!marks.length) { ul.append(el("li", "empty", "In diesem Spiel noch keine Markierungen auf dieser Map.")); return; }
  const byAgent = new Map();
  for (const m of marks) {
    if (!byAgent.has(m.agent)) byAgent.set(m.agent, new Map());
    const rounds = byAgent.get(m.agent);
    const prev = rounds.get(m.round);
    if (!prev || (m.ts ?? 0) >= (prev.ts ?? 0)) rounds.set(m.round, m);
  }
  const rows = [...byAgent].sort((a, b) => b[1].size - a[1].size);
  for (const [aid, rounds] of rows) {
    const a = S.agentById.get(aid);
    const li = el("li");
    const img = el("img"); img.src = safeImg(a.icon); img.alt = "";
    const body = el("div", "lbody");
    body.append(el("div", "lname", `${a.name} · ${rounds.size} Runde${rounds.size === 1 ? "" : "n"}`));
    const rr = el("div", "mo-rounds");
    for (const [r, m] of [...rounds].sort((x, y) => x[0] - y[0])) {
      const chip = el("span", `mo-r ${m.side}`);
      chip.append(el("b", "", `R${r}`), m.callout || nearestCallout(map, m.x, m.y));
      chip.title = `Runde ${r} · Gegner im ${SIDE_DE[m.side]}`;
      rr.append(chip);
    }
    body.append(rr);
    li.append(img, body);
    ul.append(li);
  }
}

function groupByAgent(marks) {
  const g = new Map();
  for (const m of marks) {
    if (!g.has(m.agent)) g.set(m.agent, []);
    g.get(m.agent).push(m);
  }
  for (const list of g.values()) list.sort((a, b) => (a.ts ?? Infinity) - (b.ts ?? Infinity));
  return g;
}

function renderSide() {
  // Zähler auf den Agenten-Kacheln
  const counts = new Map();
  const src = S.view === "round" ? roundMarks() : heatMarks(true);
  for (const m of src) counts.set(m.agent, (counts.get(m.agent) || 0) + 1);
  for (const b of document.querySelectorAll("#agent-list .agent")) {
    const id = b.dataset.agent;
    b.querySelector(".cnt")?.remove();
    const n = counts.get(id);
    if (n) b.append(el("span", "cnt", n));
    b.classList.toggle("selected", S.view === "round" && S.selectedAgent === id);
    const filtering = S.view === "alltime" && S.heatAgents.size > 0;
    b.classList.toggle("filter-on", filtering && S.heatAgents.has(id));
    b.classList.toggle("filter-off", filtering && !S.heatAgents.has(id));
  }

  if (S.view === "round") renderRoundSummary();
  else if (S.view === "alltime") { renderStats(); renderMatchOverview(); }
  else if (S.stratTab === "eco") renderEcon();
  else renderStratsPanel();
}

function renderRoundSummary() {
  const ul = $("round-summary");
  ul.replaceChildren();
  const map = S.mapById.get(S.state.map);
  const groups = [...groupByAgent(roundMarks())].map(([id, list]) => ({ agent: S.agentById.get(id), last: list[list.length - 1], n: list.length }));
  groups.sort((a, b) => (b.last.ts ?? 0) - (a.last.ts ?? 0));
  if (!groups.length) { ul.append(el("li", "empty", "Noch niemand markiert.")); return; }
  for (const g of groups) {
    const li = el("li");
    const img = el("img"); img.src = safeImg(g.agent.icon); img.alt = "";
    const body = el("div", "lbody");
    body.append(el("div", "lname", `${g.agent.name} · ${g.last.callout || nearestCallout(map, g.last.x, g.last.y)}`));
    body.append(el("div", "muted small", `${ago(g.last.ts)}${g.last.by ? " · " + g.last.by : ""}${g.n > 1 ? ` · ${g.n}× gesehen` : ""}`));
    li.append(img, body);
    ul.append(li);
  }
}

function renderStats() {
  const ol = $("stats");
  ol.replaceChildren();
  const map = S.mapById.get(viewMapId());
  const groups = new Map();
  for (const m of heatMarks()) {
    const name = nearestCallout(map, m.x, m.y);
    if (!groups.has(name)) groups.set(name, { n: 0, agents: new Map() });
    const g = groups.get(name);
    g.n++;
    g.agents.set(m.agent, (g.agents.get(m.agent) || 0) + 1);
  }
  const rows = [...groups].sort((a, b) => b[1].n - a[1].n).slice(0, 12);
  if (!rows.length) { ol.append(el("li", "empty", "Keine Daten.")); return; }
  const max = rows[0][1].n;
  for (const [name, g] of rows) {
    const li = el("li");
    const body = el("div", "lbody");
    body.append(el("div", "lname", name));
    const bar = el("div", "bar"); bar.style.width = `${(g.n / max) * 100}%`;
    body.append(bar);
    const faces = el("div", "faces");
    for (const [aid, n] of [...g.agents].sort((a, b) => b[1] - a[1]).slice(0, 6)) {
      const a = S.agentById.get(aid);
      const sp = el("span"); sp.title = `${a.name}: ${n}×`;
      const im = el("img"); im.src = safeImg(a.icon); im.alt = a.name;
      sp.append(im, String(n));
      faces.append(sp);
    }
    body.append(faces);
    li.append(body, el("span", "lval", `${g.n}×`));
    ol.append(li);
  }
}

/* ---------------- Heatmap ---------------- */
const heatLUT = (() => {
  const stops = [[0, [0, 0, 255]], [0.2, [0, 120, 255]], [0.4, [0, 230, 200]], [0.6, [120, 255, 0]], [0.8, [255, 220, 0]], [1, [255, 40, 40]]];
  const lut = new Uint8ClampedArray(256 * 4);
  for (let i = 0; i < 256; i++) {
    const v = i / 255;
    let k = 0;
    while (k < stops.length - 2 && v > stops[k + 1][0]) k++;
    const [p0, c0] = stops[k], [p1, c1] = stops[k + 1];
    const t = (v - p0) / (p1 - p0);
    for (let j = 0; j < 3; j++) lut[i * 4 + j] = c0[j] + (c1[j] - c0[j]) * t;
    lut[i * 4 + 3] = v < 0.04 ? 0 : Math.min(215, 70 + v * 180);
  }
  return lut;
})();
const heatOff = document.createElement("canvas");
heatOff.width = HEAT_N; heatOff.height = HEAT_N;
let lastHeatMarks = [];

function clusterMarks(marks) {
  const R2 = 0.022 ** 2;
  const out = [];
  const sorted = [...marks].sort((a, b) => (a.ts ?? 0) - (b.ts ?? 0));
  for (const m of sorted) {
    let best = null, bd = R2;
    for (const c of out) {
      if (c.agent !== m.agent) continue;
      const d = (c.x - m.x) ** 2 + (c.y - m.y) ** 2;
      if (d <= bd) { bd = d; best = c; }
    }
    if (best) {
      best.sx += m.x; best.sy += m.y; best.n++;
      best.x = best.sx / best.n; best.y = best.sy / best.n;
      best.sides.add(m.side);
    } else {
      out.push({ agent: m.agent, x: m.x, y: m.y, sx: m.x, sy: m.y, n: 1, sides: new Set([m.side]) });
    }
  }
  return out;
}

function clearHeat() {
  const c = $("heat");
  c.getContext("2d").clearRect(0, 0, c.width, c.height);
}

function drawHeat(marks) {
  const c = $("heat");
  const dpr = window.devicePixelRatio || 1;
  const w = Math.max(1, Math.round(c.clientWidth * dpr));
  const h = Math.max(1, Math.round(c.clientHeight * dpr));
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, w, h);
  if (!marks.length) return;

  const N = HEAT_N;
  const sig = HEAT_SIGMA * N;
  const R = Math.ceil(sig * 3);
  const grid = new Float32Array(N * N);
  for (const m of marks) {
    const cx = m.x * N, cy = m.y * N;
    const x0 = Math.max(0, Math.floor(cx - R)), x1 = Math.min(N - 1, Math.ceil(cx + R));
    const y0 = Math.max(0, Math.floor(cy - R)), y1 = Math.min(N - 1, Math.ceil(cy + R));
    for (let y = y0; y <= y1; y++) {
      const dy = y + 0.5 - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx;
        grid[y * N + x] += Math.exp(-(dx * dx + dy * dy) / (2 * sig * sig));
      }
    }
  }
  let max = 0;
  for (let i = 0; i < grid.length; i++) if (grid[i] > max) max = grid[i];
  // Mindestnenner 3: eine einzelne Markierung wirkt schwach, häufige Stellen glühen rot.
  const denom = Math.max(max, 3);
  const octx = heatOff.getContext("2d");
  const imgData = octx.createImageData(N, N);
  const px = imgData.data;
  for (let i = 0; i < grid.length; i++) {
    const v = Math.min(255, Math.round((grid[i] / denom) * 255));
    px[i * 4] = heatLUT[v * 4];
    px[i * 4 + 1] = heatLUT[v * 4 + 1];
    px[i * 4 + 2] = heatLUT[v * 4 + 2];
    px[i * 4 + 3] = heatLUT[v * 4 + 3];
  }
  octx.putImageData(imgData, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(heatOff, 0, 0, w, h);
}

new ResizeObserver(() => {
  applyZoom();
  if (S.state && S.view === "alltime" && S.showGlow) drawHeat(lastHeatMarks);
}).observe($("stage"));

/* ---------------- Zoom & Verschieben ---------------- */
const Z = { z: 1, tx: 0, ty: 0 };
const Z_MAX = 5;
const Z_MIN = 0.4;
function applyZoom() {
  const st = $("stage");
  const W = st.clientWidth, H = st.clientHeight;
  Z.z = Math.min(Z_MAX, Math.max(Z_MIN, Z.z));
  if (Z.z <= 1) {
    // herausgezoomt: Map zentriert
    Z.tx = (W - W * Z.z) / 2;
    Z.ty = (H - H * Z.z) / 2;
  } else {
    Z.tx = Math.min(0, Math.max(W - W * Z.z, Z.tx));
    Z.ty = Math.min(0, Math.max(H - H * Z.z, Z.ty));
  }
  const inner = $("stage-inner");
  inner.style.transform = Z.z === 1 ? "" : `translate(${Z.tx}px, ${Z.ty}px) scale(${Z.z})`;
  inner.style.setProperty("--z", String(Z.z));
  st.classList.toggle("zoomed", Z.z > 1);
  $("zoom-out").disabled = Z.z <= Z_MIN + 1e-6;
  $("zoom-reset").disabled = Z.z === 1;
  $("zoom-in").disabled = Z.z >= Z_MAX;
  $("zoom-level").textContent = `${Math.round(Z.z * 100)} %`;
}
function zoomAt(factor, cx, cy) {
  let nz = Math.min(Z_MAX, Math.max(Z_MIN, Z.z * factor));
  if (Math.abs(nz - 1) < 0.015) nz = 1; // rastet auf 100 % ein
  Z.tx = cx - (cx - Z.tx) * (nz / Z.z);
  Z.ty = cy - (cy - Z.ty) * (nz / Z.z);
  Z.z = nz;
  applyZoom();
}
function zoomCenter(factor) {
  const st = $("stage");
  zoomAt(factor, st.clientWidth / 2, st.clientHeight / 2);
}
function resetZoom() { Z.z = 1; Z.tx = 0; Z.ty = 0; applyZoom(); }
// Kleine Stufen (+/- 20 %) mit kurzer Animation
const ZOOM_STEP = 1.2;
function animZoom(factor) {
  const inner = $("stage-inner");
  inner.classList.add("anim");
  zoomCenter(factor);
  clearTimeout(animZoom.t);
  animZoom.t = setTimeout(() => inner.classList.remove("anim"), 180);
}
$("zoom-in").addEventListener("click", (e) => { e.stopPropagation(); animZoom(ZOOM_STEP); });
$("zoom-out").addEventListener("click", (e) => { e.stopPropagation(); animZoom(1 / ZOOM_STEP); });
$("zoom-reset").addEventListener("click", (e) => { e.stopPropagation(); resetZoom(); });
$("stage").addEventListener("wheel", (e) => {
  e.preventDefault();
  const r = $("stage").getBoundingClientRect();
  // Stufenlos: Mausrad-Raste ~ 10 %, Touchpad entsprechend feiner
  const px = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY;
  const factor = Math.exp(-Math.max(-100, Math.min(100, px)) * 0.001);
  zoomAt(factor, e.clientX - r.left, e.clientY - r.top);
}, { passive: false });

// Ziehen auf freier Fläche verschiebt die gezoomte Map, zwei Finger zoomen.
const panPtrs = new Map();
let pan = null;
let suppressClick = false;
$("stage").addEventListener("pointerdown", (e) => {
  if (e.target.closest(".marker, .zoom-ctl") || e.button > 0) return;
  panPtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (panPtrs.size === 1) {
    pan = { x0: e.clientX, y0: e.clientY, tx: Z.tx, ty: Z.ty, moved: false, pinch: null };
  } else if (panPtrs.size === 2 && pan) {
    const [p1, p2] = [...panPtrs.values()];
    pan.pinch = { d: Math.hypot(p1.x - p2.x, p1.y - p2.y) || 1, z: Z.z };
    pan.moved = true;
  }
});
$("stage").addEventListener("pointermove", (e) => {
  if (!pan || !panPtrs.has(e.pointerId)) return;
  panPtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const r = $("stage").getBoundingClientRect();
  if (pan.pinch && panPtrs.size >= 2) {
    const [p1, p2] = [...panPtrs.values()];
    const d = Math.hypot(p1.x - p2.x, p1.y - p2.y) || 1;
    const target = pan.pinch.z * (d / pan.pinch.d);
    zoomAt(target / Z.z, (p1.x + p2.x) / 2 - r.left, (p1.y + p2.y) / 2 - r.top);
    return;
  }
  if (Z.z <= 1) return;
  if (!pan.moved && Math.hypot(e.clientX - pan.x0, e.clientY - pan.y0) > 5) {
    pan.moved = true;
    $("stage").classList.add("panning");
    try { $("stage").setPointerCapture(e.pointerId); } catch { /* ignore */ }
  }
  if (pan.moved) {
    Z.tx = pan.tx + (e.clientX - pan.x0);
    Z.ty = pan.ty + (e.clientY - pan.y0);
    applyZoom();
  }
});
function endPan(e) {
  if (!panPtrs.has(e.pointerId)) return;
  panPtrs.delete(e.pointerId);
  if (panPtrs.size > 0) {
    // ein Finger bleibt: neu ansetzen
    const [p] = [...panPtrs.values()];
    if (pan) { pan.x0 = p.x; pan.y0 = p.y; pan.tx = Z.tx; pan.ty = Z.ty; pan.pinch = null; }
    return;
  }
  if (pan && pan.moved) {
    suppressClick = true;
    setTimeout(() => { suppressClick = false; }, 0);
  }
  pan = null;
  $("stage").classList.remove("panning");
}
$("stage").addEventListener("pointerup", endPan);
$("stage").addEventListener("pointercancel", endPan);

/* ================================================================== */
/* Interaktion: Markieren, Ziehen, Popup                               */
/* ================================================================== */
function stagePoint(clientX, clientY) {
  const v = $("stage").getBoundingClientRect();
  const r = $("stage-inner").getBoundingClientRect(); // berücksichtigt den Zoom
  const inside = clientX >= Math.max(v.left, r.left) && clientX <= Math.min(v.right, r.right) &&
    clientY >= Math.max(v.top, r.top) && clientY <= Math.min(v.bottom, r.bottom);
  return { x: clamp01((clientX - r.left) / r.width), y: clamp01((clientY - r.top) / r.height), inside };
}

async function placeMark(agentId, x, y) {
  const st = S.state;
  if (!st || !S.agentById.has(agentId)) return;
  if (S.view === "strats") { toast("Markieren geht in „Aktuelle Runde“ oder „All-Time Heatmap“."); return; }
  if (viewMapId() !== st.map) {
    toast("Markieren geht nur auf der aktuellen Spiel-Map. Wähle oben die Spiel-Map aus.");
    return;
  }
  const map = S.mapById.get(st.map);
  try {
    const id = await S.store.addMark({
      map: st.map, agent: agentId, x, y,
      callout: nearestCallout(map, x, y),
      side: currentSide(), round: st.round, match: st.match, by: S.name,
    });
    S.myMarks.push(id);
    S.freshId = id;
    if (S.view === "alltime") toast(`${S.agentById.get(agentId).name} in Runde ${st.round} markiert`);
    render();
  } catch (err) {
    toast(`Speichern fehlgeschlagen: ${err.message || err}`);
  }
}

// --- Agenten aus der Palette ziehen ---
let pal = null;
$("agent-list").addEventListener("pointerdown", (e) => {
  const tile = e.target.closest(".agent");
  if (!tile || e.button > 0) return;
  e.preventDefault();
  pal = { id: tile.dataset.agent, x0: e.clientX, y0: e.clientY, pid: e.pointerId, tile, dragging: false };
  try { tile.setPointerCapture(e.pointerId); } catch { /* ignore */ }
});
$("agent-list").addEventListener("pointermove", (e) => {
  if (!pal || e.pointerId !== pal.pid) return;
  if (!pal.dragging && Math.hypot(e.clientX - pal.x0, e.clientY - pal.y0) > 6) {
    pal.dragging = true;
    S.interacting = true;
    const g = $("drag-ghost");
    g.src = safeImg(S.agentById.get(pal.id)?.icon);
    g.hidden = false;
  }
  if (pal.dragging) {
    const g = $("drag-ghost");
    g.style.left = `${e.clientX}px`;
    g.style.top = `${e.clientY}px`;
    $("stage").classList.toggle("drop-target", stagePoint(e.clientX, e.clientY).inside);
  }
});
function endPalette(e, cancelled) {
  if (!pal || e.pointerId !== pal.pid) return;
  const p = pal;
  pal = null;
  $("drag-ghost").hidden = true;
  $("stage").classList.remove("drop-target");
  S.interacting = false;
  if (cancelled) { if (S.pendingRender) render(); return; }
  if (p.dragging) {
    const pt = stagePoint(e.clientX, e.clientY);
    if (pt.inside) {
      S.selectedAgent = null;
      placeMark(p.id, pt.x, pt.y);
    }
    if (S.pendingRender) render();
    return;
  }
  // Klick
  if (S.view === "alltime") {
    if (S.heatAgents.has(p.id)) S.heatAgents.delete(p.id); else S.heatAgents.add(p.id);
  } else {
    S.selectedAgent = S.selectedAgent === p.id ? null : p.id;
  }
  render();
}
$("agent-list").addEventListener("pointerup", (e) => endPalette(e, false));
$("agent-list").addEventListener("pointercancel", (e) => endPalette(e, true));
$("agent-list").addEventListener("keydown", (e) => {
  // Tastatur: Enter/Leertaste wählt den Agent aus
  const tile = e.target.closest(".agent");
  if (!tile || (e.key !== "Enter" && e.key !== " ")) return;
  e.preventDefault();
  const id = tile.dataset.agent;
  if (S.view === "alltime") { if (S.heatAgents.has(id)) S.heatAgents.delete(id); else S.heatAgents.add(id); }
  else S.selectedAgent = S.selectedAgent === id ? null : id;
  render();
});

// --- Tippen auf die Map (Tap-Modus) ---
$("stage").addEventListener("click", (e) => {
  if (suppressClick || !S.selectedAgent || e.target.closest(".marker, .zoom-ctl")) return;
  const pt = stagePoint(e.clientX, e.clientY);
  const id = S.selectedAgent;
  S.selectedAgent = null;
  placeMark(id, pt.x, pt.y);
});

// --- Vorhandene Marker verschieben / anklicken ---
let mk = null;
$("markers").addEventListener("pointerdown", (e) => {
  const m = e.target.closest(".marker");
  if (!m || e.button > 0) return;
  e.preventDefault();
  e.stopPropagation();
  mk = { id: m.dataset.id, el: m, x0: e.clientX, y0: e.clientY, pid: e.pointerId, dragging: false };
  S.interacting = true;
  try { m.setPointerCapture(e.pointerId); } catch { /* ignore */ }
});
$("markers").addEventListener("pointermove", (e) => {
  if (!mk || e.pointerId !== mk.pid) return;
  if (!mk.dragging && Math.hypot(e.clientX - mk.x0, e.clientY - mk.y0) > 5) {
    mk.dragging = true;
    mk.el.classList.add("dragging");
    closePopup();
  }
  if (mk.dragging) {
    const pt = stagePoint(e.clientX, e.clientY);
    mk.el.style.left = `${pt.x * 100}%`;
    mk.el.style.top = `${pt.y * 100}%`;
  }
});
function endMarker(e, cancelled) {
  if (!mk || e.pointerId !== mk.pid) return;
  const m = mk;
  mk = null;
  S.interacting = false;
  if (cancelled) { render(); return; }
  if (m.dragging) {
    const pt = stagePoint(e.clientX, e.clientY);
    const map = S.mapById.get(S.state.map);
    // Optimistisch lokal übernehmen, damit der Marker nicht zurückspringt
    const local = S.marks.find((x) => x.id === m.id);
    if (local) { local.x = pt.x; local.y = pt.y; local.callout = nearestCallout(map, pt.x, pt.y); }
    S.store.moveMark(m.id, { x: pt.x, y: pt.y, callout: nearestCallout(map, pt.x, pt.y) })
      .catch((err) => toast(`Verschieben fehlgeschlagen: ${err.message || err}`));
    render();
  } else {
    if (S.pendingRender) render();
    openPopup(m.id, e.clientX, e.clientY);
  }
}
$("markers").addEventListener("pointerup", (e) => endMarker(e, false));
$("markers").addEventListener("pointercancel", (e) => endMarker(e, true));

function openPopup(id, cx, cy) {
  const m = S.marks.find((x) => x.id === id);
  if (!m) return;
  const a = S.agentById.get(m.agent);
  const map = S.mapById.get(m.map);
  const body = $("popup-body");
  body.replaceChildren();
  const ph = el("div", "ph");
  const img = el("img"); img.src = safeImg(a.icon); img.alt = "";
  ph.append(img, el("span", "", a.name));
  body.append(ph);
  body.append(el("div", "", m.callout || nearestCallout(map, m.x, m.y)));
  body.append(el("div", "pm", `Runde ${m.round} · Gegner im ${SIDE_DE[m.side]}`));
  body.append(el("div", "pm", `${ago(m.ts)}${m.by ? " · markiert von " + m.by : ""}`));
  const p = $("popup");
  p.hidden = false;
  S.popupMarkId = id;
  const r = p.getBoundingClientRect();
  p.style.left = `${Math.max(8, Math.min(window.innerWidth - r.width - 8, cx + 12))}px`;
  p.style.top = `${Math.max(8, Math.min(window.innerHeight - r.height - 8, cy + 12))}px`;
}
function closePopup() { $("popup").hidden = true; S.popupMarkId = null; }
$("popup-close").addEventListener("click", closePopup);
$("popup-del").addEventListener("click", () => {
  const id = S.popupMarkId;
  closePopup();
  if (id) S.store.removeMarks([id]).catch((err) => toast(`Löschen fehlgeschlagen: ${err.message || err}`));
});
document.addEventListener("pointerdown", (e) => {
  if (!$("popup").hidden && !e.target.closest("#popup") && !e.target.closest(".marker")) closePopup();
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  closePopup();
  if (S.selectedAgent) { S.selectedAgent = null; render(); }
});

// --- Tooltip in der Heatmap ---
$("stage").addEventListener("pointermove", (e) => {
  const tip = $("tooltip");
  if (S.view !== "alltime" || e.pointerType === "touch") { tip.hidden = true; return; }
  const pt = stagePoint(e.clientX, e.clientY);
  const map = S.mapById.get(viewMapId());
  const rad = 0.035 / Z.z;
  const near = lastHeatMarks.filter((m) => (m.x - pt.x) ** 2 + (m.y - pt.y) ** 2 < rad * rad);
  if (!near.length || !map) { tip.hidden = true; return; }
  const counts = new Map();
  for (const m of near) counts.set(m.agent, (counts.get(m.agent) || 0) + 1);
  tip.replaceChildren();
  tip.append(el("b", "", `${nearestCallout(map, pt.x, pt.y)} · ${near.length}×`));
  for (const [aid, n] of [...counts].sort((a, b) => b[1] - a[1]).slice(0, 5)) {
    const a = S.agentById.get(aid);
    const row = el("div", "trow");
    const im = el("img"); im.src = safeImg(a.icon); im.alt = "";
    row.append(im, el("span", "", `${a.name}: ${n}×`));
    tip.append(row);
  }
  tip.hidden = false;
  const r = $("stage").getBoundingClientRect();
  const tw = tip.offsetWidth, th = tip.offsetHeight;
  let lx = e.clientX - r.left + 14, ly = e.clientY - r.top + 14;
  if (lx + tw > r.width) lx = e.clientX - r.left - tw - 14;
  if (ly + th > r.height) ly = e.clientY - r.top - th - 14;
  tip.style.left = `${Math.max(0, lx)}px`;
  tip.style.top = `${Math.max(0, ly)}px`;
});
$("stage").addEventListener("pointerleave", () => { $("tooltip").hidden = true; });

/* ================================================================== */
/* Steuerung                                                           */
/* ================================================================== */
function change(fn) {
  if (!S.store || !S.state) return;
  S.store.changeState(fn).catch((err) => toast(`Fehler: ${err.message || err}`));
}

$("map-list").addEventListener("click", (e) => {
  const b = e.target.closest(".map-btn");
  if (!b || !S.state || b.dataset.map === S.state.map) return;
  const id = b.dataset.map;
  change(() => ({ map: id }));
});

$("btn-round-inc").addEventListener("click", () => {
  const { round, match } = S.state;
  change((cur) => (cur.round === round && cur.match === match && round < 99 ? { round: round + 1 } : undefined));
});
$("btn-next-round").addEventListener("click", () => $("btn-round-inc").click());
$("btn-next-quick").addEventListener("click", () => $("btn-round-inc").click());
$("btn-round-dec").addEventListener("click", () => {
  const { round, match } = S.state;
  change((cur) => (cur.round === round && cur.match === match && round > 1 ? { round: round - 1 } : undefined));
});
$("side-seg").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-side]");
  if (!b || !S.state) return;
  const want = b.dataset.side;
  const { round } = S.state;
  change((cur) => {
    const curSide = sideForRound(round, cur.startSide);
    return curSide === want ? undefined : { startSide: flip(cur.startSide) };
  });
});
$("btn-new-match").addEventListener("click", () => {
  if (!S.state) return;
  if (!confirm("Neues Spiel starten? Die Rundenzählung beginnt wieder bei 1. Alle bisherigen Markierungen bleiben in der All-Time-Heatmap erhalten.")) return;
  const { match } = S.state;
  change((cur) => (cur.match === match ? { match: match + 1, round: 1 } : undefined));
});

$("btn-undo").addEventListener("click", () => {
  const id = S.myMarks.pop();
  if (!id) { toast("Keine eigene Markierung zum Rückgängigmachen"); return; }
  S.store.removeMarks([id]).then(() => toast("Letzte Markierung entfernt"))
    .catch((err) => toast(`Fehler: ${err.message || err}`));
});

$("btn-clear-round").addEventListener("click", () => {
  if (!S.state) return;
  if (S.view !== "round" || viewMapId() !== S.state.map) { S.view = "round"; ensureMarksSub(); render(); }
  const ids = roundMarks().map((m) => m.id);
  if (!ids.length) { toast("Diese Runde hat keine Markierungen"); return; }
  if (!confirm(`Alle ${ids.length} Markierungen von Runde ${S.state.round} löschen? Sie verschwinden auch aus der Heatmap.`)) return;
  S.store.removeMarks(ids).then(() => toast("Runde geleert")).catch((err) => toast(`Fehler: ${err.message || err}`));
});

$("btn-export").addEventListener("click", async () => {
  if (!S.store) return;
  try {
    const data = await S.store.exportRoom();
    const mapNames = Object.fromEntries(S.maps.map((m) => [m.id, m.name]));
    const agentNames = Object.fromEntries(S.agents.map((a) => [a.id, a.name]));
    const out = {
      room: S.room, exportedAt: new Date().toISOString(), state: data.state,
      marks: data.marks.map((m) => ({ ...m, mapName: mapNames[m.map] || null, agentName: agentNames[m.agent] || null })),
    };
    const blob = new Blob([JSON.stringify(out, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `valo-tracker-${S.room}-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  } catch (err) {
    toast(`Export fehlgeschlagen: ${err.message || err}`);
  }
});

$("map-toggle").addEventListener("click", () => {
  S.mapsOpen = !S.mapsOpen;
  lsSet("vt:mapsOpen", S.mapsOpen ? "1" : "0");
  render();
});
$("chk-overlay").addEventListener("change", (e) => { S.overlay = e.target.checked; render(); });
$("sel-match").addEventListener("change", (e) => { S.matchSel = Number(e.target.value) || null; render(); });
$("sel-strat-map").addEventListener("change", (e) => {
  S.stratMap = e.target.value === S.state.map ? null : e.target.value;
  S.stratSel = 0;
  ensureMarksSub();
  render();
});
$("strat-seg").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-tab]");
  if (!b || b.dataset.tab === S.stratTab) return;
  S.stratTab = b.dataset.tab;
  S.stratSel = 0;
  render();
});
$("strat-list").addEventListener("click", (e) => {
  const b = e.target.closest(".strat-card");
  if (!b) return;
  S.stratSel = Number(b.dataset.idx) || 0;
  render();
});
$("eco-credits").addEventListener("input", () => { if (S.view === "strats" && S.stratTab === "eco") renderEcon(); });
$("eco-loss").addEventListener("change", () => { if (S.view === "strats" && S.stratTab === "eco") renderEcon(); });

$("view-seg").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-view]");
  if (!b || !S.state || b.dataset.view === S.view) return;
  S.view = b.dataset.view;
  S.selectedAgent = null;
  closePopup();
  $("tooltip").hidden = true;
  ensureMarksSub();
  render();
});
$("sel-heat-map").addEventListener("change", (e) => {
  S.heatMap = e.target.value === S.state.map ? null : e.target.value;
  ensureMarksSub();
  render();
});
$("sel-heat-side").addEventListener("change", (e) => { S.heatSide = e.target.value; render(); });
$("sel-heat-scope").addEventListener("change", (e) => { S.heatScope = e.target.value; render(); });
$("chk-glow").addEventListener("change", (e) => { S.showGlow = e.target.checked; render(); });
$("chk-callouts").addEventListener("change", (e) => { S.showCallouts = e.target.checked; render(); });

$("btn-share").addEventListener("click", async () => {
  const url = new URL(location.href);
  url.search = "";
  url.searchParams.set("room", S.room);
  try {
    await navigator.clipboard.writeText(url.toString());
    toast("Link kopiert – schick ihn deinem Team");
  } catch {
    prompt("Link zum Teilen:", url.toString());
  }
});
$("btn-leave").addEventListener("click", leaveRoom);

/* ================================================================== */
/* Lobby-Formular & Start                                              */
/* ================================================================== */
$("lobby-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("in-name").value.trim().slice(0, 24);
  const room = normRoom($("in-room").value);
  if (!name) { showLobby("Bitte gib deinen Namen ein."); return; }
  if (!ROOM_RE.test(room)) { showLobby("Raum-Code: 3–32 Zeichen aus a–z, 0–9 und Bindestrich."); $("in-name").value = name; return; }
  joinRoom(room, name);
});
$("btn-newroom").addEventListener("click", () => {
  const words = ["ace", "clutch", "eco", "rush", "lurk", "spike", "flank", "retake", "peek", "plant"];
  const code = `${words[Math.floor(Math.random() * words.length)]}-${Math.random().toString(36).slice(2, 7)}`;
  $("in-room").value = code;
  $("in-name").focus();
});
$("in-room").addEventListener("input", (e) => {
  const v = normRoom(e.target.value);
  if (v !== e.target.value) e.target.value = v;
});

setInterval(() => { if (S.state && S.view === "round" && !S.interacting) renderRoundSummary(); }, 10000);

dataPromise = loadGameData();
dataPromise.catch(() => { /* Fehler wird beim Beitreten angezeigt */ });

(() => {
  const savedName = lsGet("vt:name");
  const urlRoom = normRoom(new URLSearchParams(location.search).get("room"));
  if (savedName && ROOM_RE.test(urlRoom)) joinRoom(urlRoom, savedName.slice(0, 24));
  else showLobby();
})();
