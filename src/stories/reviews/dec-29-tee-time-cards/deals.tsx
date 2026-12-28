"use client";

import { useMemo } from "react";
import { TeeTimeTile, wholePrice } from "@/components/kiosk/booking/booking-card";
import { DealPick } from "@/components/kiosk/booking/booking-day-parts";
import { type BookingDeal, DealBanner, DealPanel, WasPrice } from "@/components/kiosk/booking/booking-deals";
import { CartIcon, FlameIcon, WalkingIcon } from "@/components/kiosk/booking/booking-icons";
import type { TeeTimeSlot } from "@/components/kiosk/booking/slot-card";
import { fitsGroup, toMinutes } from "@/components/kiosk/booking/tee-time-booking";
import { ratesForSlot, teeSheetFor } from "@/data/booking";
import { PARTS, PartHeading, type Sheet, WithRates, demoSheet } from "./layouts";

/**
 * Deals on the tee times (Dec 29), starting with twilight.
 *
 * Nothing here is an invented price. The tee sheet already charges less late in
 * the day; the crossed-out price is what the same round costs that morning. The
 * last-minute price is the one exception, and is only an example.
 */

/** Twilight starts at 5 PM in these screens, so 18 holes get the deal too. */
export const TWILIGHT_FROM = 17 * 60;
const isTwilight = (slot: TeeTimeSlot) => toMinutes(slot.time) >= TWILIGHT_FROM;

/** What a round costs that day before any deal: its highest cart price. */
const dayPrice = (date: Date, holes: 9 | 18) =>
    Math.max(
        ...teeSheetFor(date, new Date(date.getFullYear(), date.getMonth(), date.getDate()))
            .filter((s) => s.holes === holes)
            .map((s) => s.priceCents),
    );

/** The usual price of a rate: the day's price, less the same cart fee. */
const usualPrice = (rate: TeeTimeSlot, slot: TeeTimeSlot, date: Date) => {
    const cart = ratesForSlot(slot, date).find((r) => r.holes === rate.holes && r.transport === "cart");
    return dayPrice(date, rate.holes) - ((cart?.priceCents ?? rate.priceCents) - rate.priceCents);
};

const twilightRate =
    (date: Date) =>
    (rate: TeeTimeSlot, slot: TeeTimeSlot): BookingDeal | undefined => {
        if (!isTwilight(slot)) return undefined;
        const wasCents = usualPrice(rate, slot, date);
        return wasCents > rate.priceCents ? { kind: "flame", label: `Save ${wholePrice(wasCents - rate.priceCents)}`, wasCents } : undefined;
    };

const DealNote = ({ title, text }: { title: string; text: string }) => (
    <p className="flex items-center gap-3 rounded-2xl bg-utility-orange-50 px-4 py-3 text-lg text-secondary">
        <FlameIcon isFilled className="size-8 text-utility-orange-600" />
        <span>
            <b className="font-bold text-primary">{title}</b> {text}
        </span>
    </p>
);

/** Twilight as its own warm panel: one heading with the flame and both prices, then plain times. */
const TwilightSection = ({ slots, date, openId, onOpen }: { slots: TeeTimeSlot[]; date: Date; openId?: string; onOpen: (slot: TeeTimeSlot) => void }) => {
    const cheapest = slots.reduce((a, b) => (b.priceCents < a.priceCents ? b : a));
    const varies = slots.some((s) => s.priceCents !== cheapest.priceCents);
    const walking = ratesForSlot(cheapest, date).find((r) => r.holes === cheapest.holes && r.transport === "walking");
    const was = dayPrice(date, cheapest.holes);
    const rows = [
        { icon: CartIcon, name: "With a cart", cents: cheapest.priceCents, was },
        ...(walking ? [{ icon: WalkingIcon, name: "Walking", cents: walking.priceCents, was: usualPrice(walking, cheapest, date) }] : []),
    ];
    return (
        <DealPanel
            title="Twilight deal"
            hint="From 5 PM"
            aside={
                <span className="flex flex-col gap-0.5">
                    {rows.map(({ icon: Icon, name, cents, was: usual }) => (
                        <span key={name} className="flex items-baseline justify-end gap-2 tabular-nums">
                            <Icon aria-label={name} className="size-6 self-center text-utility-orange-600" />
                            {varies && <span className="text-base text-secondary">from</span>}
                            <span className="text-xl font-bold text-utility-orange-700">{wholePrice(cents)}</span>
                            <WasPrice cents={usual} className="text-base" />
                        </span>
                    ))}
                </span>
            }
        >
            <div className="grid grid-cols-3 gap-2.5">
                {slots.map((slot) => (
                    <TeeTimeTile
                        key={slot.id}
                        slot={slot}
                        size="sm"
                        showPrice={false}
                        showCorner={false}
                        deal={{ kind: "flame", label: "Twilight deal", wasCents: was }}
                        isSelected={slot.id === openId}
                        onSelect={() => onOpen(slot)}
                    />
                ))}
            </div>
        </DealPanel>
    );
};

/** What tonight's twilight offers for the holes picked, whatever part of the day is showing. */
const useTwilightOffer = (sheet: Sheet) =>
    useMemo(() => {
        const slots = demoSheet(sheet.date).filter(
            (s) => String(s.holes) === sheet.filters.holes && isTwilight(s) && s.isAvailable !== false && fitsGroup(s, sheet.filters.golfers),
        );
        if (slots.length === 0) return null;
        return { count: slots.length, priceCents: Math.min(...slots.map((s) => s.priceCents)), wasCents: dayPrice(sheet.date, slots[0].holes) };
    }, [sheet.date, sheet.filters]);

