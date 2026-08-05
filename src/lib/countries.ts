import raw from "@/data/countries.json";
import type { CountryNode } from "./types";

export const countries: CountryNode[] = raw as CountryNode[];

export const byCca3: ReadonlyMap<string, CountryNode> = new Map(
  countries.map((c) => [c.cca3, c])
);

export const byNumericId: ReadonlyMap<string, CountryNode> = new Map(
  countries.map((c) => [c.id, c])
);

export function isIsland(node: CountryNode): boolean {
  return node.landBorders.length === 0;
}

/** Every country reachable in one jump from `node`, given the current game rules. */
export function movesFrom(node: CountryNode): string[] {
  if (isIsland(node)) {
    return node.specialJump ? [node.specialJump] : [];
  }
  return node.specialJump
    ? [...node.landBorders, node.specialJump]
    : [...node.landBorders];
}
