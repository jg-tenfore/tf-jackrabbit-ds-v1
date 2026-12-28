"use client";

import { type ReactNode, useMemo, useState } from "react";
import { ChevronRight } from "@untitledui/icons";
import { BookingCard, CardTime, RateRow, StartTimeTile, TeeTimeTile, golfersLabel, wholePrice } from "@/components/kiosk/booking/booking-card";
import { ACTIVITY_DAY_PARTS, DAY_PARTS, type DayRates, RateHeading, TimeRateRow } from "@/components/kiosk/booking/booking-day-parts";
import type { BookingDeal } from "@/components/kiosk/booking/booking-deals";
import { AllDayIcon, type BookingIconProps, CartIcon, HolesIcon, WalkingIcon } from "@/components/kiosk/booking/booking-icons";
import { KioskDatePicker } from "@/components/kiosk/booking/kiosk-date-picker";
import type { TeeTimeSlot } from "@/components/kiosk/booking/slot-card";
import { TeeTimeBooking, fitsGroup, toMinutes } from "@/components/kiosk/booking/tee-time-booking";
import { DialogSplitFooter, KioskDialog } from "@/components/kiosk/modals/kiosk-dialog";
import { ScrollFade } from "@/components/kiosk/scroll-fade";
import { LAST_18_START, ratesForSlot, teeSheetFor } from "@/data/booking";
import { cx } from "@/utils/cx";

/**
 * The Dec 29 tee time layouts. A to D sit inside the real Book a time screen,
 * so its filters, calendar and rates all work; only the times are drawn
 * differently. E replaces the left panel as well.
 */

/** Who the demo times take, in turn, so every range shows on the first screen: open to all, pairs and up, and the last spot in a group. */
const WHO_FITS: TeeTimeSlot["players"][] = [
    [1, 4],
    [1, 2],
    [1, 1],
    [2, 4],
    [1, 3],
    [1, 4],
    [1, 2],
    [2, 4],
    [1, 3],
    [1, 1],
    [1, 4],
];

/** Today's sheet as it stands at 10:10 in the morning, so a story looks the same all day. */
export const demoSheet = (date: Date): TeeTimeSlot[] => {
    const now = new Date();
    return teeSheetFor(date, new Date(now.getFullYear(), now.getMonth(), now.getDate(), 10, 10)).map((slot, i) => ({
        ...slot,
        players: WHO_FITS[i % WHO_FITS.length],
    }));
};

export type Sheet = Parameters<NonNullable<Parameters<typeof TeeTimeBooking>[0]["renderSlots"]>>[0];

export const PARTS = DAY_PARTS;

const walkingRate = (slot: TeeTimeSlot, date: Date) => ratesForSlot(slot, date).find((r) => r.holes === slot.holes && r.transport === "walking");

/** The rate step with the new rows: one icon and one price per way to play. */
export const RateDialog = ({
    slot,
    date,
    dealFor,
    note,
    onClose,
    onConfirm,
}: {
    slot: TeeTimeSlot;
    date: Date;
    /** The deal on a rate, and the line about it above the rates. */
    dealFor?: (rate: TeeTimeSlot) => BookingDeal | undefined;
    note?: ReactNode;
    onClose: () => void;
    onConfirm: (rate: TeeTimeSlot) => void;
}) => {
    const rates = ratesForSlot(slot, date);
    const [selectedId, setSelectedId] = useState(rates[0].id);
    const selected = rates.find((r) => r.id === selectedId);
    return (
        <KioskDialog
            isOpen
            onOpenChange={(open) => !open && onClose()}
            onClose={onClose}
            title={slot.time}
            subtitle={`${date.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })} · ${golfersLabel(slot.players)}`}
            footerLayout="split"
            footer={<DialogSplitFooter confirmLabel="Continue" onCancel={onClose} onConfirm={() => selected && onConfirm(selected)} />}
        >
            <div className="flex flex-col gap-3">
                {note}
                {rates.map((rate) => (
                    <RateRow key={rate.id} rate={rate} deal={dealFor?.(rate)} isSelected={rate.id === selectedId} onSelect={() => setSelectedId(rate.id)} />
                ))}
            </div>
        </KioskDialog>
    );
};

