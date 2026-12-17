"use client";

import { ArrowRight, Calendar, Car01, CheckCircle, ChevronRight, Flag01, HelpCircle, Users01 } from "@untitledui/icons";
import { BrandMark } from "@/components/kiosk/brand-mark";
import { KioskKey } from "@/components/kiosk/keyboard/kiosk-key";
import { KioskButton } from "@/components/kiosk/kiosk-button";
import { KioskDialog } from "@/components/kiosk/modals/kiosk-dialog";
import { ProductImage } from "@/components/kiosk/product-image/product-image";
import { reservationImage } from "@/data/booking-images";
import { type Reservation, formatMoney, playersLabel } from "@/data/reservations";
import { useCourseBrand } from "@/providers/course-brand";
import { assetUrl } from "@/utils/asset-url";
import { cx } from "@/utils/cx";

/**
 * Where a member lands after signing in on the day of a round.
 *
 * From the Dec 10 review with Weston: signing in used to land on the hub's cards (or the
 * shop), and someone who came to check in had to work out which card that was. Now the
 * reservation is the screen — "Welcome back, Justin. You have a 10:30 AM tee time for 4
 * players today." — with one Check in under it. Booking another round and ordering food
 * stay one tap away, below, as the lesser choices they are.
 *
 * More than one reservation today: the next one leads and "See all reservations" lists
 * the rest. None today: the screen says so and offers booking first.
 *
 * Already checked in (Dec 16), on the phone or earlier at the kiosk: a green
 * banner says so with the time, Check in is shown but switched off, and Get help
 * sits beside it for someone who needs to change something.
 */
export interface WelcomeBackScreenProps {
    firstName: string;
    /** Today's reservations, soonest first. The first one is the one checked in. */
    reservations: Reservation[];
    /** How they signed in, said back to them ("Signed in with your Crane code"). */
    signedInLabel?: string;
    onCheckIn?: (reservation: Reservation) => void;
    /** Beside the switched-off Check in, once the reservation is checked in. */
    onGetHelp?: (reservation: Reservation) => void;
    onSeeAll?: () => void;
    onBookTeeTime?: () => void;
    onOrderFood?: () => void;
    onShop?: () => void;
    /**
     * Booking found, but no account (Dec 16): the one Check in becomes Guest Check In
     * stacked over Create account, and the heading says the booking was found instead of
     * welcoming someone back to an account they don't have.
     */
    onCreateAccount?: () => void;
    className?: string;
}

const NextUp = ({ reservation, count, onSeeAll }: { reservation: Reservation; count: number; onSeeAll?: () => void }) => (
    <div className="w-full rounded-3xl bg-secondary text-center ring-1 ring-border-secondary ring-inset">
        <div className="px-9 pt-8 pb-7">
            <p className="flex items-center justify-center gap-2 text-[18px] font-semibold text-brand-secondary">
                <Flag01 className="size-5" aria-hidden="true" />
                Your {reservation.kind.toLowerCase()} today
            </p>
            <p className="mt-3 text-[68px] leading-none font-bold text-primary tabular-nums">{reservation.time}</p>
            <p className="mt-2 text-[22px] text-secondary">
                {reservation.course}
                {reservation.holes ? ` · ${reservation.holes} holes` : ""}
            </p>
            <div className="mt-5 flex justify-center gap-6 text-[19px] text-tertiary">
                <span className="flex items-center gap-2">
                    <Users01 className="size-5 text-fg-quaternary" aria-hidden="true" />
                    {playersLabel(reservation.players)}
                </span>
                {reservation.transport && (
                    <span className="flex items-center gap-2">
                        <Car01 className="size-5 text-fg-quaternary" aria-hidden="true" />
                        {reservation.transport}
                    </span>
                )}
            </div>
            {reservation.due && (
                <div className="mt-6 flex items-baseline justify-center gap-4 border-t border-secondary pt-5">
                    <span className="text-[20px] text-secondary">Due at check-in · {reservation.due.label}</span>
                    <span className="text-[28px] font-bold text-primary tabular-nums">{formatMoney(reservation.due.amount)}</span>
                </div>
            )}
        </div>
        {count > 1 && (
            <button
                type="button"
                onClick={onSeeAll}
                className="flex h-16 w-full items-center justify-between rounded-b-3xl border-t border-secondary px-9 text-[20px] font-semibold text-brand-secondary transition duration-100 ease-linear active:bg-tertiary"
            >
                <span className="flex items-center gap-2">
                    <Calendar className="size-5" aria-hidden="true" />
                    See all reservations ({count})
                </span>
                <ChevronRight className="size-6" aria-hidden="true" />
            </button>
        )}
    </div>
);

