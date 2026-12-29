import type { Position } from "./types";

export interface GpxPoint {
  position: Position;
  /** Metres above sea level. Null if it was not recorded. */
  height: number | null;
}

/** Long enough for any real name, and short enough for any disk once encoded. */
const FILE_NAME_LENGTH = 60;

/**
 * A GPX 1.1 track that a bike computer can follow. Holds only the name, places and heights:
 * never add when it was ridden, or anything about the rider.
 */
export function toGpx(name: string, points: readonly GpxPoint[]): string {
  const title = `<name>${escapeXml(name)}</name>`;
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<gpx version="1.1" creator="Desire Lines" xmlns="http://www.topografix.com/GPX/1/1">',
    `<metadata>${title}</metadata>`,
    `<trk>${title}<trkseg>`,
    ...points.map(({ position: [lng, lat], height }) => {
      // Six decimal places is about ten centimetres.
      const place = `lat="${lat.toFixed(6)}" lon="${lng.toFixed(6)}"`;
      return height === null
        ? `<trkpt ${place}/>`
        : `<trkpt ${place}><ele>${height.toFixed(1)}</ele></trkpt>`;
    }),
    "</trkseg></trk>",
    "</gpx>",
    "",
  ].join("\n");
}

/** A header that saves a download under the route's name, as far as disks allow it. */
export function gpxDisposition(name: string): string {
  const safe = [...name.replace(/[\\/:*?"<>|\p{C}]/gu, " ").replace(/\s+/g, " ")]
    .slice(0, FILE_NAME_LENGTH)
    .join("")
    .replace(/^[. ]+|[. ]+$/g, "");
  const file = `${safe || "route"}.gpx`;
  // Headers cannot hold accents, so older software gets a plain name beside the real one.
  const plain = file
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[^ -~]|%/gu, "_");
  const encoded = encodeURIComponent(file).replace(
    /['()*!]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
  );
  return `attachment; filename="${plain}"; filename*=UTF-8''${encoded}`;
}

function escapeXml(text: string): string {
  return (
    text
      // XML cannot hold control characters or halves of a character, even escaped.
      .replace(/[\p{Cc}\p{Cs}\uFFFE\uFFFF]/gu, " ")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
  );
}
