"use client";

import { type ComponentType, useLayoutEffect, useState, useSyncExternalStore } from "react";
import { MEMBERS } from "@/data/members";
import { KioskSessionProvider } from "@/providers/kiosk-session";
import { deepLinkState } from "./deep-link-state";
import { DemoScenarioViewport, foundByCode, personaFromUrl, signsIn } from "./demo-scenarios";
import { LogInTroubleProvider } from "./log-in-trouble";
import { LogOutConfirmProvider } from "./log-out-confirm";
import { NavigationProvider, type ScreenId, useNavigation } from "./navigation";
import { PrototypeProvider } from "./prototype-state";
import { PrototypeUrlSync } from "./prototype-url-sync";
import { readScreenLink } from "./screen-links";
import {
    BookingActivityProvider,
    BookingDurationRoute,
    BookingResourceRoute,
    BookingReviewRoute,
    BookingWhenRoute,
    useBookingActivity,
} from "./screens/booking-screens";
import { BookingFoundRoute, CheckInExtrasRoute, ReservationsRoute, WelcomeBackRoute } from "./screens/check-in-screens";
import {
    AddedToBagRoute,
    CheckoutMethodRoute,
    CustomizeRoute,
    FollowInstructionsRoute,
    ItemDetailRoute,
    MenuRoute,
    OrderReviewRoute,
    OrderSuccessfulRoute,
    ProShopRoute,
    TakeoutChoiceRoute,
    setOrderFlow,
    useOrderFlow,
} from "./screens/order-screens";
import { BallCodeRoute, RangeBallsRoute } from "./screens/range-screens";
import {
    AttractRoute,
    DoYouWantToLogInRoute,
    EnterCodeRoute,
    EnterConfirmationRoute,
    EnterEmailRoute,
    EnterNameRoute,
    GetStartedRoute,
    HomeRoute,
    HowToLogInRoute,
    WalletInterstitialRoute,
} from "./screens/session-screens";
import { StandbyBoardRoute, WaitlistAddedRoute, WaitlistGroupSizeRoute, WaitlistNameRoute } from "./screens/waitlist-screens";

/**
 * The prototype's whole router: one screen id to one component.
 *
 * A `Record<ScreenId, ...>` rather than a switch or a lookup with a fallback,
 * because the record is exhaustive by type — adding a `ScreenId` without
 * building its screen fails the typecheck instead of shipping a blank panel
 * someone discovers in a demo. That is the only reason this file knows about
 * every screen.
 */
const SCREENS: Record<ScreenId, ComponentType> = {
    // Session envelope
    attract: AttractRoute,
    "get-started": GetStartedRoute,
    "do-you-want-to-log-in": DoYouWantToLogInRoute,
    "wallet-interstitial": WalletInterstitialRoute,
    "how-to-log-in": HowToLogInRoute,
    "enter-code": EnterCodeRoute,
    "enter-email": EnterEmailRoute,
    "enter-confirmation": EnterConfirmationRoute,
    "booking-found": BookingFoundRoute,
    home: HomeRoute,
    "welcome-back": WelcomeBackRoute,
    reservations: ReservationsRoute,
    "check-in-extras": CheckInExtrasRoute,
    // Food
    menu: MenuRoute,
    "item-detail": ItemDetailRoute,
    customize: CustomizeRoute,
    "added-to-bag": AddedToBagRoute,
    // Pro shop
    "pro-shop": ProShopRoute,
    // Booking
    "booking-when": BookingWhenRoute,
    "booking-duration": BookingDurationRoute,
    "booking-resource": BookingResourceRoute,
    "booking-review": BookingReviewRoute,
    // Checkout
    "order-review": OrderReviewRoute,
    "takeout-choice": TakeoutChoiceRoute,
    "enter-name": EnterNameRoute,
    "checkout-method": CheckoutMethodRoute,
    "follow-instructions": FollowInstructionsRoute,
    "order-successful": OrderSuccessfulRoute,
    // Range balls
    "range-balls": RangeBallsRoute,
    "ball-code": BallCodeRoute,
    // Waitlist
    "waitlist-group-size": WaitlistGroupSizeRoute,
    "waitlist-name": WaitlistNameRoute,
    "waitlist-added": WaitlistAddedRoute,
    "standby-board": StandbyBoardRoute,
};

/** Screens that only make sense signed in: a direct link to one starts as the demo member. */
const SIGNED_IN_SCREENS: ScreenId[] = ["home", "welcome-back", "reservations", "check-in-extras"];

