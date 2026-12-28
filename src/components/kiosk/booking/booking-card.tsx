"use client";

import type { ReactNode } from "react";
import { Check } from "@untitledui/icons";
import { type BookingDeal, DealCorner, DealTag, WasPrice, dealPriceColor } from "@/components/kiosk/booking/booking-deals";
import { BallOnTeeIcon, BayIcon, CartIcon, HolesIcon, OnHoldIcon, PaddleIcon, WalkingIcon } from "@/components/kiosk/booking/booking-icons";
import type { TeeTimeSlot } from "@/components/kiosk/booking/slot-card";
import { cx } from "@/utils/cx";

/**
 * One card for everything a golfer can pick while booking (Dec 29).
 *
 * Tee times, start times, lengths, bays, courts and rates each had a card of
 * their own, with five type scales and three ways of showing "chosen". They all
 * answer the same three questions, so they share one frame and always answer in
 * the same places:
 *
 *   what it is      first and largest
 *   one more fact   the line under it, never smaller than 14px
 *   what it costs   on the right, cents only when there are any
 *
 * Two shapes. A **tile** is for times, where there are many and each is short.
 * A **row** is for things with names (bays, courts, lengths, rates), where there
 * are few and names run long. Chosen is a green outline and a check, the same as
 * a chosen day. Not bookable always says why.
 */
export const BookingCard = ({
    children,
    isSelected = false,
    isAvailable = true,
    onSelect,
    label,
    corner,
    className,
}: {
    children: ReactNode;
    isSelected?: boolean;
    isAvailable?: boolean;
    onSelect?: () => void;
    /** The whole card in one sentence, for a screen reader. */
    label?: string;
    /** A deal's icon. A chosen card shows its check there instead. */
    corner?: BookingDeal["kind"];
    className?: string;
}) => (
    <button
        type="button"
        disabled={!isAvailable}
        onClick={onSelect}
        aria-pressed={isSelected}
        aria-label={label}
        className={cx(
            "relative flex w-full rounded-2xl text-left transition duration-100 ease-linear ring-inset",
            isAvailable
                ? "bg-primary shadow-xs ring-1 ring-border-primary active:bg-secondary"
                : "cursor-not-allowed bg-secondary ring-1 ring-border-secondary",
            isSelected && "bg-brand-primary ring-[3px] ring-brand",
            className,
        )}
    >
        {children}
        {corner && !isSelected && isAvailable && <DealCorner kind={corner} />}
        {isSelected && (
            <span
                aria-hidden="true"
                className="absolute -top-1.5 -right-1.5 flex size-7 items-center justify-center rounded-full bg-brand-solid ring-2 ring-bg-primary"
            >
                <Check className="size-4 text-white" strokeWidth={3} />
            </span>
        )}
    </button>
);

/** "$120", or "$42.49" when there are cents to show. */
export const wholePrice = (cents: number) => (cents % 100 === 0 ? `$${cents / 100}` : `$${(cents / 100).toFixed(2)}`);

/** "10:48" large, "AM" quiet: the minutes are what tells one time from the next. */
export const CardTime = ({ time, className, periodClassName }: { time: string; className?: string; periodClassName?: string }) => {
    const [clock, period] = time.split(" ");
    return (
        <span className={cx("font-bold whitespace-nowrap tabular-nums", className)}>
            {clock}
            {period && <span className={cx("ml-1 font-semibold", periodClassName ?? "text-base text-tertiary")}>{period}</span>}
        </span>
    );
};

/** How many golfers a time takes, in words: "1-4 golfers", "2 golfers", "1 golfer". */
export const golfersLabel = ([least, most]: TeeTimeSlot["players"]) => {
    if (most === 1) return "1 golfer";
    return least === most ? `${most} golfers` : `${least}-${most} golfers`;
};

export const GolfersAllowed = ({ players, size = "md" }: { players: TeeTimeSlot["players"]; size?: "sm" | "md" }) => (
    <span className={cx("whitespace-nowrap text-secondary", size === "sm" ? "text-sm" : "text-base")}>{golfersLabel(players)}</span>
);

const OnHold = ({ size = "md" }: { size?: "sm" | "md" }) => (
    <span className={cx("flex items-center gap-1.5 font-medium whitespace-nowrap text-tertiary", size === "sm" ? "text-sm" : "text-base")}>
        <OnHoldIcon className="size-5" />
        On hold
    </span>
);

