import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { GlobalNav } from "@/components/kiosk/app-chrome/global-nav";
import { WelcomeNav } from "@/components/kiosk/app-chrome/welcome-nav";
import { CodeInput } from "@/components/kiosk/keyboard/code-input";
import { CONFIRMATION_MAX_DIGITS, ConfirmationField, EntryScreen, EntryTextField } from "@/components/kiosk/screens/entry-screen";
import { HomeScreen } from "@/components/kiosk/screens/home-screen";
import { HowToLogInScreen } from "@/components/kiosk/screens/how-to-log-in-screen";
import { ScanPromptScreen } from "@/components/kiosk/screens/scan-prompt-screen";
import { WalletInterstitialScreen } from "@/components/kiosk/screens/wallet-interstitial-screen";
import { WelcomeBackScreen } from "@/components/kiosk/screens/welcome-back-screen";
import { WindowScreen } from "@/components/kiosk/screens/window-screen";
import { personaById } from "@/data/demo-personas";
import { MANUAL_ENTRY_CODES, MEMBERS } from "@/data/members";
import { MENU_ITEMS } from "@/data/menu-catalog";
import { KioskScreen } from "@/kiosk/kiosk-frame";
import { withKioskFrame, withKioskSession } from "@/kiosk/story-helpers";

const meta = {
    title: "Prototypes/Kiosk/Auth w Existing User",
    parameters: {
        layout: "fullscreen",
        docs: {
            description: {
                component: `**\`references/flows/1-1-User Account Authentication with Existing User\`** — a member who has an account but is not scanning it.

**Enter your code** and **Enter your email** are one layout with different fields, so they share a single \`EntryScreen\` template: brand mark, title, subtitle, field, keyboard, Go Back / Continue.

The field is a **slot**, not a \`type\` prop. The three fields have genuinely different shapes — six segmented cells, a wide pill, a free-text line — and expressing them through one union would push the differences *into* the template instead of removing them.

The code and email screens use the normal bottom bar (Dec 16). The green "Scan your code" band is gone from every flow: its Log In tab opens "Do you want to log in?", and a failed scan or an unknown code goes to **How to log in**.

Name entry has no bar at all: by then the guest has chosen to continue without logging in, and re-offering the scan reopens a settled decision.

Fields are display-only, like everywhere else in this kiosk — characters arrive from the on-screen keyboard, so a focused \`<input>\` would fight it for focus and risk the OS keyboard covering the UI.

The flow runs top to bottom: the attract screen, the case for connecting a wallet, the decision point, the explainer, the code entry and its states, and the signed-in landing screen the member arrives on.`,
            },
        },
    },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Where the flow starts — the member walks up to the attract loop.
 *
 * `WelcomeNav`, not the rail: at this point logging in, ordering as a guest and
 * joining the waitlist are three equal ways forward, and the rail's job (get me
 * out of the task I am in) has nothing to act on yet.
 */
export const Attract: Story = {
    decorators: [withKioskSession(), withKioskFrame()],
    render: () => (
        <KioskScreen scroll={false} footer={<WelcomeNav onStartOrder={() => {}} onJoinWaitlist={() => {}} />}>
            <WindowScreen courseName="Sagamore Golf Club" onSelect={() => {}} />
        </KioskScreen>
    ),
};

/** The case for connecting a wallet, before anything is asked of the member. */
export const LogInBelowForEverything: Story = {
    decorators: [withKioskSession(), withKioskFrame()],
    render: () => (
        <KioskScreen scroll={false} footer={<WelcomeNav onStartOrder={() => {}} onJoinWaitlist={() => {}} />}>
            <WalletInterstitialScreen />
        </KioskScreen>
    ),
};

/**
 * The decision point. Tapping the render triggers the simulated scan.
 *
 * No chrome: the screen *is* the way out, and the rail's drawer would offer a
 * third route to log in beside the scan target and Enter Code.
 */
