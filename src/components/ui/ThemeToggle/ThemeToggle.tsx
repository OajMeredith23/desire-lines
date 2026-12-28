"use client";

import { Moon, Sun } from "lucide-react";
import { setTheme, useTheme } from "@/lib/theme";
import { IconButton } from "../IconButton";

/** Follows the operating system until pressed, then remembers the choice. */
export function ThemeToggle() {
  const next = useTheme() === "dark" ? "light" : "dark";
  return (
    <IconButton
      label={`Use ${next} theme`}
      icon={next === "dark" ? <Moon aria-hidden /> : <Sun aria-hidden />}
      onClick={() => setTheme(next)}
    />
  );
}
