import { inflateRawSync } from "node:zlib";

const DIRECTORY_ENTRY = Buffer.from("PK\x01\x02", "latin1");

/** Returns the first file with this extension in a ZIP, or null if there is none. */
export function unzipFirst(zip: Buffer, extension: string): Buffer | null {
  let entry = zip.indexOf(DIRECTORY_ENTRY);
  while (entry !== -1) {
    const nameEnd = entry + 46 + zip.readUInt16LE(entry + 28);
    if (
      zip
        .toString("utf8", entry + 46, nameEnd)
        .toLowerCase()
        .endsWith(extension)
    ) {
      const compressed = zip.readUInt16LE(entry + 10) !== 0;
      const size = zip.readUInt32LE(entry + 20);
      const header = zip.readUInt32LE(entry + 42);
      const start =
        header + 30 + zip.readUInt16LE(header + 26) + zip.readUInt16LE(header + 28);
      const data = zip.subarray(start, start + size);
      return compressed ? inflateRawSync(data) : Buffer.from(data);
    }
    entry = zip.indexOf(DIRECTORY_ENTRY, nameEnd);
  }
  return null;
}
