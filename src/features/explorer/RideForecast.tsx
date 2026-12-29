"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { CloudSun } from "lucide-react";
import { Forecast } from "@/components/domain/Forecast";
import { Button } from "@/components/ui/Button";
import { Disclosure } from "@/components/ui/Disclosure";
import { Skeleton } from "@/components/ui/Skeleton";
import type { Forecast as Days } from "@/domain/forecast";

const TICK = 15_000;
const REFRESH = 30 * 60_000;

export interface RideForecastProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** The weather, for those who want it. Nothing is asked of the weather service until then. */
export function RideForecast({ open, onOpenChange }: RideForecastProps) {
  return (
    <Disclosure
      title="Forecast"
      icon={<CloudSun />}
      open={open}
      onOpenChange={onOpenChange}
    >
      <LoadedForecast />
    </Disclosure>
  );
}

/** Loads by itself, so that ideas never wait for it or fail with it. */
function LoadedForecast() {
  const [forecast, setForecast] = useState<Days | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [now, setNow] = useState(() => Date.now());
  const askedAt = useRef(0);

  async function load() {
    askedAt.current = Date.now();
    try {
      const response = await fetch("/forecast");
      if (!response.ok) throw new Error(`The forecast answered ${response.status}`);
      setForecast(await response.json());
      setState("ready");
    } catch {
      setState("failed");
    }
  }

  const tick = useEffectEvent(() => {
    if (document.visibilityState === "hidden") return;
    setNow(Date.now());
    if (Date.now() - askedAt.current > REFRESH) void load();
  });
  useEffect(() => {
    // Asks at once, as nothing has been asked for yet.
    const first = setTimeout(() => tick());
    const timer = setInterval(() => tick(), TICK);
    const onShow = () => tick();
    document.addEventListener("visibilitychange", onShow);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onShow);
    };
  }, []);

  function tryAgain() {
    setState("loading");
    void load();
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-text-muted">Around your usual start</p>
      {/* An earlier forecast is still useful when a newer one cannot be loaded. */}
      {forecast ? (
        <Forecast forecast={forecast} now={now} />
      ) : state === "failed" ? (
        <div className="flex flex-col items-start gap-2">
          <p role="alert" className="text-sm text-text-muted">
            The forecast could not be loaded.
          </p>
          <Button size="sm" onClick={tryAgain}>
            Try again
          </Button>
        </div>
      ) : (
        state === "loading" && (
          <>
            <p className="sr-only">Loading the forecast</p>
            <Skeleton className="h-60" />
          </>
        )
      )}
    </div>
  );
}