export const DoYouWantToLogIn: Story = {
    decorators: [withKioskSession(), withKioskFrame()],
    render: () => (
        <KioskScreen scroll={false}>
            <ScanPromptScreen onEnterCode={() => {}} onDecline={() => {}} onHowToLogIn={() => {}} onStartOver={() => {}} />
        </KioskScreen>
    ),
};

/** The three-step explainer, with the rail's drawer — the target — still there. */
export const HowToLogIn: Story = {
    decorators: [withKioskSession(), withKioskFrame()],
    render: () => (
        <KioskScreen scroll={false} footer={<GlobalNav className="shadow-none" onHowToLogIn={() => {}} />}>
            <HowToLogInScreen onDismiss={() => {}} />
        </KioskScreen>
    ),
};

/** Six-digit member code. Try **482913**: it resolves to a real fixture. Any other code opens How to log in (Dec 16). */
export const EnterYourCode: Story = {
    decorators: [withKioskSession(), withKioskFrame()],
    render: function Code() {
        const [value, setValue] = useState("");
        const [isHelpShown, setIsHelpShown] = useState(false);
        if (isHelpShown) {
            return (
                <KioskScreen scroll={false} footer={<GlobalNav onHowToLogIn={() => {}} />}>
                    <HowToLogInScreen onDismiss={() => setIsHelpShown(false)} />
                </KioskScreen>
            );
        }
        return (
            <KioskScreen scroll={false} footer={<GlobalNav onHowToLogIn={() => {}} />}>
                <EntryScreen
                    title="Enter your code"
                    subtitle="Enter your 6-digit code using the TenFore Golf app and earn points for your next tee time."
                    field={<CodeInput value={value} length={6} isMasked />}
                    value={value}
                    onChange={setValue}
                    maxLength={6}
                    isContinueDisabled={value.length < 6}
                    onContinue={() => setIsHelpShown(!MANUAL_ENTRY_CODES[value])}
                    onBack={() => {}}
                />
            </KioskScreen>
        );
    },
};

/**
 * One character in.
 *
 * The filled cell and the caret are the same brand ring, so the eye follows one
 * moving marker across the row rather than tracking two competing highlights.
 * Continue stays disabled — a partial code cannot be checked.
 */
export const CodeFirstDigit: Story = {
    decorators: [withKioskSession(), withKioskFrame()],
    render: () => (
        <KioskScreen scroll={false} footer={<GlobalNav onHowToLogIn={() => {}} />}>
            <EntryScreen
                title="Enter your code"
                subtitle="Enter your 6-digit code using the TenFore Golf app and earn points for your next tee time."
                field={<CodeInput value="4" length={6} isMasked />}
                value="4"
                onChange={() => {}}
                maxLength={6}
                isContinueDisabled
                onContinue={() => {}}
                onBack={() => {}}
            />
        </KioskScreen>
    ),
};

/** All six in. Continue turns solid — the only state change in the footer. */
export const CodeComplete: Story = {
    decorators: [withKioskSession(), withKioskFrame()],
    render: () => (
        <KioskScreen scroll={false} footer={<GlobalNav onHowToLogIn={() => {}} />}>
            <EntryScreen
                title="Enter your code"
                subtitle="Enter your 6-digit code using the TenFore Golf app and earn points for your next tee time."
                field={<CodeInput value="482913" length={6} isMasked />}
                value="482913"
                onChange={() => {}}
                maxLength={6}
                isContinueDisabled={false}
                onContinue={() => {}}
                onBack={() => {}}
            />
        </KioskScreen>
    ),
};

/** Email entry. The keyboard swaps to the layout carrying `@`, `.` and `.com`. */
export const EnterYourEmail: Story = {
    decorators: [withKioskSession(), withKioskFrame()],
    render: function Email() {
        const [value, setValue] = useState("");
        return (
            <KioskScreen scroll={false} footer={<GlobalNav onHowToLogIn={() => {}} />}>
                <EntryScreen
                    title="Enter your email"
                    subtitle="Enter your email address to get started."
                    field={<EntryTextField value={value} placeholder="you@example.com" />}
                    value={value}
                    onChange={setValue}
                    layout="email"
                    onContinue={() => {}}
                    onBack={() => {}}
                />
            </KioskScreen>
        );
    },
};

