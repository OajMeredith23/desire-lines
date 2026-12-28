import { readFileSync } from "node:fs";

interface Entry {
  id: string;
  title: string;
  name: string;
  type: "story" | "docs";
}

const index = JSON.parse(readFileSync("storybook-static/index.json", "utf8")) as {
  entries: Record<string, Entry>;
};

export const stories = Object.values(index.entries).filter((e) => e.type === "story");
export const foundations = Object.values(index.entries).filter(
  (e) => e.type === "docs" && e.title.startsWith("Foundations/"),
);

// a11y.manual stops the Storybook addon scanning at the same time as the tests.
export const storyUrl = (id: string, theme: string, viewMode = "story") =>
  `/iframe.html?id=${id}&viewMode=${viewMode}&globals=theme:${theme};a11y.manual:!true`;
