import { type ReactNode, useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { GlobalNav } from "@/components/kiosk/app-chrome/global-nav";
import { type ActivityConfig, PICKLEBALL_CONFIG, SIMULATOR_CONFIG } from "@/components/kiosk/booking/activity-config";
import { ActivityBackBar, ActivityStepFrame } from "@/components/kiosk/booking/activity-step-screens";
import { ResourceRow, StartTimeTile, TeeTimeTile, wholePrice } from "@/components/kiosk/booking/booking-card";
import { type BookingDeal, DealCorner, DealPanel, DealTag, HourlyDealPrice } from "@/components/kiosk/booking/booking-deals";
import { FlameIcon } from "@/components/kiosk/booking/booking-icons";
import { BookingActionBar, StepFooter } from "@/components/kiosk/booking/booking-review-sections";
import { KioskDatePicker } from "@/components/kiosk/booking/kiosk-date-picker";
import type { TeeTimeSlot } from "@/components/kiosk/booking/slot-card";
import { TeeTimeBooking } from "@/components/kiosk/booking/tee-time-booking";
import { ACTIVITY_START_TIMES } from "@/data/booking";
import { KioskScreen } from "@/kiosk/kiosk-frame";
import { withKioskFrame, withKioskSession } from "@/kiosk/story-helpers";
import { DealsByPartOfDay, DealsTimeFirst, TWILIGHT_FROM } from "./deals";
import { StartTimesByPart, demoSheet } from "./layouts";

/**
 * **Deals, Dec 29.** Twilight first, then other kinds in the same look. Orange with a flame means the
 * price is lower right now. Green means something comes with it. In these screens twilight starts at 5 PM.
 */
const meta: Meta = {
    title: "Reviews/Dec 29 – Tee time cards/Deals",
    parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj;

const kiosk: Story["decorators"] = [withKioskSession(), withKioskFrame()];

const Screen = (props: Partial<Parameters<typeof TeeTimeBooking>[0]>) => (
    <KioskScreen
        scroll={false}
        footer={
            <StepFooter>
                <BookingActionBar backLabel="Back" onBack={() => {}} />
                <GlobalNav />
            </StepFooter>
        }
    >
        <TeeTimeBooking
            slotsForDate={demoSheet}
            twilightFrom={TWILIGHT_FROM}
            timeIcons={{ twilight: <FlameIcon isFilled aria-label="Deal" className="size-6 text-utility-orange-600" /> }}
            {...props}
        />
    </KioskScreen>
);

/** **A banner above the times.** Twilight is hours away in the morning, so the banner brings it to the first screen. Tap it to go to those times. The flame stays beside Twilight in the left panel. */
export const TwilightBanner: Story = {
    name: "1 · Twilight banner",
    decorators: kiosk,
    render: () => <Screen renderSlots={(sheet) => <DealsByPartOfDay {...sheet} top="banner" />} />,
};

/** **Where the banner goes.** Twilight gets its own warm panel, with the usual price crossed out once in the heading. Tap a time to see the saving on each rate. */
export const TwilightTimes: Story = {
    name: "2 · Twilight times",
    decorators: kiosk,
    render: () => <Screen initialFilters={{ time: "twilight" }} renderSlots={(sheet) => <DealsByPartOfDay {...sheet} top="banner" />} />,
};

/** **A row of hot deals.** Up to two last-minute times beside twilight, for a club that also wants to fill the next hour. */
export const HotDeals: Story = {
    name: "3 · Hot deals row",
    decorators: kiosk,
    render: () => <Screen renderSlots={(sheet) => <DealsByPartOfDay {...sheet} top="row" />} />,
};

/** **On the cards only.** The quietest version, on layout A: a flame on the corner and the usual price crossed out. Shown from the afternoon on. */
export const OnTheCards: Story = {
    name: "4 · On the cards only",
    decorators: kiosk,
    render: () => (
        <Screen
            slotsForDate={(date) => demoSheet(date).filter((s) => /PM$/.test(s.time) && !/^(12|1|2|3):/.test(s.time))}
            renderSlots={(sheet) => <DealsTimeFirst {...sheet} />}
        />
    ),
};

const Step = ({ config, step, subtitle, title, children }: { config: ActivityConfig; step: string; subtitle?: string; title: string; children: ReactNode }) => (
    <KioskScreen
        scroll={false}
        footer={
            <StepFooter>
                <ActivityBackBar onBack={() => {}} />
                <GlobalNav />
            </StepFooter>
        }
    >
        <ActivityStepFrame
            config={config}
            steps={[
                { id: "start-time", label: "Start time" },
                { id: "duration", label: "Duration" },
                { id: "resource", label: `${config.resourceNoun} location` },
                { id: "review", label: "Review" },
            ]}
            currentStepId={step}
            completedStepIds={step === "resource" ? ["start-time", "duration"] : []}
            subtitle={subtitle}
            showBrandCard
        >
            <div className="flex flex-col gap-6 pt-1.5">
                <h2 className="text-[26px] font-bold text-primary">{title}</h2>
                {children}
            </div>
        </ActivityStepFrame>
    </KioskScreen>
);

/** **Happy hour for bays.** The same panel for the quiet part of a weekday afternoon. The hours and price are examples. */
export const HappyHour: Story = {
    name: "5 · Happy hour for bays",
    decorators: kiosk,
    render: function HappyHourStory() {
        const [date, setDate] = useState(() => new Date());
        const [time, setTime] = useState<string | null>(null);
        const at = (label: string) => ACTIVITY_START_TIMES.indexOf(label);
        const between = (from: string, to: string) => ACTIVITY_START_TIMES.slice(at(from), at(to));
        return (
            <Step config={SIMULATOR_CONFIG} step="start-time" title="Select day and start time">
                <KioskDatePicker selected={date} onSelect={setDate} />
                <StartTimesByPart times={between("12:00 PM", "2:00 PM")} value={time} onSelect={setTime} />
                <DealPanel
                    title="Happy hour"
                    hint="2 to 5, Monday to Thursday"
                    aside={<HourlyDealPrice cents={3000} wasCents={SIMULATOR_CONFIG.hourlyRateCents} />}
                >
                    <div className="grid grid-cols-3 gap-2.5">
                        {between("2:00 PM", "5:00 PM").map((t) => (
                            <StartTimeTile key={t} time={t} isAvailable={t !== "3:30 PM"} isSelected={t === time} onSelect={() => setTime(t)} />
                        ))}
                    </div>
                </DealPanel>
                <StartTimesByPart times={between("5:00 PM", "8:00 PM")} value={time} onSelect={setTime} />
            </Step>
        );
    },
};

/** **Something included.** Court 1 is green, not orange: the price is the same and the paddles come with it. Court 3 costs less, so it gets the flame. */
export const Included: Story = {
    name: "6 · Extras included",
    decorators: kiosk,
    render: function IncludedStory() {
        const [picked, setPicked] = useState("court-1");
        const deals: Record<string, BookingDeal> = {
            "court-1": { kind: "gift", label: "Paddles and balls included" },
            "court-3": { kind: "flame", label: "Save $12 before 3 PM", wasCents: 4800 },
        };
        return (
            <Step config={PICKLEBALL_CONFIG} step="resource" subtitle="2 hours starting at 1:00 PM" title="Select a court">
                <div className="flex flex-col gap-3">
                    {PICKLEBALL_CONFIG.resources.map((r) => (
                        <ResourceRow
                            key={r.id}
                            kind="court"
                            name={r.name}
                            note={r.note}
                            maxPeople={4}
                            priceCents={r.id === "court-3" ? 3600 : 4800}
                            priceNote="for 2 hours"
                            deal={deals[r.id]}
                            isSelected={r.id === picked}
                            onSelect={() => setPicked(r.id)}
                        />
                    ))}
                </div>
            </Step>
        );
    },
};

const tee = (time: string, priceCents: number, open = 4): TeeTimeSlot => ({
    id: time,
    time,
    rateName: "18 Holes",
    priceCents,
    holes: 18,
    players: [1, open],
    transport: "cart",
});

const TYPES: { name: string; when: string; tag: string; kind: BookingDeal["kind"]; slot: TeeTimeSlot; short?: string; was?: number }[] = [
    { name: "Twilight", when: "Late in the day, every day", tag: "Twilight deal", kind: "flame", slot: tee("5:06 PM", 7500), was: 12000 },
    { name: "Last minute", when: "Goes out soon, with spots to fill", tag: "Last minute", kind: "flame", slot: tee("10:48 AM", 9000), was: 12000 },
    { name: "Early bird", when: "First times out, quiet weekdays", tag: "Early bird", kind: "flame", slot: tee("6:12 AM", 9500), was: 12000 },
    {
        name: "Foursome",
        when: "All four spots booked together",
        tag: "4 play, 3 pay",
        kind: "group",
        short: "3 pay",
        slot: { ...tee("1:18 PM", 9500), players: [4, 4] },
    },
    { name: "Range balls", when: "A bucket to warm up with", tag: "Bucket included", kind: "bucket", short: "+ Bucket", slot: tee("2:06 PM", 9500, 3) },
    { name: "Food or a drink", when: "A combo with the grill", tag: "Lunch included", kind: "gift", short: "+ Lunch", slot: tee("11:30 AM", 12000, 2) },
    { name: "Members", when: "Shows once a member signs in", tag: "Member price", kind: "member", slot: tee("9:36 AM", 10000, 3), was: 12000 },
];

/** **Every kind of deal.** Its tag, its corner icon, and how it looks on a tee time. Prices are examples. */
export const DealTypes: Story = {
    name: "All deal types",
    parameters: { layout: "padded" },
    render: () => (
        <div className="flex w-[900px] flex-col p-4">
            {TYPES.map((t) => (
                <div key={t.name} className="grid grid-cols-[230px_190px_60px_219px] items-center gap-10 border-t border-secondary py-5 first:border-t-0">
                    <span className="flex flex-col">
                        <span className="text-xl font-bold text-primary">{t.name}</span>
                        <span className="text-md text-tertiary">{t.when}</span>
                    </span>
                    <DealTag kind={t.kind}>{t.tag}</DealTag>
                    <span className="relative size-10">
                        <DealCorner kind={t.kind} />
                    </span>
                    <TeeTimeTile
                        slot={t.slot}
                        deal={{ kind: t.kind, label: t.was ? `${t.tag}, was ${wholePrice(t.was)}` : t.tag, short: t.short, wasCents: t.was }}
                    />
                </div>
            ))}
        </div>
    ),
};
