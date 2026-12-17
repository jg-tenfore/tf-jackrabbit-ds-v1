"use client";

import { useEffect, useState } from "react";
import { WelcomeNav } from "@/components/kiosk/app-chrome/welcome-nav";
import { DEMO_VALUES, DemoField } from "@/components/kiosk/demo/demo-field";
import { CodeInput } from "@/components/kiosk/keyboard/code-input";
import { CONFIRMATION_MAX_DIGITS, ConfirmationField, EntryScreen, EntryTextField } from "@/components/kiosk/screens/entry-screen";
import {
    ATTRACT_OPTIONS_WITH_ACTIVITIES_AND_RANGE,
    GET_STARTED_OPTIONS_WITH_ACTIVITIES_AND_RANGE,
    GetStartedScreen,
} from "@/components/kiosk/screens/get-started-screen";
import { HomeScreen } from "@/components/kiosk/screens/home-screen";
import { HowToLogInScreen } from "@/components/kiosk/screens/how-to-log-in-screen";
import { ScanPromptScreen } from "@/components/kiosk/screens/scan-prompt-screen";
import { WalletInterstitialScreen } from "@/components/kiosk/screens/wallet-interstitial-screen";
import { WindowScreen } from "@/components/kiosk/screens/window-screen";
import { MANUAL_ENTRY_CODES } from "@/data/members";
import { reservationsFor } from "@/data/reservations";
import { STORE_HOME_SECTIONS } from "@/data/store-home";
import { KioskScreen } from "@/kiosk/kiosk-frame";
import {
    emailedAddress,
    finishAccountIntent,
    isCreatingAccount,
    newAccountFor,
    rememberEmail,
    startCreatingAccount,
    startLoggingIn,
    takeCheckInAfter,
} from "@/prototype/account-intent";
import { useDemoScenario } from "@/prototype/demo-scenarios";
import { useShowLogInTrouble } from "@/prototype/log-in-trouble";
import { useNavigation } from "@/prototype/navigation";
import { usePrototype } from "@/prototype/prototype-state";
import { PrototypeGlobalNav, startBookingDraft, useBookingActivity } from "@/prototype/screens/booking-screens";
import { useSignedInLanding } from "@/prototype/screens/check-in-screens";
import { BrowseNav, setOrderFlow } from "@/prototype/screens/order-screens";
import { takeLoginReturn, useOpenLogIn, useStartOver } from "@/prototype/session-lifecycle";
import { useKioskSession } from "@/providers/kiosk-session";

/**
 * The session envelope — every screen a flow passes through before and after it
 * is a booking or an order.
 *
 * These are the screens the flow stories restate in every file: the attract
 * loop, the hub, the log-in decision, the two entry screens, the explainer and
 * the signed-in landing. They are shared here for the same reason they are
 * shared there — a kiosk session has one way in and one way out, and three
 * copies of it would drift on the third.
 *
 * Routing decisions live in this file rather than in the shell, because the
 * choice a screen offers and the screen it leads to are one design decision.
 * The shell only maps a `ScreenId` to a component.
 */

const COURSE_NAME = "Sagamore Golf Club";

const DEMO_INPUT = {
    email: DEMO_VALUES.email,
    code: "482913",
    name: DEMO_VALUES.name,
};

/**
 * A completed wallet scan moves the session on.
 *
 * `KioskSessionProvider` runs the scan on real timers and reports it as status,
 * not as a callback — several screens carry a scan target and none of them know
 * where the flow goes next. So the screens that offer one watch for success and
 * decide that themselves.
 */
const useScanAdvance = () => {
    const { scanStatus } = useKioskSession();
    const { go, screen } = useNavigation();
    // A member with a reservation today lands on it; anyone else on the shop.
    const target = useSignedInLanding();

    useEffect(() => {
        if (scanStatus !== "success") return;
        // Logged in partway through an order: back to it, now signed in.
        const back = takeLoginReturn();
        if (back) return go(back);
        if (screen !== target) go(target);
    }, [scanStatus, screen, target, go]);
};

/**
 * Where each card on the hub leads.
 *
 * The two account cards ask the log-in question, shopping goes to the menu, and
 * the three bookable things all enter the same booking flow one draft apart —
 * which is the argument `activity-config.ts` makes, expressed as navigation.
 */