const lastMinuteCents = (cents: number) => Math.round((cents * 0.75) / 100) * 100;

/**
 * The next times out with three or four spots still open, at 25% off. Today only, and
 * never more than two: a deal on every card is not a deal.
 */
const lastMinuteIds = (slots: TeeTimeSlot[], date: Date) =>
    date.toDateString() === new Date().toDateString()
        ? slots
              .filter((s) => s.isAvailable !== false && s.players[1] >= 3 && toMinutes(s.time) < 12 * 60)
              .slice(0, 2)
              .map((s) => s.id)
        : [];

/** B, with twilight as a deal. `top` chooses what sits above the times. */
export const DealsByPartOfDay = ({ top, ...sheet }: Sheet & { top?: "banner" | "row" }) => {
    const offer = useTwilightOffer(sheet);
    const lastMinute = top === "row" ? lastMinuteIds(sheet.slots, sheet.date) : [];
    // A last-minute time carries its lower price everywhere it goes, the rates step included.
    const slots = sheet.slots.map((s) => (lastMinute.includes(s.id) ? { ...s, priceCents: lastMinuteCents(s.priceCents) } : s));
    const wasOf = new Map(sheet.slots.map((s) => [s.id, s.priceCents]));
    const isAll = sheet.filters.time === "all";
    const goToTwilight = () => sheet.setFilters({ time: "twilight" });

    return (
        <WithRates
            sheet={sheet}
            dealFor={(rate, slot) => {
                if (!lastMinute.includes(slot.id)) return twilightRate(sheet.date)(rate, slot);
                if (rate.holes !== slot.holes) return undefined;
                const off = wasOf.get(slot.id)! - slot.priceCents;
                return { kind: "flame", label: `Save ${wholePrice(off)}`, wasCents: rate.priceCents + off };
            }}
            noteFor={(slot) =>
                isTwilight(slot) ? (
                    <DealNote title="Twilight deal." text="Lower prices from 5 PM." />
                ) : lastMinute.includes(slot.id) ? (
                    <DealNote title="Last-minute deal." text="Going out soon, so 18 holes cost less." />
                ) : null
            }
        >
            {(open, openId) => (
                <div className="flex flex-col gap-9">
                    {top === "banner" && isAll && offer && (
                        <DealBanner
                            title="Twilight deal"
                            detail={`${sheet.filters.holes} holes from 5 PM · ${offer.count} ${offer.count === 1 ? "time" : "times"}`}
                            priceCents={offer.priceCents}
                            wasCents={offer.wasCents}
                            onSelect={goToTwilight}
                        />
                    )}
                    {top === "row" && isAll && (offer || lastMinute.length > 0) && (
                        <DealPanel title="Hot deals">
                            <div className="grid grid-cols-3 gap-2.5">
                                {slots
                                    .filter((s) => lastMinute.includes(s.id))
                                    .map((slot) => (
                                        <DealPick
                                            key={slot.id}
                                            name="Last minute"
                                            time={slot.time}
                                            cents={slot.priceCents}
                                            was={wasOf.get(slot.id)!}
                                            isSelected={slot.id === openId}
                                            onSelect={() => open(slot)}
                                        />
                                    ))}
                                {offer && <DealPick name="From" time="5:00 PM" cents={offer.priceCents} was={offer.wasCents} onSelect={goToTwilight} />}
                            </div>
                        </DealPanel>
                    )}
                    {PARTS.filter((p) => p.from < TWILIGHT_FROM).map((part) => {
                        const inPart = slots.filter((s) => toMinutes(s.time) >= part.from && toMinutes(s.time) < part.to);
                        if (inPart.length === 0) return null;
                        const usual = inPart.filter((s) => !lastMinute.includes(s.id));
                        return (
                            <section key={part.id} aria-label={part.label} className="flex flex-col gap-4">
                                <PartHeading part={part} slots={usual.length ? usual : inPart} date={sheet.date} />
                                <div className="grid grid-cols-3 gap-3">
                                    {inPart.map((slot) => (
                                        <TeeTimeTile
                                            key={slot.id}
                                            slot={slot}
                                            size="sm"
                                            showPrice={false}
                                            deal={
                                                lastMinute.includes(slot.id)
                                                    ? { kind: "flame", label: "Last-minute deal", wasCents: wasOf.get(slot.id) }
                                                    : undefined
                                            }
                                            isSelected={slot.id === openId}
                                            onSelect={() => open(slot)}
                                        />
                                    ))}
                                </div>
                            </section>
                        );
                    })}
                    {slots.some(isTwilight) && <TwilightSection slots={slots.filter(isTwilight)} date={sheet.date} openId={openId} onOpen={open} />}
                </div>
            )}
        </WithRates>
    );
};

/** A, with a flame and a crossed-out price on each twilight card. No banner, no panel. */
export const DealsTimeFirst = (sheet: Sheet) => (
    <WithRates
        sheet={sheet}
        dealFor={twilightRate(sheet.date)}
        noteFor={(slot) => isTwilight(slot) && <DealNote title="Twilight deal." text="Lower prices from 5 PM." />}
    >
        {(open, openId) => (
            <div className="grid grid-cols-2 gap-x-3 gap-y-4">
                {sheet.slots.map((slot) => (
                    <TeeTimeTile
                        key={slot.id}
                        slot={slot}
                        deal={isTwilight(slot) ? { kind: "flame", label: "Twilight deal", wasCents: dayPrice(sheet.date, slot.holes) } : undefined}
                        isSelected={slot.id === openId}
                        onSelect={() => open(slot)}
                    />
                ))}
            </div>
        )}
    </WithRates>
);
