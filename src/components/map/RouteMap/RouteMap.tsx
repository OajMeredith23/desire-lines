"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { GeoJSONSource, Map as MapLibreMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Activity, Place, Position, Route } from "@/domain/types";
import { cn } from "@/lib/cn";
import { useTheme } from "@/lib/theme";
import { BASEMAP, BLANK_STYLE, MAP_WORKER_URL } from "../mapConfig";
import { MapControls } from "../MapControls";
import { MapLegend } from "../MapLegend";
import {
  ACTIVITIES_ID,
  BEHIND_LAYER,
  boundsOf,
  HIT_LAYER,
  HIT_RADIUS,
  HOVER_LAYER,
  idFilter,
  mainArea,
  PLACE_ID,
  placeLayer,
  pointFeature,
  routeLayers,
  SELECTED_LAYERS,
  SOURCE_ID,
  SPOT_ID,
  spotLayer,
  STRANDS,
  strandPaint,
  toFeatures,
  toStrands,
} from "../routeLayers";

// Extra room at the top and right keeps routes clear of the legend and controls.
const FIT = { padding: { top: 72, right: 72, bottom: 48, left: 48 }, maxZoom: 15 };

/** Zoomed right in, a click still catches rides that GPS drew a little to one side. */
const MIN_PLACE_RADIUS = 25;

const NONE: readonly string[] = [];

export interface RouteMapProps {
  routes: readonly Route[];
  /** Each is drawn as a faint line, so colour builds up where many overlap. */
  activities: readonly Activity[];
  /** The map moves to a single selected route, unless there is also a `place`. */
  selectedIds?: readonly string[];
  /** Drawn fainter than the selected route, for others through the same `place`. */
  behindIds?: readonly string[];
  /** Marks a clicked spot. The map stays where it is. */
  place?: Place | null;
  /** Puts a dot on the map, for a point along the selected route. */
  spot?: Position | null;
  hoveredId?: string | null;
  /**
   * Called with the top route under the pointer and the area clicked, which other
   * routes may share. The route is `null` when the user clicks away from them all.
   */
  onSelect?: (routeId: string | null, place: Place) => void;
  onHover?: (routeId: string | null) => void;
  className?: string;
}

/**
 * Routes drawn over a basemap. Pointer users can click a line; always pair this
 * with RouteList so that keyboard and screen reader users can do the same.
 */
