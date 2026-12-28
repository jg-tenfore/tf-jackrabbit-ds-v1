"use client";

import type { ReactNode } from "react";
import { PICKLEBALL_CONFIG, SIMULATOR_CONFIG } from "@/components/kiosk/booking/activity-config";
import { ActivityDurationList, ActivityResourceCard } from "@/components/kiosk/booking/activity-step-screens";
import { LengthRow, RateRow, ResourceRow, StartTimeTile, TeeTimeTile } from "@/components/kiosk/booking/booking-card";
import { DAY_PARTS, type DayRates, DealPick, RateHeading, TimeRateRow } from "@/components/kiosk/booking/booking-day-parts";
import { DealBanner, DealPanel, HourlyDealPrice, WasPrice } from "@/components/kiosk/booking/booking-deals";
import { SlotCard, SlotMeta, type TeeTimeSlot, TimeSlotCard } from "@/components/kiosk/booking/slot-card";
import { cx } from "@/utils/cx";

/**
 * The slot cards board: each kind of card in its three states (open, chosen,
 * not bookable), today's beside the new one, at the width the kiosk gives them.
 * Reference only; no screen uses it.
 */
const tee = (id: string, time: string, open: number, extra: Partial<TeeTimeSlot> = {}): TeeTimeSlot => ({
    id,
    time,
    rateName: "18 Holes",
    priceCents: 12000,
    holes: 18,
    players: [1, open],
    transport: "cart",
    ...extra,
});

const TEE = [tee("a", "10:48 AM", 4), tee("b", "11:06 AM", 1), tee("c", "11:12 AM", 3, { isAvailable: false })];
const RATES = [tee("r1", "10:48 AM", 4), tee("r2", "10:48 AM", 4, { transport: "walking", rateName: "Walking", priceCents: 9500 })];
const COURSES = [
    { id: "main", name: "Main Course", note: "18 holes" },
    { id: "exec", name: "Executive 9", note: "9 holes", isAvailable: false },
];

const TodayRate = ({ rate, isSelected }: { rate: TeeTimeSlot; isSelected?: boolean }) => (
    <div className={cx("flex flex-col gap-2 rounded-xl bg-primary p-5", isSelected ? "ring-2 ring-brand" : "ring-1 ring-border-secondary")}>
        <div className="flex items-baseline justify-between gap-4">
            <span className="text-2xl font-bold text-primary">{rate.rateName}</span>
            <span className="text-2xl font-bold text-primary tabular-nums">
                ${rate.priceCents / 100}
                <sup className="text-base font-semibold">00</sup>
            </span>
        </div>
        <SlotMeta slot={rate} />
    </div>
);

/** Per golfer, as the club charges them: the cart is $25 of an 18-hole price and $15 of a 9-hole one. */
const PRICES = {
    morning: { cart: { cents: 12000 }, walking: { cents: 9500 } },
    afternoon: { cart: { cents: 9500 }, walking: { cents: 7000 } },
    twilight: { cart: { cents: 5500 }, walking: { cents: 3000 } },
} satisfies Record<string, DayRates>;
const TWILIGHT_DEAL = { cart: { cents: 5500, wasCents: 12000 }, walking: { cents: 3000, wasCents: 9500 } } satisfies DayRates;

const DAY = [
    { slot: tee("d1", "10:48 AM", 4), saving: 0 },
    { slot: tee("d2", "1:18 PM", 3, { priceCents: 9500 }), saving: 2500 },
    { slot: tee("d3", "5:24 PM", 2, { priceCents: 5500 }), saving: 6500 },
];

const HAPPY_HOUR_CENTS = 3000;
const BAY_CENTS = SIMULATOR_CONFIG.hourlyRateCents;

interface Kind {
    name: string;
    note: string;
    /** Left out when the kiosk has nothing like it today. */
    today?: ReactNode;
    next: ReactNode;
}

