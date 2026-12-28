/** @jest-environment node */
import { deflateRawSync } from "node:zlib";
import { createGarminClient, GarminError } from "./client";
import { unzipFirst } from "./unzip";

/** A minimal ZIP holding one file. */
function zip(name: string, content: Buffer, compress = true): Buffer {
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

const token = () => new Response("aa.bb.cc\n");
const page = (first: number, count: number) =>
  Response.json(Array.from({ length: count }, (_, i) => ({ activityId: first + i })));

function setUp(...replies: (() => Response)[]) {
  const send = jest.fn<Promise<Response>, [string, RequestInit]>(async () => {
    const reply = replies.shift();
    if (!reply) throw new Error("Unexpected request");
    return reply();
  });
  const sleep = jest.fn(async () => {});
  const client = createGarminClient({
    apiKey: "secret",
    baseUrl: "https://garmin.test",
    fetch: send as unknown as typeof fetch,
    sleep,
  });
  return { client, send, sleep };
}

test("signs in once, then reads every page", async () => {
  const { client, send } = setUp(
    token,
    () => page(0, 99),
    () => page(99, 5),
  );
  expect(await client.listActivities()).toHaveLength(104);
  expect(send).toHaveBeenCalledTimes(3);
  expect(send.mock.calls[0][1].headers).toMatchObject({ Authorization: "ApiKey secret" });
  expect(send.mock.calls[2][0]).toContain("start=99");
  expect(send.mock.calls[2][1].headers).toMatchObject({
    Authorization: "Bearer aa.bb.cc",
  });
});

test("stops if the server repeats a page", async () => {
  const { client } = setUp(
    token,
    () => page(0, 99),
    () => page(0, 99),
  );
  expect(await client.listActivities()).toHaveLength(99);
});

test("waits as long as Garmin asks, then tries again", async () => {
  const slowDown = () =>
    new Response("", { status: 429, headers: { "retry-after": "7" } });
  const { client, sleep } = setUp(token, slowDown, () => page(0, 1));
  expect(await client.listActivities()).toHaveLength(1);
  expect(sleep).toHaveBeenCalledWith(7000);
});

test("gives up at once on a very long wait", async () => {
  const comeBack = () =>
    new Response("", { status: 429, headers: { "retry-after": "3600" } });
  const { client, sleep } = setUp(token, comeBack);
  await expect(client.listActivities()).rejects.toThrow("Try again later");
  expect(sleep).not.toHaveBeenCalled();
});

test("retries when the connection drops, but not forever", async () => {
  const { client, sleep } = setUp();
  await expect(client.listActivities()).rejects.toThrow("Could not reach Garmin");
  expect(sleep).toHaveBeenCalledTimes(4);
});

test("explains a rejected key without repeating it", async () => {
  const { client } = setUp(() => new Response("bad secret", { status: 401 }));
  const error = await client.listActivities().catch((e: unknown) => e);
  expect(error).toBeInstanceOf(GarminError);
  expect((error as Error).message).toBe(
    "Garmin did not accept the key. It may have expired.",
  );
});

test("rejects replies in an unexpected format", async () => {
  await expect(
    setUp(() => new Response("<html>")).client.listActivities(),
  ).rejects.toThrow("not a token");
  await expect(
    setUp(token, () => new Response("<html>")).client.listActivities(),
  ).rejects.toThrow("not in the usual format");
});

test("unpacks a downloaded recording", async () => {
  const file = Buffer.from("recording");
  const { client } = setUp(
    token,
    () => new Response(new Uint8Array(zip("1.fit", file))),
    () => new Response(new Uint8Array(zip("1.gpx", file))),
  );
  expect(await client.downloadFit(1)).toEqual(file);
  expect(await client.downloadFit(1)).toBeNull();
});

test("reads files stored without compression", () => {
  const file = Buffer.from("recording");
  expect(unzipFirst(zip("A.FIT", file, false), ".fit")).toEqual(file);
  expect(unzipFirst(Buffer.from("not a zip"), ".fit")).toBeNull();
});
