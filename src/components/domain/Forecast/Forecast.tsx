import type { ReactNode } from "react";
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudHail,
  CloudLightning,
  CloudRain,
  CloudRainWind,
  CloudSnow,
  CloudSun,
  Sun,
  Sunrise,
  Sunset,
  Thermometer,
  Umbrella,
  Wind,
  type LucideIcon,
} from "lucide-react";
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
  type Sky,
} from "@/domain/forecast";

const SKY_ICONS: Record<Sky, LucideIcon> = {
  clear: Sun,
  "partly cloudy": CloudSun,
  cloudy: Cloud,
  fog: CloudFog,
  drizzle: CloudDrizzle,
  rain: CloudRain,
  "heavy rain": CloudRainWind,
  snow: CloudSnow,
  "freezing rain": CloudHail,
  thunderstorms: CloudLightning,
};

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
                sun={
                  <>
                    <SunLine icon={Sunrise}>Sunrise {tomorrow.sunriseTime}</SunLine>
                    <SunLine icon={Sunset}>Sunset {tomorrow.sunsetTime}</SunLine>
                  </>
                }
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
  if (now >= day.sunset) {
    return <SunLine icon={Sunset}>The sun set at {day.sunsetTime}</SunLine>;
  }
  return (
    <>
      {now < day.sunrise && <SunLine icon={Sunrise}>Sunrise {day.sunriseTime}</SunLine>}
      <SunLine icon={Sunset}>
        <span className="font-medium">Sunset in {formatTimeLeft(day.sunset - now)}</span>,
        at {day.sunsetTime}
      </SunLine>
    </>
  );
}

function SunLine({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <p className="flex items-center gap-1.5">
      <Icon aria-hidden className="size-4 shrink-0 text-text-muted" />
      <span>{children}</span>
    </p>
  );
}

function Heading({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <th scope="col">
      <span className="flex items-center gap-1">
        <Icon aria-hidden className="size-3.5 shrink-0" />
        {children}
      </span>
    </th>
  );
}

function Day({ sun, blocks }: { sun: ReactNode; blocks: readonly ForecastBlock[] }) {
  return (
    <div className="flex flex-col gap-3 text-sm">
      <div className="flex flex-wrap gap-x-4 gap-y-1">{sun}</div>
      {blocks.length === 0 ? (
        <p className="text-text-muted">No daylight is left to ride in.</p>
      ) : (
        <table className="w-full text-left tabular-nums">
          <thead className="text-xs text-text-muted">
            <tr className="*:pb-1 *:font-normal">
              <th scope="col">Hours</th>
              <th scope="col">Sky</th>
              <Heading icon={Umbrella}>Rain</Heading>
              <Heading icon={Thermometer}>Feels like</Heading>
              <Heading icon={Wind}>Wind, km/h</Heading>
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
  const SkyIcon = SKY_ICONS[block.sky];
  return (
    <tr className="border-t border-border align-top *:py-2 *:pr-2">
      <th scope="row" className="font-medium whitespace-nowrap">
        {block.from}–{block.to}
      </th>
      <td title={block.sky}>
        <SkyIcon aria-hidden className="size-5" />
        <span className="sr-only">{block.sky}</span>
      </td>
      <td>{formatRain(block)}</td>
      {/* Adding zero turns minus zero into zero. */}
      <td>{Math.round(block.feelsLike) + 0}°</td>
      <td>
        {Math.round(block.wind)} <span aria-hidden>{point.short}</span>
        <span className="sr-only">from the {point.name}</span>
        <span className="text-text-muted">
          , <span className="whitespace-nowrap">gusts {Math.round(block.gusts)}</span>
        </span>
      </td>
    </tr>
  );
}
