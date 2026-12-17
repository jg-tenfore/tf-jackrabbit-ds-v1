import SHOTS from "../app-flow-shots.json";

/** A screen captured by `scripts/capture-app-flow.mjs` (public/docs/app-flow/<key>.webp). */
export type ShotKey = keyof typeof SHOTS;

export const shotTitle = (key: ShotKey) => SHOTS[key].title;
export const shotSrc = (key: ShotKey) => `docs/app-flow/${key}.webp`;
/** The prototype link for a shot, without the leading `screen=`, for `kioskPrototype()`. */
export const shotLink = (key: ShotKey) => SHOTS[key].query.replace(/^screen=/, "");

/**
 * One stop on a journey. `via` is what the golfer does (or what is true) to get
 * here from the step before; it labels the arrow in.
 */
export interface ScreenStep {
    shot: ShotKey;
    /** One short line beside the title: what this screen is for in this journey. */
    note?: string;
    via?: string;
    /** Other ways out of this screen, each drawn on a row of its own below. */
    branches?: Branch[];
}

/** A pill instead of a screen: "joins the main path here" or "see another journey". */
export interface RefStep {
    ref: string;
    via?: string;
    /** Set to jump to that journey when the pill is clicked. */
    journey?: string;
}

export type FlowStep = ScreenStep | RefStep;

export interface Branch {
    /** The condition or choice that sends the golfer down this branch. */
    when: string;
    steps: FlowStep[];
}

export interface Journey {
    id: string;
    name: string;
    summary: string;
    steps: FlowStep[];
}

export const isRef = (step: FlowStep): step is RefStep => "ref" in step;

const PAY: FlowStep[] = [
    {
        shot: "checkout-method",
        via: "Complete order",
        branches: [{ when: "Pay at the counter", steps: [{ shot: "order-successful", note: "Pay the cashier" }] }],
    },
    { shot: "follow-instructions", via: "Pay here", note: "Card or phone on the reader" },
    { shot: "order-successful", via: "Paid" },
];

/**
 * Every journey through the kiosk, read from the prototype's own routing
 * (src/prototype/screens/*). Branch conditions are the ones the code checks:
 * signed in or not, a booking today or not, food or range balls in the bag.
 */