/**
 * A tee time.
 *
 * `price` is optional because a layout may already say it once above the times.
 */
export const TeeTimeTile = ({
    slot,
    isSelected,
    onSelect,
    showPrice = true,
    size = "md",
    deal,
    showCorner = true,
}: {
    slot: TeeTimeSlot;
    isSelected?: boolean;
    onSelect?: () => void;
    showPrice?: boolean;
    size?: "sm" | "md";
    /** With a lower price, `slot.priceCents` is the deal's price and `deal.wasCents` the usual one. */
    deal?: BookingDeal;
    /** Off where a heading above already carries the flame. */
    showCorner?: boolean;
}) => {
    const isAvailable = slot.isAvailable !== false;
    const isCheaper = isAvailable && deal?.wasCents !== undefined;
    return (
        <BookingCard
            isSelected={isSelected}
            isAvailable={isAvailable}
            onSelect={onSelect}
            corner={showCorner ? deal?.kind : undefined}
            label={`${slot.time}, ${isAvailable ? `${golfersLabel(slot.players)}, ${wholePrice(slot.priceCents)}${deal ? `, ${deal.label}` : ""}${isCheaper ? `, usually ${wholePrice(deal!.wasCents!)}` : ""}` : "on hold"}`}
            className={cx("flex-col", size === "sm" ? "gap-2 px-3.5 py-3.5" : "gap-3 px-4 py-4")}
        >
            <span className="flex w-full items-baseline justify-between gap-2">
                <CardTime
                    time={slot.time}
                    className={cx(size === "sm" ? "text-[22px] leading-7" : "text-[28px] leading-8", isAvailable ? "text-primary" : "text-tertiary")}
                    periodClassName={cx(size === "sm" ? "text-sm" : "text-base", "text-tertiary")}
                />
                {showPrice && isAvailable && (
                    <span className={cx("text-xl tabular-nums", isCheaper ? cx("font-bold", dealPriceColor(deal!)) : "font-semibold text-secondary")}>
                        {wholePrice(slot.priceCents)}
                    </span>
                )}
            </span>
            {isAvailable ? (
                <span className="flex w-full items-center justify-between gap-1">
                    <GolfersAllowed players={slot.players} size={size} />
                    {isCheaper && showPrice && <WasPrice cents={deal!.wasCents!} className="text-base" />}
                    {isAvailable && !isCheaper && showPrice && deal?.short && (
                        <span className="text-base font-semibold whitespace-nowrap text-brand-secondary">{deal.short}</span>
                    )}
                    {/* Its price differs from the heading above, so it says its own. */}
                    {isCheaper && !showPrice && showCorner && (
                        <span className="text-base font-bold text-utility-orange-700 tabular-nums">{wholePrice(slot.priceCents)}</span>
                    )}
                </span>
            ) : (
                <OnHold size={size} />
            )}
        </BookingCard>
    );
};

/** A start time for a bay or court. The price waits for the length and the bay. */
export const StartTimeTile = ({
    time,
    isSelected,
    isAvailable = true,
    corner,
    onSelect,
}: {
    time: string;
    isSelected?: boolean;
    isAvailable?: boolean;
    corner?: BookingDeal["kind"];
    onSelect?: () => void;
}) => (
    <BookingCard
        isSelected={isSelected}
        isAvailable={isAvailable}
        onSelect={onSelect}
        corner={corner}
        label={isAvailable ? time : `${time}, booked`}
        className="h-20 flex-col items-center justify-center"
    >
        <CardTime time={time} className={cx("text-[22px] leading-7", isAvailable ? "text-primary" : "text-tertiary")} periodClassName="text-sm text-tertiary" />
        {!isAvailable && <span className="text-sm font-medium text-tertiary">Booked</span>}
    </BookingCard>
);

