"use client";

import type { CSSProperties, ReactNode } from "react";
import { ChevronRight } from "@untitledui/icons";
import { BucketIcon, FlameIcon, GiftIcon, GroupDealIcon, MemberIcon } from "@/components/kiosk/booking/booking-icons";
import { cx } from "@/utils/cx";

/**
 * Deals on booking cards (Dec 29).
 *
 * Two looks, so the flame keeps meaning something:
 *
 *   orange, with a flame   the price is lower right now, and the old one is crossed out
 *   green, with its icon   the price is the same and something comes with it, or
 *                          it depends on who is booking
 *
 * A crossed-out price is always one the course charges for the same thing.
 */
export interface BookingDeal {
    kind: "flame" | "gift" | "bucket" | "group" | "member";
    /** "Twilight deal" */
    label: string;
    /** What comes with it in a word or two, for a small card: "+ Bucket". */
    short?: string;
    /** The usual price, for a lower price only. */
    wasCents?: number;
}

/** A lower price's colour: orange with the flame, green when it depends on who is booking. */
export const dealPriceColor = (deal: BookingDeal) => (deal.kind === "flame" ? "text-utility-orange-700" : "text-brand-secondary");

const ICONS = { gift: GiftIcon, bucket: BucketIcon, group: GroupDealIcon, member: MemberIcon } as const;

const money = (cents: number) => (cents % 100 === 0 ? `$${cents / 100}` : `$${(cents / 100).toFixed(2)}`);

export const DealIcon = ({ kind, className }: { kind: BookingDeal["kind"]; className?: string }) => {
    if (kind === "flame") return <FlameIcon isFilled className={cx("text-utility-orange-600", className)} />;
    const Icon = ICONS[kind];
    return <Icon className={cx("text-fg-brand-primary", className)} />;
};

/** The deal on a card's corner, where a chosen card has its check. */
export const DealCorner = ({ kind }: { kind: BookingDeal["kind"] }) => (
    <span
        aria-hidden="true"
        className={cx(
            "absolute -top-2 -right-1.5 flex size-8 items-center justify-center rounded-full ring-2",
            kind === "flame" ? "bg-utility-orange-600 ring-bg-primary" : "bg-primary ring-border-brand",
        )}
    >
        {kind === "flame" ? (
            <FlameIcon isFilled className="size-5 text-white" style={{ "--flame-core": "var(--color-utility-orange-500)" } as CSSProperties} />
        ) : (
            <DealIcon kind={kind} className="size-5" />
        )}
    </span>
);

/** The usual price, crossed out. */
export const WasPrice = ({ cents, className }: { cents: number; className?: string }) => (
    <s className={cx("text-tertiary tabular-nums decoration-[1.5px]", className)}>
        <span className="sr-only">Usually </span>
        {money(cents)}
    </s>
);

/** The deal by name: "Twilight deal", "4 play, 3 pay". */
export const DealTag = ({ kind, children, className }: { kind: BookingDeal["kind"]; children: ReactNode; className?: string }) => (
    <span
        className={cx(
            "inline-flex h-7 w-max items-center gap-1 rounded-full pr-3 pl-2 text-sm font-semibold whitespace-nowrap",
            kind === "flame" ? "bg-utility-orange-50 text-utility-orange-700" : "bg-brand-primary text-brand-secondary",
            className,
        )}
    >
        <DealIcon kind={kind} className="size-[18px]" />
        {children}
    </span>
);

/** One deal, offered above the times. Tapping it goes to those times. */
export const DealBanner = ({
    title,
    detail,
    priceCents,
    wasCents,
    onSelect,
}: {
    title: string;
    detail: string;
    priceCents: number;
    wasCents: number;
    onSelect?: () => void;
}) => (
    <button
        type="button"
        onClick={onSelect}
        className="flex w-full items-center gap-4 rounded-2xl bg-utility-orange-50 py-4 pr-3 pl-4 text-left ring-1 ring-utility-orange-200 transition duration-100 ease-linear ring-inset active:bg-utility-orange-100"
    >
        <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-utility-orange-600">
            <FlameIcon isFilled className="size-9 text-white" style={{ "--flame-core": "var(--color-utility-orange-500)" } as CSSProperties} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-2xl font-bold text-primary">{title}</span>
            <span className="text-base text-secondary">{detail}</span>
        </span>
        <span className="flex shrink-0 flex-col items-end">
            <span className="text-3xl font-bold text-utility-orange-700 tabular-nums">{money(priceCents)}</span>
            <WasPrice cents={wasCents} className="text-base" />
        </span>
        <ChevronRight aria-hidden="true" className="size-6 shrink-0 text-utility-orange-600" />
    </button>
);

/** Deals as one warm panel: the heading carries the flame and the prices once, so what is inside stays plain. */
export const DealPanel = ({
    title,
    hint,
    aside,
    children,
}: {
    title: string;
    hint?: ReactNode;
    /** The prices, on the right. */ aside?: ReactNode;
    children: ReactNode;
}) => (
    <section aria-label={title} className="-mx-1 flex flex-col gap-4 rounded-3xl bg-utility-orange-50 p-4 ring-1 ring-utility-orange-200 ring-inset">
        <header className="flex items-center gap-3">
            <FlameIcon isFilled className="size-10 text-utility-orange-600" />
            <span className="flex flex-1 flex-col">
                <span className="text-2xl font-bold text-primary">{title}</span>
                {hint && <span className="text-base text-secondary">{hint}</span>}
            </span>
            {aside}
        </header>
        {children}
    </section>
);

/** An hourly special's price, beside its name: "$46 $30, an hour". */
export const HourlyDealPrice = ({ cents, wasCents }: { cents: number; wasCents: number }) => (
    <span className="flex flex-col items-end">
        <span className="flex items-baseline gap-2">
            <WasPrice cents={wasCents} className="text-base" />
            <span className="text-2xl font-bold text-utility-orange-700 tabular-nums">{money(cents)}</span>
        </span>
        <span className="text-sm text-secondary">an hour</span>
    </span>
);