/**
 * Booked by phone, no account (Dec 16).
 *
 * How to log in → Ok leads here for someone with a booking but nothing to log in
 * with. The confirmation number from the booking (Confirmation #538117902) goes in
 * on the number pad: the email screen's wide field, because the six code cells
 * can't hold nine or ten digits. Any number continues in the demo.
 */
export const EnterYourConfirmationNumber: Story = {
    name: "Enter your confirmation #",
    decorators: [withKioskSession(), withKioskFrame()],
    render: function Confirmation() {
        const [value, setValue] = useState("53811");
        return (
            <KioskScreen scroll={false} footer={<GlobalNav onHowToLogIn={() => {}} />}>
                <EntryScreen
                    title="Enter your confirmation #"
                    subtitle="It's in the email or text you got when you booked."
                    field={<ConfirmationField value={value} />}
                    value={value}
                    onChange={setValue}
                    layout="numeric"
                    maxLength={CONFIRMATION_MAX_DIGITS}
                    onContinue={() => {}}
                    onBack={() => {}}
                />
            </KioskScreen>
        );
    },
};

/**
 * The confirmation number found the booking, but there is no account (Dec 16).
 *
 * The welcome-back layout, not signed in: Guest Check In stacked over Create account.
 * Guest Check In goes on to check in as a guest; Create account takes the email
 * and the code, then lands on Welcome back signed in.
 */
export const BookingFoundNoAccount: Story = {
    name: "Booking found, no account",
    decorators: [withKioskSession(), withKioskFrame()],
    render: () => (
        <KioskScreen scroll={false} footer={<GlobalNav onHowToLogIn={() => {}} />}>
            <WelcomeBackScreen
                firstName="Robin"
                reservations={personaById("booked-no-account")?.reservations ?? []}
                onCreateAccount={() => {}}
                onCheckIn={() => {}}
            />
        </KioskScreen>
    ),
};

/** A code that finds nobody: no error state, the original How to log in screen instead (Dec 16). */
export const InvalidCode: Story = {
    name: "Unknown code → How to log in",
    decorators: [withKioskSession(), withKioskFrame()],
    render: () => (
        <KioskScreen scroll={false} footer={<GlobalNav onHowToLogIn={() => {}} />}>
            <HowToLogInScreen onDismiss={() => {}} />
        </KioskScreen>
    ),
};

/** Three merchandised items under the shortcuts, standing in for "New Hats". */
const FEATURED = MENU_ITEMS.filter((item) => ["cheeseburger", "chicken-sandwich", "soft-pretzel"].includes(item.id));

/**
 * Where the flow lands: recognised, greeted, and put in front of the shop.
 *
 * The session carries a member, so the rail swaps its wallet drawer for the
 * identity card with Log out — there is no action left to advertise once
 * someone is signed in, so it stops pulling the eye.
 *
 * `hasOrder` is set with a zero count on purpose: the reference draws the bag
 * at $0.00. An order that has been started and is still empty is a state the
 * member needs to see, and count alone cannot tell it apart from no order.
 */
export const SignedInHome: Story = {
    decorators: [withKioskSession({ member: MEMBERS[0] }), withKioskFrame()],
    render: () => (
        <KioskScreen scroll={false} footer={<GlobalNav hasOrder cartCount={0} cartTotal={0} onViewOrder={() => {}} onStartOver={() => {}} />}>
            <HomeScreen featuredTitle="New This Week" featuredItems={FEATURED} onSelectCategory={() => {}} onSelectItem={() => {}} />
        </KioskScreen>
    ),
};
