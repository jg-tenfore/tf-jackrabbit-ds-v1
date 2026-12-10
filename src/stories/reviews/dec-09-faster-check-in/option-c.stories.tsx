import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { formatPhoneInput, isValidPhone } from "@/components/kiosk/range/contact";
import { EntryScreen, EntryTextField } from "@/components/kiosk/screens/entry-screen";
import { withKioskFrame, withKioskSession } from "@/kiosk/story-helpers";
import { REVIEW_MEMBER } from "@/reviews/faster-check-in/data";
import { PhoneSignInScreen, WaitingApprovalScreen } from "@/reviews/faster-check-in/kiosk-screens";
import { CraneApproveSheet } from "@/reviews/faster-check-in/ios-screens";
import { RealDevice } from "@/reviews/faster-check-in/real-device";
import { PayAtCheckIn, CheckedIn, ChooseHowToPay, Full, Phones, WelcomeBack } from "./shared";

/**
 * **Option C — Approve on your phone.** The code runs the other way: the kiosk shows a QR and a
 * six-character code; the golfer scans it with the phone's camera or Crane (or types it), and
 * taps Approve with Face ID. Nothing to open first.
 *
 * - Works for members who don't have Crane open — or don't know where the kiosk code lives.
 * - "No app? Text me a code" covers guests and anyone without Crane.
 * - The six-character code is a **new** choice; Crane's 16-character code isn't meant to be typed.
 *
 * Needs a small Crane change (an approve sheet) and a kiosk-to-phone handshake on the server.
 */
/** Kiosk stories: framed at 750×1298, with or without a signed-in member. */
const member = [withKioskSession({ member: REVIEW_MEMBER }), withKioskFrame()];
const guest = [withKioskSession(), withKioskFrame()];

const meta: Meta = {
    title: "Reviews/Dec 9 – Faster check-in/Option C – Approve on your phone",
    parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj;

/** The kiosk shows the code; the phone does the rest. */
export const SignInWithPhone: Story = {
    decorators: guest,
    name: "1 · Sign in with your phone",
    render: () => (
        <Full>
            <PhoneSignInScreen />
        </Full>
    ),
};

/** Scanned — waiting for Approve on the phone. */
export const WaitingForApproval: Story = {
    decorators: guest,
    name: "2 · Check your phone",
    render: () => (
        <Full>
            <WaitingApprovalScreen firstName={REVIEW_MEMBER.firstName} lastName={REVIEW_MEMBER.lastName} />
        </Full>
    ),
};

/**
 * Approved: what's due comes first. Flipped with Welcome back on Dec 10 (Weston): the phone has
 * already said who you are, so the kiosk goes straight to the one checkout every order uses.
 */
export const CheckoutStory: Story = {
    decorators: member,
    name: "3 · Where to pay",
    render: () => <ChooseHowToPay method="phone-approve" />,
};

/** Then the welcome, with today's tee time. Was step 3 before Dec 10. */
export const WelcomeBackStory: Story = {
    name: "4 · Welcome back",
    decorators: member,
    render: () => <WelcomeBack method="phone-approve" />,
};

/** The kiosk's own terminal hand-off, as in every order flow: the totals rail stays put. */
export const PayStory: Story = { decorators: member, name: "5 · Pay on the terminal", render: () => <PayAtCheckIn /> };

export const CheckedInStory: Story = {
    name: "6 · Checked in",
    decorators: member,
    render: () => <CheckedIn />,
};

/** Edge: no app — a texted code instead. Decided Dec 9: if the tee time was booked with this number, the guest checks in (and pays) for it; otherwise it starts an order. */
export const TextMeACode: Story = {
    decorators: guest,
    name: "Edge · No app, text me a code",
    render: function Text() {
        const [value, setValue] = useState("");
        return (
            <Full>
                <EntryScreen
                    title="Text me a code"
                    subtitle="Use the number on your tee time. We'll text a 6-digit code to it. Standard message rates apply."
                    field={<EntryTextField value={value} placeholder="Enter your phone number" />}
                    value={value}
                    onChange={(next) => setValue(formatPhoneInput(next))}
                    layout="numeric"
                    continueLabel="Send"
                    isContinueDisabled={!isValidPhone(value)}
                    onBack={() => {}}
                    onContinue={() => {}}
                />
            </Full>
        );
    },
};

/** Crane's side: the approve sheet raised by scanning the kiosk's code. */
export const OnThePhone: Story = {
    name: "On the phone (Crane)",
    parameters: { layout: "centered" },
    render: () => (
        <Phones>
            <RealDevice
                still="reviews/faster-check-in/option-c-1-approve.jpg"
                caption="New: scanning the kiosk's code (camera or Crane) raises this sheet with the course's logo. Face ID approves."
            >
                <CraneApproveSheet />
            </RealDevice>
        </Phones>
    ),
};
