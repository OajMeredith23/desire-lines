import type {
  CircleLayerSpecification,
  ExpressionSpecification,
  LineLayerSpecification,
} from "maplibre-gl";
import type { FeatureCollection, LineString, Point } from "geojson";
import {
  SPORTS,
  type Place,
  type Position,
  type Route,
  type Sport,
} from "@/domain/types";

export const SOURCE_ID = "routes";
export const HIT_LAYER = "routes-hit";
/** How far from a line, in pixels, a click still counts. */
export const HIT_RADIUS = 9;
export const PLACE_ID = "place";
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

/** Matches the given routes only. */
export function idFilter(ids: readonly string[]): ExpressionSpecification {
  return ["in", ["get", "id"], ["literal", [...ids]]];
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

/** One point at the clicked place, or none. */
export function placeFeature(place: Place | null): FeatureCollection<Point> {
  return {
    type: "FeatureCollection",
    features: place
      ? [
          {
            type: "Feature",
            properties: {},
            geometry: { type: "Point", coordinates: place.centre },
          },
        ]
      : [],
  };
}

/** A ring around the clicked place, drawn above the routes. */
export function placeLayer(token: TokenReader): CircleLayerSpecification {
  return {
    id: PLACE_ID,
    type: "circle",
    source: PLACE_ID,
    paint: {
      "circle-radius": HIT_RADIUS,
      "circle-color": token("--route-casing"),
      "circle-stroke-width": 3,
      "circle-stroke-color": token("--route-selected"),
    },
  };
}

export const baseLayerId = (sport: Sport) => `routes-${sport}`;

/** Every route layer, bottom to top. */
export function routeLayers(options: {
  colorBy: ColorBy;
  selectedIds: readonly string[];
  hoveredId: string | null;
  token: TokenReader;
}): LineLayerSpecification[] {
  const { colorBy, selectedIds, hoveredId, token } = options;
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
        ...basePaint(sport, colorBy, selectedIds.length > 0, token),
        ...(dashes && { "line-dasharray": dashes }),
      });
    }),
    line(SELECTED_LAYERS[0], idFilter(selectedIds), {
      "line-width": 9,
      "line-color": token("--route-casing"),
    }),
    line(SELECTED_LAYERS[1], idFilter(selectedIds), {
      "line-width": 5,
      "line-color": token("--route-selected"),
    }),
    // Above the selection, to pick out one route when several are selected.
    line(HOVER_LAYER, idFilter(hoveredId ? [hoveredId] : []), {
      "line-width": 6,
      "line-color": token("--route-hover"),
    }),
    // Invisible and wide, so thin lines are easy to hit.
    line(HIT_LAYER, undefined, { "line-width": 2 * HIT_RADIUS, "line-opacity": 0 }),
  ];
}