export const JOURNEYS: Journey[] = [
    {
        id: "J01",
        name: "Check in with your wallet",
        summary: "A member with a tee time today scans their wallet, adds a snack or a bucket, and pays what's due.",
        steps: [
            {
                shot: "attract",
                note: "Attract loop",
                via: "Walk up",
                branches: [
                    { when: "Start Order", steps: [{ ref: "J02 · First time here", journey: "J02" }] },
                    { when: "Join Waitlist", steps: [{ ref: "J09 · Join the waitlist", journey: "J09" }] },
                ],
            },
            {
                shot: "welcome-back",
                note: "Today's tee time and what's due",
                via: "Scan wallet",
                branches: [
                    { when: "Nothing booked today", steps: [{ shot: "home", note: "Straight to the shop" }] },
                    {
                        when: "See all",
                        steps: [
                            { shot: "reservations", note: "Every booking today" },
                            { ref: "Check in → Check-in extras", via: "Check in" },
                        ],
                    },
                ],
            },
            {
                shot: "check-in-extras",
                note: "Food, drink and a warm-up bucket",
                via: "Check in",
                branches: [{ when: "Nothing added · Skip", steps: [{ ref: "→ How to pay" }] }],
            },
            { shot: "order-review", note: "Check-in plus the extras", via: "Continue with items" },
            ...PAY,
        ],
    },
    {
        id: "J02",
        name: "First time here",
        summary: "A new golfer makes an account with a code sent to their email, then lands back on Get started, signed in.",
        steps: [
            { shot: "attract", note: "Attract loop", via: "Walk up" },
            { shot: "get-started", note: "Every way in", via: "Start Order" },
            { shot: "enter-email-new", note: "Create an account", via: "First time here" },
            { shot: "enter-code", note: "The code from the email", via: "Continue" },
            { shot: "get-started", note: "Signed in · the First time card is gone", via: "Account made" },
        ],
    },
    {
        id: "J03",
        name: "Booked by phone, no account",
        summary: "Someone who booked by phone finds the booking with its confirmation number, then makes an account or checks in as a guest.",
        steps: [
            { shot: "get-started", note: "Every way in", via: "Start" },
            {
                shot: "enter-confirmation",
                note: "From the booking email or text",
                via: "Check-in",
                branches: [
                    { when: "Has an account", steps: [{ shot: "welcome-back", note: "Signed in" }] },
                    { when: "Nobody found", steps: [{ shot: "how-to-log-in", note: "Help to log in" }] },
                ],
            },
            {
                shot: "booking-found",
                note: "The tee time, with what's due",
                via: "Booking found",
                branches: [{ when: "Guest Check In", steps: [{ ref: "→ Check-in extras, as a guest" }] }],
            },
            { shot: "enter-email-new", note: "Create an account", via: "Create account" },
            { shot: "enter-code", note: "The code from the email", via: "Continue" },
            {
                shot: "check-in-extras",
                note: "Checking in to the booking",
                via: "Account made",
                branches: [{ when: "Nothing added · Skip", steps: [{ ref: "→ How to pay" }] }],
            },
            { shot: "order-review", via: "Continue with items" },
        ],
    },
    {
        id: "J04",
        name: "Log in with a code",
        summary: "A returning golfer whose wallet won't scan logs in with their email and a code, or carries on as a guest.",
        steps: [
            { shot: "get-started", note: "Every way in", via: "Start" },
            {
                shot: "do-you-want-to-log-in",
                note: "Scan, enter a code, or skip",
                via: "Check-in",
                branches: [
                    { when: "Scan wallet", steps: [{ ref: "J01 · Check in with your wallet", journey: "J01" }] },
                    { when: "No Thanks", steps: [{ shot: "home", note: "Shop as a guest" }] },
                    { when: "How do I log in?", steps: [{ shot: "how-to-log-in" }] },
                ],
            },
            { shot: "enter-email", note: "Email on the account", via: "Enter Code" },
            {
                shot: "enter-code",
                note: "The code from the email",
                via: "Continue",
                branches: [
                    { when: "Nothing booked today", steps: [{ shot: "home", note: "Signed in, to the shop" }] },
                    { when: "Logged in mid-order", steps: [{ ref: "→ Back to the order, signed in" }] },
                ],
            },
            { shot: "welcome-back", note: "Today's tee time", via: "Has a booking today" },
        ],
    },
    {
        id: "J05",
        name: "Order food",
        summary: "A golfer orders a sandwich, makes it their way, chooses here or to go, and pays at the kiosk or the counter.",
        steps: [
            { shot: "get-started", note: "Every way in", via: "Start" },
            { shot: "menu", note: "Categories down the side", via: "Bar & Proshop" },
            {
                shot: "item-detail",
                note: "Quantity and favorite",
                via: "Tap an item",
                branches: [{ when: "Add as is", steps: [{ ref: "→ Added to bag" }] }],
            },
            { shot: "customize", note: "Every ingredient, none to extra", via: "Customize" },
            { shot: "added-to-bag", via: "Save and add" },
            {
                shot: "order-review",
                note: "Change counts, view details",
                via: "View order",
                branches: [
                    { when: "Order More · food last", steps: [{ ref: "→ Menu" }] },
                    { when: "Order More · gear last", steps: [{ shot: "pro-shop", note: "Balls and gear" }] },
                ],
            },
            {
                shot: "takeout-choice",
                note: "Food in the bag",
                via: "Complete order",
                branches: [{ when: "Signed in", steps: [{ ref: "→ How to pay, no name needed" }] }],
            },
            { shot: "enter-name", note: "Called when it's ready", via: "Guest" },
            { ...PAY[0], via: "Continue" } as ScreenStep,
            PAY[1],
            PAY[2],
        ],
    },
    {
        id: "J06",
        name: "Buy range balls",
        summary: "A golfer buys a bucket, pays, and gets a code for the ball machine. Food in the same order goes to the kitchen.",
        steps: [
            { shot: "get-started", note: "Every way in", via: "Start" },
            { shot: "range-balls", note: "Small, medium or large", via: "Buy a Bucket of Balls" },
            { shot: "added-to-bag", via: "Add bucket" },
            {
                shot: "order-review",
                note: "View details changes the size",
                via: "View order",
                branches: [{ when: "Order More", steps: [{ ref: "→ Range balls" }] }],
            },
            {
                shot: "checkout-method",
                via: "Complete order · no food",
                branches: [
                    {
                        when: "Food in the bag",
                        steps: [
                            { shot: "takeout-choice", note: "Here or to go" },
                            { ref: "→ How to pay", via: "Choose" },
                        ],
                    },
                    { when: "Pay at the counter", steps: [{ shot: "order-successful" }] },
                ],
            },
            { shot: "follow-instructions", via: "Pay here" },
            {
                shot: "ball-code",
                note: "One code per bucket",
                via: "Paid",
                branches: [
                    { when: "Food in the bag too", steps: [{ shot: "order-successful", note: "Kitchen has it" }] },
                    { when: "Range only · Done", steps: [{ ref: "Session ends → Welcome" }] },
                ],
            },
        ],
    },
    {
        id: "J07",
        name: "Book a tee time",
        summary: "A golfer browses the tee sheet by day, holes and time of day, picks a rate and a course, and books.",
        steps: [
            { shot: "get-started", note: "Every way in", via: "Start" },
            {
                shot: "booking-when-tee",
                note: "Filter by holes and time of day",
                via: "Book a tee time",
                branches: [{ when: "No times found", steps: [{ ref: "Try another day, or 9 holes for twilight" }] }],
            },
            { shot: "booking-resource-tee", note: "Course for the round", via: "Pick a time and rate" },
            { shot: "booking-review", note: "Players, fees, the course's rules", via: "Continue" },
            { shot: "order-review", note: "The tee time is a line in the bag", via: "Book Now" },
            ...PAY,
        ],
    },
    {
        id: "J08",
        name: "Book a bay or a court",
        summary: "A golfer books a simulator bay or a pickleball court: a start time, how long, then which bay or court.",
        steps: [
            { shot: "get-started", note: "Every way in", via: "Start" },
            { shot: "booking-when-bay", note: "Day and start time", via: "Simulator or Pickleball" },
            { shot: "booking-duration", note: "1 to 3 hours", via: "Pick a start time" },
            { shot: "booking-resource-bay", note: "Only bays free for that time", via: "Pick a duration" },
            { shot: "booking-review", via: "Pick a bay" },
            { shot: "order-review", via: "Book Now" },
            { ref: "→ How to pay, as in J07", via: "Complete order", journey: "J07" },
        ],
    },
    {
        id: "J09",
        name: "Join the waitlist",
        summary: "No tee time? A group joins the standby list and watches the board for their name.",
        steps: [
            { shot: "attract", note: "Attract loop", via: "Walk up" },
            { shot: "waitlist-group-size", note: "Group, cart or walking, course", via: "Join Waitlist" },
            { shot: "waitlist-name", note: "Called from the board", via: "Continue" },
            { shot: "waitlist-added", note: "Place in line", via: "Continue" },
            { shot: "standby-board", note: "Received, up next, ready", via: "Tap anywhere" },
        ],
    },
];