/** Already checked in: said once, with the time, above the reservation. */
const CheckedInBanner = ({ time }: { time: string }) => (
    <div
        role="status"
        className="mt-6 flex w-full items-center gap-4 rounded-2xl bg-success-primary px-6 py-4 text-left ring-1 ring-fg-success-secondary/40 ring-inset"
    >
        <CheckCircle className="size-9 shrink-0 text-fg-success-primary" aria-hidden="true" />
        <span className="flex flex-col">
            <span className="text-[24px] font-bold text-success-primary">You're checked in</span>
            <span className="text-[19px] text-secondary">Checked in at {time}. Nothing more to do here; head to the first tee.</span>
        </span>
    </div>
);

/** A lesser choice: photo, label, arrow. Same photos as the hub, so they read as the same things. */
const MoreTile = ({ eyebrow, title, image, optionId, onPress }: { eyebrow: string; title: string; image: string; optionId: string; onPress?: () => void }) => {
    const courseImage = useCourseBrand()?.optionImages[optionId];
    return (
        <button
            type="button"
            onClick={onPress}
            className="flex h-[112px] min-w-0 flex-1 items-center gap-4 rounded-2xl bg-primary p-3 pr-4 text-left ring-1 ring-border-secondary transition duration-100 ease-linear ring-inset active:bg-secondary"
        >
            <img
                src={assetUrl(courseImage ?? `screen-assets/get-started/${image}`)}
                alt=""
                aria-hidden="true"
                className="size-[88px] shrink-0 rounded-xl object-cover"
            />
            <span className="flex min-w-0 flex-1 flex-col gap-1 leading-none">
                <span className="text-[15px] text-tertiary">{eyebrow}</span>
                <span className="text-[19px] leading-tight font-semibold text-primary">{title}</span>
            </span>
            <ArrowRight className="size-6 shrink-0 text-fg-secondary" aria-hidden="true" />
        </button>
    );
};

export const WelcomeBackScreen = ({
    firstName,
    reservations,
    signedInLabel,
    onCheckIn,
    onGetHelp,
    onSeeAll,
    onBookTeeTime,
    onOrderFood,
    onShop,
    onCreateAccount,
    className,
}: WelcomeBackScreenProps) => {
    const next = reservations[0];
    const checkedInAt = next?.checkedInAt;
    const isGuest = Boolean(onCreateAccount);

    return (
        <div className={cx("flex h-full w-full flex-col items-center px-14 pt-12 text-center", className)}>
            <BrandMark />
            <h1 className="mt-6 text-[52px] leading-tight font-bold text-primary">{isGuest ? "We found your booking" : `Welcome back, ${firstName}`}</h1>
            {next ? (
                <p className="mt-2 max-w-[600px] text-[26px] leading-snug text-secondary">
                    You have a <strong className="font-semibold text-primary">{next.time}</strong> {next.kind.toLowerCase()} for{" "}
                    <strong className="font-semibold text-primary">{playersLabel(next.players)}</strong> today.
                </p>
            ) : (
                <p className="mt-2 text-[26px] text-secondary">Good to see you again.</p>
            )}
            {signedInLabel && (
                <p className="mt-2 flex items-center gap-2 text-[18px] text-tertiary">
                    <CheckCircle className="size-5 text-fg-success-secondary" aria-hidden="true" />
                    {signedInLabel}
                </p>
            )}

            {checkedInAt && <CheckedInBanner time={checkedInAt} />}

            <div className={cx("w-full", checkedInAt ? "mt-4" : "mt-8")}>
                {next ? (
                    <NextUp reservation={next} count={reservations.length} onSeeAll={onSeeAll} />
                ) : (
                    <div className="w-full rounded-3xl bg-secondary px-8 py-10 ring-1 ring-border-secondary ring-inset">
                        <p className="text-[34px] font-bold text-primary">Nothing booked today</p>
                        <p className="mt-2 text-[22px] text-tertiary">Book a tee time now, or grab something from the shop.</p>
                    </div>
                )}
            </div>

            <div className="mt-6 w-full">
                {next && checkedInAt ? (
                    <div className="flex w-full gap-3">
                        <KioskButton tone="primary" size="xl" isDisabled className="flex-1 gap-2">
                            <CheckCircle className="size-7" aria-hidden="true" />
                            Checked in
                        </KioskButton>
                        <KioskButton tone="quiet" size="xl" onPress={() => onGetHelp?.(next)} className="w-[220px] gap-2 text-secondary">
                            <HelpCircle className="size-7" aria-hidden="true" />
                            Get help
                        </KioskButton>
                    </div>
                ) : next && isGuest ? (
                    <>
                        {/* Stacked, full width (Dec 16): Guest Check In sits where Check in sits
                            for someone with an account, and Create account goes under it. */}
                        <div className="flex w-full flex-col gap-3">
                            <KioskButton tone="primary" size="xl" isFullWidth onPress={() => onCheckIn?.(next)}>
                                {next.due ? `Guest Check In · ${formatMoney(next.due.amount)}` : "Guest Check In"}
                            </KioskButton>
                            <KioskButton tone="quiet" size="xl" isFullWidth onPress={onCreateAccount} className="text-secondary">
                                Create account
                            </KioskButton>
                        </div>
                        <p className="mt-3 text-[18px] text-tertiary">An account checks you in with one tap next time, and earns points.</p>
                    </>
                ) : next ? (
                    <KioskButton tone="primary" size="xl" isFullWidth onPress={() => onCheckIn?.(next)}>
                        {next.due ? `Check in · ${formatMoney(next.due.amount)}` : "Check in"}
                    </KioskButton>
                ) : (
                    <KioskButton tone="primary" size="xl" isFullWidth onPress={onBookTeeTime}>
                        Book a tee time
                    </KioskButton>
                )}
            </div>

            {/* With a reservation the extras sit at the bottom, under the one big action; with none
                they follow straight on, so the screen doesn't open a gap in the middle. */}
            {/* No extras when the booking was found without an account (Dec 16): the
                choice there is only how to check in. */}
            {!isGuest && (
                <div className={cx("w-full pb-10", next ? "mt-auto" : "mt-10")}>
                    <p className="mb-3 text-left text-[17px] font-semibold tracking-wide text-tertiary uppercase">Something else?</p>
                    <div className="flex gap-3">
                        {next && <MoreTile optionId="tee-time" eyebrow="Book a tee time" title="Another round" image="tee-time.png" onPress={onBookTeeTime} />}
                        <MoreTile optionId="shop" eyebrow="Bar & grill" title="Order food" image="shop.png" onPress={onOrderFood ?? onShop} />
                    </div>
                </div>
            )}
        </div>
    );
};

