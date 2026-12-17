"use client";

import { Calendar, Check, GraduationHat02, Plus, Star01 } from "@untitledui/icons";
import { BrandMark } from "@/components/kiosk/brand-mark";
import { KioskButton } from "@/components/kiosk/kiosk-button";
import { ProductImage } from "@/components/kiosk/product-image/product-image";
import type { MenuItem } from "@/data/menu-catalog";
import { cx } from "@/utils/cx";

/**
 * EXPLORATION — "Before you tee off": the upsell beat between Check in and paying.
 *
 * From the Dec 10 review with Weston ("go hog wild, mock it up to see how it looks and
 * feels"). Everything here rides on the one payment the check-in already takes, so adding
 * a sandwich or a bucket costs the golfer one tap and no second checkout. The phone would
 * need location to do this at the right moment; the kiosk does not, because the golfer is
 * standing at it.
 *
 * Four kinds of extra, in the order a golfer about to play wants them: food and drink for
 * the turn, balls to warm up, the membership that would have made today cheaper, and what
 * is on at the course after the round (a lesson, an event). Skipping is a full-width
 * choice, not a faint link: this is an offer, not a toll gate.
 */
export interface CheckInExtrasScreenProps {
    /** Grab-and-go food and drink, three across. */
    items: MenuItem[];
    /** The warm-up bucket. */
    bucket: MenuItem;
    /** Ids of items already added to this check-in. */
    addedIds: string[];
    onToggle?: (item: MenuItem) => void;
    /** What today's round costs members less, for the savings line. */
    memberSavings?: { amount: string; price: string };
    /** The membership offer. Off for someone who is already a member. */
    showMembershipOffer?: boolean;
    /** What the Continue button will charge, formatted ("$103.00"). */
    total: string;
    onContinue?: () => void;
    onSkip?: () => void;
    onMembership?: () => void;
    onLesson?: () => void;
    onEvent?: () => void;
    className?: string;
}

const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;

const AddButton = ({ isAdded, onPress, label }: { isAdded: boolean; onPress?: () => void; label: string }) => (
    <button
        type="button"
        onClick={onPress}
        aria-pressed={isAdded}
        aria-label={isAdded ? `Remove ${label}` : `Add ${label}`}
        className={cx(
            "flex h-12 w-full items-center justify-center gap-2 rounded-lg text-[18px] font-semibold transition duration-100 ease-linear active:scale-[0.98]",
            isAdded ? "bg-brand-solid text-white" : "bg-primary text-brand-secondary ring-1 ring-border-brand ring-inset",
        )}
    >
        {isAdded ? <Check className="size-5" aria-hidden="true" /> : <Plus className="size-5" aria-hidden="true" />}
        {isAdded ? "Added" : "Add"}
    </button>
);

const SectionLabel = ({ children }: { children: string }) => (
    <p className="mb-3 text-left text-[17px] font-semibold tracking-wide text-tertiary uppercase">{children}</p>
);

