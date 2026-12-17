"use client";

import { type ReactNode, createContext, useCallback, useContext, useMemo, useState } from "react";
import { MAX_BALL_CODES } from "@/components/kiosk/range/ball-code-screen";
import { BOOKING_IMAGES, reservationImage } from "@/data/booking-images";
import type { MenuItem } from "@/data/menu-catalog";
import { DEMO_FAVORITE_IDS, DEMO_RECENT_IDS } from "@/data/menu-collections";
import type { ModifierLevel } from "@/data/modifiers";
import type { ProShopProduct } from "@/data/pro-shop-types";
import type { RangeBucket } from "@/data/range-catalog";
import type { Reservation } from "@/data/reservations";

/**
 * The prototype's session — one cart, one identity, one booking in progress.
 *
 * Deliberately real rather than scripted. A scripted prototype survives exactly
 * the path it was recorded on, and the first stakeholder who taps out of order
 * sees it fall apart; totals that never reflect what was chosen also make the
 * checkout screens meaningless as a review artefact. So the cart accumulates,
 * the maths is real, and modifiers carry from the customize screen onto the
 * order line.
 *
 * The URL identifies the screen for feedback; the cart stays in memory.
 * `KioskSessionProvider` owns scan state; this owns what a session accumulates.
 *
 * A session ends **only** on Start Over or a completed order. No idle timer: a
 * demo that resets itself mid-sentence is worse than one left on a checkout.
 */

/** Everything the kiosk can sell, in one shape the cart can total. */
export interface CartLine {
    /** Unique per line, not per product — two sandwiches customised differently are two lines. */
    lineId: string;
    kind: "menu" | "pro-shop" | "booking" | "range";
    name: string;
    priceCents: number;
    quantity: number;
    image?: string;
    /** Menu lines only: the deviations chosen on the customize screen. */
    modifiers?: string[];
    /**
     * Menu lines only: the full level map behind those labels.
     *
     * Kept alongside the labels rather than instead of them because the two
     * answer different questions and neither derives from the other cheaply.
     * "No Pickles" is what a receipt prints, but it cannot be turned back into
     * a stepper position — so re-opening a line to edit it needs this, and a
     * real POS would need it too.
     */
    levels?: Record<string, ModifierLevel>;
    /** Booking lines only: what was reserved, for the review screen. */
    bookingDetail?: string;
    /** Range lines only: which bucket, so the ball code screen can label each code. */
    rangeBucketId?: string;
    /** Booking lines only: set when this line is checking in to an existing reservation, not booking a new one. */
    checkInReservationId?: string;
}

/** The party that joined the waitlist on this kiosk, as the board will show it. */
export interface WaitlistEntry {
    /** Stable id on the board, so the row can be marked "You". */
    id: string;
    /** First name and last initial — the board never shows more. */
    name: string;
    partySize: number;
    /** Place in line at the moment of joining. */
    place: number;
}

export interface BookingDraft {
    kind: "tee-time" | "simulator" | "pickleball";
    resourceLabel: string;
    date: Date;
    startTime: string;
    /** Simulator and pickleball only. */
    durationLabel?: string;
    groupSize: number;
    priceCents: number;
}

interface PrototypeValue {
    lines: CartLine[];
    subtotalCents: number;
    taxCents: number;
    totalCents: number;
    itemCount: number;
    favoriteIds: string[];
    recentIds: string[];
    toggleFavorite: (id: string) => void;

    booking: BookingDraft | null;
    setBooking: (draft: BookingDraft | null) => void;
    /** Commits the in-progress booking to the cart and clears the draft. */
    confirmBooking: () => void;
    /** Puts checking in to today's reservation in the cart (at what is still owed), once. */
    addCheckIn: (reservation: Reservation) => void;

    /** `surchargeCents` is what paid add-ons (bacon, beer cheese…) add to the line price. */
    addMenuItem: (item: MenuItem, levels?: Record<string, ModifierLevel>, modifierLabels?: string[], surchargeCents?: number) => void;
    addProShopItem: (product: ProShopProduct) => void;
    /** Adds buckets of one size; the same size again raises the quantity. */
    addRangeBuckets: (bucket: RangeBucket, quantity: number) => void;
    /** Drops range lines once their codes are issued, leaving any food to finish. */
    clearRangeLines: () => void;
    /** Swaps a bucket line to another size, keeping its count; merges into that size if it is already in the bag. */
    changeRangeBucket: (lineId: string, bucket: RangeBucket) => void;
    waitlist: WaitlistEntry | null;
    setWaitlist: (entry: WaitlistEntry | null) => void;
    setQuantity: (lineId: string, quantity: number) => void;
    removeLine: (lineId: string) => void;
    /** Start Over and order completion both land here. */
    resetOrder: () => void;
}