/** The row shape: name and one fact, price, and an icon when it tells one thing from another. */
export const BookingRow = ({
    icon,
    title,
    detail,
    price,
    priceNote,
    isSelected,
    isAvailable = true,
    unavailableLabel = "Booked",
    deal,
    showTag = true,
    onSelect,
}: {
    icon?: ReactNode;
    title: string;
    detail?: ReactNode;
    price?: string;
    priceNote?: string;
    isSelected?: boolean;
    isAvailable?: boolean;
    /** What stands where the price would when it cannot be booked. */
    unavailableLabel?: string;
    deal?: BookingDeal;
    /** Off when `detail` already carries the deal's tag. */
    showTag?: boolean;
    onSelect?: () => void;
}) => (
    <BookingCard
        isSelected={isSelected}
        isAvailable={isAvailable}
        onSelect={onSelect}
        className={cx("min-h-24 items-center gap-4 py-4", icon ? "px-4" : "px-5")}
    >
        {icon && (
            <span
                className={cx(
                    "flex size-14 shrink-0 items-center justify-center rounded-xl",
                    isAvailable
                        ? isSelected
                            ? "bg-primary text-fg-brand-primary"
                            : "bg-brand-primary text-fg-brand-primary"
                        : "bg-tertiary text-fg-quaternary",
                )}
            >
                {icon}
            </span>
        )}
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className={cx("text-xl font-semibold text-pretty", isAvailable ? "text-primary" : "text-tertiary")}>{title}</span>
            {detail && <span className="text-base text-tertiary">{detail}</span>}
            {deal && showTag && isAvailable && (
                <DealTag kind={deal.kind} className="mt-1.5 -ml-0.5">
                    {deal.label}
                </DealTag>
            )}
        </span>
        <span className="flex shrink-0 flex-col items-end">
            {isAvailable ? (
                <>
                    {price && (
                        <span className="flex items-baseline gap-2">
                            {deal?.wasCents !== undefined && <WasPrice cents={deal.wasCents} className="text-lg" />}
                            <span className={cx("text-2xl font-bold tabular-nums", deal?.wasCents !== undefined ? dealPriceColor(deal) : "text-primary")}>
                                {price}
                            </span>
                        </span>
                    )}
                    {priceNote && <span className="text-sm text-tertiary">{priceNote}</span>}
                </>
            ) : (
                <span className="text-base font-medium text-tertiary">{unavailableLabel}</span>
            )}
        </span>
    </BookingCard>
);

const RESOURCE_ICON = { bay: BayIcon, court: PaddleIcon, course: BallOnTeeIcon } as const;

/** A bay, a court or a course. */
export const ResourceRow = ({
    kind,
    name,
    note,
    maxPeople,
    priceCents,
    priceNote,
    ...state
}: {
    kind: keyof typeof RESOURCE_ICON;
    name: string;
    note?: string;
    maxPeople?: number;
    priceCents: number;
    priceNote?: string;
    isSelected?: boolean;
    isAvailable?: boolean;
    deal?: BookingDeal;
    onSelect?: () => void;
}) => {
    const Icon = RESOURCE_ICON[kind];
    return (
        <BookingRow
            icon={<Icon className="size-8" />}
            title={name}
            detail={[note, maxPeople && `up to ${maxPeople} people`].filter(Boolean).join(" · ")}
            price={wholePrice(priceCents)}
            priceNote={priceNote}
            {...state}
        />
    );
};

/** How long to book for, with the time it ends. */
export const LengthRow = ({
    hours,
    endsAt,
    priceCents,
    ...state
}: {
    hours: number;
    endsAt?: string;
    priceCents: number;
    isSelected?: boolean;
    isAvailable?: boolean;
    deal?: BookingDeal;
    onSelect?: () => void;
}) => (
    <BookingRow
        title={hours === 0.5 ? "30 minutes" : `${hours} ${hours === 1 ? "hour" : "hours"}`}
        detail={endsAt && `Ends at ${endsAt}`}
        price={wholePrice(priceCents)}
        {...state}
    />
);

/** One way to play a tee time: riding or walking, 18 or 9. */
export const RateRow = ({ rate, isSelected, deal, onSelect }: { rate: TeeTimeSlot; isSelected?: boolean; deal?: BookingDeal; onSelect?: () => void }) => (
    <BookingRow
        icon={rate.transport === "cart" ? <CartIcon className="size-8" /> : <WalkingIcon className="size-8" />}
        title={rate.transport === "cart" ? "With a cart" : "Walking"}
        detail={
            <span className="flex items-center gap-1.5">
                <HolesIcon holes={rate.holes} className="size-5" />
                {rate.holes} holes
                {/* Beside the holes, so four rates still fit without scrolling. */}
                {deal && (
                    <DealTag kind={deal.kind} className="ml-1.5">
                        {deal.label}
                    </DealTag>
                )}
            </span>
        }
        price={wholePrice(rate.priceCents)}
        priceNote="per golfer"
        deal={deal}
        showTag={false}
        isSelected={isSelected}
        onSelect={onSelect}
    />
);