/** A layout, plus the new rate step it opens. */
export const WithRates = ({
    sheet,
    dealFor,
    noteFor,
    children,
}: {
    sheet: Pick<Sheet, "date" | "pickRate">;
    dealFor?: (rate: TeeTimeSlot, slot: TeeTimeSlot) => BookingDeal | undefined;
    noteFor?: (slot: TeeTimeSlot) => ReactNode;
    children: (open: (slot: TeeTimeSlot) => void, openId?: string) => ReactNode;
}) => {
    const [slot, setSlot] = useState<TeeTimeSlot | null>(null);
    const [chosen, setChosen] = useState<string>();
    return (
        <>
            {children(setSlot, slot?.id ?? chosen)}
            {slot && (
                <RateDialog
                    slot={slot}
                    date={sheet.date}
                    dealFor={dealFor && ((rate) => dealFor(rate, slot))}
                    note={noteFor?.(slot)}
                    onClose={() => setSlot(null)}
                    onConfirm={(rate) => {
                        setChosen(slot.id);
                        setSlot(null);
                        sheet.pickRate(rate);
                    }}
                />
            )}
        </>
    );
};

/** What is true of every time below, said once instead of on every card. */
const SheetLine = ({ slots, holes }: { slots: TeeTimeSlot[]; holes: 9 | 18 }) => (
    <p className="flex items-center gap-2 pb-4 text-lg text-secondary">
        <HolesIcon holes={holes} className="text-fg-brand-primary" />
        <span className="font-semibold">{holes} holes with a cart</span>
        <span className="text-tertiary">
            · {slots.length} {slots.length === 1 ? "time" : "times"}
        </span>
    </p>
);

/** A: the same two columns. The time leads, and what repeats moves above the times. */
export const TimeFirst = (sheet: Sheet) => (
    <WithRates sheet={sheet}>
        {(open, openId) => (
            <div>
                <SheetLine slots={sheet.slots} holes={sheet.filters.holes === "9" ? 9 : 18} />
                <div className="grid grid-cols-2 gap-3">
                    {sheet.slots.map((slot) => (
                        <TeeTimeTile key={slot.id} slot={slot} isSelected={slot.id === openId} onSelect={() => open(slot)} />
                    ))}
                </div>
            </div>
        )}
    </WithRates>
);

/** The heading B gives each part of the day: when it is, and what it costs. */
export const PartHeading = ({
    part: { label, hint, icon: Icon },
    slots,
    date,
}: {
    part: Pick<(typeof PARTS)[number], "label" | "hint" | "icon">;
    slots: TeeTimeSlot[];
    date: Date;
}) => {
    const walking = walkingRate(slots[0], date);
    return (
        <header className="flex items-center gap-3">
            <Icon className="size-9 text-fg-brand-primary" />
            <span className="flex flex-1 flex-col">
                <span className="text-2xl font-bold text-primary">{label}</span>
                <span className="text-base text-tertiary">{hint}</span>
            </span>
            <span className="flex flex-col gap-0.5 text-lg font-semibold text-primary tabular-nums">
                <span className="flex items-center gap-2">
                    <CartIcon aria-label="With a cart" className="size-6 text-fg-brand-primary" />
                    {wholePrice(slots[0].priceCents)}
                </span>
                {walking && (
                    <span className="flex items-center gap-2">
                        <WalkingIcon aria-label="Walking" className="size-6 text-fg-brand-primary" />
                        {wholePrice(walking.priceCents)}
                    </span>
                )}
            </span>
        </header>
    );
};

/** B: a heading per part of the day carries the price, so a time is only a time. */
export const ByPartOfDay = (sheet: Sheet) => (
    <WithRates sheet={sheet}>
        {(open, openId) => (
            <div className="flex flex-col gap-9">
                {PARTS.map((part) => {
                    const slots = sheet.slots.filter((s) => toMinutes(s.time) >= part.from && toMinutes(s.time) < part.to);
                    if (slots.length === 0) return null;
                    return (
                        <section key={part.id} aria-label={part.label} className="flex flex-col gap-4">
                            <PartHeading part={part} slots={slots} date={sheet.date} />
                            <div className="grid grid-cols-3 gap-3">
                                {slots.map((slot) => (
                                    <TeeTimeTile
                                        key={slot.id}
                                        slot={slot}
                                        size="sm"
                                        showPrice={false}
                                        isSelected={slot.id === openId}
                                        onSelect={() => open(slot)}
                                    />
                                ))}
                            </div>
                        </section>
                    );
                })}
            </div>
        )}
    </WithRates>
);

/** What one golfer pays at a time, riding and walking, for the holes picked. */
const ratesFor = (slot: TeeTimeSlot, holes: number, date: Date) => {
    const rates = ratesForSlot(slot, date).filter((r) => r.holes === holes);
    const find = (way: "cart" | "walking") => rates.find((r) => r.transport === way);
    return { cart: find("cart"), walking: find("walking") };
};