/** Screens before anyone is identified: a `?who=` link to one keeps the person picked but not yet signed in. */
const SIGNED_OUT_SCREENS: ScreenId[] = [
    "attract",
    "get-started",
    "do-you-want-to-log-in",
    "wallet-interstitial",
    "how-to-log-in",
    "enter-code",
    "enter-email",
    "enter-confirmation",
    "booking-found",
];

const CurrentScreen = () => {
    const { screen } = useNavigation();
    const { item, categoryId, favoriteStyle } = useOrderFlow();
    const { activity } = useBookingActivity();
    const Screen = SCREENS[screen];
    // Keyed so a screen's local state (a keypad's digits, a scroll position)
    // dies with the screen. Without it React reuses the tree between two routes
    // that happen to render the same shape and the second one inherits the
    // first one's half-typed input.
    return <Screen key={`${screen}:${item?.id ?? ""}:${categoryId}:${activity}:${favoriteStyle}`} />;
};

/**
 * The standalone prototype.
 *
 * Provider order is a dependency order, outermost first: session identity is
 * read by the cart's screens, the cart is read by navigation targets, and the
 * booking draft is scoped inside all three because it is the only state that
 * belongs to one flow rather than the session.
 *
 * `KioskFrame` comes last (inside `PrototypeViewport`, which the demo scenario list wraps) because it is also the
 * React Aria portal container — every dialog these screens open renders into
 * it, so it has to sit under the providers those dialogs read.
 */
const PrototypeSession = () => {
    const [entry] = useState(() => {
        const url = new URL(window.location.href);
        const asked = readScreenLink(url);
        // `?who=` names who is at the kiosk (Demo scenarios). With no `?screen=` the
        // link opens where that person lands after the scan; a signed-in screen for
        // someone whose pass cannot sign in falls back to attract, where they really are.
        const persona = personaFromUrl(url);
        const canSignIn = persona ? signsIn(persona) : false;
        // A link to a signed-in screen for someone a typed code finds (booked by phone,
        // no pass) opens as if they typed it: their name, their booking.
        const canBeFound = persona ? foundByCode(persona) : false;
        let screen = asked.screen;
        if (persona && !url.searchParams.has("screen")) screen = canSignIn ? persona.lands : "attract";
        // Home is the exception: a guest reaches it too (No Thanks), so it opens as a guest.
        if (persona && !canBeFound && SIGNED_IN_SCREENS.includes(screen) && screen !== "home") screen = "attract";
        const link = { ...asked, screen };
        const seed = deepLinkState(link, persona?.reservations[0]);
        const member = persona
            ? canBeFound && !SIGNED_OUT_SCREENS.includes(screen)
                ? persona.member
                : null
            : SIGNED_IN_SCREENS.includes(screen)
              ? MEMBERS[0]
              : null;
        return { link, seed, member, personaId: persona?.id ?? null, directEntry: url.searchParams.has("screen") || persona !== null };
    });

    useLayoutEffect(() => {
        setOrderFlow({ item: entry.seed.item, categoryId: entry.seed.categoryId, returnTo: "menu", favoriteStyle: entry.link.favoriteStyle ?? "icon" });
    }, [entry]);

    return (
        <KioskSessionProvider initialMember={entry.member}>
            <PrototypeProvider initialLines={entry.seed.lines} initialBooking={entry.seed.booking}>
                <NavigationProvider initial={entry.link.screen} directEntry={entry.directEntry}>
                    <BookingActivityProvider initialChoice={entry.seed.choice}>
                        <PrototypeUrlSync />
                        <DemoScenarioViewport initialId={entry.personaId}>
                            {/* Inside the kiosk frame, so the log-in trouble card portals into the panel. */}
                            <LogInTroubleProvider>
                                {/* Log out mid-order asks first (Dec 17). */}
                                <LogOutConfirmProvider>
                                    <CurrentScreen />
                                </LogOutConfirmProvider>
                            </LogInTroubleProvider>
                        </DemoScenarioViewport>
                    </BookingActivityProvider>
                </NavigationProvider>
            </PrototypeProvider>
        </KioskSessionProvider>
    );
};

const subscribeHydration = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

/** Defer browser URL reads until hydration, including in the static export. */
export const PrototypeApp = () => {
    const hydrated = useSyncExternalStore(subscribeHydration, clientSnapshot, serverSnapshot);
    return hydrated ? <PrototypeSession /> : null;
};
