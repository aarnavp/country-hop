// One-off data-generation script: turns the `world-countries` dataset into a
// small, trimmed JSON file the app ships to the client (src/data/countries.json).
//
// Scope: sovereign states only (independent === true, 194 countries incl.
// Vatican). Non-independent territories are dropped entirely, which also
// means any `borders` entry pointing at a territory is naturally excluded.
//
// Movement rules baked in here (this is a *directed* graph -- what you can
// jump to depends on what kind of country you're currently standing on):
//   - A country with at least one land border can jump to any of those
//     land-neighbors, OR to the single nearest island to it.
//   - A country with zero land borders is an island by construction (every
//     landlocked country has a neighbor), and can only jump to the single
//     nearest other country overall (island or not).
// "Nearest" is great-circle distance between country centroids (`latlng`).
//
// Re-run with `node scripts/generate-countries.mjs` if the alias list below
// changes.

import countries from "world-countries";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Colloquial names not already covered by the dataset's `altSpellings`.
const MANUAL_ALIASES = {
  USA: ["America", "U.S.", "U.S.A."],
  GBR: ["Britain"],
  CZE: ["Czech Republic"],
};

function haversineKm([lat1, lon1], [lat2, lon2]) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

function nearest(node, candidates) {
  let best = null;
  let bestDist = Infinity;
  for (const c of candidates) {
    if (c.cca3 === node.cca3) continue;
    const d = haversineKm(node.latlng, c.latlng);
    if (d < bestDist) {
      bestDist = d;
      best = c;
    }
  }
  return best;
}

const independent = countries.filter((c) => c.independent);
const idSet = new Set(independent.map((c) => c.cca3));

const nodes = independent.map((c) => {
  const aliases = new Set([
    c.name.common,
    c.name.official,
    ...(c.altSpellings ?? []),
    ...(MANUAL_ALIASES[c.cca3] ?? []),
  ]);
  return {
    id: c.ccn3, // matches world-atlas topojson feature ids
    cca3: c.cca3,
    name: c.name.common,
    aliases: [...aliases],
    latlng: c.latlng,
    landBorders: (c.borders ?? []).filter((b) => idSet.has(b)),
  };
});

const islands = nodes.filter((n) => n.landBorders.length === 0);

for (const node of nodes) {
  if (node.landBorders.length === 0) {
    // Island: only move is to the single nearest country overall.
    const target = nearest(node, nodes);
    node.specialJump = target ? target.cca3 : null;
  } else {
    // Bordered country: extra move to the single nearest island.
    const target = nearest(node, islands);
    node.specialJump = target ? target.cca3 : null;
  }
}

// Sanity: report any alias claimed by more than one country (these will
// require the player to be more specific -- resolved at runtime, not here).
const aliasOwners = new Map();
for (const n of nodes) {
  for (const a of n.aliases) {
    const key = a.trim().toLowerCase();
    if (!aliasOwners.has(key)) aliasOwners.set(key, new Set());
    aliasOwners.get(key).add(n.cca3);
  }
}
const ambiguous = [...aliasOwners.entries()].filter(([, s]) => s.size > 1);
if (ambiguous.length) {
  console.log(`${ambiguous.length} ambiguous alias(es) (resolved at runtime by asking the player to clarify):`);
  for (const [alias, owners] of ambiguous) {
    console.log(`  "${alias}" -> ${[...owners].join(", ")}`);
  }
}

// Sanity: forward-reachability from a few sample countries, using the exact
// directed movement rule the game will enforce (land borders + specialJump).
const byCca3 = new Map(nodes.map((n) => [n.cca3, n]));
function movesFrom(n) {
  const moves = n.landBorders.length === 0 ? [] : [...n.landBorders];
  if (n.specialJump) moves.push(n.specialJump);
  return moves;
}
function reachableCount(startCca3) {
  const seen = new Set([startCca3]);
  const queue = [startCca3];
  while (queue.length) {
    const cur = queue.shift();
    for (const nb of movesFrom(byCca3.get(cur))) {
      if (!seen.has(nb)) {
        seen.add(nb);
        queue.push(nb);
      }
    }
  }
  return seen.size;
}
for (const sample of ["USA", "FRA", "AUS", "JPN", "ZAF"]) {
  console.log(`Reachable from ${sample}: ${reachableCount(sample)}/${nodes.length}`);
}

nodes.sort((a, b) => a.name.localeCompare(b.name));

const outPath = path.join(__dirname, "..", "src", "data", "countries.json");
writeFileSync(outPath, JSON.stringify(nodes, null, 2) + "\n");
console.log(`Wrote ${nodes.length} countries to ${path.relative(process.cwd(), outPath)}`);
