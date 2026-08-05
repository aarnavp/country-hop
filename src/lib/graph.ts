import { byCca3, countries, movesFrom } from "./countries";

/** BFS distances (in hops) from `startCca3` to every reachable country, using the game's directed movement rule. */
export function bfsDistances(startCca3: string): Map<string, number> {
  const dist = new Map<string, number>([[startCca3, 0]]);
  const queue: string[] = [startCca3];
  while (queue.length) {
    const cur = queue.shift()!;
    const node = byCca3.get(cur);
    if (!node) continue;
    const d = dist.get(cur)!;
    for (const next of movesFrom(node)) {
      if (!dist.has(next)) {
        dist.set(next, d + 1);
        queue.push(next);
      }
    }
  }
  return dist;
}

const MIN_HOPS = 3;
const MAX_HOPS = 8;

/**
 * Picks a random (start, target) pair that's guaranteed solvable (target is
 * forward-reachable from start) and at least MIN_HOPS away, so rounds aren't
 * trivial. Falls back to any reachable target if no pair in range is found
 * after enough attempts (some starting countries have a shallow reachable set).
 */
export function pickRandomPair(): { start: string; target: string } {
  const pool = countries.map((c) => c.cca3);

  for (let attempt = 0; attempt < 50; attempt++) {
    const start = pool[Math.floor(Math.random() * pool.length)];
    const dist = bfsDistances(start);
    const candidates = [...dist.entries()].filter(
      ([cca3, d]) => cca3 !== start && d >= MIN_HOPS && d <= MAX_HOPS
    );
    if (candidates.length > 0) {
      const [target] = candidates[Math.floor(Math.random() * candidates.length)];
      return { start, target };
    }
  }

  // Fallback: any start with at least one reachable target, regardless of range.
  for (let attempt = 0; attempt < 200; attempt++) {
    const start = pool[Math.floor(Math.random() * pool.length)];
    const dist = bfsDistances(start);
    const candidates = [...dist.keys()].filter((c) => c !== start);
    if (candidates.length > 0) {
      const target = candidates[Math.floor(Math.random() * candidates.length)];
      return { start, target };
    }
  }

  throw new Error("Could not find a solvable start/target pair");
}
