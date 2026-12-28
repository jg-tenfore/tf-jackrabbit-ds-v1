"use client";

import type { ReactNode } from "react";
import { BookingCard, CardTime, GolfersAllowed, golfersLabel, wholePrice } from "@/components/kiosk/booking/booking-card";
import { WasPrice } from "@/components/kiosk/booking/booking-deals";
import type { BookingIconProps } from "@/components/kiosk/booking/booking-icons";
import { AfternoonIcon, CartIcon, EveningIcon, FlameIcon, MorningIcon, OnHoldIcon, TwilightIcon, WalkingIcon } from "@/components/kiosk/booking/booking-icons";
import type { TeeTimeSlot } from "@/components/kiosk/booking/slot-card";
import { TWILIGHT_FROM } from "@/data/booking";
import { cx } from "@/utils/cx";

/**
 * Tee times under the part of the day they belong to, with the rates that go
 * with it (Dec 29, option C). The heading says what a golfer pays then; each
 * row under it is one time with its cart and walking price to tap.
 */

/** The parts of the day the price follows, in minutes from midnight. */
export const DAY_PARTS = [
    { id: "morning", label: "Morning", hint: "Until noon", icon: MorningIcon, from: 0, to: 12 * 60 },
    { id: "afternoon", label: "Afternoon", hint: "Noon to 5", icon: AfternoonIcon, from: 12 * 60, to: TWILIGHT_FROM },
    { id: "twilight", label: "Twilight", hint: "After 5", icon: TwilightIcon, from: TWILIGHT_FROM, to: 24 * 60 },
];

/** The same day for bays and courts. Twilight is a golf rate, so theirs ends in Evening. */
export const ACTIVITY_DAY_PARTS = DAY_PARTS.map((part) => (part.id === "twilight" ? { ...part, id: "evening", label: "Evening", icon: EveningIcon } : part));

/** A price, and the usual one when a deal lowers it. */
export interface Rate {
    cents: number;
    wasCents?: number;
}
/** What a time costs each way. Walking is left out where a club does not sell it. */
export interface DayRates {
    cart?: Rate;
    walking?: Rate;
}

const WAYS = [
    { id: "cart", name: "With a cart", icon: CartIcon },
    { id: "walking", name: "Walking", icon: WalkingIcon },
] as const;

/** A price that eases in when it changes. Orange when it is a deal. */
const LivePrice = ({ cents, isDeal }: { cents: number; isDeal?: boolean }) => (
    <span
        key={cents}
        className={cx(
            "text-xl font-bold tabular-nums duration-200 animate-in fade-in slide-in-from-bottom-1 motion-reduce:animate-none",
            isDeal ? "text-utility-orange-700" : "text-primary",
        )}
    >
        {wholePrice(cents)}
    </span>
);

/** A part of the day's name, hours and rates per golfer, above the columns they belong to. */
export const RateHeading = ({
    label,
    hint,
    icon: Icon = FlameIcon,
    rates = {},
    savingCents = 0,
    stickyTop,
}: {
    label: string;
    hint: ReactNode;
    /** Leave it out for a deal, which gets the flame. */
    icon?: (props: BookingIconProps) => ReactNode;
    rates?: DayRates;
    /** How much less than the morning, when it is. */
    savingCents?: number;
    /** Given, the heading stays in view this far down while its times scroll. */
    stickyTop?: number;
}) => (
    <header style={{ top: stickyTop }} className={cx("-mx-1 flex items-center gap-2 py-3 pr-4 pl-1", stickyTop !== undefined && "sticky z-[5] bg-primary")}>
        {Icon === FlameIcon ? <FlameIcon isFilled className="size-9 text-utility-orange-600" /> : <Icon className="size-9 text-fg-brand-primary" />}
        <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-2xl font-bold text-primary">{label}</span>
            <span className="text-base text-tertiary">{hint}</span>
            {savingCents > 0 && (
                <span className={cx("text-sm font-semibold whitespace-nowrap", Icon === FlameIcon ? "text-utility-orange-700" : "text-brand-secondary")}>
                    {wholePrice(savingCents)} less than morning
                </span>
            )}
        </span>
        {WAYS.map(({ id, name, icon: Way }) => {
            const rate = rates[id];
            if (!rate) return null;
            const isDeal = rate.wasCents !== undefined;
            return (
                <span key={id} className="flex w-[104px] shrink-0 flex-col items-center">
                    <span className="flex items-center gap-1.5">
                        <Way aria-label={name} className={cx("size-6", isDeal ? "text-utility-orange-600" : "text-fg-brand-primary")} />
                        <LivePrice cents={rate.cents} isDeal={isDeal} />
                    </span>
                    {isDeal ? <WasPrice cents={rate.wasCents!} className="text-base" /> : <span className="text-sm text-tertiary">per golfer</span>}
                </span>
            );
        })}
    </header>
);

