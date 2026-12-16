/**
 * Who is standing at the kiosk: the scenarios a demo can sign in as.
 *
 * DEMO ONLY. A real kiosk learns who someone is from their wallet pass. In a demo
 * we want to show what happens for a first-timer, a member bringing guests, someone
 * who is too early, and so on, without a pass for each. A demo tool picks one of
 * these and the session signs in as it.
 *
 * `designed` is honest about where the prototype stands: false means the kiosk has
 * no screen made for that case yet, which is exactly what a demo is meant to find.
 *
 * The demo clock is 10:10 AM, so "too early" and "running late" read against it.
 */
import { MEMBERS, type Member } from "./members";
import { type Reservation, TODAY_RESERVATIONS, registerReservations } from "./reservations";

export const DEMO_CLOCK = "10:10 AM";

export type PersonaGroup = "Guests" | "Customers" | "Members" | "Timing" | "Sign-in problems";

export const PERSONA_GROUPS: PersonaGroup[] = ["Guests", "Customers", "Members", "Timing", "Sign-in problems"];

/** Where the kiosk goes once the scan settles. */
export type PersonaLanding = "welcome-back" | "home" | "attract";

export interface DemoPersona {
    id: string;
    group: PersonaGroup;
    /** Short, for a row or a select option. */
    label: string;
    /** One line: what makes this case worth looking at. */
    summary: string;
    /**
     * Who the kiosk can find for them, by scanning a pass or typing a code or email.
     * Null when nothing finds them (a first-timer, a pass from another course).
     */
    member: Member | null;
    /** True when `member` is only a booking under their name, not an account (booked by phone). */
    noAccount?: boolean;
    reservations: Reservation[];
    /** What the wallet scan does. A person with no account is "not-found". */
    scan: "success" | "not-found" | "expired";
    lands: PersonaLanding;
    /** Whether the prototype has a screen made for this case yet. */
    designed: boolean;
    /** One of the four cases named when the tool was asked for. */
    asked?: boolean;
}

const person = (id: string, firstName: string, lastName: string, tier: Member["tier"], extra: Partial<Member> = {}): Member => ({
    id,
    walletCode: `TF-DEMO-${id}`,
    firstName,
    lastName,
    tier,
    memberNumber: `TF-DEMO-${id}`,
    homeCourse: "Sagamore Golf Club",
    points: tier === "member" ? 1200 : 140,
    email: `${firstName.toLowerCase()}@example.com`,
    ...extra,
});

const teeTime = (id: string, time: string, players: number, due?: Reservation["due"], holes: 9 | 18 = 18): Reservation => ({
    id,
    kind: "Tee time",
    time,
    course: "The Championship",
    holes,
    players,
    transport: "Cart",
    due,
});