const asRates = ({ cart, walking }: ReturnType<typeof ratesFor>): DayRates => ({
    cart: cart && { cents: cart.priceCents },
    walking: walking && { cents: walking.priceCents },
});

/** The morning's rates that day, which the later parts are compared with. */
const morningRates = (holes: number, date: Date) => {
    const first = teeSheetFor(date, new Date(date.getFullYear(), date.getMonth(), date.getDate())).find((s) => toMinutes(s.time) < 12 * 60 && s.holes >= holes);
    return first ? asRates(ratesFor(first, holes, date)) : {};
};

/** The same rates with the usual price beside each. */
const withUsual = (rates: DayRates, usual: DayRates): DayRates => ({
    cart: rates.cart && { ...rates.cart, wasCents: usual.cart?.cents },
    walking: rates.walking && { ...rates.walking, wasCents: usual.walking?.cents },
});

/**
 * C: one row per time with both prices to tap, so there is no rate step.
 *
 * Morning, Afternoon and Twilight each head their own times with what a golfer
 * pays then. Twilight is a deal, so its heading has the flame and the morning
 * price crossed out; its rows stay plain. The rows follow the left panel: the holes picked, and the
 * total for the golfers picked. A price already chosen stays chosen and changes too.
 */
export const RowPerTime = (sheet: Sheet) => {
    const [chosen, setChosen] = useState<{ slotId: string; way: "cart" | "walking" }>();
    const holes = Number(sheet.filters.holes);
    const golfers = sheet.filters.golfers === "any" ? 1 : Number(sheet.filters.golfers);
    const morning = useMemo(() => morningRates(holes, sheet.date), [holes, sheet.date]);
    // 18 holes stop partway through twilight, so its last row offers the 9-hole times after that.
    const lateNines = useMemo(
        () =>
            holes === 18
                ? demoSheet(sheet.date).filter((s) => toMinutes(s.time) > LAST_18_START && s.isAvailable !== false && fitsGroup(s, sheet.filters.golfers))
                : [],
        [holes, sheet.filters.golfers, sheet.date],
    );

    return (
        <div className="flex flex-col gap-6">
            {PARTS.map((part) => {
                const slots = sheet.slots.filter((s) => toMinutes(s.time) >= part.from && toMinutes(s.time) < part.to);
                if (slots.length === 0) return null;
                const rates = asRates(ratesFor(slots[0], holes, sheet.date));
                const saving = morning.cart && rates.cart ? morning.cart.cents - rates.cart.cents : 0;
                const isDeal = part.id === "twilight" && saving > 0;
                return (
                    <section key={part.id} aria-label={part.label}>
                        <RateHeading
                            {...part}
                            icon={isDeal ? undefined : part.icon}
                            rates={isDeal ? withUsual(rates, morning) : rates}
                            savingCents={saving}
                            stickyTop={sheet.stickyTop}
                        />
                        <div className="flex flex-col gap-3">
                            {golfers > 1 && (
                                <p className="-mb-1 pr-3 text-right text-base font-semibold text-secondary">
                                    Total for {golfers} golfers, {holes} holes
                                </p>
                            )}
                            {slots.map((slot) => {
                                const own = ratesFor(slot, holes, sheet.date);
                                return (
                                    <TimeRateRow
                                        key={slot.id}
                                        slot={{ ...slot, holes: holes as 9 | 18 }}
                                        rates={asRates(own)}
                                        golfers={golfers}
                                        selected={chosen?.slotId === slot.id ? chosen.way : undefined}
                                        onSelect={(way) => {
                                            setChosen({ slotId: slot.id, way });
                                            sheet.pickRate(own[way]!);
                                        }}
                                    />
                                );
                            })}
                            {part.id === "twilight" && lateNines.length > 0 && (
                                <BookingCard
                                    onSelect={() => sheet.setFilters({ holes: "9", time: "twilight" })}
                                    label="After 5:48, 9 holes only. See 9-hole times"
                                    className="items-center gap-4 px-4 py-4"
                                >
                                    <HolesIcon holes={9} className="size-9 text-fg-brand-primary" />
                                    <span className="flex flex-1 flex-col">
                                        <span className="text-xl font-semibold text-primary">After 5:48, 9 holes only</span>
                                        <span className="text-base text-tertiary">
                                            {lateNines.length} {lateNines.length === 1 ? "time" : "times"} from{" "}
                                            {wholePrice(Math.min(...lateNines.map((s) => s.priceCents)))} per golfer
                                        </span>
                                    </span>
                                    <ChevronRight aria-hidden="true" className="size-6 text-fg-quaternary" />
                                </BookingCard>
                            )}
                        </div>
                    </section>
                );
            })}
        </div>
    );
};