const useGetStartedRouter = () => {
    const { go } = useNavigation();
    const { setBooking } = usePrototype();
    const { setActivity, setTeeRate, setDurationHours } = useBookingActivity();
    const { active } = useDemoScenario();
    const { mode } = useKioskSession();

    return (id: string) => {
        // A first-timer gets the case for the wallet before the question, which
        // is the order the reference flows draw it in; someone checking in has
        // heard it and goes straight to the scan.
        // First time here goes straight to making an account (Dec 16): email, then
        // the code emailed to it. The wallet pitch used to come first.
        if (id === "first-time") {
            startCreatingAccount();
            return go("enter-email");
        }
        // Booked by phone, no wallet to scan: Check-in goes straight to the
        // confirmation number from the booking (Dec 16).
        // Signed in already (back on the menu after Start Over or a new account):
        // Check-in goes straight to their booking.
        if (id === "check-in") {
            if (mode === "authenticated") return go("welcome-back");
            return go(active?.noAccount ? "enter-confirmation" : "do-you-want-to-log-in");
        }
        // Shopping starts on Home (Dec 17), the same front page for a guest as for a member.
        if (id === "shop") return go("home");
        if (id === "range-balls") return go("range-balls");

        const kind = id === "simulator" ? "simulator" : id === "pickleball" ? "pickleball" : "tee-time";
        setActivity(kind);
        setTeeRate(null);
        setDurationHours(null);
        setBooking(startBookingDraft(kind));
        go("booking-when");
    };
};

/**
 * The attract loop.
 *
 * The card row is every option — range balls first, then the four and both
 * activities — so all of them are reachable from a standing start. The row
 * scrolls, which is what makes offering seven there honest; the range leads
 * because only the first two and a half cards show before a scroll.
 */
/**
 * The attract loop's background: three generated golf-course clips (golden-hour
 * flyover, scenic montage, overhead tee to green) crossfaded into one 27s loop
 * whose last second fades back into its first, so the loop never jumps.
 * The source clips sit beside it in screen-assets/welcome/video.
 */
const ATTRACT_VIDEO = { src: "screen-assets/welcome/video/golf-montage.mp4", poster: "screen-assets/welcome/video/golf-montage-poster.webp" };

export const AttractRoute = () => {
    const { go } = useNavigation();
    const { continueAsGuest } = useKioskSession();
    const selectStart = useGetStartedRouter();
    const openLogIn = useOpenLogIn();
    useScanAdvance();

    return (
        <KioskScreen
            scroll={false}
            footer={
                <WelcomeNav
                    onLogIn={openLogIn}
                    onStartOrder={() => {
                        continueAsGuest();
                        go("get-started");
                    }}
                    onJoinWaitlist={() => go("waitlist-group-size")}
                />
            }
        >
            <WindowScreen courseName={COURSE_NAME} options={ATTRACT_OPTIONS_WITH_ACTIVITIES_AND_RANGE} video={ATTRACT_VIDEO} onSelect={selectStart} />
        </KioskScreen>
    );
};

/**
 * The hub.
 *
 * No rail: Go Back is the only control, because there is nowhere to return to
 * but the attract screen and nothing yet to abandon.
 */
export const GetStartedRoute = () => {
    const { goBack, canGoBack, reset } = useNavigation();
    const { mode } = useKioskSession();
    const selectStart = useGetStartedRouter();
    // Signed in, there is no account to make: drop the "First time here" card (Dec 17).
    const options =
        mode === "authenticated"
            ? GET_STARTED_OPTIONS_WITH_ACTIVITIES_AND_RANGE.filter((option) => option.id !== "first-time")
            : GET_STARTED_OPTIONS_WITH_ACTIVITIES_AND_RANGE;

    return (
        <KioskScreen scroll={false}>
            <GetStartedScreen courseName={COURSE_NAME} options={options} onSelect={selectStart} onBack={() => (canGoBack ? goBack() : reset())} />
        </KioskScreen>
    );
};

/**
 * "Do you want to log in?"
 *
 * No chrome at all — the screen is the way out, and the rail's drawer would
 * offer a third route to log in beside the scan target and Enter Code.
 * Declining is a first-class answer: it continues as a guest rather than
 * dead-ending, which is why it is not styled as the lesser choice.
 */
