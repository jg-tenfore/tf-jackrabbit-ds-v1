import { useEffect } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { GlobalNav } from "@/components/kiosk/app-chrome/global-nav";
import { OrderSummaryNav } from "@/components/kiosk/app-chrome/order-summary-nav";
import { WelcomeNav } from "@/components/kiosk/app-chrome/welcome-nav";
import { CheckoutMethodFullScreen } from "@/components/kiosk/modals/full-screen-variants";
import { FollowInstructionsScreen } from "@/components/kiosk/order/follow-instructions-screen";
import { HowToLogInScreen } from "@/components/kiosk/screens/how-to-log-in-screen";
import { ScanPromptScreen } from "@/components/kiosk/screens/scan-prompt-screen";
import { WalletInterstitialScreen } from "@/components/kiosk/screens/wallet-interstitial-screen";
import { MEMBERS } from "@/data/members";
import { KioskScreen } from "@/kiosk/kiosk-frame";
import { withKioskSession } from "@/kiosk/story-helpers";
import { KioskSessionProvider, useKioskSession } from "@/providers/kiosk-session";
import { Compare } from "../dec-10-weston-feedback/compare";

/**
 * Dec 16: Log In always asks first, Pay Right Here is one button, and the terminal
 * screen holds still with the Log In tab or the signed-in card. Summary: Reviews ›
 * Dec 16 – Log in and pay › Summary.
 */
const MEMBER = MEMBERS[0];
// A sandwich and a drink, the same totals the order flows use.
const SUBTOTAL = 1499;
const TAX = 124;