/** "1-4 play" or "1 golfer", for a tile too narrow for "golfers". */
const shortGolfers = ([least, most]: TeeTimeSlot["players"]) => (most === 1 ? "1 golfer" : `${least === most ? most : `${least}-${most}`} play`);

/** D: one line per hour, only the minutes to tap. The whole day in the fewest screens. */
export const ByTheHour = (sheet: Sheet) => {
    const hours = useMemo(() => {
        const map = new Map<number, TeeTimeSlot[]>();
        sheet.slots.forEach((slot) => {
            const hour = Math.floor(toMinutes(slot.time) / 60);
            map.set(hour, [...(map.get(hour) ?? []), slot]);
        });
        return [...map.entries()];
    }, [sheet.slots]);

    return (
        <WithRates sheet={sheet}>
            {(open, openId) => (
                <div className="flex flex-col">
                    {hours.map(([hour, slots]) => {
                        const period = slots[0].time.split(" ")[1];
                        return (
                            <section
                                key={hour}
                                aria-label={`${hour % 12 || 12} ${period}`}
                                className="flex gap-3 border-t border-secondary py-4 first:border-t-0 first:pt-0"
                            >
                                <header className="flex w-[84px] shrink-0 flex-col pt-2">
                                    <CardTime time={`${hour % 12 || 12} ${period}`} className="text-[28px] leading-8 text-primary" />
                                    <span className="pt-1 text-lg font-semibold text-secondary tabular-nums">{wholePrice(slots[0].priceCents)}</span>
                                </header>
                                <div className="grid flex-1 grid-cols-4 gap-2">
                                    {slots.map((slot) => {
                                        const isAvailable = slot.isAvailable !== false;
                                        return (
                                            <BookingCard
                                                key={slot.id}
                                                isAvailable={isAvailable}
                                                isSelected={slot.id === openId}
                                                onSelect={() => open(slot)}
                                                label={`${slot.time}, ${isAvailable ? golfersLabel(slot.players) : "on hold"}`}
                                                className="h-[72px] flex-col items-center justify-center gap-0.5 rounded-xl"
                                            >
                                                <span
                                                    className={cx(
                                                        "text-[22px] leading-7 font-bold tabular-nums",
                                                        isAvailable ? "text-primary" : "text-tertiary",
                                                    )}
                                                >
                                                    :{slot.time.split(" ")[0].split(":")[1]}
                                                </span>
                                                <span className="text-sm font-medium text-tertiary">
                                                    {isAvailable ? shortGolfers(slot.players) : "On hold"}
                                                </span>
                                            </BookingCard>
                                        );
                                    })}
                                </div>
                            </section>
                        );
                    })}
                </div>
            )}
        </WithRates>
    );
};

const Segments = <T extends string>({
    label,
    options,
    value,
    onChange,
    className,
}: {
    label: string;
    options: { id: T; label: ReactNode; name?: string }[];
    value: T;
    onChange: (id: T) => void;
    className?: string;
}) => (
    <div className={cx("flex flex-col gap-2", className)}>
        <span className="text-base font-semibold text-secondary">{label}</span>
        <div role="group" aria-label={label} className="flex h-16 overflow-hidden rounded-xl bg-primary ring-1 ring-border-primary ring-inset">
            {options.map((option) => (
                <button
                    key={option.id}
                    type="button"
                    aria-pressed={option.id === value}
                    aria-label={option.name}
                    onClick={() => onChange(option.id)}
                    className={cx(
                        "flex flex-1 items-center justify-center gap-2 border-r border-primary text-lg font-semibold transition duration-100 ease-linear last:border-r-0",
                        option.id === value ? "bg-brand-solid text-white" : "text-secondary active:bg-secondary",
                    )}
                >
                    {option.label}
                </button>
            ))}
        </div>
    </div>
);

type PartId = "all" | "morning" | "afternoon" | "twilight";
const TABS: { id: PartId; label: string; icon: (props: BookingIconProps) => ReactNode }[] = [
    { id: "all", label: "All day", icon: AllDayIcon },
    ...PARTS.map((p) => ({ id: p.id as PartId, label: p.label, icon: p.icon })),
];

