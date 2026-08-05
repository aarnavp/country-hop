"use client";

import { Fragment } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  Sphere,
  ZoomableGroup,
} from "react-simple-maps";
import { byNumericId, countries } from "@/lib/countries";

const GEO_URL = "/geo/countries-50m.json";

const COLORS = {
  ocean: "var(--map-ocean)",
  hidden: "var(--map-hidden)",
  revealedBase: "var(--map-revealed)",
  visited: "#38bdf8", // sky-400
  start: "#10b981", // emerald-500
  target: "#f43f5e", // rose-500
  strokeShown: "var(--map-stroke)",
  preview: "#22c55e", // green-500
  previewStroke: "#facc15", // amber-400, makes the highlight border pop
  currentStroke: "#a855f7", // purple-500, marks the country you're standing on
};

type Props = {
  path: string[];
  startCca3: string | null;
  targetCca3: string | null;
  revealAll: boolean;
  previewCca3?: string | null;
};

type Style = { fill: string; stroke: string; shown: boolean; label: boolean; strokeWidth: number };

export function WorldMap({ path, startCca3, targetCca3, revealAll, previewCca3 = null }: Props) {
  const visited = new Set(path);
  const labelSet = new Set(path);
  if (revealAll && targetCca3) labelSet.add(targetCca3);
  if (previewCca3) labelSet.add(previewCca3);
  const currentCca3 = !revealAll && path.length > 0 ? path[path.length - 1] : null;

  function styleFor(cca3: string): Style {
    const isVisited = visited.has(cca3);
    const isStart = cca3 === startCca3;
    const isTarget = cca3 === targetCca3;
    const isCurrent = cca3 === currentCca3;
    const shown = revealAll || isVisited;

    if (cca3 === previewCca3) {
      return { fill: COLORS.preview, stroke: COLORS.previewStroke, shown: true, label: true, strokeWidth: 1.5 };
    }
    if (!shown) {
      return { fill: COLORS.hidden, stroke: COLORS.hidden, shown: false, label: false, strokeWidth: 0 };
    }
    if (isStart) {
      return {
        fill: COLORS.start,
        stroke: isCurrent ? COLORS.currentStroke : COLORS.strokeShown,
        shown: true,
        label: labelSet.has(cca3),
        strokeWidth: isCurrent ? 2 : 0.5,
      };
    }
    if (isTarget && (revealAll || isVisited)) {
      return {
        fill: COLORS.target,
        stroke: isCurrent ? COLORS.currentStroke : COLORS.strokeShown,
        shown: true,
        label: labelSet.has(cca3),
        strokeWidth: isCurrent ? 2 : 0.5,
      };
    }
    if (isVisited) {
      return {
        fill: COLORS.visited,
        stroke: isCurrent ? COLORS.currentStroke : COLORS.strokeShown,
        shown: true,
        label: labelSet.has(cca3),
        strokeWidth: isCurrent ? 2 : 0.5,
      };
    }
    return { fill: COLORS.revealedBase, stroke: COLORS.strokeShown, shown: true, label: false, strokeWidth: 0.5 };
  }

  return (
    <div className="w-full overflow-hidden rounded-xl border border-black/10 dark:border-white/10">
      <ComposableMap
        projection="geoEqualEarth"
        style={{ width: "100%", height: "auto", background: COLORS.ocean }}
      >
        <ZoomableGroup center={[0, 10]} zoom={1} minZoom={1} maxZoom={8}>
          <Sphere id="sphere" fill="transparent" stroke="none" strokeWidth={0} />
          <Geographies geography={GEO_URL}>
            {({ geographies }) => {
              const presentIds = new Set(geographies.map((g) => g.id));
              const fallback = countries.filter((c) => {
                const s = styleFor(c.cca3);
                return s.shown && !presentIds.has(c.id);
              });

              return (
                <>
                  {geographies.map((geo) => {
                    const country = byNumericId.get(String(geo.id));
                    const s = styleFor(country?.cca3 ?? "");
                    return (
                      <Geography
                        key={geo.rsmKey}
                        geography={geo}
                        fill={s.fill}
                        stroke={s.stroke}
                        strokeWidth={s.strokeWidth}
                        style={{
                          default: { outline: "none" },
                          hover: { outline: "none" },
                          pressed: { outline: "none" },
                        }}
                      >
                        {revealAll && (
                          <title>
                            {country?.name ?? ""}
                          </title>
                        )}
                      </Geography>
                    );
                  })}
                  {fallback.map((c) => {
                    const s = styleFor(c.cca3);
                    return (
                      <Fragment key={c.cca3}>
                        <Marker coordinates={[c.latlng[1], c.latlng[0]]}>
                          <circle
                            r={c.cca3 === previewCca3 ? 4 : c.cca3 === currentCca3 ? 3.5 : 2.5}
                            fill={s.fill}
                            stroke={s.stroke}
                            strokeWidth={s.strokeWidth}
                          />
                        </Marker>
                      </Fragment>
                    );
                  })}
                </>
              );
            }}
          </Geographies>
          {countries
            .filter((c) => labelSet.has(c.cca3))
            .map((c) => (
              <Marker key={c.cca3} coordinates={[c.latlng[1], c.latlng[0]]}>
                <text
                  textAnchor="middle"
                  y={-6}
                  style={{
                    fontFamily: "system-ui, sans-serif",
                    fontSize: 6,
                    fontWeight: 600,
                    fill: "var(--map-label)",
                    paintOrder: "stroke",
                    stroke: "var(--map-label-halo)",
                    strokeWidth: 2.5,
                  }}
                >
                  {c.name}
                </text>
              </Marker>
            ))}
        </ZoomableGroup>
      </ComposableMap>
    </div>
  );
}
