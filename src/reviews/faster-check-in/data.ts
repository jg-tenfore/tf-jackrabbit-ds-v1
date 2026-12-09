import { MEMBERS } from "@/data/members";

/**
 * The one golfer every option signs in: a member with a tee time today. Kept
 * in one place so the three options are compared on exactly the same case.
 */
export const REVIEW_MEMBER = MEMBERS[0];

export interface TodayBooking {
    time: string;
    course: string;
    holes: 9 | 18;
    players: number;
    transport: "Cart" | "Walking";
    /** What is still owed. Checking in takes it (decided Dec 9: check-in = arrive + pay). */
    due?: { label: string; amount: number };
}

export const TODAY_BOOKING: TodayBooking = {
    time: "10:30 AM",
    course: "The Championship",
    holes: 18,
    players: 4,
    transport: "Cart",
    due: { label: "Cart fee, 4 players", amount: 88 },
};

export const formatMoney = (amount: number) => `$${amount.toFixed(2)}`;

/** How the member got in, said back to them on the welcome screen. */
export type SignInMethod = "crane-code" | "tap" | "phone-approve";

export const METHOD_LABEL: Record<SignInMethod, string> = {
    "crane-code": "Signed in with your Crane code",
    tap: "Signed in with a tap",
    "phone-approve": "Signed in from your phone",
};

/**
 * The Crane app's existing kiosk payload (src/screens/profile/kiosk-sign-in-screen.tsx in
 * tf-crane-ds-v1): a 16-character code from 0–9 and A–Z without I and O, rotated every 30s.
 * Option A reads it unchanged.
 */
export const CRANE_KIOSK_CODE = "7K2QF9X4M8TC3WHD";
export const craneKioskPayload = (code = CRANE_KIOSK_CODE) => `crane://kiosk-sign-in?code=${code}`;

/**
 * Option C's code runs the other way — the kiosk shows it, the phone approves it — and is
 * short enough to type: six characters from the same alphabet. A new choice; Crane's
 * 16-character code is not meant to be typed.
 */
export const KIOSK_PAIRING_CODE = "4K7Q9M";
export const kioskPairingPayload = (code = KIOSK_PAIRING_CODE) => `crane://kiosk-pair?code=${code}&kiosk=sagamore-pro-shop`;
