/* Daily Keepsake — deterministic, independent daily content selection. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.KeepsakeSelection = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const groups = ["photos", "messages", "signoffs"];

  function rng(seed) {
    let h = 2166136261 >>> 0;
    for (const char of seed) h = Math.imul(h ^ char.charCodeAt(0), 16777619);
    return function () {
      h = (h + 0x6D2B79F5) | 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function validateCatalog(data) {
    if (!data || data.version !== 1) throw new Error("Unsupported content format");
    for (const key of groups) {
      const rows = data[key];
      if (!Array.isArray(rows) || !rows.length) throw new Error("Missing " + key);
      const ids = new Set();
      for (const row of rows) {
        if (!row || typeof row.id !== "string" || !row.id.trim() || ids.has(row.id)) {
          throw new Error("Missing or duplicate ID in " + key);
        }
        ids.add(row.id);
        if (typeof row.createdAt !== "string" || !Number.isFinite(Date.parse(row.createdAt))) {
          throw new Error("Invalid timestamp for " + row.id);
        }
        if (key === "photos") {
          if (typeof row.src !== "string" || !/^photos\/[a-zA-Z0-9_.-]+\.(jpg|jpeg|png|webp)$/i.test(row.src)) {
            throw new Error("Invalid photo filename: " + row.id);
          }
          if (typeof row.caption !== "string" || typeof row.alt !== "string") {
            throw new Error("Invalid caption or description: " + row.id);
          }
          if (row.nose !== null && (!row.nose || ![row.nose.x, row.nose.y].every(n => typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= 100))) {
            throw new Error("Invalid nose coordinates: " + row.id);
          }
        } else if (typeof row.text !== "string" || !row.text.trim()) {
          throw new Error("Missing text for " + row.id);
        }
      }
    }
    return data;
  }

  function emptyState() {
    return { version: 1, assignments: {},
      photos: { seen: [], cycle: [], last: null },
      messages: { seen: [], cycle: [], last: null },
      signoffs: { seen: [], cycle: [], last: null } };
  }

  function validState(state) {
    return state && state.version === 1 && state.assignments && typeof state.assignments === "object" &&
      groups.every(k => state[k] && Array.isArray(state[k].seen) && Array.isArray(state[k].cycle));
  }

  function choose(items, history, random) {
    const stable = items.slice().sort((a, b) => a.id.localeCompare(b.id));
    const unseen = stable.filter(item => !history.seen.includes(item.id));
    let pool;
    if (unseen.length) {
      // Distinct upload timestamps take precedence. Ties are shuffled.
      const latest = Math.max(...unseen.map(item => Date.parse(item.createdAt)));
      pool = unseen.filter(item => Date.parse(item.createdAt) === latest);
    } else {
      pool = stable.filter(item => !history.cycle.includes(item.id));
      if (!pool.length) {
        history.cycle = [];
        pool = stable;
      }
      if (pool.length > 1) pool = pool.filter(item => item.id !== history.last);
    }
    const item = pool[Math.floor(random() * pool.length)];
    if (!history.seen.includes(item.id)) history.seen.push(item.id);
    if (!history.cycle.includes(item.id)) history.cycle.push(item.id);
    history.last = item.id;
    return item;
  }

  function assign(date, catalog, state) {
    if (Object.prototype.hasOwnProperty.call(state.assignments, date)) return state.assignments[date];
    const assignment = {};
    for (const group of groups) {
      assignment[group] = choose(catalog[group], state[group], rng("keepsake-" + date + "-" + group));
    }
    // Keep complete snapshots. New content must not change today's gift.
    state.assignments[date] = JSON.parse(JSON.stringify(assignment));
    const dates = Object.keys(state.assignments).sort();
    for (const old of dates.slice(0, Math.max(0, dates.length - 45))) delete state.assignments[old];
    return state.assignments[date];
  }

  return { rng, validateCatalog, emptyState, validState, assign };
});
