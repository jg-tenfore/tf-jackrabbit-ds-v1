import { type ReactNode, useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { GlobalNav } from "@/components/kiosk/app-chrome/global-nav";
import { BookingActionBar, StepFooter } from "@/components/kiosk/booking/booking-review-sections";
import type { TeeTimeSlot } from "@/components/kiosk/booking/slot-card";
import { TeeTimeBooking } from "@/components/kiosk/booking/tee-time-booking";
import { KioskScreen } from "@/kiosk/kiosk-frame";
import { withKioskFrame, withKioskSession } from "@/kiosk/story-helpers";
import { ByPartOfDay, ByTheHour, FiltersOnTop, RateDialog, RowPerTime, TimeFirst, demoSheet } from "./layouts";

/**
 * **Tee time layouts, Dec 29.** The same screen, the same day and the same times, drawn five ways.
 * Every one works: pick golfers, holes and a part of the day, open the calendar, tap a time.
 */
const meta: Meta = {
    title: "Reviews/Dec 29 – Tee time cards/Tee times",
    parameters: { layout: "fullscreen" },
    decorators: [withKioskSession(), withKioskFrame()],
};
export default meta;
type Story = StoryObj;

const Screen = ({ children }: { children: ReactNode }) => (
    <KioskScreen
        scroll={false}
        footer={
            <StepFooter>
                <BookingActionBar backLabel="Back" onBack={() => {}} />
                <GlobalNav />
            </StepFooter>
        }
    >
        {children}
    </KioskScreen>
);

/** Today's cards, with golfers added to the left panel and the calendar that opens and closes. This is what the prototype shows. */
export const Today: Story = {
    render: () => (
        <Screen>
            <TeeTimeBooking slotsForDate={demoSheet} />
        </Screen>
    ),
};

/** **A · Time first.** The same two columns. The time leads, the golfers it takes sit under it, and what was repeated on every card is said once above them. */
export const OptionA: Story = {
    name: "A · Time first",
    render: () => (
        <Screen>
            <TeeTimeBooking slotsForDate={demoSheet} renderSlots={(sheet) => <TimeFirst {...sheet} />} />
        </Screen>
    ),
};

/** **B · By part of the day.** Price follows the part of the day, so each heading carries it once. A time is only a time and the golfers it takes. */
export const OptionB: Story = {
    name: "B · By part of the day",
    render: () => (
        <Screen>
            <TeeTimeBooking slotsForDate={demoSheet} renderSlots={(sheet) => <ByPartOfDay {...sheet} />} />
        </Screen>
    ),
};

/** **C · One row per time.** Cart and walking are both on the row, so one tap picks the time and how you play. No rates step. Each time says who fits, like “1-4 golfers” or “1 golfer”. Morning, Afternoon and Twilight each show their own rates, and the heading stays in view as you scroll. Twilight is a deal: its heading has a flame and the morning price crossed out. Pick golfers or holes on the left and the prices change on the same rows. */
export const OptionC: Story = {
    name: "C · One row per time",
    render: () => (
        <Screen>
            <TeeTimeBooking slotsForDate={demoSheet} nineOffEighteen renderSlots={(sheet) => <RowPerTime {...sheet} />} />
        </Screen>
    ),
};

/** **D · By the hour.** One line per hour, only the minutes to tap. */
export const OptionD: Story = {
    name: "D · By the hour",
    render: () => (
        <Screen>
            <TeeTimeBooking slotsForDate={demoSheet} renderSlots={(sheet) => <ByTheHour {...sheet} />} />
        </Screen>
    ),
};

/** **E · Filters on top.** The left panel goes. Golfers, holes and part of the day sit across the top, and the times get the full width. */
export const OptionE: Story = {
    name: "E · Filters on top",
    render: () => (
        <Screen>
            <FiltersOnTop />
        </Screen>
    ),
};

/** **The rates step, redrawn.** Opens from A, B, D and E. One icon and one price for each way to play. */
export const Rates: Story = {
    name: "Rates step",
    render: function RatesStory() {
        const [date] = useState(() => new Date());
        const [slot, setSlot] = useState<TeeTimeSlot | null>(
            () => demoSheet(date).find((s) => s.holes === 18 && s.players[1] === 3 && s.isAvailable) ?? demoSheet(date)[0],
        );
        return (
            <Screen>
                <TeeTimeBooking slotsForDate={demoSheet} renderSlots={(sheet) => <TimeFirst {...sheet} />} />
                {slot && <RateDialog slot={slot} date={date} onClose={() => setSlot(null)} onConfirm={() => setSlot(null)} />}
            </Screen>
        );
    },
};
