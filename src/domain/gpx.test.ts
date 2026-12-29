import { gpxDisposition, toGpx } from "./gpx";

const parse = (xml: string) => new DOMParser().parseFromString(xml, "application/xml");

test("holds every place in order, with heights where they were recorded", () => {
  const gpx = parse(
    toGpx("Loop", [
      { position: [-3.2, 55.9], height: 41.26 },
      { position: [-3.1234567, 55.95], height: null },
      { position: [0.0000001, 0], height: 0 },
    ]),
  );
  const points = [...gpx.querySelectorAll("trk > trkseg > trkpt")];
  expect(points.map((p) => [p.getAttribute("lat"), p.getAttribute("lon")])).toEqual([
    ["55.900000", "-3.200000"],
    ["55.950000", "-3.123457"],
    ["0.000000", "0.000000"],
  ]);
  expect(points.map((p) => p.querySelector("ele")?.textContent)).toEqual([
    "41.3",
    undefined,
    "0.0",
  ]);
});

test("holds nothing but the name, places and heights", () => {
  // As if the reader began to pass on more than it should.
  const point = {
    position: [-3.2, 55.9] as [number, number],
    height: 41,
    time: "2026-05-02T08:00:00Z",
    heartRate: 150,
  };
  const gpx = parse(toGpx("Loop", [point, point]));
  const names = new Set([...gpx.querySelectorAll("*")].map((e) => e.tagName));
  expect([...names].sort()).toEqual(
    ["ele", "gpx", "metadata", "name", "trk", "trkpt", "trkseg"].sort(),
  );
});

test.each([
  ["Café “Zoë” & <Sons>", "Café “Zoë” & <Sons>"],
  ['Tom\'s "big" loop ]]>', 'Tom\'s "big" loop ]]>'],
  ["Hills 🚵", "Hills 🚵"],
  ["Broken \u0000\ud800 name", "Broken    name"],
])("keeps the name %j readable in the file", (name, shown) => {
  const gpx = parse(toGpx(name, []));
  expect(gpx.querySelector("parsererror")).toBeNull();
  expect(gpx.querySelector("trk > name")?.textContent).toBe(shown);
});

test.each([
  ["Water of Leith", "Water of Leith.gpx", "Water of Leith.gpx"],
  ["Café à Zoë's (long)", "Café à Zoë's (long).gpx", "Cafe a Zoe's (long).gpx"],
  ['../a\\b: "x"\r\nSet-Cookie: y', "a b x Set-Cookie y.gpx", "a b x Set-Cookie y.gpx"],
  ["湖", "湖.gpx", "_.gpx"],
  ["100% 🚵", "100% 🚵.gpx", "100_ _.gpx"],
  ["...", "route.gpx", "route.gpx"],
  ["é".repeat(500), `${"é".repeat(60)}.gpx`, `${"e".repeat(60)}.gpx`],
])("names the file after %j", (name, file, plain) => {
  const [, first, second] =
    /^attachment; filename="([ -~]*)"; filename\*=UTF-8''(\S+)$/.exec(
      gpxDisposition(name),
    )!;
  expect(first).toBe(plain);
  expect(decodeURIComponent(second)).toBe(file);
});
