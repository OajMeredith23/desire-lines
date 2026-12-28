import { deflateRawSync } from "node:zlib";
import { Encoder, Profile, type FileIdMesg, type RecordMesg } from "@garmin/fitsdk";
import type { Position } from "@/domain/types";

/** Builders for invented Garmin files, for tests only. */

const SEMICIRCLES_PER_DEGREE = 2 ** 31 / 180;

/** A FIT recording, with a height in metres if given. `null` is a moment without GPS. */
export function fitFile(
  points: (Position | [...Position, height: number] | null)[],
): Buffer {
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
        enhancedAltitude: point[2],
      }),
    } as RecordMesg);
  });
  return Buffer.from(encoder.close());
}

/** A minimal ZIP holding one file, as Garmin sends recordings. */
export function zipFile(name: string, content: Buffer, compress = true): Buffer {
  const data = compress ? deflateRawSync(content) : content;
  const header = Buffer.alloc(30);
  header.write("PK\x03\x04", "latin1");
  header.writeUInt16LE(name.length, 26);
  const entry = Buffer.alloc(46);
  entry.write("PK\x01\x02", "latin1");
  entry.writeUInt16LE(compress ? 8 : 0, 10);
  entry.writeUInt32LE(data.length, 20);
  entry.writeUInt16LE(name.length, 28);
  return Buffer.concat([header, Buffer.from(name), data, entry, Buffer.from(name)]);
}
