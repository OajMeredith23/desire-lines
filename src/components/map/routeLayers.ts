import type {
  CircleLayerSpecification,
  ExpressionSpecification,
  LineLayerSpecification,
} from "maplibre-gl";
import type { FeatureCollection, LineString, Point } from "geojson";
import {
  SPORTS,
  type Activity,
  type Place,
  type Position,
  type Route,
  type Sport,
} from "@/domain/types";

/** One line for each route, to mark the hovered and selected ones. */
export const SOURCE_ID = "routes";
/** The path of every activity. */
export const ACTIVITIES_ID = "activities";
export const HIT_LAYER = "routes-hit";
/** How far from a line, in pixels, a click still counts. */
export const HIT_RADIUS = 9;
export const PLACE_ID = "place";
export const HOVER_LAYER = "routes-hover";
export const SELECTED_LAYERS = ["routes-selected-casing", "routes-selected"];

/** Width of an ordinary line, in pixels. */
export const LINE_WIDTH = 2;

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

/** The path of each activity, carrying the id of the route it belongs to. */
export function toStrands(
  routes: readonly Route[],
  activities: readonly Activity[],
): FeatureCollection<LineString> {
  const routeOf = new Map(
    routes.flatMap(({ id, activityIds }) => activityIds.map((a) => [a, id] as const)),
  );
  return {
    type: "FeatureCollection",
    features: activities.flatMap(({ id, sport, geometry }) => {
      const route = routeOf.get(id);
      if (!route) return [];
      return {
        type: "Feature" as const,
        properties: { id: route, sport },
        geometry: { type: "LineString" as const, coordinates: geometry },
      };
    }),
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

/**
 * Every activity is drawn as its own see-through line, so roads travelled often build
 * up colour while the lines stay the same width. Two layers do this. The first makes a
 * single activity visible, but is solid after about ten. The second is so faint that
 * its brighter colour goes on building up to about sixty.
 */
export const STRANDS = [
  { suffix: "", tokenSuffix: "", opacity: 0.3 },
  { suffix: "-often", tokenSuffix: "-often", opacity: 0.06 },
] as const;
export type Strand = (typeof STRANDS)[number];

/** Colour and opacity of one activity. All fade while a route is selected. */
export function strandPaint(
  strand: Strand,
  sport: Sport,
  colorBy: ColorBy,
  hasSelection: boolean,
  token: TokenReader,
) {
  if (hasSelection) {
    const opacity = strand.suffix ? 0 : 0.15;
    return { "line-color": token("--route-dimmed"), "line-opacity": opacity };
  }
  const color = colorBy === "sport" ? `--sport-${sport}` : "--route";
  return {
    "line-color": token(`${color}${strand.tokenSuffix}`),
    "line-opacity": strand.opacity,
  };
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

export const strandLayerId = (sport: Sport, strand: Strand) =>
  `activities-${sport}${strand.suffix}`;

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
    source = SOURCE_ID,
  ): LineLayerSpecification => ({
    id,
    type: "line",
    source,
    layout: { "line-join": "round", "line-cap": "butt" },
    paint,
    ...(filter && { filter }),
  });

  return [
    ...SPORTS.flatMap((sport) => {
      const dashes = colorBy === "sport" ? SPORT_DASHES[sport] : undefined;
      return STRANDS.map((strand) =>
        line(
          strandLayerId(sport, strand),
          ["==", ["get", "sport"], sport],
          {
            "line-width": LINE_WIDTH,
            ...strandPaint(strand, sport, colorBy, selectedIds.length > 0, token),
            ...(dashes && { "line-dasharray": dashes }),
          },
          ACTIVITIES_ID,
        ),
      );
    }),
    line(SELECTED_LAYERS[0], idFilter(selectedIds), {
      "line-width": 7,
      "line-color": token("--route-casing"),
    }),
    line(SELECTED_LAYERS[1], idFilter(selectedIds), {
      "line-width": 2 * LINE_WIDTH,
      "line-color": token("--route-selected"),
    }),
    // Above the selection, to pick out one route when several are selected.
    line(HOVER_LAYER, idFilter(hoveredId ? [hoveredId] : []), {
      "line-width": 2 * LINE_WIDTH,
      "line-color": token("--route-hover"),
    }),
    // Invisible and wide, so thin lines are easy to hit.
    line(
      HIT_LAYER,
      undefined,
      { "line-width": 2 * HIT_RADIUS, "line-opacity": 0 },
      ACTIVITIES_ID,
    ),
  ];
}