const KINDS: Kind[] = [
    {
        name: "Tee time",
        note: "Open, chosen, on hold",
        today: (
            <div className="grid grid-cols-2 gap-3">
                {TEE.map((slot, i) => (
                    <SlotCard key={slot.id} slot={slot} isSelected={i === 0} />
                ))}
            </div>
        ),
        next: (
            <div className="grid grid-cols-2 gap-3">
                {TEE.map((slot, i) => (
                    <TeeTimeTile key={slot.id} slot={slot} isSelected={i === 0} />
                ))}
            </div>
        ),
    },
    {
        name: "Tee time with rates",
        note: "Both prices to tap, no rates step",
        next: (
            <div className="flex flex-col gap-3">
                {TEE.map((slot, i) => (
                    <TimeRateRow key={slot.id} slot={slot} rates={PRICES.morning} selected={i === 0 ? "cart" : undefined} />
                ))}
            </div>
        ),
    },
    {
        name: "Start time",
        note: "Bays and courts",
        today: (
            <div className="grid grid-cols-3 gap-3">
                <TimeSlotCard time="1:00 PM" />
                <TimeSlotCard time="1:30 PM" isSelected />
                <TimeSlotCard time="2:00 PM" isAvailable={false} />
            </div>
        ),
        next: (
            <div className="grid grid-cols-3 gap-3">
                <StartTimeTile time="1:00 PM" />
                <StartTimeTile time="1:30 PM" isSelected />
                <StartTimeTile time="2:00 PM" isAvailable={false} />
            </div>
        ),
    },
    {
        name: "Length",
        note: "Bays and courts",
        today: (
            <ActivityDurationList
                title=""
                value={2}
                options={[
                    { hours: 1, label: "1 hour bay time" },
                    { hours: 2, label: "2 hours bay time" },
                ]}
            />
        ),
        next: (
            <div className="flex flex-col gap-3">
                <LengthRow hours={1} endsAt="2:00 PM" priceCents={4600} />
                <LengthRow hours={2} endsAt="3:00 PM" priceCents={9200} isSelected />
            </div>
        ),
    },
    ...(
        [
            ["Bay", "bay", SIMULATOR_CONFIG],
            ["Court", "court", PICKLEBALL_CONFIG],
        ] as const
    ).map(([name, kind, config]) => {
        const resources = kind === "bay" ? [config.resources[0], config.resources[2], config.resources[3]] : config.resources;
        const priceCents = config.hourlyRateCents * 2;
        return {
            name,
            note: kind === "bay" ? "Golf simulators" : "Pickleball",
            today: (
                <div className="grid grid-cols-2 gap-3">
                    {resources.map((r, i) => (
                        <ActivityResourceCard
                            key={r.id}
                            isSelected={i === 0}
                            resource={{ ...r, maxParticipants: config.maxGroupSize, priceCents, rateNote: `$${config.hourlyRateCents / 100}.00 / hr` }}
                        />
                    ))}
                </div>
            ),
            next: (
                <div className="flex flex-col gap-3">
                    {resources.map((r, i) => (
                        <ResourceRow
                            key={r.id}
                            kind={kind}
                            name={r.name}
                            note={r.note}
                            maxPeople={config.maxGroupSize}
                            priceCents={priceCents}
                            priceNote="for 2 hours"
                            isAvailable={r.isAvailable}
                            isSelected={i === 0}
                        />
                    ))}
                </div>
            ),
        };
    }),
    {
        name: "Course",
        note: "Clubs with more than one",
        today: (
            <div className="grid grid-cols-2 gap-3">
                {COURSES.map((c, i) => (
                    <ActivityResourceCard
                        key={c.id}
                        isSelected={i === 0}
                        resource={{ ...c, maxParticipants: 4, priceCents: 12000, rateNote: "18 Holes · per player" }}
                    />
                ))}
            </div>
        ),
        next: (
            <div className="flex flex-col gap-3">
                {COURSES.map((c, i) => (
                    <ResourceRow
                        key={c.id}
                        kind="course"
                        name={c.name}
                        note={c.note}
                        priceCents={12000}
                        priceNote="per golfer"
                        isAvailable={c.isAvailable}
                        isSelected={i === 0}
                    />
                ))}
            </div>
        ),
    },
    {
        name: "Rate",
        note: "After a tee time is tapped",
        today: (
            <div className="flex flex-col gap-4">
                {RATES.map((r, i) => (
                    <TodayRate key={r.id} rate={r} isSelected={i === 0} />
                ))}
            </div>
        ),
        next: (
            <div className="flex flex-col gap-3">
                {RATES.map((r, i) => (
                    <RateRow key={r.id} rate={r} isSelected={i === 0} />
                ))}
            </div>
        ),
    },
];

/** The price through the day, as option C heads it. */
const DAY_KINDS: Kind[] = [
    {
        name: "Part of the day",
        note: "What a golfer pays then, above its times",
        today: (
            <div className="grid grid-cols-2 gap-3">
                {DAY.map(({ slot }) => (
                    <SlotCard key={slot.id} slot={slot} />
                ))}
            </div>
        ),
        next: (
            <div className="flex flex-col gap-4">
                {DAY_PARTS.map((part, i) => {
                    const rates = PRICES[part.id as keyof typeof PRICES];
                    // The flame and usual prices sit on the heading only, so the rows stay plain.
                    const heading = part.id === "twilight" ? { icon: undefined, rates: TWILIGHT_DEAL } : { rates };
                    return (
                        <div key={part.id}>
                            <RateHeading {...part} {...heading} savingCents={DAY[i].saving} />
                            <TimeRateRow slot={DAY[i].slot} rates={rates} />
                        </div>
                    );
                })}
            </div>
        ),
    },
    {
        name: "For a group",
        note: "3 golfers picked: rows show the total",
        next: (
            <div>
                <RateHeading {...DAY_PARTS[1]} rates={PRICES.afternoon} savingCents={2500} />
                <p className="pr-3 pb-2 text-right text-base font-semibold text-secondary">Total for 3 golfers, 18 holes</p>
                <TimeRateRow slot={DAY[1].slot} rates={PRICES.afternoon} golfers={3} selected="cart" />
            </div>
        ),
    },
];