/** One tee time with its cart and walking price as buttons, so there is no rates step. */
export const TimeRateRow = ({
    slot,
    rates,
    golfers = 1,
    selected,
    onSelect,
}: {
    slot: TeeTimeSlot;
    /** Per golfer. */
    rates: DayRates;
    /** More than one, and each button says the total for the group. */
    golfers?: number;
    selected?: "cart" | "walking";
    onSelect?: (way: "cart" | "walking") => void;
}) => {
    const isAvailable = slot.isAvailable !== false;
    return (
        <div
            className={cx(
                "flex items-center gap-2 rounded-2xl py-3 pr-3 pl-4 ring-1 ring-inset",
                isAvailable ? "bg-primary shadow-xs ring-border-primary" : "min-h-[92px] bg-secondary ring-border-secondary",
            )}
        >
            <span className="flex flex-1 flex-col gap-1">
                <CardTime time={slot.time} className={cx("text-[28px] leading-8", isAvailable ? "text-primary" : "text-tertiary")} />
                {isAvailable && <GolfersAllowed players={slot.players} />}
            </span>
            {isAvailable ? (
                WAYS.map(({ id, name, icon: Way }) => {
                    const rate = rates[id];
                    if (!rate) return null;
                    const total = rate.cents * golfers;
                    const usual = rate.wasCents === undefined ? undefined : rate.wasCents * golfers;
                    return (
                        <BookingCard
                            key={id}
                            isSelected={selected === id}
                            onSelect={() => onSelect?.(id)}
                            label={`${slot.time}, ${golfersLabel(slot.players)}, ${slot.holes} holes ${name.toLowerCase()}, ${wholePrice(total)} ${golfers > 1 ? `for ${golfers} golfers` : "per golfer"}${usual === undefined ? "" : `, usually ${wholePrice(usual)}`}`}
                            className="h-[68px] w-[104px] shrink-0 flex-col items-center justify-center gap-0 rounded-xl"
                        >
                            <span className="flex items-center gap-1.5">
                                <Way className={cx("size-6", usual === undefined ? "text-fg-brand-primary" : "text-utility-orange-600")} />
                                <LivePrice cents={total} isDeal={usual !== undefined} />
                            </span>
                            {usual !== undefined && <WasPrice cents={usual} className="text-sm leading-4" />}
                        </BookingCard>
                    );
                })
            ) : (
                <span className="flex items-center gap-1.5 pr-4 text-base font-medium text-tertiary">
                    <OnHoldIcon className="size-5" />
                    On hold
                </span>
            )}
        </div>
    );
};

/** One deal in a hot deals row: what it is, when, and both prices. */
export const DealPick = ({
    name,
    time,
    cents,
    was,
    isSelected,
    onSelect,
}: {
    name: string;
    time: string;
    cents: number;
    was: number;
    isSelected?: boolean;
    onSelect?: () => void;
}) => (
    <BookingCard
        isSelected={isSelected}
        onSelect={onSelect}
        label={`${name} ${time}, ${wholePrice(cents)}, usually ${wholePrice(was)}`}
        className="flex-col gap-1 px-3 py-3"
    >
        <span className="text-sm font-semibold text-utility-orange-700">{name}</span>
        <CardTime time={time} className="text-[22px] leading-7 text-primary" periodClassName="text-sm text-tertiary" />
        <span className="flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-utility-orange-700 tabular-nums">{wholePrice(cents)}</span>
            <WasPrice cents={was} className="text-base" />
        </span>
    </BookingCard>
);
