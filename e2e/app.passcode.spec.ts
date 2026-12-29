import { spawn } from "node:child_process";
import { cp, readFile, rm } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type Request } from "@playwright/test";
import { blankBasemap, mapReady } from "./helpers";

// Match the passcode server in playwright.config.ts.
const DATA = "e2e/data/passcode";
const PASSCODE = "invented passcode";
const GARMIN_PORT = 3111;

let garmin: Server;
let garminRequests = 0;

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  await rm(DATA, { recursive: true, force: true });
  await cp("e2e/data/imported", DATA, { recursive: true });
  // Stands in for Garmin, and only counts who asks.
  garmin = createServer((_, response) => {
    garminRequests++;
    response.writeHead(401).end();
  });
  await new Promise<void>((resolve) => garmin.listen(GARMIN_PORT, "localhost", resolve));
});
test.afterAll(() => new Promise((resolve) => garmin.close(resolve)));

test.beforeEach(({ page }) => blankBasemap(page));

async function enter(page: Page, passcode: string) {
  await page.getByLabel("Passcode").fill(passcode);
  await page.getByRole("button", { name: "Open" }).click();
}

async function signIn(page: Page) {
  await page.goto("/");
  await enter(page, PASSCODE);
  await mapReady(page);
}

test("nothing private is sent without the passcode", async ({ page, request }) => {
  const secret = /Invented|garmin-\d|-3\.1\d{3}/;
  const answers = [
    await request.get("/"),
    // What Next asks for when moving between pages.
    await request.get("/", { headers: { RSC: "1" } }),
    await request.get("/", { headers: { cookie: "desire-lines-device=1.abc" } }),
  ];
  for (const answer of answers) expect(await answer.text()).not.toMatch(secret);
  const download = await request.get("/route-details");
  expect(download.status()).toBe(401);
  expect(await download.text()).toMatch(/needs the passcode/);
  expect((await request.get("/routes/route-garmin-1/gpx")).status()).toBe(401);

  // The same look at the page does find them once signed in.
  await signIn(page);
  expect(await (await page.request.get("/")).text()).toMatch(secret);
});

test("a device is asked once, and others are still asked", async ({ page, browser }) => {
  await page.goto("/");
  const field = page.getByLabel("Passcode");
  await expect(field).toBeFocused();
  await expect(page.getByRole("region", { name: "Map of routes" })).toBeHidden();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await field.pressSequentially("a wrong one");
  await page.keyboard.press("Enter");
  await expect(page.getByText("That is not the passcode.").first()).toBeVisible();
  await expect(field).toBeFocused();
  await expect(field).toHaveValue("");
  await page.screenshot({ path: test.info().outputPath("wrong.png") });

  await enter(page, PASSCODE);
  await mapReady(page);
  await page.reload();
  await mapReady(page);

  const [cookie] = await page.context().cookies();
  expect(cookie).toMatchObject({ httpOnly: true, sameSite: "Lax" });
  expect(decodeURIComponent(cookie.value)).not.toContain(PASSCODE);
  expect(await page.evaluate(() => document.cookie)).toBe("");

  const other = await browser.newContext();
  const otherPage = await other.newPage();
  await otherPage.goto(page.url());
  await expect(otherPage.getByLabel("Passcode")).toBeVisible();
  await other.close();
});

