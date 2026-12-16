import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { GlobalNav } from "@/components/kiosk/app-chrome/global-nav";
import { OrderSummaryNav } from "@/components/kiosk/app-chrome/order-summary-nav";
import { SignedOutCard } from "@/components/kiosk/app-chrome/wallet-drawer";
import { CheckoutMethodFullScreen } from "@/components/kiosk/modals/full-screen-variants";
import { FollowInstructionsScreen } from "@/components/kiosk/order/follow-instructions-screen";
import { OrderSuccessfulScreen } from "@/components/kiosk/order/order-successful-screen";
import { CheckedInHelpDialog, ReservationsScreen, WelcomeBackScreen } from "@/components/kiosk/screens/welcome-back-screen";
import { MEMBERS } from "@/data/members";
import { TODAY_RESERVATIONS } from "@/data/reservations";
import { KioskScreen } from "@/kiosk/kiosk-frame";
import { withKioskFrame, withKioskSession } from "@/kiosk/story-helpers";

const MEMBER = MEMBERS[0];
const TEE_TIME = TODAY_RESERVATIONS[0];
const DUE_CENTS = Math.round((TEE_TIME.due?.amount ?? 0) * 100);

const meta = {
    title: "Prototypes/Kiosk/Check In",
    decorators: [withKioskSession({ member: MEMBER }), withKioskFrame()],
    parameters: {
        layout: "fullscreen",
        docs: {
            description: {
                component: `Checking in for today's reservation, from the Dec 10 review with Weston.

**Signing in on a course day lands on the reservation**, not the three boxes or the shop: "Welcome back, Justin. You have a 10:30 AM tee time for 4 players today." One button checks in. Booking another round or ordering food sits underneath, smaller.

**Check-in pays through the kiosk's one checkout**, the same "Where would you like to check out?" every order and booking uses, then the terminal, then a done screen that says you're checked in.

Prototype: sign in with any 6-digit code and you land here. Between Check in and paying there's an upsell step, still an exploration (Explorations › Check-in upsell).`,
            },
        },
    },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Signed in on a course day: the reservation first, everything else underneath. */
export const WelcomeBack: Story = {
    name: "1 · Welcome back",
    render: () => (
        <KioskScreen scroll={false} footer={<GlobalNav hasOrder={false} />}>
            <WelcomeBackScreen firstName={MEMBER.firstName} reservations={[TEE_TIME]} />
        </KioskScreen>
    ),
};

/** Two reservations today: the next one leads, the rest are one tap away. */
export const WelcomeBackTwoReservations: Story = {
    name: "1 · Welcome back, two reservations",
    render: () => (
        <KioskScreen scroll={false} footer={<GlobalNav hasOrder={false} />}>
            <WelcomeBackScreen firstName={MEMBER.firstName} reservations={TODAY_RESERVATIONS} />
        </KioskScreen>
    ),
};

/**
 * Already checked in (Dec 16), on the phone or earlier at the kiosk: a banner with the time,
 * Check in switched off, and Get help beside it. Get help says to ask at the pro shop.
 */
export const WelcomeBackAlreadyCheckedIn: Story = {
    name: "1 · Welcome back, already checked in",
    render: function AlreadyCheckedIn() {
        const reservation = { ...TEE_TIME, due: undefined, checkedInAt: "9:55 AM" };
        const [isHelpOpen, setIsHelpOpen] = useState(false);
        return (
            <KioskScreen scroll={false} footer={<GlobalNav hasOrder={false} />}>
                <CheckedInHelpDialog isOpen={isHelpOpen} onOpenChange={setIsHelpOpen} reservation={reservation} />
                <WelcomeBackScreen firstName={MEMBER.firstName} reservations={[reservation]} onGetHelp={() => setIsHelpOpen(true)} />
            </KioskScreen>
        );
    },
};

/** "See all reservations": every booking today, each with its own Check in. */
export const TodaysReservations: Story = {
    name: "2 · Today's reservations",
    render: () => (
        <KioskScreen scroll={false} footer={<GlobalNav hasOrder={false} />}>
            <ReservationsScreen reservations={TODAY_RESERVATIONS} />
        </KioskScreen>
    ),
};

/** Check in puts what's due in the cart and opens the kiosk's one checkout. */
export const WhereToPay: Story = {
    name: "3 · Where to pay",
    render: () => (
        <KioskScreen scroll={false} footer={<GlobalNav hasOrder cartCount={1} cartTotal={DUE_CENTS / 100} />}>
            <WelcomeBackScreen firstName={MEMBER.firstName} reservations={[TEE_TIME]} />
            <CheckoutMethodFullScreen isOpen onOpenChange={() => {}} onPayHere={() => {}} onPayAtCounter={() => {}} onBack={() => {}} onStartOver={() => {}} />
        </KioskScreen>
    ),
};

/** The terminal hand-off, with the cart fee in the totals rail. */
export const PayOnTheTerminal: Story = {
    name: "4 · Pay on the terminal",
    render: () => (
        <KioskScreen
            scroll={false}
            footer={
                <OrderSummaryNav
                    subtotalCents={DUE_CENTS}
                    taxCents={0}
                    onCompleteOrder={() => {}}
                    onOrderMore={() => {}}
                    onStartOver={() => {}}
                    showWalletDrawer
                />
            }
        >
            <FollowInstructionsScreen />
        </KioskScreen>
    ),
};

/** Done, and it says so: checked in, and when to be at the first tee. */
export const CheckedIn: Story = {
    name: "5 · You're checked in",
    render: () => (
        <KioskScreen
            scroll={false}
            footer={
                <div className="relative h-[110px] w-full bg-primary">
                    <div className="absolute right-16 bottom-0">
                        <SignedOutCard />
                    </div>
                </div>
            }
        >
            <OrderSuccessfulScreen
                heading="You're checked in. Enjoy the round!"
                subtitle="10:30 AM tee time: head to the first tee 10 minutes early."
                onDismiss={() => {}}
            />
        </KioskScreen>
    ),
};

/** Signed in with nothing booked today: book a time, or get on with the day. */
export const NothingBookedToday: Story = {
    name: "Edge · Nothing booked today",
    render: () => (
        <KioskScreen scroll={false} footer={<GlobalNav hasOrder={false} />}>
            <WelcomeBackScreen firstName={MEMBER.firstName} reservations={[]} />
        </KioskScreen>
    ),
};
