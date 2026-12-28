import type { TeeTimeSlot } from "@/components/kiosk/booking/slot-card";

/** The venue every booking fixture belongs to. */
export const VENUE = {
    name: "The Course at Sagamore",
    address: "1287 Main St, Lynnfield, MA 01940",
} as const;

/**
 * Tee sheet fixtures on a 6-minute interval — the real cadence a course runs,
 * which is what makes the grid long enough to exercise scrolling and the
 * time-of-day filters.
 */
const RATES = [
    { rateName: "18 Holes", priceCents: 12000, holes: 18 as const, transport: "cart" as const },
    { rateName: "Walking", priceCents: 6500, holes: 18 as const, transport: "walking" as const },
    { rateName: "9 Holes", priceCents: 4600, holes: 9 as const, transport: "cart" as const },
    { rateName: "Walking", priceCents: 2300, holes: 9 as const, transport: "walking" as const },
];

const formatTime = (minutesFromMidnight: number) => {
    const h24 = Math.floor(minutesFromMidnight / 60);
    const m = minutesFromMidnight % 60;
    const period = h24 >= 12 ? "PM" : "AM";
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h12}:${String(m).padStart(2, "0")} ${period}`;
};

/** Tee times every 6 minutes from 5:54 AM, matching the references. */
export const TEE_TIMES: TeeTimeSlot[] = Array.from({ length: 90 }, (_, i) => {
    const minutes = 5 * 60 + 54 + i * 6;
    return {
        id: `tee-${i}`,
        time: formatTime(minutes),
        ...RATES[0],
        players: [2, 4] as [number, number],
        // A scattering of taken slots, so the grid is not uniformly available.
        isAvailable: i % 13 !== 5,
    };
});

/** Every rate offered at a given time — the rate picker modal's contents. */
export const RATES_FOR_TIME = (time: string): TeeTimeSlot[] =>
    RATES.map((rate, i) => ({
        id: `rate-${i}`,
        time,
        ...rate,
        players: [2, 4] as [number, number],
        isAvailable: true,
    }));

/**
 * A tee sheet for one day (Dec 17).
 *
 * The fixed list above is one morning of 18-hole times at one price, the same on
 * every day, so 9 Holes and Twilight always came up empty. This builds a
 * sheet per day that a real course would plausibly have:
 *
 * - 18 holes off the 1st tee every 6 minutes until 5:48 PM; later than that is 9 holes only.
 * - 9 holes off the 10th tee in the early morning, then off the 1st from 3 PM
 *   into twilight, every 8–10 minutes.
 * - Some times are fully booked and do not show; how many depends on the part of
 *   the day (mornings go first) and on the day (weekends are busier).
 * - Open spots vary (1–4), and price follows the part of the day.
 * - Today drops the times that have already gone.
 *
 * Seeded by the date, so a day always shows the same sheet and the counts change
 * from day to day and filter to filter.
 */
type Daypart = "morning" | "afternoon" | "twilight";

/** Twilight starts at 5 PM everywhere (decided Dec 28), so 18 holes get its price too. In minutes from midnight. */
export const TWILIGHT_FROM = 17 * 60;
/** The last 18-hole start. Anything later is 9 holes only. */
export const LAST_18_START = 17 * 60 + 48;

const daypartOf = (minutes: number): Daypart => (minutes < 12 * 60 ? "morning" : minutes < TWILIGHT_FROM ? "afternoon" : "twilight");

/** Cart price in cents by holes and part of the day; weekends add $15 to 18 holes before noon. */
const PRICE: Record<9 | 18, Record<Daypart, number>> = {
    18: { morning: 12000, afternoon: 9500, twilight: 5500 },
    9: { morning: 4600, afternoon: 4000, twilight: 2600 },
};

/** Walking saves the cart fee. */
const CART_FEE: Record<9 | 18, number> = { 18: 2500, 9: 1500 };

/** Share of times already fully booked, by part of the day. */
const BOOKED: Record<Daypart, number> = { morning: 0.42, afternoon: 0.3, twilight: 0.25 };

/** Small seeded generator, so each date always draws the same sheet. */
const seeded = (seed: number) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const startsBetween = (from: number, to: number, every: number) => Array.from({ length: Math.floor((to - from) / every) + 1 }, (_, i) => from + i * every);

const priceFor = (holes: 9 | 18, minutes: number, isWeekend: boolean) =>
    PRICE[holes][daypartOf(minutes)] + (holes === 18 && isWeekend && minutes < 12 * 60 ? 1500 : 0);

export const teeSheetFor = (date: Date, now: Date = new Date()): TeeTimeSlot[] => {
    const key = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
    const random = seeded(key);
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const isToday = date.toDateString() === now.toDateString();
    // Nothing that tees off within the next 10 minutes: you could not get there.
    const earliest = isToday ? now.getHours() * 60 + now.getMinutes() + 10 : 0;

    const starts: { minutes: number; holes: 9 | 18 }[] = [
        ...startsBetween(5 * 60 + 54, LAST_18_START, 6).map((minutes) => ({ minutes, holes: 18 as const })),
        ...startsBetween(6 * 60 + 30, 10 * 60 + 30, 10).map((minutes) => ({ minutes, holes: 9 as const })),
        ...startsBetween(15 * 60, 19 * 60 + 40, 8).map((minutes) => ({ minutes, holes: 9 as const })),
    ];

    return starts
        .sort((a, b) => a.minutes - b.minutes || b.holes - a.holes)
        .flatMap(({ minutes, holes }) => {
            const part = daypartOf(minutes);
            // Draw every time, kept or not, so the sheet does not shift as the day goes on.
            const booked = random() < BOOKED[part] + (isWeekend ? 0.15 : 0);
            const open = 1 + Math.floor(random() * 4);
            const held = random() < 0.04;
            if (booked || minutes < earliest) return [];
            return [
                {
                    id: `tee-${key}-${minutes}-${holes}`,
                    time: formatTime(minutes),
                    rateName: holes === 18 ? "18 Holes" : "9 Holes",
                    priceCents: priceFor(holes, minutes, isWeekend),
                    holes,
                    players: [1, open] as [number, number],
                    transport: "cart" as const,
                    // A few times are on hold (someone mid-booking): shown, not tappable.
                    isAvailable: !held,
                },
            ];
        });
};

/** The rates sold at one tee time: cart and walking, plus 9 holes off an 18-hole start. */
export const ratesForSlot = (slot: TeeTimeSlot, date: Date = new Date()): TeeTimeSlot[] => {
    const minutes = (() => {
        const match = slot.time.match(/^(\d+):(\d+)\s*(AM|PM)$/i);
        if (!match) return 0;
        return ((Number(match[1]) % 12) + (match[3].toUpperCase() === "PM" ? 12 : 0)) * 60 + Number(match[2]);
    })();
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const holesOffered: (9 | 18)[] = slot.holes === 18 ? [18, 9] : [9];
    return holesOffered.flatMap((holes) => {
        const cart = holes === slot.holes ? slot.priceCents : priceFor(holes, minutes, isWeekend);
        return [
            { ...slot, id: `${slot.id}-${holes}-cart`, rateName: `${holes} Holes`, holes, priceCents: cart, transport: "cart" as const, isAvailable: true },
            {
                ...slot,
                id: `${slot.id}-${holes}-walk`,
                rateName: "Walking",
                holes,
                priceCents: cart - CART_FEE[holes],
                transport: "walking" as const,
                isAvailable: true,
            },
        ];
    });
};

/** Half-hour start times, 6:00 AM to 10:00 PM — the activity grid. */
export const ACTIVITY_START_TIMES = Array.from({ length: 33 }, (_, i) => formatTime(6 * 60 + i * 30));

export const centsToUsd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