export const DoYouWantToLogInRoute = () => {
    const { go } = useNavigation();
    const { continueAsGuest } = useKioskSession();
    const endSession = useStartOver();
    useScanAdvance();

    return (
        <KioskScreen scroll={false}>
            <ScanPromptScreen
                courseName={COURSE_NAME}
                // Email first, then the code — the order the new-user flow
                // draws it in. Scanning stays the one-tap path for a member who
                // has the wallet; typing is for the one who does not.
                onEnterCode={() => {
                    startLoggingIn();
                    go("enter-email");
                }}
                onDecline={() => {
                    continueAsGuest();
                    // Declined partway through an order: back to it as a guest.
                    go(takeLoginReturn() ?? "home");
                }}
                onHowToLogIn={() => go("how-to-log-in")}
                onStartOver={endSession}
            />
        </KioskScreen>
    );
};

/**
 * The case for connecting a wallet.
 *
 * Paired with `WelcomeNav` rather than the rail: this is still part of the entry
 * decision, so it keeps the three-way choice instead of the in-session actions.
 */
export const WalletInterstitialRoute = () => {
    const { go } = useNavigation();
    const openLogIn = useOpenLogIn();
    useScanAdvance();

    return (
        <KioskScreen
            scroll={false}
            footer={
                // Moving on from the pitch lands on the log-in question rather
                // than skipping it — the interstitial argues for the wallet, and
                // the question is where that argument is answered.
                <WelcomeNav onLogIn={openLogIn} onStartOrder={() => go("do-you-want-to-log-in")} onJoinWaitlist={() => go("waitlist-group-size")} />
            }
        >
            <WalletInterstitialScreen />
        </KioskScreen>
    );
};

/**
 * The three-step explainer.
 *
 * It keeps the rail — a member reading these instructions is being told to scan
 * their wallet, and the drawer is the target. `shadow-none` because the artwork
 * runs to the rail's edge and the upward shadow would fall across it.
 */
export const HowToLogInRoute = () => {
    const { go } = useNavigation();
    const { active } = useDemoScenario();
    useScanAdvance();

    return (
        <KioskScreen scroll={false} footer={<PrototypeGlobalNav className="shadow-none" />}>
            {/* Ok, I got it goes on to Log in with email (Dec 16): someone who needed
                these instructions usually can't scan, so the email step is next.
                Someone booked by phone has no account to log in to, so they go to the
                confirmation number from their booking instead (Dec 16). */}
            <HowToLogInScreen
                onDismiss={() => {
                    startLoggingIn();
                    go(active?.noAccount ? "enter-confirmation" : "enter-email");
                }}
            />
        </KioskScreen>
    );
};

const DEMO_CONFIRMATION = "538117902";

/** The demo fill when someone with no account at all makes one. */
const NEW_ACCOUNT_EMAIL = "jordan@example.com";

/**
 * Confirmation number: finding a booking made by phone (Dec 16).
 *
 * Email's wide field with the code screen's number pad, in one step. Someone with
 * no account has no email or 6-digit code on file, but the booking confirmation
 * has a number (Confirmation #538117902), and that is all the kiosk needs to find
 * the tee time. The field takes up to 10 digits, not 6.
 *
 * Like the code screen, any number continues in the demo. With a scenario picked,
 * it finds that person's booking: with an account it signs in to Welcome back; with
 * none it shows the booking with Create account or Guest Check In. With nobody to
 * find, it goes to How to log in.
 */
export const EnterConfirmationRoute = () => {
    const { go, goBack, canGoBack } = useNavigation();
    const { submitManualCode, signInAs } = useKioskSession();
    const { active } = useDemoScenario();
    const showHowToLogIn = useShowLogInTrouble();
    const [value, setValue] = useState("");

    const find = () => {
        if (active) {
            if (!active.member) return showHowToLogIn();
            // The booking is found but there is no account to sign in to: offer one,
            // or check in as a guest (Dec 16).
            if (active.noAccount) return go("booking-found");
            signInAs(active.member);
            return go(takeLoginReturn() ?? (reservationsFor(active.member.id).length > 0 ? "welcome-back" : "home"));
        }
        submitManualCode(DEMO_INPUT.code);
        go(takeLoginReturn() ?? "welcome-back");
    };

    return (
        <KioskScreen scroll={false} footer={<PrototypeGlobalNav />}>
            <EntryScreen
                title="Enter your confirmation #"
                subtitle="It's in the email or text you got when you booked."
                field={
                    <DemoField label="Fill demo confirmation number" onFill={() => setValue(DEMO_CONFIRMATION)}>
                        <ConfirmationField value={value} />
                    </DemoField>
                }
                value={value}
                onChange={setValue}
                layout="numeric"
                maxLength={CONFIRMATION_MAX_DIGITS}
                isContinueDisabled={value.length === 0}
                onContinue={find}
                onBack={() => (canGoBack ? goBack() : go("how-to-log-in"))}
            />
        </KioskScreen>
    );
};

