import type { ExpressionSpecification, LineLayerSpecification } from "maplibre-gl";
import type { FeatureCollection, LineString } from "geojson";
import { SPORTS, type Position, type Route, type Sport } from "@/domain/types";

export const SOURCE_ID = "routes";
export const HIT_LAYER = "routes-hit";
export const HOVER_LAYER = "routes-hover";
export const SELECTED_LAYERS = ["routes-selected-casing", "routes-selected"];

/** Dash lengths, in multiples of line width. MapLegend draws the same patterns. */
export const SPORT_DASHES: Record<Sport, number[] | undefined> = {
  ride: undefined,
  run: [3, 1],
  walk: [1, 1],
  hike: [4, 1, 1, 1],
  other: [6, 2],
};

export type ColorBy = "none" | "sport";
export type TokenReader = (name: string) => string;

export function toFeatures(routes: readonly Route[]): FeatureCollection<LineString> {
  return {
    type: "FeatureCollection",
    features: routes.map(({ id, sport, geometry }) => ({
      type: "Feature",
      properties: { id, sport },
      geometry: { type: "LineString", coordinates: geometry },
    })),
  };
}

export function boundsOf(
  routes: readonly Route[],
): [southWest: Position, northEast: Position] | null {
  let [west, south, east, north] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const route of routes) {
    for (const [lng, lat] of route.geometry) {
      west = Math.min(west, lng);
      east = Math.max(east, lng);
      south = Math.min(south, lat);
      north = Math.max(north, lat);
    }
  }
  return west === Infinity
    ? null
    : [
        [west, south],
        [east, north],
      ];
}

/** About 100 km north to south. */
const MAIN_AREA_DEGREES = 1;

/**
 * The routes around the place with the most activity. Fitting the map to every
 * route would zoom out to a continent after one trip abroad.
 */
export function mainArea(routes: readonly Route[]): Route[] {
  const centres = routes.flatMap((route) => {
    const bounds = boundsOf([route]);
    if (!bounds) return [];
    const [[west, south], [east, north]] = bounds;
    return [{ route, lng: (west + east) / 2, lat: (south + north) / 2 }];
  });
  // Counting each repeat makes the everyday places outweigh the one-off trips.
  const typical = (axis: "lng" | "lat") => {
    const all = centres.flatMap((c) =>
      Array<number>(c.route.activityIds.length).fill(c[axis]),
    );
    return all.sort((a, b) => a - b)[Math.floor(all.length / 2)];
  };
  const [lng, lat] = [typical("lng"), typical("lat")];
  const near = centres
    .filter(
      (c) =>
        Math.abs(c.lng - lng) < MAIN_AREA_DEGREES &&
        Math.abs(c.lat - lat) < MAIN_AREA_DEGREES,
    )
    .map((c) => c.route);
  return near.length > 0 ? near : [...routes];
}

/** Matches one route, or nothing when `id` is null. */
export function idFilter(id: string | null): ExpressionSpecification {
  return ["==", ["get", "id"], id ?? ""];
}

/** Colour and opacity of ordinary routes. They fade while another is selected. */
export function basePaint(
  sport: Sport,
  colorBy: ColorBy,
  hasSelection: boolean,
  token: TokenReader,
) {
  if (hasSelection) return { "line-color": token("--route-dimmed"), "line-opacity": 0.4 };
  const color = colorBy === "sport" ? `--sport-${sport}` : "--route";
  return { "line-color": token(color), "line-opacity": 0.8 };
}

export const baseLayerId = (sport: Sport) => `routes-${sport}`;

/** Every route layer, bottom to top. */
export function routeLayers(options: {
  colorBy: ColorBy;
  selectedId: string | null;
  hoveredId: string | null;
  token: TokenReader;
}): LineLayerSpecification[] {
  const { colorBy, selectedId, hoveredId, token } = options;
  const line = (
    id: string,
    filter: ExpressionSpecification | undefined,
    paint: LineLayerSpecification["paint"],
  ): LineLayerSpecification => ({
    id,
    type: "line",
    source: SOURCE_ID,
    layout: { "line-join": "round", "line-cap": "butt" },
    paint,
    ...(filter && { filter }),
  });

  return [
    ...SPORTS.map((sport) => {
      const dashes = colorBy === "sport" ? SPORT_DASHES[sport] : undefined;
      return line(baseLayerId(sport), ["==", ["get", "sport"], sport], {
        "line-width": 3,
        ...basePaint(sport, colorBy, selectedId !== null, token),
        ...(dashes && { "line-dasharray": dashes }),
      });
    }),
    line(HOVER_LAYER, idFilter(hoveredId), {
      "line-width": 6,
      "line-color": token("--route-hover"),
    }),
    line(SELECTED_LAYERS[0], idFilter(selectedId), {
      "line-width": 9,
      "line-color": token("--route-casing"),
    }),
    line(SELECTED_LAYERS[1], idFilter(selectedId), {
      "line-width": 5,
      "line-color": token("--route-selected"),
    }),
    // Invisible and wide, so thin lines are easy to hit.
    line(HIT_LAYER, undefined, { "line-width": 18, "line-opacity": 0 }),
  ];
}
