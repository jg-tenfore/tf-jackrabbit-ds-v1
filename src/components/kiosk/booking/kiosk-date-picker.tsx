"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ChevronDown } from "@untitledui/icons";
import { DateCircle } from "@/components/kiosk/booking/date-circle";
import { KioskKey } from "@/components/kiosk/keyboard/kiosk-key";
import { cx } from "@/utils/cx";

/**
 * The kiosk date picker.
 *
 * Every booking surface — tee time, simulator, pickleball — opens on the same
 * question ("which day?"), so this is one component rather than a per-flow
 * calendar. It has exactly two states, matching the references:
 *
 *   week  — a horizontal strip of the next N days. The default, because a kiosk
 *           booking is overwhelmingly for today or tomorrow, and a strip answers
 *           that in one tap without opening anything.
 *   month — the full grid, for genuine advance booking.
 *
 * It deliberately does not use the ported `Components/Forms/Date Picker`: that
 * is a desktop popover built for a cursor, with day cells far below the kiosk
 * touch floor. Here the day cells are `KioskKey`-sized circles.
 */

export interface DayAvailability {
    date: Date;
    /** Unavailable days stay visible but unpressable — absence is information. */
    isAvailable?: boolean;
    /** Shows the dot under the numeral, marking days that have open inventory. */
    hasInventory?: boolean;
}

interface KioskDatePickerProps {
    selected: Date;
    onSelect: (date: Date) => void;
    /** Days to offer. Defaults to the next 14 from today, all available. */
    days?: DayAvailability[];
    /**
     * How many days the collapsed strip shows. Five fits beside the expand
     * chevron inside a rail-inset column (750 - 232 rail - 32 padding); pass 6
     * only when the strip has the full canvas width.
     */
    stripLength?: number;
    mode?: "week" | "month";
    onModeChange?: (mode: "week" | "month") => void;
    /** Picking a day in the calendar closes it, so the times for that day are back on screen. */
    closeOnSelect?: boolean;
    className?: string;
}

const WEEKDAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const isSameDay = (a: Date, b: Date) => startOfDay(a).getTime() === startOfDay(b).getTime();
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/** Default window: the next 14 days, every day bookable. */
const defaultDays = (from: Date, count: number): DayAvailability[] =>
    Array.from({ length: count }, (_, i) => ({ date: addDays(from, i), isAvailable: true, hasInventory: true }));

/** How long the calendar takes to open. Closing runs the same movement backwards, a little faster. */
const OPEN_MS = 460;
const CLOSE_RATE = 1.2;
/** The same shape forwards and backwards, so closing never starts sluggishly. */
const EASE = "cubic-bezier(0.65, 0, 0.35, 1)";
/** Long enough to see the check land on the day before the calendar closes. */
const PICKED_PAUSE_MS = 240;

/** Where an element sits inside `root`, in the kiosk's own pixels (the frame around it may be scaled). */
const placeIn = (el: HTMLElement, root: HTMLElement) => {
    let x = 0;
    let y = 0;
    let node: HTMLElement | null = el;
    while (node && node !== root) {
        x += node.offsetLeft;
        y += node.offsetTop;
        node = node.offsetParent as HTMLElement | null;
    }
    return { x: x + el.offsetWidth / 2, y: y + el.offsetHeight / 2, size: el.offsetWidth };
};

