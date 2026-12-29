import type { ReactNode } from "react";
import { Link } from "@/components/ui/Link";
import { Tabs } from "@/components/ui/Tabs";
import {
  compassPoint,
  formatRain,
  formatTimeLeft,
  isTooLateToday,
  todayAndTomorrow,
  type Forecast as Days,
  type ForecastBlock,
  type ForecastDay,
} from "@/domain/forecast";

export interface ForecastProps {
  forecast: Days;
  /** Milliseconds since 1970. Pass a new one each minute to keep the countdown right. */
  now: number;
}

/** Today's and tomorrow's weather in daylight. Starts on the day there is still time to ride. */
export function Forecast({ forecast, now }: ForecastProps) {
  const { today, tomorrow } = todayAndTomorrow(forecast, now);
  if (!today) return null;
  const items = [
    {
      value: "today",
      label: "Today",
      content: (
        <Day
          sun={<SunToday day={today} now={now} />}
          blocks={today.blocks.filter(({ endsAt }) => endsAt > now)}
        />
      ),
    },
    ...(tomorrow
      ? [
          {
            value: "tomorrow",
            label: "Tomorrow",
            content: (
              <Day
                sun={`Sunrise ${tomorrow.sunriseTime}, sunset ${tomorrow.sunsetTime}`}
                blocks={tomorrow.blocks}
              />
            ),
          },
        ]
      : []),
  ];
  return (
    <div className="flex flex-col gap-3">
      <Tabs
        label="Day"
        items={items}
        defaultValue={tomorrow && isTooLateToday(today, now) ? "tomorrow" : "today"}
      />
      <p className="flex flex-wrap gap-x-3 text-xs text-text-muted">
        <Link external href="https://open-meteo.com/">
          Weather by Open-Meteo
        </Link>
        <Link external href="https://creativecommons.org/licenses/by/4.0/">
          CC BY 4.0
        </Link>
      </p>
    </div>
  );
}

function SunToday({ day, now }: { day: ForecastDay; now: number }) {
  if (now >= day.sunset) return `The sun set at ${day.sunsetTime}`;
  return (
    <>
      {now < day.sunrise && `Sunrise ${day.sunriseTime}. `}
      <span className="font-medium">Sunset in {formatTimeLeft(day.sunset - now)}</span>,
      at {day.sunsetTime}
    </>
  );
}

function Day({ sun, blocks }: { sun: ReactNode; blocks: readonly ForecastBlock[] }) {
  return (
    <div className="flex flex-col gap-3 text-sm">
      <p>{sun}</p>
      {blocks.length === 0 ? (
        <p className="text-text-muted">No daylight is left to ride in.</p>
      ) : (
        <table className="w-full text-left tabular-nums">
          <thead className="text-xs text-text-muted">
            <tr className="*:pb-1 *:font-normal">
              <th scope="col">Hours</th>
              <th scope="col">Rain</th>
              <th scope="col">Feels like</th>
              <th scope="col">Wind, km/h</th>
            </tr>
          </thead>
          <tbody>
            {blocks.map((block) => (
              <Block key={block.from} block={block} />
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function Block({ block }: { block: ForecastBlock }) {
  const point = compassPoint(block.windFrom);
  return (
    <tr className="border-t border-border align-top *:py-2 *:pr-2">
      <th scope="row" className="font-medium whitespace-nowrap">
        {block.from}–{block.to}
      </th>
      <td>{formatRain(block)}</td>
      {/* Adding zero turns minus zero into zero. */}
      <td>{Math.round(block.feelsLike) + 0}°</td>
      <td>
        {Math.round(block.wind)} <span aria-hidden>{point.short}</span>
        <span className="sr-only">from the {point.name}</span>
        <span className="text-text-muted">, gusts {Math.round(block.gusts)}</span>
      </td>
    </tr>
  );
}
