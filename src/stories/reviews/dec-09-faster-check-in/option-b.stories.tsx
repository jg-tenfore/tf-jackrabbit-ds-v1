import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { withKioskFrame, withKioskSession } from "@/kiosk/story-helpers";
import { REVIEW_MEMBER } from "@/reviews/faster-check-in/data";
import { NewCardScreen, ReadingScreen } from "@/reviews/faster-check-in/kiosk-screens";
import { CraneProfileAddPass, LockScreenCheckedIn, LockScreenPassRaised } from "@/reviews/faster-check-in/ios-screens";
import { RealDevice } from "@/reviews/faster-check-in/real-device";
import { CheckedIn, ChooseHowToPay, Full, PayAtCheckIn, Phones, WelcomeWith } from "./shared";

/**
 * **Option B — Tap your phone or member card.** The RFID idea from the Dec 8 call. A
 * contactless reader in the kiosk (NFC for phones, RFID for member cards and bag tags):
 *
 * - A tap signs in **and** checks in when there's one tee time today — no buttons at all.
 * - A card the kiosk hasn't seen gets linked once (Crane code or email), then taps forever.
 * - On the phone, the existing "Wallet Pass" card in Crane Profile adds a real pass that
 *   comes up on the lock screen near the kiosk.
 *
 * Needs hardware in every kiosk and approval to issue tappable wallet passes. Best as a pilot
 * at one course once there's usage data.
 */
/** Kiosk stories: framed at 750×1298, with or without a signed-in member. */
const member = [withKioskSession({ member: REVIEW_MEMBER }), withKioskFrame()];
const guest = [withKioskSession(), withKioskFrame()];

const meta: Meta = {
    title: "Reviews/Dec 9 – Faster check-in/Option B – Tap phone or card",
    parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj;

/** The drawer finally means what it says: tap here, phone or card. */
export const WelcomeScreen: Story = {
    name: "1 · Welcome screen",
    decorators: guest,
    render: () => <WelcomeWith variant="tap" />,
};

/** The half-second read, shown so nobody pulls away too early. */
export const Reading: Story = {
    decorators: member,
    name: "2 · Reading",
    render: () => (
        <Full>
            <ReadingScreen />
        </Full>
    ),
};

/** Check-in takes what's due through the kiosk's one checkout, the same modal every order and booking uses. */
export const CheckoutStory: Story = {
    decorators: member,
    name: "3 · Where to pay",
    render: () => <ChooseHowToPay method="tap" />,
};

/** The kiosk's own terminal hand-off, as in every order flow: the totals rail stays put. */
export const PayStory: Story = { decorators: member, name: "4 · Pay on the terminal", render: () => <PayAtCheckIn /> };

/** One tee time today, so the tap checks in too. Nothing to press. */
export const CheckedInStory: Story = { decorators: member, name: "5 · Checked in with a tap", render: () => <CheckedIn auto /> };

/** Decided Dec 9: with one tee time and nothing owed, the tap alone checks the golfer in. */
export const NothingDue: Story = {
    decorators: member,
    name: "Edge · Nothing due, tap checks in",
    render: () => <CheckedIn auto nothingDue />,
};

/** Edge: a card or tag the kiosk hasn't seen — link it once. */
export const NewCard: Story = {
    decorators: guest,
    name: "Edge · Card not linked yet",
    render: () => (
        <Full>
            <NewCardScreen />
        </Full>
    ),
};

/**
 * Crane's side, in a real iPhone 18 Pro (ls.graphics) with the live screens on its glass, so the
 * Higgsfield-made icons keep their animations. Built on Crane's iOS rules (402×874 canvas, SF Pro,
 * Dynamic Type, Liquid Glass), checked with the TF Crane session. "Still image" opens the rendered
 * JPEG for sharing.
 */
export const OnThePhone: Story = {
    name: "On the phone (Crane)",
    parameters: { layout: "centered" },
    render: () => (
        <Phones>
            <RealDevice
                still="reviews/faster-check-in/option-b-1-add-pass.jpg"
                caption="1 · Once: Crane's existing Wallet Pass card now really adds the member pass."
            >
                <CraneProfileAddPass />
            </RealDevice>
            <RealDevice
                still="reviews/faster-check-in/option-b-2-pass-raised.jpg"
                caption="2 · At the kiosk: the pass comes up on the lock screen. Hold it to the reader. (New pattern; Crane has no lock screen yet.)"
            >
                <LockScreenPassRaised />
            </RealDevice>
            <RealDevice
                still="reviews/faster-check-in/option-b-3-checked-in.jpg"
                caption="3 · Done: the pass checks off and Crane confirms the check-in."
            >
                <LockScreenCheckedIn />
            </RealDevice>
        </Phones>
    ),
};
