/**
 * Reservations a signed-in member has at this course today.
 *
 * The welcome-back screen leads with these (Dec 10 review with Weston): a member who
 * signs in on the day of a round came to check in, so the round is the first thing
 * they see, not the hub's cards.
 */
export interface Reservation {
    id: string;
    /** "Tee time", "Simulator bay", … — what was booked. */
    kind: string;
    time: string;
    course: string;
    holes?: 9 | 18;
    players: number;
    transport?: "Cart" | "Walking";
    /** What is still owed. Checking in takes it (decided Dec 9: check-in = arrive + pay). */
    due?: { label: string; amount: number };
    /** Set once checked in ("9:55 AM"), on the phone or at the kiosk. The kiosk then says so and offers help instead of Check in. */
    checkedInAt?: string;
}

export const TODAY_RESERVATIONS: Reservation[] = [
    {
        id: "res-1030",
        kind: "Tee time",
        time: "10:30 AM",
        course: "The Championship",
        holes: 18,
        players: 4,
        transport: "Cart",
        due: { label: "Cart fee, 4 players", amount: 88 },
    },
    {
        id: "res-0340",
        kind: "Simulator bay",
        time: "3:40 PM",
        course: "Bay 2",
        players: 2,
    },
];

export const formatMoney = (amount: number) => `$${amount.toFixed(2)}`;

/** "4 players" / "1 player". */
export const playersLabel = (n: number) => `${n} ${n === 1 ? "player" : "players"}`;

/**
 * Bookings for members who exist only for demos (see `demo-personas.ts`), filled in
 * when that module loads. A registry rather than an import so this file does not
 * depend on the demo data that depends on it.
 */
const extraReservations = new Map<string, Reservation[]>();

export const registerReservations = (memberId: string, reservations: Reservation[]) => {
    extraReservations.set(memberId, reservations);
};

/** Today's reservations for a signed-in member. The demo member has two; demo scenarios have their own; everyone else none. */
export const reservationsFor = (memberId: string | undefined | null): Reservation[] => {
    if (memberId === "member-001") return TODAY_RESERVATIONS;
    return (memberId && extraReservations.get(memberId)) || [];
};
