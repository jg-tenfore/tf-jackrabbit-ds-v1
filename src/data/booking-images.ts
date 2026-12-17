/**
 * Product shots for booked activities, shown beside the booking line in the
 * order list (Dec 17). Higgsfield shots on white, to sit with the menu photos.
 *
 * Simulator bays had three candidate shots (Dec 17, options A–C below); A was
 * picked for the prototype. Swap the `simulator` entry to change it.
 */
export const SIMULATOR_IMAGE_OPTIONS = {
    a: { label: "Option A · Simulator bay", src: "screen-assets/booking/simulator-a.webp" },
    b: { label: "Option B · Launch monitor", src: "screen-assets/booking/simulator-b.webp" },
    c: { label: "Option C · Ball flight on screen", src: "screen-assets/booking/simulator-c.webp" },
} as const;

export const BOOKING_IMAGES: Partial<Record<"tee-time" | "simulator" | "pickleball", string>> = {
    "tee-time": "screen-assets/booking/tee-time.webp",
    pickleball: "screen-assets/booking/pickleball-court.webp",
    simulator: SIMULATOR_IMAGE_OPTIONS.a.src,
};

/**
 * The shot for a reservation, by its kind ("Tee time", "Simulator bay"…).
 * The reservations list, check-in lines and booking lines all read it here so
 * they never disagree about which picture a booking gets.
 */
export const reservationImage = (kind: string): string | undefined => {
    const k = kind.toLowerCase();
    if (k.startsWith("tee")) return BOOKING_IMAGES["tee-time"];
    if (k.startsWith("simulator")) return BOOKING_IMAGES.simulator;
    if (k.startsWith("pickleball")) return BOOKING_IMAGES.pickleball;
    return undefined;
};
