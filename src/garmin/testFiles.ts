import { Encoder, Profile, type FileIdMesg, type RecordMesg } from "@garmin/fitsdk";
import type { Position } from "@/domain/types";

/** Builders for invented Garmin files, for tests only. */

const SEMICIRCLES_PER_DEGREE = 2 ** 31 / 180;

/** A FIT recording. `null` is a moment without GPS. */
export function fitFile(points: (Position | null)[]): Buffer {
  const encoder = new Encoder();
  const start = Date.parse("2026-05-02T08:00:00Z");
  encoder.onMesg(Profile.MesgNum.FILE_ID, {
    type: "activity",
    manufacturer: "development",
    product: 1,
    serialNumber: 1,
    timeCreated: new Date(start),
  } as FileIdMesg);
  points.forEach((point, index) => {
    encoder.onMesg(Profile.MesgNum.RECORD, {
      timestamp: new Date(start + index * 1000),
      ...(point && {
        positionLong: Math.round(point[0] * SEMICIRCLES_PER_DEGREE),
        positionLat: Math.round(point[1] * SEMICIRCLES_PER_DEGREE),
      }),
    } as RecordMesg);
  });
  return Buffer.from(encoder.close());
}
