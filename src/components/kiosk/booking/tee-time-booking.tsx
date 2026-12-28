"use client";

import { type ReactNode, useMemo, useState } from "react";
import { type DayAvailability, KioskDatePicker } from "@/components/kiosk/booking/kiosk-date-picker";
import { SlotCard, type TeeTimeSlot } from "@/components/kiosk/booking/slot-card";
import { FilterRail } from "@/components/kiosk/booking/step-rail";
import { RatePickerDialog } from "@/components/kiosk/modals/dialog-variants";
import { ScrollFade } from "@/components/kiosk/scroll-fade";
import { ratesForSlot } from "@/data/booking";
import { cx } from "@/utils/cx";

/**
 * The tee sheet.
 *
 * Slots are a two-column grid rather than a single list: at a 6-minute cadence
 * a morning holds ~90 tee times, and one column would make the page a mile
 * long. Two columns halve the scroll while keeping each card wide enough for
 * rate, time and price to sit on two readable lines.
 *
 * Tapping a slot opens the rate picker rather than booking directly — the same
 * time is sold at several rates, so the time is the filter and the rate is the
 * actual choice.
 */

/** How many are playing. A time shows only when it takes a group that size (Dec 29). */
const GOLFER_FILTERS = [
    { id: "any", label: "Any group" },
    { id: "1", label: "1 golfer" },
    { id: "2", label: "2 golfers" },
    { id: "3", label: "3 golfers" },
    { id: "4", label: "4 golfers" },
];

const HOLE_FILTERS = [
    { id: "18", label: "18 holes" },
    { id: "9", label: "9 holes" },
];

const TIME_FILTERS = [
    { id: "all", label: "All Times" },
    { id: "morning", label: "Morning" },
    { id: "afternoon", label: "Afternoon" },
    { id: "evening", label: "Evening" },
    { id: "twilight", label: "Twilight" },
];

export type TeeTimeFilters = { golfers: string; holes: string; time: string };

/** Says which filter to change, rather than only that nothing matched. */
const emptyMessage = ({ golfers, holes, time }: TeeTimeFilters, isToday: boolean) => {
    if (holes === "18" && time === "twilight") return "No 18-hole times this late. Try 9 Holes for twilight.";
    if (Number(golfers) > 1) return `No times for ${golfers} golfers. Try fewer golfers, another time or another day.`;
    return isToday ? "No tee times left today for these filters. Try another day." : "No tee times match these filters.";
};

/** Whether a group this size can book a time. Some take two or more, and some have one spot left. */
export const fitsGroup = (slot: TeeTimeSlot, golfers: string) =>
    golfers === "any" || (slot.players[0] <= Number(golfers) && slot.players[1] >= Number(golfers));

/** Parse "6:06 AM" to minutes from midnight, for the time-of-day filters. */
export const toMinutes = (time: string) => {
    const match = time.match(/^(\d+):(\d+)\s*(AM|PM)$/i);
    if (!match) return 0;
    const [, h, m, period] = match;
    const hour = (Number(h) % 12) + (period.toUpperCase() === "PM" ? 12 : 0);
    return hour * 60 + Number(m);
};

/** The pinned day strip, with room for the check above it and the space under it. */
const DAY_STRIP_HEIGHT = 124;

/** 7 PM, unless the club starts it earlier. */
const TWILIGHT_FROM = 19 * 60;

const IN_WINDOW: Record<string, (minutes: number, twilightFrom: number) => boolean> = {
    all: () => true,
    morning: (m) => m < 12 * 60,
    afternoon: (m, twilight) => m >= 12 * 60 && m < Math.min(17 * 60, twilight),
    evening: (m, twilight) => m >= 17 * 60 && m < twilight,
    twilight: (m, twilight) => m >= twilight,
};

