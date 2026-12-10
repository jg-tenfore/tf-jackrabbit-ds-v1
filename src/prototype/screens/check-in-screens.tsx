"use client";

import { CheckInExtrasScreen } from "@/components/kiosk/screens/check-in-extras-screen";
import { ReservationsScreen, WelcomeBackScreen } from "@/components/kiosk/screens/welcome-back-screen";
import { CHECK_IN_EXTRAS, CHECK_IN_WARM_UP } from "@/data/check-in-extras";
import type { MenuItem } from "@/data/menu-catalog";
import { type Reservation, reservationsFor } from "@/data/reservations";
import { KioskScreen } from "@/kiosk/kiosk-frame";
import { useNavigation } from "@/prototype/navigation";
import { usePrototype } from "@/prototype/prototype-state";
import { PrototypeGlobalNav, startBookingDraft, useBookingActivity } from "@/prototype/screens/booking-screens";
import { useKioskSession } from "@/providers/kiosk-session";

/**
 * Checking in to today's reservation (Dec 10 review with Weston).
 *
 * Signing in on the day of a round lands on the reservation, not the hub or the shop.
 * Check in puts what is owed in the cart and goes to the upsell beat; from there the
 * kiosk's one checkout takes over (Where would you like to check out? → the terminal →
 * done), so check-in pays exactly the way an order does.
 */

/** Where a sign-in lands: the reservation when there is one today, the shop when not. */
export const useSignedInLanding = () => {
    const { member } = useKioskSession();
    return reservationsFor(member?.id).length > 0 ? ("welcome-back" as const) : ("home" as const);
};

const useCheckIn = () => {
    const { go } = useNavigation();
    const { addCheckIn } = usePrototype();
    return (reservation: Reservation) => {
        addCheckIn(reservation);
        go("check-in-extras");
    };
};

const useBookAnotherRound = () => {
    const { go } = useNavigation();
    const { setBooking } = usePrototype();
    const { setActivity, setTeeRate, setDurationHours } = useBookingActivity();
    return () => {
        setActivity("tee-time");
        setTeeRate(null);
        setDurationHours(null);
        setBooking(startBookingDraft("tee-time"));
        go("booking-when");
    };
};

export const WelcomeBackRoute = () => {
    const { go } = useNavigation();
    const { member } = useKioskSession();
    const checkIn = useCheckIn();
    const bookAnother = useBookAnotherRound();

    return (
        <KioskScreen scroll={false} footer={<PrototypeGlobalNav />}>
            <WelcomeBackScreen
                firstName={member?.firstName ?? "there"}
                reservations={reservationsFor(member?.id)}
                onCheckIn={checkIn}
                onSeeAll={() => go("reservations")}
                onBookTeeTime={bookAnother}
                onOrderFood={() => go("menu")}
            />
        </KioskScreen>
    );
};

export const ReservationsRoute = () => {
    const { goBack, canGoBack, go } = useNavigation();
    const { member } = useKioskSession();
    const checkIn = useCheckIn();

    return (
        <KioskScreen scroll={false} footer={<PrototypeGlobalNav />}>
            <ReservationsScreen reservations={reservationsFor(member?.id)} onCheckIn={checkIn} onBack={() => (canGoBack ? goBack() : go("welcome-back"))} />
        </KioskScreen>
    );
};

const EXTRAS = CHECK_IN_EXTRAS;
const WARM_UP = CHECK_IN_WARM_UP;

/**
 * EXPLORATION, wired in so it can be felt: the upsell between Check in and paying.
 * Toggling adds or removes the line; both buttons go on to the one checkout.
 */
export const CheckInExtrasRoute = () => {
    const { go } = useNavigation();
    const { lines, addMenuItem, addRangeBuckets, removeLine, totalCents } = usePrototype();

    const lineFor = (item: MenuItem) => lines.find((l) => (item.id === WARM_UP.id ? l.rangeBucketId === WARM_UP.id : l.kind === "menu" && l.name === item.name));
    const addedIds = [...EXTRAS, WARM_UP].filter((item) => lineFor(item)).map((item) => item.id);

    const toggle = (item: MenuItem) => {
        const line = lineFor(item);
        if (line) return removeLine(line.lineId);
        if (item.id === WARM_UP.id) return addRangeBuckets(WARM_UP, 1);
        addMenuItem(item);
    };

    const skip = () => {
        for (const item of [...EXTRAS, WARM_UP]) {
            const line = lineFor(item);
            if (line) removeLine(line.lineId);
        }
        go("checkout-method");
    };

    return (
        <KioskScreen scroll={false}>
            <CheckInExtrasScreen
                items={EXTRAS}
                bucket={WARM_UP}
                addedIds={addedIds}
                onToggle={toggle}
                total={`$${(totalCents / 100).toFixed(2)}`}
                onContinue={() => go("checkout-method")}
                onSkip={skip}
                onMembership={() => go("menu")}
            />
        </KioskScreen>
    );
};