/**
 * Six-digit member code — the manual fallback for a wallet that will not scan.
 *
 * Any code signs in, even a short one. The two fixture codes (482913, 771204) pick their member;
 * anything else signs in as the demo member, who has a tee time today. It used to
 * reject unknown codes, and in the Dec 10 review the person demoing it typed
 * 000000 and 111111 and got stuck on a screen that only said "invalid". A demo
 * that stops at the code a stakeholder types is a demo that stops. The rail is the
 * normal bar (Dec 16): no green scan band; its Log In tab asks the question.
 */
export const EnterCodeRoute = () => {
    const { go, goBack, canGoBack } = useNavigation();
    const { submitManualCode, signInAs } = useKioskSession();
    const { addCheckIn } = usePrototype();
    const { active } = useDemoScenario();
    const showHowToLogIn = useShowLogInTrouble();
    const [value, setValue] = useState("");
    // Someone with no account who came in by Log in (Dec 17): the email they typed
    // has no account, so the emailed code makes one for them rather than sending
    // them to How to log in.
    const creating = isCreatingAccount(active) || Boolean(active && !active.member);
    const email = emailedAddress() ?? active?.member?.email ?? NEW_ACCOUNT_EMAIL;

    // Logged in partway through an order goes back to it; otherwise the usual landing.
    const land = (memberId: string | undefined) => go(takeLoginReturn() ?? (reservationsFor(memberId).length > 0 ? "welcome-back" : "home"));

    const signIn = () => {
        // Making an account: the emailed code confirms it, and they are signed in to
        // it. Then the Get Started menu (Dec 17), without "First time here", so they
        // pick what they came for. Someone booked by phone keeps their booking, and
        // Check-in on the menu takes them to it.
        if (creating) {
            const account = active?.member ?? newAccountFor(email);
            // Made from "We found your booking": check in to it straight away (Dec 17).
            const thenCheckIn = takeCheckInAfter();
            finishAccountIntent();
            signInAs(account);
            if (thenCheckIn) {
                addCheckIn(thenCheckIn);
                return go("check-in-extras");
            }
            return go(takeLoginReturn() ?? "get-started");
        }
        // Demo: with someone picked in the scenario list, the code is theirs. It finds
        // whoever the kiosk could find for them (an account, or a booking made by phone),
        // and nobody for a first-timer or a pass from another course.
        if (active) {
            if (active.member) {
                signInAs(active.member);
                return land(active.member.id);
            }
            // Nobody to find: the trouble card says so and offers help (Dec 16).
            showHowToLogIn();
            return;
        }
        const knownMemberId = MANUAL_ENTRY_CODES[value];
        submitManualCode(knownMemberId ? value : DEMO_INPUT.code);
        land(knownMemberId ?? MANUAL_ENTRY_CODES[DEMO_INPUT.code]);
    };

    return (
        <KioskScreen scroll={false} footer={<PrototypeGlobalNav />}>
            <EntryScreen
                title="Enter your code"
                subtitle={
                    // Making an account (Dec 16): there is no app yet, so the code went
                    // to the email they just typed.
                    creating
                        ? `We sent a 6-digit code to ${email}. Enter it to finish creating your account.`
                        : "Enter your 6-digit code using the TenFore Golf app and earn points for your next tee time."
                }
                field={
                    <DemoField label="Fill demo member code" onFill={() => setValue(DEMO_INPUT.code)}>
                        <CodeInput value={value} length={6} isMasked />
                    </DemoField>
                }
                value={value}
                onChange={setValue}
                layout="numeric"
                maxLength={6}
                // Any code continues, however many digits: this is a demo, not a login.
                isContinueDisabled={value.length === 0}
                onContinue={signIn}
                onBack={() => (canGoBack ? goBack() : go("enter-email"))}
            />
        </KioskScreen>
    );
};

