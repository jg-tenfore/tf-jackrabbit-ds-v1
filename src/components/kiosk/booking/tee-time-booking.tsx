"use client";

import { useMemo, useState } from "react";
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

/** Parse "6:06 AM" to minutes from midnight, for the time-of-day filters. */
const toMinutes = (time: string) => {
    const match = time.match(/^(\d+):(\d+)\s*(AM|PM)$/i);
    if (!match) return 0;
    const [, h, m, period] = match;
    const hour = (Number(h) % 12) + (period.toUpperCase() === "PM" ? 12 : 0);
    return hour * 60 + Number(m);
};

const IN_WINDOW: Record<string, (minutes: number) => boolean> = {
    all: () => true,
    morning: (m) => m < 12 * 60,
    afternoon: (m) => m >= 12 * 60 && m < 17 * 60,
    evening: (m) => m >= 17 * 60 && m < 19 * 60,
    twilight: (m) => m >= 19 * 60,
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
    className,
}: {
    slots?: TeeTimeSlot[];
    slotsForDate?: (date: Date) => TeeTimeSlot[];
    dateMode?: "week" | "month";
    /** The bookable window. Defaults to the date picker's next 14 days. */
    days?: DayAvailability[];
    /**
     * Fires when a rate is confirmed for a slot, with the day the sheet was
     * showing. Optional because a story is a still — but the prototype has to
     * carry the answer forward, and the date lives in this component's state,
     * so reporting it here is the only way out that does not mean lifting the
     * whole tee sheet into every caller.
     */
    onSelectSlot?: (rate: TeeTimeSlot, date: Date) => void;
    className?: string;
}) => {
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [mode, setMode] = useState<"week" | "month">(dateMode);
    const [filters, setFilters] = useState<Record<string, string>>({ holes: "18", time: "all" });
    const [openSlot, setOpenSlot] = useState<TeeTimeSlot | null>(null);
    const isMonth = mode === "month";
    const slots = useMemo(() => (slotsForDate ? slotsForDate(selectedDate) : fixedSlots), [slotsForDate, selectedDate, fixedSlots]);

    const visible = useMemo(
        () =>
            slots.filter((slot) => {
                if (filters.holes === "9" && slot.holes !== 9) return false;
                if (filters.holes === "18" && slot.holes !== 18) return false;
                return IN_WINDOW[filters.time]?.(toMinutes(slot.time)) ?? true;
            }),
        [slots, filters],
    );

    return (
        <div className={cx("relative flex h-full w-full flex-col", className)}>
            <FilterRail
                groups={[
                    { id: "holes", options: HOLE_FILTERS },
                    { id: "time", options: TIME_FILTERS },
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

                {/* The day strip is pinned above the scrolling slots; the month
                    grid is not. Expanded, the grid is ~550px tall — pinning it
                    would leave the slot area a 30px sliver of clipped cards, so
                    in month mode the picker scrolls away with the content it
                    filters, which is also how the reference draws it. */}
                {!isMonth && <KioskDatePicker selected={selectedDate} onSelect={setSelectedDate} days={days} mode={mode} onModeChange={setMode} />}
            </div>

            {/* Fades out at the foot while more tee times are below, rather
                than slicing the last visible row of cards in half. */}
            <ScrollFade className="mt-6" contentClassName="flex flex-col gap-6 pr-4 pb-8 pl-[232px]">
                {isMonth && <KioskDatePicker selected={selectedDate} onSelect={setSelectedDate} days={days} mode={mode} onModeChange={setMode} />}

                {/* The month grid replaces the day strip, and with it the label
                    that said which day the slots below belong to. Restating the
                    date here keeps that answer on screen — without it the grid
                    reads as "some day's tee times". */}
                {isMonth && (
                    <h2 className="text-3xl font-bold text-primary">
                        {selectedDate.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
                    </h2>
                )}

                {visible.length === 0 ? (
                    <p className="py-16 text-center text-lg text-tertiary">
                        {filters.holes === "18" && filters.time === "twilight"
                            ? "No 18-hole times this late. Try 9 Holes for twilight."
                            : selectedDate.toDateString() === new Date().toDateString()
                              ? "No tee times left today for these filters. Try another day."
                              : "No tee times match these filters."}
                    </p>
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
                    onConfirm={(rate) => {
                        setOpenSlot(null);
                        onSelectSlot?.(rate, selectedDate);
                    }}
                />
            )}
        </div>
    );
};
