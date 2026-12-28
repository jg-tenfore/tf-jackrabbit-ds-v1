import { type ReactNode, useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { GlobalNav } from "@/components/kiosk/app-chrome/global-nav";
import { type ActivityConfig, PICKLEBALL_CONFIG, SIMULATOR_CONFIG } from "@/components/kiosk/booking/activity-config";
import { ActivityBackBar, ActivityStepFrame } from "@/components/kiosk/booking/activity-step-screens";
import { LengthRow, ResourceRow } from "@/components/kiosk/booking/booking-card";
import { StepFooter } from "@/components/kiosk/booking/booking-review-sections";
import { KioskDatePicker } from "@/components/kiosk/booking/kiosk-date-picker";
import { ACTIVITY_START_TIMES } from "@/data/booking";
import { KioskScreen } from "@/kiosk/kiosk-frame";
import { withKioskFrame, withKioskSession } from "@/kiosk/story-helpers";
import { StartTimesByPart } from "./layouts";

/**
 * **Bays and courts on the same cards, Dec 29.** Start time, length, bay and court, each drawn
 * with the shared card. The prototype still shows today's cards until a tee time layout is picked,
 * so everything changes together.
 */
const meta: Meta = {
    title: "Reviews/Dec 29 – Tee time cards/Bays and courts",
    parameters: { layout: "fullscreen" },
    decorators: [withKioskSession(), withKioskFrame()],
};
export default meta;
type Story = StoryObj;

const STEPS = (config: ActivityConfig) => [
    { id: "start-time", label: "Start time" },
    { id: "duration", label: "Duration" },
    { id: "resource", label: `${config.resourceNoun} location` },
    { id: "review", label: "Review" },
];

const Step = ({ config, step, subtitle, title, children }: { config: ActivityConfig; step: string; subtitle?: string; title: string; children: ReactNode }) => {
    const steps = STEPS(config);
    return (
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
                steps={steps}
                currentStepId={step}
                completedStepIds={steps
                    .slice(
                        0,
                        steps.findIndex((s) => s.id === step),
                    )
                    .map((s) => s.id)}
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
};

/** Start times under Morning, Afternoon and Evening. Booked times stay in place and say so. */
export const StartTime: Story = {
    name: "1 · Start time",
    render: function StartTimeStory() {
        const [date, setDate] = useState(() => new Date());
        const [time, setTime] = useState<string | null>("1:00 PM");
        return (
            <Step config={SIMULATOR_CONFIG} step="start-time" title="Select day and start time">
                <KioskDatePicker selected={date} onSelect={setDate} />
                <StartTimesByPart times={ACTIVITY_START_TIMES.slice(4, 27)} booked={["10:30 AM", "12:00 PM", "5:30 PM"]} value={time} onSelect={setTime} />
            </Step>
        );
    },
};

/** Each length says when it ends and what it comes to. */
export const Length: Story = {
    name: "2 · Length",
    render: function LengthStory() {
        const [hours, setHours] = useState(2);
        return (
            <Step config={SIMULATOR_CONFIG} step="duration" subtitle="Starting at 1:00 PM" title="How long do you want to play for?">
                <div className="flex flex-col gap-3">
                    {SIMULATOR_CONFIG.durations.map((h) => (
                        <LengthRow
                            key={h}
                            hours={h}
                            endsAt={`${1 + h}:00 PM`}
                            priceCents={h * SIMULATOR_CONFIG.hourlyRateCents}
                            isSelected={h === hours}
                            onSelect={() => setHours(h)}
                        />
                    ))}
                </div>
            </Step>
        );
    },
};

const Resources = ({ config, kind, hours, initial }: { config: ActivityConfig; kind: "bay" | "court"; hours: number; initial: string }) => {
    const [picked, setPicked] = useState(initial);
    return (
        <Step
            config={config}
            step="resource"
            subtitle={`${hours} ${hours === 1 ? "hour" : "hours"} starting at 1:00 PM`}
            title={`Select a ${config.resourceNoun.toLowerCase()}`}
        >
            <div className="flex flex-col gap-3">
                {config.resources.map((r) => (
                    <ResourceRow
                        key={r.id}
                        kind={kind}
                        name={r.name}
                        note={r.note}
                        maxPeople={config.maxGroupSize}
                        priceCents={config.hourlyRateCents * hours}
                        priceNote={`for ${hours} ${hours === 1 ? "hour" : "hours"}`}
                        isAvailable={r.isAvailable}
                        isSelected={r.id === picked}
                        onSelect={() => setPicked(r.id)}
                    />
                ))}
            </div>
        </Step>
    );
};

/** Names get the full width, so none wrap or shrink. The price is for the length already picked. */
export const Bay: Story = { name: "3 · Bay", render: () => <Resources config={SIMULATOR_CONFIG} kind="bay" hours={2} initial="bay-1" /> };

/** The same card for pickleball: only the icon and the words change. */
export const Court: Story = { name: "4 · Court", render: () => <Resources config={PICKLEBALL_CONFIG} kind="court" hours={2} initial="court-1" /> };