export function RouteMap({
  routes,
  activities,
  selectedIds = NONE,
  behindIds = NONE,
  place = null,
  spot = null,
  hoveredId = null,
  onSelect,
  onHover,
  className,
}: RouteMapProps) {
  const theme = useTheme();
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const basemapTheme = useRef(theme);
  // Counts style loads. Zero means the route layers do not exist yet.
  const [styleVersion, setStyleVersion] = useState(0);
  const [basemapFailed, setBasemapFailed] = useState(false);

  const readToken = (name: string) => {
    const probe = document.createElement("span");
    probe.style.color = `var(${name})`;
    container.current!.append(probe);
    const { color } = getComputedStyle(probe);
    probe.remove();
    return color;
  };

  const addRoutes = useEffectEvent((map: MapLibreMap) => {
    map.addSource(SOURCE_ID, { type: "geojson", data: toFeatures(routes) });
    map.addSource(ACTIVITIES_ID, {
      type: "geojson",
      data: toStrands(routes, activities),
    });
    for (const layer of routeLayers({
      selectedIds,
      behindIds,
      hoveredId,
      token: readToken,
    })) {
      map.addLayer(layer);
    }
    map.addSource(PLACE_ID, { type: "geojson", data: pointFeature(place?.centre) });
    map.addLayer(placeLayer(readToken));
    map.addSource(SPOT_ID, { type: "geojson", data: pointFeature(spot) });
    map.addLayer(spotLayer(readToken));
    setStyleVersion((version) => version + 1);
  });

  const show = (shown: readonly Route[], animate = true) => {
    const bounds = boundsOf(shown);
    if (bounds) mapRef.current?.fitBounds(bounds, { ...FIT, animate });
  };
  const showMainArea = useEffectEvent(() => show(mainArea(routes), false));
  const handleSelect = useEffectEvent((id: string | null, clicked: Place) =>
    onSelect?.(id, clicked),
  );
  const handleHover = useEffectEvent((id: string | null) => onHover?.(id));
  const initialStyle = useEffectEvent(() => BASEMAP[theme]);

  useEffect(() => {
    let cancelled = false;
    let map: MapLibreMap | undefined;

    async function start() {
      const maplibre = await import("maplibre-gl");
      if (cancelled || !container.current) return;
      maplibre.setWorkerUrl(MAP_WORKER_URL);
      map = new maplibre.Map({
        container: container.current,
        style: initialStyle(),
        attributionControl: { compact: true },
      });
      mapRef.current = map;
      const current = map;
      let styleReady = false;

      showMainArea();
      current.on("style.load", () => {
        styleReady = true;
        addRoutes(current);
      });
      current.on("error", () => {
        // Missing tiles are harmless. A missing style would hide the routes too.
        if (styleReady) return;
        styleReady = true;
        setBasemapFailed(true);
        current.setStyle(BLANK_STYLE, { diff: false });
      });

      const routeAt = (point: { x: number; y: number }) => {
        if (!current.getLayer(HIT_LAYER)) return null;
        const [hit] = current.queryRenderedFeatures([point.x, point.y], {
          layers: [HIT_LAYER],
        });
        return hit ? String(hit.properties.id) : null;
      };
      let lastHover: string | null = null;
      const hover = (id: string | null) => {
        if (id === lastHover) return;
        lastHover = id;
        current.getCanvas().style.cursor = id ? "pointer" : "";
        handleHover(id);
      };
      current.on("click", ({ point, lngLat }) => {
        const edge = current.unproject([point.x + HIT_RADIUS, point.y]);
        handleSelect(routeAt(point), {
          centre: [lngLat.lng, lngLat.lat],
          radius: Math.max(MIN_PLACE_RADIUS, lngLat.distanceTo(edge)),
        });
      });
      current.on("mousemove", (event) => hover(routeAt(event.point)));
      current.on("mouseout", () => hover(null));
    }

    void start();
    return () => {
      cancelled = true;
      map?.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (basemapTheme.current === theme) return;
    basemapTheme.current = theme;
    mapRef.current?.setStyle(BASEMAP[theme], { diff: false });
  }, [theme]);

  useEffect(() => {
    if (!styleVersion) return;
    mapRef.current?.getSource<GeoJSONSource>(SOURCE_ID)?.setData(toFeatures(routes));
    mapRef.current
      ?.getSource<GeoJSONSource>(ACTIVITIES_ID)
      ?.setData(toStrands(routes, activities));
  }, [routes, activities, styleVersion]);

  const onlySelected = !place && selectedIds.length === 1 ? selectedIds[0] : null;
  useEffect(() => {
    const map = mapRef.current;
    if (!styleVersion || !map?.getLayer(HOVER_LAYER)) return;
    const shown = hoveredId && hoveredId !== onlySelected ? [hoveredId] : NONE;
    map.setFilter(HOVER_LAYER, idFilter(shown));
  }, [hoveredId, onlySelected, styleVersion]);

  useEffect(() => {
    if (!styleVersion) return;
    mapRef.current
      ?.getSource<GeoJSONSource>(PLACE_ID)
      ?.setData(pointFeature(place?.centre));
  }, [place, styleVersion]);

  useEffect(() => {
    if (!styleVersion) return;
    mapRef.current?.getSource<GeoJSONSource>(SPOT_ID)?.setData(pointFeature(spot));
  }, [spot, styleVersion]);

  const paintSelection = useEffectEvent((map: MapLibreMap) => {
    for (const layer of SELECTED_LAYERS) map.setFilter(layer, idFilter(selectedIds));
    map.setFilter(BEHIND_LAYER, idFilter(behindIds));
    const fade = selectedIds.length > 0;
    for (const strand of STRANDS) {
      const paint = strandPaint(strand, fade, readToken);
      map.setPaintProperty(strand.layer, "line-color", paint["line-color"]);
      map.setPaintProperty(strand.layer, "line-opacity", paint["line-opacity"]);
    }
  });
  useEffect(() => {
    const map = mapRef.current;
    if (styleVersion && map?.getLayer(HOVER_LAYER)) paintSelection(map);
  }, [selectedIds, behindIds, styleVersion]);

  const showSelected = useEffectEvent(() => {
    const bounds = boundsOf(routes.filter((route) => route.id === onlySelected));
    if (bounds) mapRef.current?.fitBounds(bounds, FIT);
  });
  useEffect(() => {
    if (onlySelected) showSelected();
  }, [onlySelected]);

  return (
    <section
      aria-label="Map of routes"
      data-map-ready={styleVersion > 0}
      className={cn(
        "relative h-full w-full overflow-hidden bg-surface-sunken",
        className,
      )}
    >
      {/* Sized, not absolutely positioned: MapLibre's CSS overrides `position`. */}
      <div ref={container} className="h-full w-full" />
      <div className="absolute top-3 right-3">
        <MapControls
          onZoomIn={() => mapRef.current?.zoomIn()}
          onZoomOut={() => mapRef.current?.zoomOut()}
          onShowAll={() => show(routes)}
        />
      </div>
      <div className="absolute top-3 right-16 left-3 flex flex-col items-start gap-2">
        {routes.length > 0 && <MapLegend />}
        {basemapFailed && (
          <p
            role="status"
            className="rounded-md bg-surface-raised px-3 py-2 text-sm shadow-raised"
          >
            The background map could not load. Your routes are still shown.
          </p>
        )}
      </div>
    </section>
  );
}
