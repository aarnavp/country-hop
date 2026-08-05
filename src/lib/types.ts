export type CountryNode = {
  /** ISO 3166-1 numeric code, as a string, matching world-atlas topojson feature ids. */
  id: string;
  /** ISO 3166-1 alpha-3 code. Used as the primary key everywhere in app logic. */
  cca3: string;
  name: string;
  aliases: string[];
  /** [latitude, longitude] */
  latlng: [number, number];
  landBorders: string[];
  /** Nearest island (if this country has land borders) or nearest country overall (if it's an island). */
  specialJump: string | null;
};