/**
 * Email entry — the first half of logging in without the app, or of making an
 * account (Dec 16: First time here, or Create account on a found booking). Making
 * one, it says so and promises the emailed code the next screen asks for.
 *
 * The keyboard swaps to the layout carrying `@`, `.` and `.com`. Any address is
 * accepted, because there is no account fixture to check one against and a demo
 * that rejects the address a stakeholder types is a demo that stops there. The
 * code screen after it is where the real check happens.
 */
export const EnterEmailRoute = () => {
    const { go, goBack, canGoBack } = useNavigation();
    const { active } = useDemoScenario();
    const [value, setValue] = useState("");
    const creating = isCreatingAccount(active);
    // The demo fill types the picked person's address, so the screen matches who is there.
    // No account yet (making one, or a first-timer trying to log in): a generic address.
    const demoEmail = active?.member?.email ?? (creating || (active && !active.member) ? NEW_ACCOUNT_EMAIL : DEMO_INPUT.email);

    return (
        <KioskScreen scroll={false} footer={<PrototypeGlobalNav />}>
            <EntryScreen
                title={creating ? "Create an account" : "Enter your email"}
                subtitle={creating ? "Enter your email and we'll send you a 6-digit code to confirm it." : "Enter your email address to get started."}
                field={
                    <DemoField label="Fill demo email" onFill={() => setValue(demoEmail)}>
                        <EntryTextField value={value} placeholder="you@example.com" />
                    </DemoField>
                }
                value={value}
                onChange={setValue}
                layout="email"
                onContinue={() => {
                    rememberEmail(value);
                    go("enter-code");
                }}
                onBack={() => (canGoBack ? goBack() : go(creating ? "attract" : "do-you-want-to-log-in"))}
            />
        </KioskScreen>
    );
};

/**
 * The shop's front page. Where an authenticated session lands, and where a guest
 * goes after choosing not to log in.
 *
 * Under the promo and the shortcuts, thirty items in seven sections, each laid
 * out differently (Dec 17, `STORE_HOME_SECTIONS`). An item opens its detail
 * screen: the detail reads the item from the order flow's state, so it is set
 * here first, with Home as where "added to bag" returns. Pro Shop picks open
 * the Pro Shop, and a shortcut or "See all" opens that menu category.
 */
export const HomeRoute = () => {
    const { go } = useNavigation();

    return (
        // The shop's own bar: the bag shows from the start, at 0 and $0.00, as on
        // the menu (Dec 16), so the order is visible before anything is in it.
        <KioskScreen scroll={false} footer={<BrowseNav />}>
            <HomeScreen
                sections={STORE_HOME_SECTIONS}
                onSelectCategory={(categoryId) => {
                    // Home in the rail is this screen: nothing to open.
                    if (categoryId === "home") return;
                    setOrderFlow({ categoryId });
                    go("menu");
                }}
                onSelectItem={(item, section) => {
                    if (section?.source === "pro-shop") return go("pro-shop");
                    setOrderFlow({ item, categoryId: item.category, returnTo: "home" });
                    go("item-detail");
                }}
                onSeeAll={(section) => {
                    if (!section.seeAll) return;
                    if ("screen" in section.seeAll) return go(section.seeAll.screen);
                    setOrderFlow({ categoryId: section.seeAll.categoryId });
                    go("menu");
                }}
            />
        </KioskScreen>
    );
};

/**
 * Whose reservation or order this is.
 *
 * The same `EntryScreen` template with a different field — and deliberately no
 * rail and no scan band. By this point the user has chosen to continue as a
 * guest, and re-offering the scan reopens a settled decision; the keyboard also
 * wants the room.
 */
export const EnterNameRoute = () => {
    const { go, goBack, canGoBack } = useNavigation();
    const { booking, lines } = usePrototype();
    const [value, setValue] = useState("");

    const isBooking = Boolean(booking) || lines.some((line) => line.kind === "booking");

    return (
        <KioskScreen scroll={false}>
            <EntryScreen
                title="Enter your name"
                subtitle={isBooking ? "Enter your full name for your reservation." : "Enter your full name for your food order."}
                field={
                    <DemoField label="Fill demo name" onFill={() => setValue(DEMO_INPUT.name)}>
                        <EntryTextField value={value} placeholder="Enter your Full Name" />
                    </DemoField>
                }
                value={value}
                onChange={setValue}
                onContinue={() => go("checkout-method")}
                onBack={() => (canGoBack ? goBack() : go("order-review"))}
            />
        </KioskScreen>
    );
};
