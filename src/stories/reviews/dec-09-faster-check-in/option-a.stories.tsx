import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { withKioskFrame, withKioskSession } from "@/kiosk/story-helpers";
import { REVIEW_MEMBER } from "@/reviews/faster-check-in/data";
import { CodeExpiredScreen } from "@/reviews/faster-check-in/kiosk-screens";
import { CraneHomeTeeTimeToday, CraneKioskSignIn } from "@/reviews/faster-check-in/ios-screens";
import { RealDevice } from "@/reviews/faster-check-in/real-device";
import { CheckedIn, ChooseHowToPay, Full, PayAtCheckIn, Phones, WelcomeBack, WelcomeWith } from "./shared";

/**
 * **Option A — Scan your Crane code, anytime.** No new hardware: the kiosk's scanner reads
 * the code Crane already makes (`crane://kiosk-sign-in`, 16 characters, new every 30s).
 *
 * - The scanner listens on every screen, so there is no "Do you want to log in?" step.
 * - A scan lands on **today's tee time with one Check in button**, not the shop.
 * - On the phone, the code moves from Profile › Sign in to Kiosk to the top of Crane Home on a
 *   course day, and fills the existing "Wallet Pass · Quick check-in at kiosk" card.
 *
 * Today: welcome → Check-in to course → Do you want to log in? → scan → shop (no check-in
 * confirmation). Option A: scan → Check in → done.
 */
/** Kiosk stories: framed at 750×1298, with or without a signed-in member. */
const member = [withKioskSession({ member: REVIEW_MEMBER }), withKioskFrame()];
const guest = [withKioskSession(), withKioskFrame()];

const meta: Meta = {
    title: "Reviews/Dec 9 – Faster check-in/Option A – Scan your Crane code",
    parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj;

/** The bottom bar says what really happens: scan your Crane code, from any screen. */
export const WelcomeScreen: Story = {
    name: "1 · Welcome screen",
    decorators: guest,
    render: () => <WelcomeWith variant="scan" />,
};

/** One scan: greeted by name, today's tee time, one button. */
export const WelcomeBackStory: Story = { decorators: member, name: "2 · Welcome back", render: () => <WelcomeBack method="crane-code" /> };

/** Check-in takes what's due through the kiosk's one checkout, the same modal every order and booking uses. */
export const CheckoutStory: Story = {
    decorators: member,
    name: "3 · Where to pay",
    render: () => <ChooseHowToPay method="crane-code" />,
};

/** The kiosk's own terminal hand-off, as in every order flow: the totals rail stays put. */
export const PayStory: Story = { decorators: member, name: "4 · Pay on the terminal", render: () => <PayAtCheckIn /> };

/** The confirmation today's flow never shows. */
export const CheckedInStory: Story = { decorators: member, name: "5 · Checked in", render: () => <CheckedIn /> };

/** Edge: the 30-second code rotated before it reached the scanner. The kiosk keeps scanning. */
export const CodeExpired: Story = {
    decorators: member,
    name: "Edge · Code expired",
    render: () => (
        <Full>
            <CodeExpiredScreen />
        </Full>
    ),
};

/** Edge: signed in, nothing booked today — book or shop instead. */
export const NoTeeTime: Story = { decorators: member, name: "Edge · No tee time today", render: () => <WelcomeBack method="crane-code" hasBooking={false} /> };

/** Crane's side: the code moves up to Home on a course day; the code screen itself is unchanged. */
export const OnThePhone: Story = {
    name: "On the phone (Crane)",
    parameters: { layout: "centered" },
    render: () => (
        <Phones>
            <RealDevice
                still="reviews/faster-check-in/option-a-1-home.jpg"
                caption="1 · New: with a tee time today, Crane Home leads with the kiosk code (no location needed). One tap after unlocking."
            >
                <CraneHomeTeeTimeToday />
            </RealDevice>
            <RealDevice
                still="reviews/faster-check-in/option-a-2-kiosk-code.jpg"
                caption="2 · Unchanged: Crane's Kiosk Sign-In code, new every 30 seconds. The kiosk reads it as it is today."
            >
                <CraneKioskSignIn />
            </RealDevice>
        </Phones>
    ),
};
