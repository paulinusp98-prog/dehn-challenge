// Speicher: Supabase (mit Offline-Warteschlange) oder Lokal-Modus, solange config.js Platzhalter enthält.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

export const isConfigured = (url, key) =>
  /^https:\/\/.+/.test(url) && !url.includes("HIER_") && !!key && !key.includes("HIER_");

export function uuid() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

// Fehler, bei denen ein neuer Versuch nichts bringt (ungültige Daten).
const isHopeless = (error) => /^(22|23)/.test(error.code || "");

export function createStore({ storage, connect }) {
  const read = (key, fallback) => {
    try { return JSON.parse(storage.getItem(key)) ?? fallback; } catch { return fallback; }
  };
  const write = (key, value) => storage.setItem(key, JSON.stringify(value));
  const local = !connect;
  const QUEUE = "dc.queue";
  const rowsKey = (c) => (local ? `dc.local.${c}` : `dc.cache.${c}`);
  const clients = new Map();
  let running = null;
  let lastError = null;

  const client = (challenge) => {
    if (!clients.has(challenge)) {
      clients.set(challenge, connect(challenge).catch((e) => { clients.delete(challenge); throw e; }));
    }
    return clients.get(challenge);
  };

  const queue = () => read(QUEUE, []);
  const unqueue = (op) => write(QUEUE, queue().filter((o) => o.op !== op.op));

  // Gespeicherte Zeilen plus alles, was noch auf den Upload wartet.
  function list(challenge) {
    let rows = read(rowsKey(challenge), []);
    for (const o of queue()) {
      if (o.challenge !== challenge) continue;
      if (o.type === "insert") rows = [...rows.filter((r) => r.id !== o.row.id), o.row];
      else rows = rows.filter((r) => r.id !== o.id);
    }
    return rows;
  }

  async function runQueue() {
    let op;
    while ((op = queue()[0])) {
      const db = await client(op.challenge);
      const table = db.from("sessions");
      const { error } = op.type === "insert"
        ? await table.insert(op.row)
        : await table.delete().eq("id", op.id);
      // 23505 = schon vorhanden, also beim letzten Versuch doch angekommen
      if (error && error.code !== "23505" && !isHopeless(error)) throw error;
      if (error && error.code !== "23505") console.warn("Eintrag verworfen:", error.message);
      // Zuerst in den Cache, dann aus der Warteschlange: so verschwindet der Eintrag nie kurz.
      const cache = read(rowsKey(op.challenge), []);
      const gone = op.type === "insert" ? op.row.id : op.id;
      const rest = cache.filter((r) => r.id !== gone);
      write(rowsKey(op.challenge), op.type === "insert" && !error ? [...rest, op.row] : rest);
      unqueue(op);
    }
  }

  function flush() {
    if (local) return Promise.resolve();
    running ??= runQueue().finally(() => { running = null; });
    return running;
  }

  async function sync(challenge) {
    if (local) return;
    try {
      await flush();
      const db = await client(challenge);
      const all = [];
      for (let from = 0; ; from += 1000) {
        const { data, error } = await db.from("sessions").select("*")
          .eq("challenge_id", challenge).order("created_at").range(from, from + 999);
        if (error) throw error;
        all.push(...data);
        if (data.length < 1000) break;
      }
      write(rowsKey(challenge), all);
      lastError = null;
    } catch (e) {
      lastError = e?.message || String(e);
    }
  }

  function add(row) {
    const full = { id: uuid(), created_at: new Date().toISOString(), ...row };
    if (local) write(rowsKey(row.challenge_id), [...list(row.challenge_id), full]);
    else write(QUEUE, [...queue(), { op: uuid(), type: "insert", challenge: row.challenge_id, row: full }]);
    return full;
  }

  function remove(challenge, id) {
    if (local) return write(rowsKey(challenge), list(challenge).filter((r) => r.id !== id));
    // Der Löschauftrag geht immer raus, auch wenn der Upload gerade läuft.
    write(QUEUE, [
      ...queue().filter((o) => !(o.type === "insert" && o.row.id === id && !running)),
      { op: uuid(), type: "delete", challenge, id },
    ]);
  }

  return {
    local, list, add, remove, sync, flush,
    pending: (challenge) => queue().filter((o) => o.challenge === challenge).length,
    error: () => lastError,
  };
}

async function connectSupabase(challenge) {
  const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      headers: { "x-challenge-id": challenge },
      fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(10000) }),
    },
  });
}

export const store = typeof localStorage === "undefined" ? null : createStore({
  storage: localStorage,
  connect: isConfigured(SUPABASE_URL, SUPABASE_ANON_KEY) ? connectSupabase : null,
});