/** Bring the top of the picker back into view when the list around it has been scrolled past it. */
const revealTop = (root: HTMLElement, behavior: ScrollBehavior) => {
    let scroller = root.parentElement;
    while (scroller && !/auto|scroll/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
    if (!scroller) return;
    const box = scroller.getBoundingClientRect();
    const scale = box.height / scroller.offsetHeight || 1;
    const above = (root.getBoundingClientRect().top - box.top) / scale;
    if (above < 0) scroller.scrollBy({ top: above - 80, behavior });
};

/**
 * Opening and closing.
 *
 * The days in the strip are the same days in the calendar, so they travel: each
 * circle moves from the strip to its own place in the month while the rest of
 * the month fades in around it and the times below slide down. Closing is the
 * same movement in reverse. The arrow stays under the finger in both states.
 *
 * Everything runs on one set of animations, so a second tap halfway through
 * turns them round from where they are instead of jumping. With reduced motion
 * switched on, the two states simply swap.
 */
const useOpenClose = (mode: "week" | "month") => {
    const rootRef = useRef<HTMLDivElement>(null);
    const weekRef = useRef<HTMLDivElement>(null);
    const monthRef = useRef<HTMLDivElement>(null);
    const running = useRef<Animation[]>([]);
    // True from the tap until the movement lands. Set while rendering, so the
    // very first frame of a change already has both states on the page.
    const [seenMode, setSeenMode] = useState(mode);
    const [isMoving, setIsMoving] = useState(false);
    if (seenMode !== mode) {
        setSeenMode(mode);
        setIsMoving(true);
    }

    // Let go only once the resting layout is in place, so nothing flashes.
    useLayoutEffect(() => {
        if (isMoving) return;
        running.current.forEach((a) => a.cancel());
        running.current = [];
    }, [isMoving]);

    const lastMode = useRef(mode);
    useLayoutEffect(() => {
        if (lastMode.current === mode) return;
        lastMode.current = mode;

        const root = rootRef.current;
        const week = weekRef.current;
        const month = monthRef.current;
        const finish = () => setIsMoving(false);
        const isStill = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        if (!root || !week || !month || !root.animate || isStill) {
            finish();
            if (root) revealTop(root, "auto");
            return;
        }

        const isOpening = mode === "month";
        revealTop(root, isOpening ? "auto" : "smooth");

        if (running.current.length === 0) {
            const add = (el: Element, frames: Keyframe[], easing = EASE) => {
                const animation = el.animate(frames, { duration: OPEN_MS, easing, fill: "both" });
                animation.pause();
                if (!isOpening) animation.currentTime = OPEN_MS;
                running.current.push(animation);
            };

            add(root, [
                { height: `${week.offsetHeight}px`, overflow: "clip", overflowClipMargin: "8px" },
                { height: `${month.offsetHeight}px`, overflow: "clip", overflowClipMargin: "8px" },
            ]);

            const cells = new Map([...month.querySelectorAll<HTMLElement>("[data-day]")].map((el) => [el.dataset.day, el]));
            const travelling = new Set<HTMLElement>();
            week.querySelectorAll<HTMLElement>("[data-day]").forEach((from) => {
                const to = cells.get(from.dataset.day);
                if (!to) return;
                travelling.add(to);
                const a = placeIn(from, root);
                const b = placeIn(to, root);
                add(to, [{ transform: `translate(${a.x - b.x}px, ${a.y - b.y}px) scale(${a.size / b.size})` }, { transform: "none" }]);
                // Its twin in the strip steps aside: one circle moves, not two.
                add(from, [{ opacity: 0 }, { opacity: 0 }]);
            });

            week.querySelectorAll("[data-weekday]").forEach((el) => add(el, [{ opacity: 1 }, { opacity: 0, offset: 0.3 }, { opacity: 0 }], "linear"));
            month.querySelectorAll<HTMLElement>("[data-day], [data-fade]").forEach((el) => {
                if (!travelling.has(el)) add(el, [{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1 }], "linear");
            });
        }

        const group = running.current;
        group.forEach((a) => {
            a.updatePlaybackRate(isOpening ? 1 : -CLOSE_RATE);
            a.play();
        });
        // A turned-round run resolves through its newest call only.
        let isCurrent = true;
        Promise.all(group.map((a) => a.finished)).then(
            () => isCurrent && finish(),
            () => {},
        );
        return () => {
            isCurrent = false;
        };
    }, [mode]);

    useEffect(() => () => running.current.forEach((a) => a.cancel()), []);

    return { rootRef, weekRef, monthRef, isMoving };
};

export const KioskDatePicker = ({
    selected,
    onSelect,
    days,
    stripLength = 5,
    mode: modeProp,
    onModeChange,
    closeOnSelect = true,
    className,
}: KioskDatePickerProps) => {
    const [internalMode, setInternalMode] = useState<"week" | "month">("week");
    const mode = modeProp ?? internalMode;
    const { rootRef, weekRef, monthRef, isMoving } = useOpenClose(mode);
    const closing = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    useEffect(() => () => clearTimeout(closing.current), []);

    const setMode = (next: "week" | "month") => {
        clearTimeout(closing.current);
        setInternalMode(next);
        onModeChange?.(next);
    };

    const availability = useMemo(() => days ?? defaultDays(new Date(), 14), [days]);
    const lookup = useMemo(() => new Map(availability.map((d) => [startOfDay(d.date).getTime(), d])), [availability]);

    // The strip starts at today, and moves only when the day picked in the
    // calendar is not on it: closing on Jan 7 has to show Jan 7.
    const [stripStart, setStripStart] = useState(0);
    const picked = availability.findIndex((d) => isSameDay(d.date, selected));
    const isOnStrip = picked >= stripStart && picked < stripStart + stripLength;
    if (picked >= 0 && !isOnStrip) {
        const last = Math.max(0, availability.length - stripLength);
        setStripStart(picked < stripLength ? 0 : Math.min(last, picked - Math.floor(stripLength / 2)));
    }

    const pickFromMonth = (date: Date) => {
        onSelect(date);
        if (!closeOnSelect) return;
        clearTimeout(closing.current);
        closing.current = setTimeout(() => setMode("week"), PICKED_PAUSE_MS);
    };

    const isWeek = mode === "week";
    // At rest only one of the two is in the flow; while moving, the calendar
    // lies over the strip and the picker's height is animated.
    const showsMonth = !isWeek || isMoving;

    return (
        <div ref={rootRef} className={cx("relative w-full", className)}>
            <div
                ref={weekRef}
                inert={!isWeek}
                className={cx((!isWeek || isMoving) && "absolute inset-x-0 top-0", !isWeek && !isMoving && "invisible", "flow-root pr-[76px]")}
            >
                {/* A scroller clips on every side, and the selected day draws
                    past its own box: a 2px ring, and a check badge 4px out at
                    the top right. The padding gives them room inside the
                    clip; the matching negative margin keeps the strip exactly
                    where it was. */}
                <div className="-mx-1.5 -my-2 scrollbar-hide flex gap-3 overflow-x-auto px-1.5 py-2">
                    {availability.slice(stripStart, stripStart + stripLength).map((day) => (
                        <DateCircle
                            key={day.date.toISOString()}
                            day={day}
                            isSelected={isSameDay(day.date, selected)}
                            onSelect={() => onSelect(day.date)}
                            showWeekday
                        />
                    ))}
                </div>
            </div>

            {showsMonth && (
                <div ref={monthRef} inert={isWeek} className={cx(isMoving && "absolute inset-x-0 top-0")}>
                    <MonthGrid selected={selected} onSelect={pickFromMonth} lookup={lookup} onToday={() => pickFromMonth(new Date())} />
                </div>
            )}

            {/* One button for both states, in one place: the finger that opened
                the calendar can close it without moving. */}
            <button
                type="button"
                onClick={() => setMode(isWeek ? "month" : "week")}
                aria-label={isWeek ? "Show full month" : "Show week"}
                aria-expanded={!isWeek}
                className="absolute top-0 right-0 flex size-16 items-center justify-center rounded-full bg-primary ring-1 ring-border-primary transition duration-100 ease-linear active:bg-secondary"
            >
                <ChevronDown
                    aria-hidden="true"
                    className={cx(
                        "size-6 text-fg-secondary transition-transform duration-[400ms] ease-in-out motion-reduce:transition-none",
                        !isWeek && "rotate-180",
                    )}
                />
            </button>
        </div>
    );
};

/**
 * The expanded calendar: every month the bookable window touches, stacked.
 *
 * A window that runs from late November into mid-December has to show both
 * months — showing only the selected one would hide half the bookable days
 * behind a month switch the reference never draws. Days outside the window
 * stay on the grid, greyed, so each month keeps its shape. Only the first
 * month carries the Today button.
 */
const MonthGrid = ({
    selected,
    onSelect,
    lookup,
    onToday,
}: {
    selected: Date;
    onSelect: (d: Date) => void;
    lookup: Map<number, DayAvailability>;
    onToday: () => void;
}) => {
    // Every month any offered day falls in, in order — or just the selected
    // month when the window sits inside one.
    const keys = new Set<number>([...lookup.values()].map((d) => d.date.getFullYear() * 12 + d.date.getMonth()));
    if (keys.size === 0) keys.add(selected.getFullYear() * 12 + selected.getMonth());
    const months = [...keys].sort((a, b) => a - b).map((k) => ({ year: Math.floor(k / 12), month: k % 12 }));

    return (
        <div className="flex w-full flex-col gap-10">
            {months.map(({ year, month }, i) => (
                <MonthBlock
                    key={`${year}-${month}`}
                    year={year}
                    month={month}
                    selected={selected}
                    onSelect={onSelect}
                    lookup={lookup}
                    onToday={i === 0 ? onToday : undefined}
                />
            ))}
        </div>
    );
};

const MonthBlock = ({
    year,
    month,
    selected,
    onSelect,
    lookup,
    onToday,
}: {
    year: number;
    month: number;
    selected: Date;
    onSelect: (d: Date) => void;
    lookup: Map<number, DayAvailability>;
    onToday?: () => void;
}) => {
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    return (
        <div className="flex w-full flex-col gap-6">
            {/* The first month shares its row with the open/close button, which
                sits over the right-hand 76px. */}
            <div data-fade className={cx("flex min-h-[52px] items-center justify-between gap-3", onToday && "min-h-16 pr-[76px]")}>
                <h3 className="text-3xl font-bold whitespace-nowrap text-primary">
                    {MONTH[month]} {year}
                </h3>
                {/* span 0 means content-width, so it needs an explicit floor to stay a
                    pill rather than collapsing toward square. */}
                {onToday && (
                    <KioskKey size="md" variant="action" span={0} onPress={onToday} className="w-[104px]">
                        Today
                    </KioskKey>
                )}
            </div>

            <div className="grid grid-cols-7 justify-items-center gap-y-4">
                {/* Column headers. The week strip carries its weekday under each
                    circle, but a month grid cannot repeat that 31 times, so the
                    day-of-week has to be readable off the column instead. */}
                {WEEKDAY.map((name) => (
                    <span key={name} data-fade aria-hidden="true" className="pb-2 text-lg font-semibold text-secondary">
                        {name.charAt(0)}
                    </span>
                ))}

                {Array.from({ length: firstWeekday }).map((_, i) => (
                    <div key={`blank-${i}`} aria-hidden="true" />
                ))}

                {Array.from({ length: daysInMonth }, (_, i) => {
                    const date = new Date(year, month, i + 1);
                    const entry = lookup.get(startOfDay(date).getTime());
                    // Days outside the offered window render as unavailable
                    // rather than disappearing, so the month keeps its shape.
                    const day: DayAvailability = entry ?? { date, isAvailable: false };

                    return <DateCircle key={date.toISOString()} size="sm" day={day} isSelected={isSameDay(date, selected)} onSelect={() => onSelect(date)} />;
                })}
            </div>
        </div>
    );
};