const PrototypeContext = createContext<PrototypeValue | null>(null);

/** 8.25%, matching the fixture the order screens have used since they were built. */
const TAX_RATE = 0.0825;

let lineCounter = 0;
const nextLineId = () => `line-${++lineCounter}`;

/** Identity of a menu line: the item plus the deviations chosen on it. */
const lineSignature = (name: string, priceCents: number, modifierLabels: string[] = []) => `${name}|${priceCents}|${modifierLabels.join(",")}`;

export const PrototypeProvider = ({
    children,
    initialLines = [],
    initialBooking = null,
}: {
    children: ReactNode;
    initialLines?: CartLine[];
    initialBooking?: BookingDraft | null;
}) => {
    const [lines, setLines] = useState<CartLine[]>(initialLines);
    const [booking, setBooking] = useState<BookingDraft | null>(initialBooking);
    const [waitlist, setWaitlist] = useState<WaitlistEntry | null>(null);
    const [favoriteIds, setFavoriteIds] = useState<string[]>(DEMO_FAVORITE_IDS);
    const [recentIds, setRecentIds] = useState<string[]>(DEMO_RECENT_IDS);
    const toggleFavorite = useCallback(
        (id: string) => setFavoriteIds((ids) => (ids.includes(id) ? ids.filter((existing) => existing !== id) : [id, ...ids])),
        [],
    );
    const rememberItem = useCallback((id: string) => setRecentIds((ids) => [id, ...ids.filter((existing) => existing !== id)].slice(0, 8)), []);

    const addMenuItem = useCallback(
        (item: MenuItem, levels?: Record<string, ModifierLevel>, modifierLabels: string[] = [], surchargeCents = 0) => {
            rememberItem(item.id);
            setLines((prev) => {
                // An identical item with identical modifiers increments rather than
                // adding a second line — two "No Pickles" burgers are quantity 2,
                // but one plain and one customised are genuinely two lines.
                //
                // Keyed on the labels rather than the level map because the labels
                // are already the canonical list of deviations, in list order: two
                // level maps that differ only where both sides match the default
                // are the same sandwich and should merge.
                const priceCents = item.priceCents + surchargeCents;
                const signature = lineSignature(item.name, priceCents, modifierLabels);
                const existing = prev.find((l) => l.kind === "menu" && lineSignature(l.name, l.priceCents, l.modifiers) === signature);
                if (existing) return prev.map((l) => (l.lineId === existing.lineId ? { ...l, quantity: l.quantity + 1 } : l));
                return [
                    ...prev,
                    {
                        lineId: nextLineId(),
                        kind: "menu",
                        name: item.name,
                        priceCents,
                        quantity: 1,
                        image: item.image,
                        modifiers: modifierLabels.length ? modifierLabels : undefined,
                        levels,
                    },
                ];
            });
        },
        [rememberItem],
    );

    const addProShopItem = useCallback(
        (product: ProShopProduct) => {
            rememberItem(product.id);
            setLines((prev) => {
                const existing = prev.find((l) => l.kind === "pro-shop" && l.name === product.name);
                if (existing) return prev.map((l) => (l.lineId === existing.lineId ? { ...l, quantity: l.quantity + 1 } : l));
                return [
                    ...prev,
                    { lineId: nextLineId(), kind: "pro-shop", name: product.name, priceCents: product.priceCents, quantity: 1, image: product.image },
                ];
            });
        },
        [rememberItem],
    );

    /**
     * Moves the in-progress booking into the cart.
     *
     * Reads `booking` from the closure rather than from a `setBooking` updater.
     * An updater must be pure — React is free to call it more than once for a
     * single update, and does exactly that in development — so appending a cart
     * line from inside one booked the same tee time twice for one tap. It only
     * showed up in dev, which is worse than showing up everywhere: production
     * looked correct while every local run was wrong.
     */
    const confirmBooking = useCallback(() => {
        if (!booking) return;

        const detail = [booking.resourceLabel, booking.durationLabel, booking.startTime].filter(Boolean).join(" · ");
        setLines((prev) => [
            ...prev,
            {
                lineId: nextLineId(),
                kind: "booking",
                name: booking.kind === "tee-time" ? "Tee Time" : booking.kind === "simulator" ? "Simulator Bay" : "Pickleball Court",
                priceCents: booking.priceCents,
                quantity: 1,
                bookingDetail: detail,
                // Product shots for the order row (Dec 17); simulator bays still use the placeholder.
                image: BOOKING_IMAGES[booking.kind],
            },
        ]);
        setBooking(null);
    }, [booking]);

    const addCheckIn = useCallback((reservation: Reservation) => {
        setLines((prev) =>
            prev.some((l) => l.checkInReservationId === reservation.id)
                ? prev
                : [
                      ...prev,
                      {
                          lineId: nextLineId(),
                          kind: "booking",
                          name: `Check-in · ${reservation.time} ${reservation.kind.toLowerCase()}`,
                          priceCents: Math.round((reservation.due?.amount ?? 0) * 100),
                          quantity: 1,
                          bookingDetail: reservation.due?.label ?? `${reservation.course} · ${reservation.players} players`,
                          checkInReservationId: reservation.id,
                          image: reservationImage(reservation.kind),
                      },
                  ],
        );
    }, []);

    const addRangeBuckets = useCallback((bucket: RangeBucket, quantity: number) => {
        setLines((prev) => {
            // Never more buckets in one order than the ball code screen shows.
            const already = prev.filter((l) => l.kind === "range").reduce((n, l) => n + l.quantity, 0);
            const adding = Math.min(quantity, MAX_BALL_CODES - already);
            if (adding <= 0) return prev;
            const existing = prev.find((l) => l.kind === "range" && l.rangeBucketId === bucket.id);
            if (existing) return prev.map((l) => (l.lineId === existing.lineId ? { ...l, quantity: l.quantity + adding } : l));
            return [
                ...prev,
                {
                    lineId: nextLineId(),
                    kind: "range",
                    name: bucket.name,
                    priceCents: bucket.priceCents,
                    quantity: adding,
                    image: bucket.image,
                    modifiers: [`About ${bucket.ballCount} balls`],
                    rangeBucketId: bucket.id,
                },
            ];
        });
    }, []);

    const clearRangeLines = useCallback(() => setLines((prev) => prev.filter((l) => l.kind !== "range")), []);

    const changeRangeBucket = useCallback((lineId: string, bucket: RangeBucket) => {
        setLines((prev) => {
            const line = prev.find((l) => l.lineId === lineId);
            if (!line || line.rangeBucketId === bucket.id) return prev;
            const sameSize = prev.find((l) => l.kind === "range" && l.rangeBucketId === bucket.id);
            if (sameSize) {
                return prev.filter((l) => l.lineId !== lineId).map((l) => (l.lineId === sameSize.lineId ? { ...l, quantity: l.quantity + line.quantity } : l));
            }
            return prev.map((l) =>
                l.lineId === lineId
                    ? {
                          ...l,
                          name: bucket.name,
                          priceCents: bucket.priceCents,
                          image: bucket.image,
                          modifiers: [`About ${bucket.ballCount} balls`],
                          rangeBucketId: bucket.id,
                      }
                    : l,
            );
        });
    }, []);

    const setQuantity = useCallback((lineId: string, quantity: number) => {
        setLines((prev) => (quantity <= 0 ? prev.filter((l) => l.lineId !== lineId) : prev.map((l) => (l.lineId === lineId ? { ...l, quantity } : l))));
    }, []);

    const removeLine = useCallback((lineId: string) => setLines((prev) => prev.filter((l) => l.lineId !== lineId)), []);

    const resetOrder = useCallback(() => {
        setLines([]);
        setBooking(null);
        setWaitlist(null);
        setFavoriteIds(DEMO_FAVORITE_IDS);
        setRecentIds(DEMO_RECENT_IDS);
    }, []);

    const value = useMemo<PrototypeValue>(() => {
        const subtotalCents = lines.reduce((total, l) => total + l.priceCents * l.quantity, 0);
        const taxCents = Math.round(subtotalCents * TAX_RATE);
        return {
            lines,
            favoriteIds,
            recentIds,
            toggleFavorite,
            subtotalCents,
            taxCents,
            totalCents: subtotalCents + taxCents,
            itemCount: lines.reduce((n, l) => n + l.quantity, 0),
            booking,
            setBooking,
            confirmBooking,
            addCheckIn,
            addMenuItem,
            addProShopItem,
            addRangeBuckets,
            clearRangeLines,
            changeRangeBucket,
            waitlist,
            setWaitlist,
            setQuantity,
            removeLine,
            resetOrder,
        };
    }, [
        lines,
        favoriteIds,
        recentIds,
        toggleFavorite,
        booking,
        confirmBooking,
        addCheckIn,
        addMenuItem,
        addProShopItem,
        addRangeBuckets,
        clearRangeLines,
        changeRangeBucket,
        waitlist,
        setQuantity,
        removeLine,
        resetOrder,
    ]);

    return <PrototypeContext.Provider value={value}>{children}</PrototypeContext.Provider>;
};

export const usePrototype = () => {
    const value = useContext(PrototypeContext);
    if (!value) throw new Error("usePrototype must be used inside a PrototypeProvider");
    return value;
};