const meta: Meta = {
    title: "Reviews/Dec 16 – Log in and pay/Changes",
    decorators: [withKioskSession()],
    parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj;

/** Puts the session into the failed-read state, the way the old Log In left a guest. */
const FailedRead = () => {
    const { simulateScan } = useKioskSession();
    useEffect(() => simulateScan("not-found"), [simulateScan]);
    return null;
};

const TerminalScreen = ({ withNewRail }: { withNewRail: boolean }) => (
    <KioskScreen
        scroll={false}
        footer={
            withNewRail ? (
                <OrderSummaryNav
                    subtotalCents={SUBTOTAL}
                    taxCents={TAX}
                    onCompleteOrder={() => {}}
                    onOrderMore={() => {}}
                    onStartOver={() => {}}
                    showWalletDrawer
                    onLogIn={() => {}}
                />
            ) : (
                <OrderSummaryNav subtotalCents={SUBTOTAL} taxCents={TAX} onCompleteOrder={() => {}} onStartOver={() => {}} />
            )
        }
    >
        <FollowInstructionsScreen />
    </KioskScreen>
);

export const LogInAsksFirst: Story = {
    name: "1 · Log In always asks first",
    render: () => (
        <Compare
            feedbackFrom="Asked"
            title="Every Log In tap opens “Do you want to log in?”"
            feedback="I'm getting stuck on the wallet page. Anytime someone taps Log In, take them to this screen, because if they can't get the QR code up they need to remember the PIN code on their wallet pass. It has to be the same everywhere."
            caption={
                <>
                    Log In used to start a scan right where it was tapped. A guest with no pass got a red <strong>Try again</strong> and nothing else to press.
                    Now the big Log In panel (attract and the wallet page), the Log In tab on the bottom bar, and the one at checkout all open the question
                    screen first. From there: scan, <strong>Enter Code</strong>, <strong>No Thanks</strong> to carry on as a guest, or help. Someone who logs in
                    or says no partway through an order goes back to that order.
                </>
            }
            before={
                // Its own session, so the failed read stays on this phone.
                <KioskSessionProvider>
                    <KioskScreen scroll={false} footer={<WelcomeNav onStartOrder={() => {}} onJoinWaitlist={() => {}} />}>
                        <FailedRead />
                        <WalletInterstitialScreen />
                    </KioskScreen>
                </KioskSessionProvider>
            }
            beforeLabel="Before · stuck on Try again"
            after={
                <KioskScreen scroll={false}>
                    <ScanPromptScreen
                        courseName="Sagamore Golf Club"
                        onEnterCode={() => {}}
                        onDecline={() => {}}
                        onHowToLogIn={() => {}}
                        onStartOver={() => {}}
                    />
                </KioskScreen>
            }
            afterLabel="After · the question, every time"
        />
    ),
};

export const PayRightHereIsOneButton: Story = {
    name: "2 · Pay Right Here is one button",
    render: () => (
        <Compare
            feedbackFrom="Asked"
            title="Tapping anywhere on Pay Right Here goes to the terminal"
            feedback="If I click on this card I need to see the terminal screen, because the terminal outside the kiosk is where you tap to pay or insert a card."
            caption={
                <>
                    Only the Card and Mobile Pay rows used to respond, so a tap on the heading, the footnote or the space between them did nothing. Both happen
                    on the same terminal, so the whole card is now one button that hands off to it. The words and layout don't change.
                </>
            }
            after={
                <KioskScreen scroll={false}>
                    <CheckoutMethodFullScreen
                        isOpen
                        onOpenChange={() => {}}
                        onPayHere={() => {}}
                        onPayAtCounter={() => {}}
                        onBack={() => {}}
                        onStartOver={() => {}}
                    />
                </KioskScreen>
            }
            afterLabel="After · the whole card is the target"
        />
    ),
};

export const TerminalScreenGuest: Story = {
    name: "3 · Terminal screen, guest",
    render: () => (
        <Compare
            feedbackFrom="Asked"
            title="The terminal screen stays up, with Log In for a guest"
            feedback="Add the Log In button state for a guest user on this screen as well."
            caption={
                <>
                    The screen used to move on by itself after 2.6 seconds, before there was time to look at it. It now waits for{" "}
                    <strong>Complete Order</strong>, which stands in for the terminal approving the payment. The bottom bar matches the order review:{" "}
                    <strong>Order More</strong>, Complete Order, Start Over, and the <strong>Scan or tap to Log In</strong> tab. Logging in here goes through
                    the question screen and comes back to this screen, signed in.
                </>
            }
            before={<TerminalScreen withNewRail={false} />}
            beforeLabel="Before · left after 2.6s"
            after={<TerminalScreen withNewRail />}
            afterLabel="After · guest"
        />
    ),
};

export const TerminalScreenSignedIn: Story = {
    name: "4 · Terminal screen, signed in",
    decorators: [withKioskSession({ member: MEMBER })],
    render: () => (
        <Compare
            feedbackFrom="Asked"
            title="Signed in, the same corner shows who is logged in"
            feedback="If the person is already logged in, make sure that's there."
            caption={
                <>
                    For a member the Log In tab is replaced by the signed-in card with their first name and <strong>Log out</strong>, in the same corner. It
                    follows the session, so no screen can show a signed-in member a Log In prompt.
                </>
            }
            after={<TerminalScreen withNewRail />}
            afterLabel="After · signed in"
        />
    ),
};

export const FailedLogInGoesToHowToLogIn: Story = {
    name: "5 · A failed log-in goes to How to log in",
    render: () => (
        <Compare
            feedbackFrom="Asked"
            title="No error card, no scan band: a failed scan or code opens How to log in"
            feedback="For all the flows, get rid of these (the error card and the green Scan your code band). Link to the original How to log in screen."
            caption={
                <>
                    The red band and red <strong>Not recognized</strong> tab went first, then the error card that replaced them. Now any failed scan, on any
                    screen, and any code that finds nobody open the original <strong>How to log in</strong> screen, whose Ok, I got it leads on to Log in with
                    email. The green <strong>Scan your code</strong> band is gone from Enter Code and Enter Email too; they use the normal bar, whose Log In tab
                    asks “Do you want to log in?”.
                </>
            }
            before={
                <KioskSessionProvider>
                    <KioskScreen scroll={false} footer={<GlobalNav isPromptExpanded />}>
                        <FailedRead />
                        <div className="h-full" />
                    </KioskScreen>
                </KioskSessionProvider>
            }
            beforeLabel="Before · red band and red tab"
            after={
                <KioskScreen scroll={false} footer={<GlobalNav />}>
                    <HowToLogInScreen onDismiss={() => {}} />
                </KioskScreen>
            }
            afterLabel="After · How to log in"
        />
    ),
};

export const CodeFindsThePickedPerson: Story = {
    name: "6 · Each scenario keeps its own details",
    render: () => (
        <Compare
            feedbackFrom="Asked"
            title="Booked by phone shows the 10:40 booking, not the default 10:30"
            feedback="It says they have a 10:40 tee time but I'm seeing 10:30. Make sure we're honoring the content for each case on each screen."
            caption={
                <>
                    Typing a code always signed in as the demo member, whose tee time is 10:30, whoever was picked in the scenario list. Now a code finds the
                    picked person. The phone booking has no pass, so a scan fails, but Enter Code or email finds Robin's <strong>10:40 for 2, $142.00</strong>.
                    A first-timer's code finds nobody and goes to How to log in. All 16 scenarios were walked through Welcome back, reservations, check-in, the
                    terminal and the done screen; names, times, players and amounts match on every one.
                </>
            }
            after={
                <KioskScreen scroll={false} footer={<GlobalNav />}>
                    <HowToLogInScreen onDismiss={() => {}} />
                </KioskScreen>
            }
            afterLabel="A first-timer's code"
        />
    ),
};