/** Deals and specials. Orange with a flame is a lower price; green is something extra, or depends on who books. */
const DEAL_KINDS: Kind[] = [
    {
        name: "Twilight, with rates",
        note: "The flame and both usual prices in the heading",
        next: (
            <div>
                <RateHeading label="Twilight deal" hint="From 5 PM" rates={TWILIGHT_DEAL} />
                <div className="flex flex-col gap-3">
                    <TimeRateRow slot={tee("t1", "5:06 PM", 4)} rates={TWILIGHT_DEAL} selected="cart" />
                    <TimeRateRow slot={tee("t2", "5:18 PM", 1)} rates={TWILIGHT_DEAL} />
                </div>
            </div>
        ),
    },
    {
        name: "Twilight, times only",
        note: "One warm panel, and the banner that leads to it",
        next: (
            <div className="flex flex-col gap-4">
                <DealBanner title="Twilight deal" detail="18 holes from 5 PM · 8 times" priceCents={5500} wasCents={12000} />
                <DealPanel
                    title="Twilight deal"
                    hint="From 5 PM"
                    aside={
                        <span className="flex items-baseline gap-2">
                            <span className="text-2xl font-bold text-utility-orange-700 tabular-nums">$55</span>
                            <WasPrice cents={12000} className="text-base" />
                        </span>
                    }
                >
                    <div className="grid grid-cols-3 gap-2.5">
                        {[tee("p1", "5:06 PM", 4), tee("p2", "5:18 PM", 2), tee("p3", "5:24 PM", 1)].map((slot, i) => (
                            <TeeTimeTile key={slot.id} slot={{ ...slot, priceCents: 5500 }} size="sm" showPrice={false} isSelected={i === 1} />
                        ))}
                    </div>
                </DealPanel>
            </div>
        ),
    },
    {
        name: "Hot deals",
        note: "Last-minute times beside twilight",
        next: (
            <DealPanel title="Hot deals">
                <div className="grid grid-cols-3 gap-2.5">
                    <DealPick name="Last minute" time="10:30 AM" cents={9000} was={12000} isSelected />
                    <DealPick name="Last minute" time="10:42 AM" cents={9000} was={12000} />
                    <DealPick name="From" time="5:00 PM" cents={5500} was={12000} />
                </div>
            </DealPanel>
        ),
    },
    {
        name: "Happy hour",
        note: "Hourly special for bays and courts",
        next: (
            <DealPanel title="Happy hour" hint="2 to 5, Monday to Thursday" aside={<HourlyDealPrice cents={HAPPY_HOUR_CENTS} wasCents={BAY_CENTS} />}>
                <div className="grid grid-cols-3 gap-2.5">
                    <StartTimeTile time="2:00 PM" isSelected />
                    <StartTimeTile time="2:30 PM" />
                    <StartTimeTile time="3:00 PM" isAvailable={false} />
                </div>
            </DealPanel>
        ),
    },
    {
        name: "Happy hour, by length",
        note: "The same special once a start time is picked",
        next: (
            <div className="flex flex-col gap-3">
                {[1, 2].map((hours) => (
                    <LengthRow
                        key={hours}
                        hours={hours}
                        endsAt={`${2 + hours}:00 PM`}
                        priceCents={HAPPY_HOUR_CENTS * hours}
                        deal={{ kind: "flame", label: "Happy hour", wasCents: BAY_CENTS * hours }}
                        isSelected={hours === 2}
                    />
                ))}
            </div>
        ),
    },
    {
        name: "Bays and courts",
        note: "A lower price, or something included",
        next: (
            <div className="flex flex-col gap-3">
                <ResourceRow
                    kind="bay"
                    name="Caddy Cove"
                    note="Trackman 4"
                    maxPeople={6}
                    priceCents={HAPPY_HOUR_CENTS * 2}
                    priceNote="for 2 hours"
                    deal={{ kind: "flame", label: "Happy hour", wasCents: BAY_CENTS * 2 }}
                    isSelected
                />
                <ResourceRow
                    kind="court"
                    name="Court 1"
                    note="Outdoor"
                    maxPeople={4}
                    priceCents={4800}
                    priceNote="for 2 hours"
                    deal={{ kind: "gift", label: "Paddles and balls included" }}
                />
            </div>
        ),
    },
    {
        name: "Lower price",
        note: "Twilight, last minute, early bird",
        next: (
            <div className="grid grid-cols-2 gap-x-3 gap-y-4">
                <TeeTimeTile slot={tee("l1", "5:06 PM", 4, { priceCents: 5500 })} deal={{ kind: "flame", label: "Twilight deal", wasCents: 12000 }} />
                <TeeTimeTile slot={tee("l2", "10:48 AM", 3, { priceCents: 9000 })} deal={{ kind: "flame", label: "Last minute", wasCents: 12000 }} />
                <TeeTimeTile slot={tee("l3", "6:12 AM", 4, { priceCents: 9500 })} deal={{ kind: "flame", label: "Early bird", wasCents: 12000 }} />
            </div>
        ),
    },
    {
        name: "Something extra",
        note: "4 play 3 pay, range balls, lunch, member price",
        next: (
            <div className="grid grid-cols-2 gap-x-3 gap-y-4">
                <TeeTimeTile
                    slot={tee("x1", "1:18 PM", 4, { priceCents: 9500, players: [4, 4] })}
                    deal={{ kind: "group", label: "4 play, 3 pay", short: "3 pay" }}
                />
                <TeeTimeTile slot={tee("x2", "2:06 PM", 3, { priceCents: 9500 })} deal={{ kind: "bucket", label: "Bucket included", short: "+ Bucket" }} />
                <TeeTimeTile slot={tee("x3", "11:30 AM", 2)} deal={{ kind: "gift", label: "Lunch included", short: "+ Lunch" }} />
                <TeeTimeTile slot={tee("x4", "9:36 AM", 3, { priceCents: 10000 })} deal={{ kind: "member", label: "Member price", wasCents: 12000 }} />
            </div>
        ),
    },
    {
        name: "Rate with a deal",
        note: "After a deal's time is tapped",
        next: (
            <div className="flex flex-col gap-3">
                {RATES.map((r, i) => (
                    <RateRow
                        key={r.id}
                        rate={{ ...r, priceCents: r.priceCents - 6500 }}
                        deal={{ kind: "flame", label: "Save $65", wasCents: r.priceCents }}
                        isSelected={i === 0}
                    />
                ))}
            </div>
        ),
    },
];

