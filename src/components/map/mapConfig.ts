import type { StyleSpecification } from "maplibre-gl";
import type { Theme } from "@/lib/theme";

/** The basemap provider. To change it, edit only this object. */
export const BASEMAP: Record<Theme, string> = {
  light: "https://tiles.openfreemap.org/styles/positron",
  dark: "https://tiles.openfreemap.org/styles/dark",
};

/** Used when the basemap cannot load, so routes still appear. */
export const BLANK_STYLE: StyleSpecification = { version: 8, sources: {}, layers: [] };

/** Copied from the maplibre-gl package by scripts/copy-map-worker.mjs. */
export const MAP_WORKER_URL = "/maplibre/maplibre-gl-worker.mjs";
