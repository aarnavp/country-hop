import { countries } from "./countries";
import type { CountryNode } from "./types";

const COMBINING_MARKS = /[̀-ͯ]/g;

function normalize(input: string): string {
  return input
    .normalize("NFD")
    .replace(COMBINING_MARKS, "") // strip diacritics left behind by NFD
    .toLowerCase()
    .replace(/['".,]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

// normalized alias -> countries claiming it (usually one; >1 means genuinely ambiguous)
const aliasIndex = new Map<string, CountryNode[]>();
for (const country of countries) {
  for (const alias of country.aliases) {
    const key = normalize(alias);
    if (!key) continue;
    const list = aliasIndex.get(key);
    if (list) {
      if (!list.includes(country)) list.push(country);
    } else {
      aliasIndex.set(key, [country]);
    }
  }
}

function levenshtein(a: string, b: string): number {
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(
        dp[j] + 1,
        dp[j - 1] + 1,
        prev + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
      prev = tmp;
    }
  }
  return dp[b.length];
}

export type GuessResult =
  | { type: "ok"; country: CountryNode }
  | { type: "ambiguous"; matches: CountryNode[] }
  | { type: "not-found" };

export function resolveGuess(input: string): GuessResult {
  const key = normalize(input);
  if (!key) return { type: "not-found" };

  const exact = aliasIndex.get(key);
  if (exact) {
    return exact.length === 1
      ? { type: "ok", country: exact[0] }
      : { type: "ambiguous", matches: exact };
  }

  // Typo tolerance: only for reasonably long input, matched against
  // reasonably long aliases, to avoid false positives on short country codes.
  if (key.length < 4) return { type: "not-found" };

  const maxDistance = key.length <= 6 ? 1 : key.length <= 10 ? 2 : 3;
  let bestDistance = Infinity;
  let bestCountries: CountryNode[] = [];

  for (const [alias, owners] of aliasIndex) {
    if (alias.length < 4) continue;
    if (Math.abs(alias.length - key.length) > bestDistance) continue;
    const d = levenshtein(key, alias);
    if (d > maxDistance) continue;
    if (d < bestDistance) {
      bestDistance = d;
      bestCountries = [...owners];
    } else if (d === bestDistance) {
      for (const o of owners) {
        if (!bestCountries.includes(o)) bestCountries.push(o);
      }
    }
  }

  if (bestCountries.length === 1) return { type: "ok", country: bestCountries[0] };
  if (bestCountries.length > 1) return { type: "ambiguous", matches: bestCountries };
  return { type: "not-found" };
}