const GROUPS: { title: string; note: string; kinds: Kind[] }[] = [
    { title: "Every card", note: "Open, chosen and not bookable.", kinds: KINDS },
    {
        title: "Rates through the day",
        note: "Morning, afternoon and twilight each show their own price. Twilight is a deal, so its heading gets the flame.",
        kinds: DAY_KINDS,
    },
    {
        title: "Deals and specials",
        note: "Orange with a flame is a lower price right now. Green is something extra, or depends on who is booking. None of these are on the kiosk today.",
        kinds: DEAL_KINDS,
    },
];

export const AllSlotCards = ({ show = "both" }: { show?: "both" | "today" | "new" }) => (
    <div className="flex flex-col gap-14 bg-primary px-8 py-10">
        {GROUPS.map((group) => {
            const kinds = show === "today" ? group.kinds.filter((k) => k.today) : group.kinds;
            if (kinds.length === 0) return null;
            // A group with nothing to compare drops the Today column.
            const isCompared = show === "both" && kinds.some((k) => k.today);
            return (
                <section key={group.title} aria-label={group.title}>
                    <header className="flex flex-col gap-1 pb-6">
                        <h2 className="text-3xl font-bold text-primary">{group.title}</h2>
                        <p className="text-lg text-tertiary">{group.note}</p>
                    </header>
                    {isCompared && (
                        <div className="grid grid-cols-[160px_463px_463px] gap-10 pb-4 text-lg font-semibold text-tertiary">
                            <span />
                            <span>Today</span>
                            <span>New</span>
                        </div>
                    )}
                    {kinds.map((kind) => (
                        <div
                            key={kind.name}
                            className={cx(
                                "grid items-start gap-10 border-t border-secondary py-8",
                                isCompared ? "grid-cols-[160px_463px_463px]" : "grid-cols-[160px_463px]",
                            )}
                        >
                            <header className="flex flex-col gap-1">
                                <h3 className="text-xl font-bold text-primary">{kind.name}</h3>
                                <p className="text-base text-tertiary">{kind.note}</p>
                            </header>
                            {(isCompared || show === "today") && <div>{kind.today ?? <p className="text-lg text-tertiary">Not on the kiosk today</p>}</div>}
                            {show !== "today" && <div>{kind.next}</div>}
                        </div>
                    ))}
                </section>
            );
        })}
    </div>
);
