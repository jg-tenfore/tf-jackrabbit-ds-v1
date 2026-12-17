"use client";

import { useEffect } from "react";
import { ArrowUp } from "@untitledui/icons";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { WEATHER_ICONS, type WeatherCondition, weatherLabel } from "@/data/weather";
import { assetUrl } from "@/utils/asset-url";
import { cx } from "@/utils/cx";

/**
 * The attract screen's weather, live (Dec 17).
 *
 * - The temperature and the wind speed count up from zero when the screen
 *   appears, then drift a little up and down every few seconds, the way a live
 *   reading does, so the corner reads as current rather than printed.
 * - The arrow points the way the wind is blowing. "NE" is where the wind comes
 *   from, so a NE wind points south-west, as a golfer reads it for a shot. It
 *   sways a few degrees, faster the stronger the wind.
 * - The icon floats.
 *
 * With reduced motion asked for, every value shows at once and nothing moves.
 */

const COMPASS = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"] as const;
const COMPASS_WORDS: Record<string, string> = { N: "north", E: "east", S: "south", W: "west" };

/** "12mph NE" → { speed: 12, from: "NE" }. Unknown text keeps its words and loses the arrow. */
export const parseWind = (wind: string) => {
    const match = /(\d+)\s*mph\s*([NESW]{1,3})?/i.exec(wind);
    const from = match?.[2]?.toUpperCase();
    const index = from ? COMPASS.indexOf(from as (typeof COMPASS)[number]) : -1;
    return {
        speed: match ? Number(match[1]) : undefined,
        from: index >= 0 ? from : undefined,
        /** Degrees clockwise from north that the wind blows toward. */
        toward: index >= 0 ? (index * 22.5 + 180) % 360 : undefined,
    };
};

/** "N" → north, "NE" → northeast, "NNE" → north-northeast. */
export const spokenDirection = (from: string) => {
    const words = from.split("").map((letter) => COMPASS_WORDS[letter]);
    return words.length === 3 ? `${words[0]}-${words[1]}${words[2]}` : words.join("");
};

/**
 * A number that counts to `value`, then steps through `drift` (offsets from
 * value) every `every` ms, counting between steps.
 */
const useLiveNumber = (value: number, drift: number[], every: number) => {
    const reduce = useReducedMotion();
    const count = useMotionValue(reduce ? value : 0);
    const shown = useTransform(count, (latest) => Math.round(latest));

    useEffect(() => {
        if (reduce) {
            count.set(value);
            return;
        }
        const first = animate(count, value, { duration: 1.6, ease: [0.16, 1, 0.3, 1] });
        let step = 0;
        const timer = window.setInterval(() => {
            step = (step + 1) % drift.length;
            animate(count, value + drift[step], { duration: 1.2, ease: "easeInOut" });
        }, every);
        return () => {
            first.stop();
            window.clearInterval(timer);
        };
        // `drift` is a literal per call site; its identity changing must not restart the count.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value, every, reduce, count]);

    return shown;
};

const TEMPERATURE_DRIFT = [0, 1, 0, -1];
const WIND_DRIFT = [0, 2, 1, 3, 0, -1];

export const LiveWeather = ({
    temperature,
    condition,
    wind,
    className,
}: {
    temperature: number;
    condition: WeatherCondition;
    wind: string;
    className?: string;
}) => {
    const reduce = useReducedMotion();
    const parsed = parseWind(wind);
    const degrees = useLiveNumber(temperature, TEMPERATURE_DRIFT, 9000);
    const speed = useLiveNumber(parsed.speed ?? 0, WIND_DRIFT, 5000);
    // Stronger wind, quicker sway: about 3.4s at 5mph, 1.6s at 20mph.
    const swayDuration = Math.max(1.2, 4 - (parsed.speed ?? 0) * 0.12);
    const label =
        parsed.from && parsed.speed !== undefined ? `Wind from the ${spokenDirection(parsed.from)} at ${parsed.speed} miles an hour` : `Wind: ${wind}`;

    return (
        <div className={cx("flex flex-col items-end gap-2", className)}>
            <div className="flex items-center gap-2">
                <span className="text-[50px] leading-none font-bold text-white tabular-nums" aria-label={`${temperature} degrees`}>
                    <motion.span aria-hidden="true">{degrees}</motion.span>
                    <span aria-hidden="true">&deg;</span>
                </span>
                <motion.img
                    src={assetUrl(`screen-assets/weather/${WEATHER_ICONS[condition]}`)}
                    alt={weatherLabel(condition)}
                    className="size-16 shrink-0"
                    animate={reduce ? undefined : { y: [0, -5, 0], rotate: [0, 3, 0] }}
                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                />
            </div>

            <p className="flex items-center gap-2.5 text-[24px] leading-none text-white/90" aria-label={label}>
                {parsed.toward !== undefined && (
                    <span className="flex size-9 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/35 backdrop-blur-sm" aria-hidden="true">
                        {/* Outer: turns in from north to its heading on arrival. Inner: sways around it. */}
                        <motion.span
                            className="flex"
                            initial={{ rotate: reduce ? parsed.toward : 0 }}
                            animate={{ rotate: parsed.toward }}
                            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 40, damping: 9, delay: 0.3 }}
                        >
                            <motion.span
                                className="flex"
                                animate={reduce ? undefined : { rotate: [-7, 7, -7] }}
                                transition={{ duration: swayDuration, repeat: Infinity, ease: "easeInOut", delay: 1.8 }}
                            >
                                <ArrowUp className="size-5 text-white" strokeWidth={2.75} />
                            </motion.span>
                        </motion.span>
                    </span>
                )}
                <span aria-hidden="true">
                    Wind:{" "}
                    {parsed.speed !== undefined ? (
                        <>
                            <motion.span className="tabular-nums">{speed}</motion.span>mph{parsed.from ? ` ${parsed.from}` : ""}
                        </>
                    ) : (
                        wind
                    )}
                </span>
            </p>
        </div>
    );
};