export const DEMO_PERSONAS: DemoPersona[] = [
    // Guests: no account at all.
    {
        id: "first-time",
        group: "Guests",
        label: "First-time visitor",
        summary: "No account and never been here. Log In finds nothing, so they buy as a guest.",
        member: null,
        reservations: [],
        scan: "not-found",
        lands: "attract",
        designed: true,
        asked: true,
    },
    {
        id: "booked-no-account",
        group: "Guests",
        label: "Booked by phone, no account",
        summary: "Has a 10:40 AM tee time under their name but no wallet pass. How do they find it?",
        // No pass to scan: Check-in to course (or How to log in → Ok) goes to the
        // confirmation number from the booking (Confirmation #538117902), entered on
        // the number pad, then Welcome back (Dec 16).
        member: person("g-phone", "Robin", "Ellis", "guest"),
        noAccount: true,
        reservations: [teeTime("res-demo-phone", "10:40 AM", 2, { label: "Green and cart, 2 players", amount: 142 })],
        scan: "not-found",
        lands: "attract",
        designed: true,
    },

    // Customers: an account, not a member.
    {
        id: "customer-tee-time",
        group: "Customers",
        label: "Returning customer, tee time today",
        summary: "11:20 AM for 2, green and cart fees still owed.",
        member: person("c-tee", "Avery", "Brooks", "guest"),
        reservations: [teeTime("res-demo-1120", "11:20 AM", 2, { label: "Green and cart, 2 players", amount: 142 })],
        scan: "success",
        lands: "welcome-back",
        designed: true,
        asked: true,
    },
    {
        id: "customer-nothing",
        group: "Customers",
        label: "Returning customer, nothing booked",
        summary: "Signed in to buy a bucket or a sandwich. Lands on the shop.",
        member: person("c-none", "Sam", "Patel", "guest"),
        reservations: [],
        scan: "success",
        lands: "home",
        designed: true,
    },
    {
        id: "customer-prepaid",
        group: "Customers",
        label: "Returning customer, paid online",
        summary: "Tee time already paid when booked. Check-in has nothing to charge.",
        member: person("c-paid", "Jordan", "Lee", "guest"),
        reservations: [teeTime("res-demo-paid", "10:50 AM", 1)],
        scan: "success",
        lands: "welcome-back",
        designed: false,
    },

    // Members.
    {
        id: "member-tee-time",
        group: "Members",
        label: "Returning member, tee time",
        summary: "Playing alone at 10:30 AM. Dues cover the round; only the cart is owed.",
        member: person("m-tee", "Riley", "Chen", "member"),
        reservations: [teeTime("res-demo-m1030", "10:30 AM", 1, { label: "Cart fee", amount: 22 })],
        scan: "success",
        lands: "welcome-back",
        designed: true,
        asked: true,
    },
    {
        id: "member-guests",
        group: "Members",
        label: "Member bringing 3 guests",
        summary: "Foursome at 10:30 AM. The member pays guest fees, or do guests pay their own?",
        member: person("m-guests", "Morgan", "Diaz", "member"),
        reservations: [teeTime("res-demo-mg", "10:30 AM", 4, { label: "Guest fees and carts, 3 guests", amount: 231 })],
        scan: "success",
        lands: "welcome-back",
        designed: false,
        asked: true,
    },
    {
        id: "member-two-bookings",
        group: "Members",
        label: "Member with two bookings today",
        summary: "A tee time and a simulator bay. The next one leads; See all lists both.",
        member: MEMBERS[0],
        reservations: TODAY_RESERVATIONS,
        scan: "success",
        lands: "welcome-back",
        designed: true,
    },
    {
        id: "member-nothing",
        group: "Members",
        label: "Member, nothing booked today",
        summary: "Stopped in for the range or food. Lands on the shop.",
        member: person("m-none", "Casey", "Nguyen", "member"),
        reservations: [],
        scan: "success",
        lands: "home",
        designed: true,
    },
    {
        id: "member-punch-card",
        group: "Members",
        label: "Member with a punch card",
        summary: "Has 4 rounds left on a punch card. Does check-in use a punch instead of charging?",
        member: person("m-punch", "Taylor", "Reed", "member"),
        reservations: [teeTime("res-demo-punch", "11:00 AM", 1, { label: "Green fee", amount: 65 })],
        scan: "success",
        lands: "welcome-back",
        designed: false,
    },

    // Timing.
    {
        id: "too-early",
        group: "Timing",
        label: "Too early to check in",
        summary: "Tee time at 2:10 PM. If check-in opens an hour before, what does the kiosk say?",
        member: person("t-early", "Drew", "Foster", "member"),
        reservations: [teeTime("res-demo-early", "2:10 PM", 2, { label: "Cart fee, 2 players", amount: 44 })],
        scan: "success",
        lands: "welcome-back",
        designed: false,
    },
    {
        id: "running-late",
        group: "Timing",
        label: "Running late",
        summary: "Tee time was 9:50 AM, 20 minutes ago. Still check in, or send them to the desk?",
        member: person("t-late", "Quinn", "Harper", "guest"),
        reservations: [teeTime("res-demo-late", "9:50 AM", 2, { label: "Green and cart, 2 players", amount: 142 })],
        scan: "success",
        lands: "welcome-back",
        designed: false,
    },
    {
        id: "already-checked-in",
        group: "Timing",
        label: "Already checked in",
        summary: "Checked in on their phone at 9:55 AM and is back to buy a drink.",
        member: person("t-done", "Jamie", "Ortiz", "member"),
        reservations: [{ ...teeTime("res-demo-done", "10:20 AM", 2), checkedInAt: "9:55 AM" }],
        scan: "success",
        lands: "welcome-back",
        // Dec 16: Welcome back says "You're checked in" with the time, and Check in is off.
        designed: true,
    },
    {
        id: "group-partly-here",
        group: "Timing",
        label: "Group, one friend already here",
        summary: "Foursome at 10:30 AM. A friend checked in 2 of the 4; this person covers the rest.",
        member: person("t-group", "Alex", "Kim", "guest"),
        reservations: [teeTime("res-demo-group", "10:30 AM", 4, { label: "Green and cart, 2 of 4 players", amount: 142 })],
        scan: "success",
        lands: "welcome-back",
        designed: false,
    },

    // Sign-in problems.
    {
        id: "not-recognised",
        group: "Sign-in problems",
        label: "Pass not recognised",
        summary: "A pass from another course, or a screenshot. The scan fails and asks to try again.",
        member: null,
        reservations: [],
        scan: "not-found",
        lands: "attract",
        designed: true,
    },
    {
        id: "pass-expired",
        group: "Sign-in problems",
        label: "Pass expired",
        summary: "An old pass from last season. The scan fails with the expired message.",
        member: null,
        reservations: [],
        scan: "expired",
        lands: "attract",
        designed: true,
    },
];

// The kiosk's own screens look bookings up by member, so each scenario's bookings
// are registered where they will find them.
DEMO_PERSONAS.forEach((p) => {
    if (p.member && p.member.id !== MEMBERS[0].id) registerReservations(p.member.id, p.reservations);
});

export const personaById = (id: string) => DEMO_PERSONAS.find((p) => p.id === id);

/** The demo default: the case the prototype was built around. */
export const DEFAULT_PERSONA = personaById("member-two-bookings") as DemoPersona;

/** Plain words for where a scenario ends up, for the tools' detail rows. */
export const landingLabel = (p: DemoPersona) => {
    if (p.lands === "home") return "The shop (nothing booked)";
    if (p.lands === "welcome-back") return `Welcome back · ${p.reservations[0]?.time ?? ""} ${p.reservations[0]?.kind.toLowerCase() ?? ""}`.trim();
    if (p.scan === "expired") return "Stays on attract: pass expired";
    if (p.member) return `Scan fails; Enter Code finds the ${p.reservations[0]?.time ?? ""} booking`.replace("  ", " ");
    if (p.member === null && p.group === "Guests") return "Stays on attract: buys as a guest";
    return "Stays on attract: try again";
};

export const accountLabel = (p: DemoPersona) => {
    if (!p.member) return "No account";
    if (p.noAccount) return "No account (booked by phone)";
    return p.member.tier === "member" ? "Member" : "Customer account";
};

export const dueLabel = (p: DemoPersona) => {
    const due = p.reservations[0]?.due;
    return due ? `$${due.amount.toFixed(2)}` : p.reservations.length ? "Nothing" : "—";
};