test("Server Actions refuse a request without the passcode", async ({
  page,
  request,
}) => {
  await signIn(page);
  const action = (press: () => Promise<void>): Promise<Request> =>
    Promise.all([page.waitForRequest((r) => r.method() === "POST"), press()]).then(
      ([sent]) => sent,
    );

  const sync = await action(() =>
    page.getByRole("button", { name: "Sync", exact: true }).click(),
  );
  await expect(page.getByText("Garmin did not accept the key.")).toBeVisible();
  expect(garminRequests).toBeGreaterThan(0);

  await page.getByRole("button", { name: /Invented loop again/ }).click();
  const star = page.getByRole("button", { name: "Favourite", exact: true });
  const save = await action(() => star.click());
  const saved = () => readFile(`${DATA}/route-details.json`, "utf8").catch(() => "");
  await expect.poll(saved).toContain('"favourite": true');
  await rm(`${DATA}/route-details.json`);

  await page.getByRole("button", { name: "All routes", exact: true }).click();
  await page.getByRole("button", { name: "Forget all devices" }).click();
  // Stopped on its way, to be sent below by someone else.
  await page.route("**/*", (route) =>
    route.request().method() === "POST" ? route.abort() : route.fallback(),
  );
  const forget = await action(() =>
    page.getByRole("dialog").getByRole("button", { name: "Forget all devices" }).click(),
  );

  // The same requests from someone who is not signed in.
  const before = garminRequests;
  const key = await readFile(`${DATA}/device-key`, "utf8");
  for (const sent of [sync, save, forget]) {
    const headers = await sent.allHeaders();
    expect(headers["next-action"]).toBeTruthy();
    const withoutCookie = Object.fromEntries(
      Object.entries(headers).filter(
        ([name]) => !/^(:|content-length$|cookie$)/.test(name),
      ),
    );
    const answer = await request.post("/", {
      headers: withoutCookie,
      data: sent.postDataBuffer() ?? "",
    });
    const text = await answer.text();
    expect(text).not.toContain("Invented");
    if (sent !== forget) expect(text).toContain("needs the passcode");
  }
  expect(garminRequests).toBe(before);
  expect(await saved()).toBe("");
  expect(await readFile(`${DATA}/device-key`, "utf8")).toBe(key);
});

test("forgetting all devices signs out this one and the others", async ({
  page,
  browser,
}) => {
  await signIn(page);
  const phone = await browser.newContext({ viewport: { width: 360, height: 700 } });
  const phonePage = await phone.newPage();
  await blankBasemap(phonePage);
  await phonePage.goto(page.url());
  await phonePage.screenshot({ path: test.info().outputPath("phone.png") });
  await enter(phonePage, PASSCODE);
  await mapReady(phonePage);

  await page.getByRole("button", { name: "Forget all devices" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.screenshot({ path: test.info().outputPath("forget.png") });
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Forget all devices" })
    .click();
  await expect(page.getByLabel("Passcode")).toBeVisible();

  // The phone still shows what it had, but can do nothing with it.
  await phonePage.getByRole("button", { name: "Sync", exact: true }).click();
  await expect(phonePage.getByText(/needs the passcode again/)).toBeVisible();
  await phonePage.reload();
  await expect(phonePage.getByLabel("Passcode")).toBeVisible();
  await phone.close();
});

test("guessing is slowed down", async ({ page }) => {
  await page.goto("/");
  for (let i = 1; i <= 5; i++) {
    await enter(page, `guess ${i}`);
    await expect(page.getByLabel("Passcode")).toHaveValue("");
  }
  await enter(page, PASSCODE);
  await expect(page.getByText(/Try again in \d seconds?\./).first()).toBeVisible();
  await page.waitForTimeout(2100);
  await enter(page, PASSCODE);
  await mapReady(page);
});

test("the app does not start without a passcode", async () => {
  const start = (passcode: string) =>
    new Promise<{ code: number | null; output: string }>((resolve) => {
      const app = spawn(
        process.execPath,
        [
          "node_modules/next/dist/bin/next",
          "start",
          "--hostname",
          "localhost",
          "-p",
          "3105",
        ],
        {
          env: {
            ...process.env,
            DESIRE_LINES_LOCAL_ONLY: "",
            DESIRE_LINES_PASSCODE: passcode,
            DESIRE_LINES_DATA: "e2e/data/none",
          },
        },
      );
      let output = "";
      app.stdout.on("data", (chunk) => (output += chunk));
      app.stderr.on("data", (chunk) => (output += chunk));
      app.on("close", (code) => resolve({ code, output }));
    });
  const without = await start("");
  expect(without.code).toBe(1);
  expect(without.output).toContain("Set DESIRE_LINES_PASSCODE");
  const short = await start("48213");
  expect(short.code).toBe(1);
  expect(short.output).toContain("at least 6 characters");
  expect(short.output).not.toContain("48213");
});