export const CheckInExtrasScreen = ({
    items,
    bucket,
    addedIds,
    onToggle,
    memberSavings = { amount: "$22", price: "$49 a month" },
    showMembershipOffer = true,
    total,
    onContinue,
    onSkip,
    onMembership,
    onLesson,
    onEvent,
    className,
}: CheckInExtrasScreenProps) => {
    const bucketAdded = addedIds.includes(bucket.id);

    return (
        <div className={cx("flex h-full w-full flex-col items-center px-14 pt-12 text-center", className)}>
            <BrandMark />
            <h1 className="mt-5 text-[48px] leading-tight font-bold text-primary">Before you tee off</h1>
            <p className="mt-1 text-[22px] text-tertiary">Add anything to your check-in. It's all one payment.</p>

            <div className="mt-10 w-full">
                <SectionLabel>For the turn</SectionLabel>
                <div className="grid grid-cols-3 gap-3">
                    {items.map((item) => {
                        const isAdded = addedIds.includes(item.id);
                        return (
                            <div
                                key={item.id}
                                className={cx(
                                    "flex flex-col gap-2 rounded-2xl bg-secondary p-3 transition duration-100 ease-linear ring-inset",
                                    isAdded ? "ring-2 ring-brand" : "ring-1 ring-border-secondary",
                                )}
                            >
                                <ProductImage src={item.image} alt={item.name} className="h-[150px] rounded-xl" imgClassName="size-full object-cover" />
                                <span className="truncate text-left text-[18px] font-semibold text-primary">{item.name}</span>
                                <span className="-mt-1 text-left text-[17px] text-tertiary tabular-nums">{money(item.priceCents)}</span>
                                <AddButton isAdded={isAdded} label={item.name} onPress={() => onToggle?.(item)} />
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="mt-8 w-full">
                <SectionLabel>Warm up</SectionLabel>
                <div
                    className={cx(
                        "flex items-center gap-4 rounded-2xl bg-secondary p-3 pr-4 ring-inset",
                        bucketAdded ? "ring-2 ring-brand" : "ring-1 ring-border-secondary",
                    )}
                >
                    <ProductImage src={bucket.image} alt={bucket.name} className="size-[96px] shrink-0 rounded-xl" imgClassName="size-full object-cover" />
                    <span className="flex min-w-0 flex-1 flex-col text-left leading-tight">
                        <span className="text-[20px] font-semibold text-primary">{bucket.name}</span>
                        <span className="text-[17px] text-tertiary">
                            {bucket.detail} · {money(bucket.priceCents)} · code on your receipt
                        </span>
                    </span>
                    <span className="w-[132px] shrink-0">
                        <AddButton isAdded={bucketAdded} label={bucket.name} onPress={() => onToggle?.(bucket)} />
                    </span>
                </div>
            </div>

            {showMembershipOffer && (
                <button
                    type="button"
                    onClick={onMembership}
                    className="mt-8 flex w-full items-center gap-4 rounded-2xl bg-brand-solid px-6 py-5 text-left text-white transition duration-100 ease-linear active:scale-[0.99]"
                >
                    <Star01 className="size-9 shrink-0" aria-hidden="true" />
                    <span className="flex flex-1 flex-col leading-snug">
                        <span className="text-[22px] font-bold">Members save {memberSavings.amount} on a round like today's</span>
                        <span className="text-[17px] text-white/80">
                            Unlimited weekday golf from {memberSavings.price}. Ask the pro shop, or tap to see plans.
                        </span>
                    </span>
                </button>
            )}

            <div className={cx("grid w-full grid-cols-2 gap-3", showMembershipOffer ? "mt-3" : "mt-8")}>
                <button
                    type="button"
                    onClick={onLesson}
                    className="flex items-center gap-3 rounded-2xl bg-primary p-4 text-left ring-1 ring-border-secondary transition duration-100 ease-linear ring-inset active:bg-secondary"
                >
                    <GraduationHat02 className="size-8 shrink-0 text-fg-brand-primary" aria-hidden="true" />
                    <span className="flex flex-col leading-tight">
                        <span className="text-[18px] font-semibold text-primary">Book a lesson</span>
                        <span className="text-[15px] text-tertiary">Coaches free Saturday morning</span>
                    </span>
                </button>
                <button
                    type="button"
                    onClick={onEvent}
                    className="flex items-center gap-3 rounded-2xl bg-primary p-4 text-left ring-1 ring-border-secondary transition duration-100 ease-linear ring-inset active:bg-secondary"
                >
                    <Calendar className="size-8 shrink-0 text-fg-brand-primary" aria-hidden="true" />
                    <span className="flex flex-col leading-tight">
                        <span className="text-[18px] font-semibold text-primary">Member-Guest, Dec 20</span>
                        <span className="text-[15px] text-tertiary">4 teams left · sign up</span>
                    </span>
                </button>
            </div>

            <div className="mt-auto flex w-full flex-col gap-3 pt-6 pb-10">
                <KioskButton tone="primary" size="xl" isFullWidth onPress={onContinue}>
                    Continue to pay · {total}
                </KioskButton>
                <KioskButton tone="quiet" size="lg" isFullWidth onPress={onSkip}>
                    No thanks, just check in
                </KioskButton>
            </div>
        </div>
    );
};