export const TeeTimeBooking = ({
    slots: fixedSlots = [],
    /**
     * The tee sheet for the day picked (Dec 17). Given, it replaces `slots`, so
     * each day and each filter shows its own number of times.
     */
    slotsForDate,
    /**
     * Which state the date picker opens in. It stays interactive either way —
     * this only chooses the starting state, so the month view is reachable as a
     * story without forking the screen into a second component.
     */
    dateMode = "week",
    days,
    onSelectSlot,
    renderSlots,
    twilightFrom = TWILIGHT_FROM,
    initialFilters,
    nineOffEighteen = false,
    timeIcons,
    className,
}: {
    slots?: TeeTimeSlot[];
    slotsForDate?: (date: Date) => TeeTimeSlot[];
    dateMode?: "week" | "month";
    /** The bookable window. Defaults to the date picker's next 14 days. */
    days?: DayAvailability[];
    /**
     * Fires when a rate is confirmed for a slot, with the day the sheet was
     * showing and the number of golfers asked for (null for "Any group"). Optional because a story is a still — but the prototype has to
     * carry the answer forward, and the date lives in this component's state,
     * so reporting it here is the only way out that does not mean lifting the
     * whole tee sheet into every caller.
     */
    onSelectSlot?: (rate: TeeTimeSlot, date: Date, golfers: number | null) => void;
    /** Draws the times another way (the Dec 29 layouts), inside the same screen, filters and rate step. */
    renderSlots?: (sheet: {
        slots: TeeTimeSlot[];
        date: Date;
        filters: TeeTimeFilters;
        /** Opens the rates for a time. */
        openSlot: (slot: TeeTimeSlot) => void;
        /** Books a rate straight from the list, skipping the rates step. */
        pickRate: (rate: TeeTimeSlot) => void;
        setFilters: (next: Partial<TeeTimeFilters>) => void;
        /** How far down a heading sticks while its times scroll: under the day strip, or at the top when the month is open. */
        stickyTop: number;
    }) => ReactNode;
    /** When twilight starts, in minutes from midnight. At 5 PM or before, it takes Evening's place. */
    twilightFrom?: number;
    /** Opens with these filters already on, for a story or a link from a deal. */
    initialFilters?: Partial<TeeTimeFilters>;
    /**
     * "9 holes" keeps the 18-hole starts, which can be played as 9 too, so the
     * same times stay on screen and only their prices change.
     */
    nineOffEighteen?: boolean;
    /** An icon beside a part of the day in the left panel, by its id. */
    timeIcons?: Record<string, ReactNode>;
    className?: string;
}) => {
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [mode, setMode] = useState<"week" | "month">(dateMode);
    const [filters, setFilters] = useState<TeeTimeFilters>({ golfers: "any", holes: "18", time: "all", ...initialFilters });
    const [openSlot, setOpenSlot] = useState<TeeTimeSlot | null>(null);
    const isMonth = mode === "month";
    const slots = useMemo(() => (slotsForDate ? slotsForDate(selectedDate) : fixedSlots), [slotsForDate, selectedDate, fixedSlots]);

    const visible = useMemo(() => {
        const matching = slots.filter((slot) => {
            if (!fitsGroup(slot, filters.golfers)) return false;
            if (filters.holes === "9" && slot.holes !== 9 && !nineOffEighteen) return false;
            if (filters.holes === "18" && slot.holes !== 18) return false;
            return IN_WINDOW[filters.time]?.(toMinutes(slot.time), twilightFrom) ?? true;
        });
        // An 18-hole and a 9-hole start can share a time: once is enough.
        return nineOffEighteen ? matching.filter((slot, i) => matching.findIndex((s) => s.time === slot.time) === i) : matching;
    }, [slots, filters, twilightFrom, nineOffEighteen]);

    const pickRate = (rate: TeeTimeSlot) => {
        setOpenSlot(null);
        onSelectSlot?.(rate, selectedDate, filters.golfers === "any" ? null : Number(filters.golfers));
    };

    return (
        <div className={cx("relative flex h-full w-full flex-col", className)}>
            <FilterRail
                groups={[
                    { id: "golfers", options: GOLFER_FILTERS },
                    { id: "holes", options: HOLE_FILTERS },
                    {
                        id: "time",
                        options: TIME_FILTERS.filter(({ id }) => id !== "evening" || twilightFrom > 17 * 60).map((o) => ({ ...o, icon: timeIcons?.[o.id] })),
                    },
                ]}
                values={filters}
                onChange={(groupId, optionId) => setFilters((prev) => ({ ...prev, [groupId]: optionId }))}
                className="top-56"
            />

            <div className="flex flex-col gap-6 pt-14 pr-8 pl-[232px]">
                <header className="flex flex-col gap-2">
                    <h1 className="text-5xl font-bold text-primary">Book a time</h1>
                    <p className="text-lg text-tertiary">Browse tee times and book today or in advance</p>
                </header>
            </div>

            {/* Fades out at the foot while more tee times are below, rather
                than slicing the last visible row of cards in half. */}
            <ScrollFade className="mt-4" contentClassName="flex flex-col pt-2 pr-4 pb-8 pl-[232px]">
                {/* The strip stays pinned while the times scroll under it. Open,
                    the calendar is taller than the space for it, so it scrolls
                    with the times instead. One picker does both, which is what
                    lets it open and close as a movement rather than a swap. */}
                <div className={cx("-mx-1 bg-primary px-1 pb-6", !isMonth && "sticky -top-px z-10 -mt-2 pt-[9px]")}>
                    <KioskDatePicker selected={selectedDate} onSelect={setSelectedDate} days={days} mode={mode} onModeChange={setMode} />

                    {/* The month grid replaces the day strip, and with it the label
                        that said which day the slots below belong to. Restating the
                        date here keeps that answer on screen — without it the grid
                        reads as "some day's tee times". */}
                    <div
                        aria-hidden={!isMonth}
                        className={cx(
                            "grid transition-all duration-[400ms] ease-in-out motion-reduce:transition-none",
                            isMonth ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                        )}
                    >
                        <h2 className="overflow-hidden text-3xl font-bold text-primary">
                            <span className="block pt-6">{selectedDate.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}</span>
                        </h2>
                    </div>
                </div>

                {visible.length === 0 ? (
                    <p className="py-16 text-center text-lg text-tertiary">
                        {emptyMessage(filters, selectedDate.toDateString() === new Date().toDateString())}
                    </p>
                ) : renderSlots ? (
                    renderSlots({
                        slots: visible,
                        date: selectedDate,
                        filters,
                        openSlot: setOpenSlot,
                        pickRate,
                        setFilters: (next) => setFilters((prev) => ({ ...prev, ...next })),
                        stickyTop: isMonth ? 0 : DAY_STRIP_HEIGHT,
                    })
                ) : (
                    <div className="grid grid-cols-2 gap-3">
                        {visible.map((slot) => (
                            <SlotCard key={slot.id} slot={slot} onSelect={() => setOpenSlot(slot)} />
                        ))}
                    </div>
                )}
            </ScrollFade>

            {openSlot && (
                <RatePickerDialog
                    isOpen={Boolean(openSlot)}
                    onOpenChange={(open) => !open && setOpenSlot(null)}
                    time={openSlot.time}
                    rates={ratesForSlot(openSlot, selectedDate)}
                    onConfirm={pickRate}
                />
            )}
        </div>
    );
};
