"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { GeoJSONSource, Map as MapLibreMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { SPORTS, type Route } from "@/domain/types";
import { cn } from "@/lib/cn";
import { useTheme } from "@/lib/theme";
import { BASEMAP, BLANK_STYLE, MAP_WORKER_URL } from "../mapConfig";
import { MapControls } from "../MapControls";
import { MapLegend } from "../MapLegend";
import {
  baseLayerId,
  basePaint,
  boundsOf,
  HIT_LAYER,
  HOVER_LAYER,
  idFilter,
  mainArea,
  routeLayers,
  SELECTED_LAYERS,
  SOURCE_ID,
  toFeatures,
  type ColorBy,
} from "../routeLayers";

// Extra room at the top and right keeps routes clear of the legend and controls.
const FIT = { padding: { top: 72, right: 72, bottom: 48, left: 48 }, maxZoom: 15 };

export interface RouteMapProps {
  routes: readonly Route[];
  selectedId?: string | null;
  hoveredId?: string | null;
  /** Called with `null` when the user clicks away from every route. */
  onSelect?: (routeId: string | null) => void;
  onHover?: (routeId: string | null) => void;
  /** `sport` gives each sport its own colour and pattern, and shows a legend. */
  colorBy?: ColorBy;
  className?: string;
}

/**
 * Routes drawn over a basemap. Pointer users can click a line; always pair this
 * with RouteList so that keyboard and screen reader users can do the same.
 */
export function RouteMap({
  routes,
  selectedId = null,
  hoveredId = null,
  onSelect,
  onHover,
  colorBy = "none",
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
    for (const layer of routeLayers({
      colorBy,
      selectedId,
      hoveredId,
      token: readToken,
    })) {
      map.addLayer(layer);
    }
    setStyleVersion((version) => version + 1);
  });

  const show = (shown: readonly Route[], animate = true) => {
    const bounds = boundsOf(shown);
    if (bounds) mapRef.current?.fitBounds(bounds, { ...FIT, animate });
  };
  const showMainArea = useEffectEvent(() => show(mainArea(routes), false));
  const handleSelect = useEffectEvent((id: string | null) => onSelect?.(id));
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
      current.on("click", (event) => handleSelect(routeAt(event.point)));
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
  }, [routes, styleVersion]);

  useEffect(() => {
    const map = mapRef.current;
    if (!styleVersion || !map?.getLayer(HOVER_LAYER)) return;
    map.setFilter(HOVER_LAYER, idFilter(hoveredId === selectedId ? null : hoveredId));
  }, [hoveredId, selectedId, styleVersion]);

  const paintSelection = useEffectEvent((map: MapLibreMap) => {
    for (const layer of SELECTED_LAYERS) map.setFilter(layer, idFilter(selectedId));
    for (const sport of SPORTS) {
      const paint = basePaint(sport, colorBy, selectedId !== null, readToken);
      map.setPaintProperty(baseLayerId(sport), "line-color", paint["line-color"]);
      map.setPaintProperty(baseLayerId(sport), "line-opacity", paint["line-opacity"]);
    }
  });
  useEffect(() => {
    const map = mapRef.current;
    if (styleVersion && map?.getLayer(HOVER_LAYER)) paintSelection(map);
  }, [selectedId, styleVersion]);

  const showSelected = useEffectEvent(() => {
    const bounds = boundsOf(routes.filter((route) => route.id === selectedId));
    if (bounds) mapRef.current?.fitBounds(bounds, FIT);
  });
  useEffect(() => {
    if (selectedId) showSelected();
  }, [selectedId]);

  const sports = SPORTS.filter((sport) => routes.some((route) => route.sport === sport));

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
        {colorBy === "sport" && sports.length > 0 && <MapLegend sports={sports} />}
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