/** E: no left panel. Its choices go across the top, and the times get the full width. */
export const FiltersOnTop = ({ dateMode = "week" }: { dateMode?: "week" | "month" }) => {
    const [date, setDate] = useState(new Date());
    const [mode, setMode] = useState(dateMode);
    const [golfers, setGolfers] = useState("any");
    const [holes, setHoles] = useState<"18" | "9">("18");
    const [part, setPart] = useState<PartId>("all");
    const slots = useMemo(() => {
        const range = PARTS.find((p) => p.id === part);
        return demoSheet(date).filter((s) => {
            const m = toMinutes(s.time);
            return String(s.holes) === holes && fitsGroup(s, golfers) && (!range || (m >= range.from && m < range.to));
        });
    }, [date, golfers, holes, part]);

    return (
        <div className="relative flex h-full w-full flex-col">
            <header className="flex flex-col gap-2 px-8 pt-14">
                <h1 className="text-5xl font-bold text-primary">Book a time</h1>
                <p className="text-lg text-tertiary">Browse tee times and book today or in advance</p>
            </header>
            <ScrollFade className="mt-4" contentClassName="flex flex-col pt-2 pr-4 pb-8 pl-8">
                <KioskDatePicker selected={date} onSelect={setDate} stripLength={7} mode={mode} onModeChange={setMode} className="pb-6" />
                <div className="sticky -top-px z-10 -mx-1 flex flex-col gap-4 bg-primary px-1 pt-px pb-5">
                    <div className="flex gap-4">
                        <Segments
                            label="Golfers"
                            className="flex-[5]"
                            value={golfers}
                            onChange={setGolfers}
                            options={[{ id: "any", label: "Any" }, ...["1", "2", "3", "4"].map((n) => ({ id: n, label: n }))]}
                        />
                        <Segments
                            label="Holes"
                            className="flex-[3]"
                            value={holes}
                            onChange={setHoles}
                            options={(["18", "9"] as const).map((h) => ({
                                id: h,
                                name: `${h} holes`,
                                label: (
                                    <>
                                        <HolesIcon holes={h === "9" ? 9 : 18} />
                                        {h}
                                    </>
                                ),
                            }))}
                        />
                    </div>
                    <div role="group" aria-label="Part of the day" className="grid grid-cols-4 border-b border-secondary">
                        {TABS.map(({ id, label, icon: Icon }) => (
                            <button
                                key={id}
                                type="button"
                                aria-pressed={id === part}
                                onClick={() => setPart(id)}
                                className={cx(
                                    "-mb-px flex h-[76px] flex-col items-center justify-center gap-1 border-b-[3px] text-base font-semibold transition duration-100 ease-linear active:bg-secondary",
                                    id === part ? "border-brand text-brand-secondary" : "border-transparent text-tertiary",
                                )}
                            >
                                <Icon className="size-7" />
                                {label}
                            </button>
                        ))}
                    </div>
                </div>
                <WithRates sheet={{ date, pickRate: () => {} }}>
                    {(open, openId) =>
                        slots.length === 0 ? (
                            <p className="py-16 text-center text-lg text-tertiary">No tee times match. Try fewer golfers, another time or another day.</p>
                        ) : (
                            <div className="grid grid-cols-3 gap-3">
                                {slots.map((slot) => (
                                    <TeeTimeTile key={slot.id} slot={slot} isSelected={slot.id === openId} onSelect={() => open(slot)} />
                                ))}
                            </div>
                        )
                    }
                </WithRates>
            </ScrollFade>
        </div>
    );
};

/** Bay and court start times under part-of-day headings, booked ones marked. */
export const StartTimesByPart = ({
    times,
    booked = [],
    value,
    onSelect,
}: {
    times: string[];
    booked?: string[];
    value?: string | null;
    onSelect: (time: string) => void;
}) => (
    <div className="flex flex-col gap-7">
        {ACTIVITY_DAY_PARTS.map(({ id, label, icon: Icon, from, to }) => {
            const inPart = times.filter((t) => toMinutes(t) >= from && toMinutes(t) < to);
            if (inPart.length === 0) return null;
            return (
                <section key={id} aria-label={label} className="flex flex-col gap-3">
                    <h3 className="flex items-center gap-2.5 text-2xl font-bold text-primary">
                        <Icon className="size-8 text-fg-brand-primary" />
                        {label}
                    </h3>
                    <div className="grid grid-cols-3 gap-3">
                        {inPart.map((time) => (
                            <StartTimeTile
                                key={time}
                                time={time}
                                isAvailable={!booked.includes(time)}
                                isSelected={time === value}
                                onSelect={() => onSelect(time)}
                            />
                        ))}
                    </div>
                </section>
            );
        })}
    </div>
);