/**
 * "See all reservations": every booking today, each with its own Check in. Reached from
 * the welcome-back card when there is more than one; Go Back returns to it.
 */
export const ReservationsScreen = ({
    reservations,
    onCheckIn,
    onBack,
    className,
}: {
    reservations: Reservation[];
    onCheckIn?: (reservation: Reservation) => void;
    onBack?: () => void;
    className?: string;
}) => (
    <div className={cx("flex h-full w-full flex-col items-center px-14 pt-12 text-center", className)}>
        <BrandMark />
        <h1 className="mt-6 text-[48px] leading-tight font-bold text-primary">Today's reservations</h1>
        <p className="mt-1 text-[22px] text-tertiary">Check in to the one you're here for.</p>
        <ul className="mt-8 flex w-full flex-col gap-4">
            {reservations.map((r) => (
                <li key={r.id} className="flex items-center gap-6 rounded-3xl bg-secondary px-8 py-7 text-left ring-1 ring-border-secondary ring-inset">
                    {/* Same shot the order line uses, so the booking reads as one thing from list to bag. */}
                    <ProductImage src={reservationImage(r.kind)} alt="" className="size-24 shrink-0 rounded-2xl bg-primary ring-1 ring-border-secondary" />
                    <span className="flex min-w-0 flex-1 flex-col">
                        <span className="text-[17px] font-semibold text-brand-secondary">{r.kind}</span>
                        <span className="text-[44px] leading-tight font-bold text-primary tabular-nums">{r.time}</span>
                        <span className="text-[19px] text-tertiary">
                            {r.course}
                            {r.holes ? ` · ${r.holes} holes` : ""} · {playersLabel(r.players)}
                            {r.due ? ` · ${formatMoney(r.due.amount)} due` : ""}
                        </span>
                    </span>
                    <KioskButton tone="primary" size="lg" className="w-[180px]" onPress={() => onCheckIn?.(r)}>
                        Check in
                    </KioskButton>
                </li>
            ))}
        </ul>
        <div className="mt-auto w-full pb-10">
            <KioskButton tone="quiet" size="lg" isFullWidth onPress={onBack}>
                Go Back
            </KioskButton>
        </div>
    </div>
);

/**
 * Get help, for someone already checked in (Dec 16). The kiosk can't change a
 * checked-in reservation, so it says who can: the pro shop.
 */
export const CheckedInHelpDialog = ({
    isOpen,
    onOpenChange,
    reservation,
}: {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    reservation?: Reservation;
}) => (
    <KioskDialog
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        isDismissable
        scrim
        icon={HelpIcon}
        title="Need a hand?"
        subtitle={
            reservation
                ? `You're checked in for ${reservation.time}. To change your group, your tee time or what you paid, ask at the pro shop counter.`
                : "Ask at the pro shop counter."
        }
        footerLayout="stacked"
        footer={
            <KioskKey size="xl" span={0} variant="primary" onPress={() => onOpenChange(false)} className="w-full">
                Got it
            </KioskKey>
        }
    />
);

const HelpIcon = ({ className }: { className?: string }) => <HelpCircle className={cx(className, "text-fg-brand-primary")} />;
