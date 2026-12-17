import type { DemoPersona } from "@/data/demo-personas";
import type { Member } from "@/data/members";
import type { Reservation } from "@/data/reservations";
import { registerSessionReset } from "./session-lifecycle";

/**
 * Whether the email and code screens are creating an account or logging in (Dec 16).
 *
 * The two screens are shared: "First time here" and "Create account" on a found
 * booking use them to make an account, and the log-in paths use them to find one.
 * The copy differs (an emailed code vs. the code in the app), so whichever button
 * led there says which. A deep link with no button behind it goes by the person
 * picked: someone with no account is creating one.
 */
let intent: boolean | null = null;

/** A booking found by its confirmation number, to check in once the account exists (Dec 17). */
let checkInAfter: Reservation | null = null;

export const startCreatingAccount = (thenCheckIn?: Reservation) => {
    intent = true;
    checkInAfter = thenCheckIn ?? null;
};

/** Read and clear the booking to check in after the account is made. */
export const takeCheckInAfter = () => {
    const reservation = checkInAfter;
    checkInAfter = null;
    return reservation;
};

export const startLoggingIn = () => {
    intent = false;
};

export const isCreatingAccount = (active: DemoPersona | null) => intent ?? (active ? !active.member || Boolean(active.noAccount) : false);

/** The address typed on Enter your email, so the code screen can say where the code went. */
let emailedTo: string | null = null;

export const rememberEmail = (email: string) => {
    emailedTo = email || null;
};

export const emailedAddress = () => emailedTo;

/** Done: the next pass through the screens starts from the button that leads there. */
export const finishAccountIntent = () => {
    intent = null;
    emailedTo = null;
    checkInAfter = null;
};

/** A just-made account for someone who had none: named from the email, nothing booked. */
export const newAccountFor = (email: string): Member => {
    const local = email.split("@")[0]?.split(/[._-]/)[0] ?? "";
    return {
        id: "new-account",
        walletCode: "TF-NEW-ACCOUNT",
        firstName: local ? local[0].toUpperCase() + local.slice(1) : "there",
        lastName: "",
        tier: "guest",
        memberNumber: "TF-NEW-ACCOUNT",
        homeCourse: "Sagamore Golf Club",
        points: 0,
        email,
    };
};

// A session that ends partway through leaves no intent behind for the next person.
registerSessionReset(() => finishAccountIntent());
