import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AllSlotCards } from "@/components/kiosk/booking/slot-cards-board";

/**
 * Every card a golfer picks from while booking, in one place: tee times, start times, lengths,
 * bays, courts, courses and rates, then the rates through the day and the deals and specials. **Today** is what the prototype shows. **New** is the shared
 * card from the Dec 29 review, waiting for a yes.
 */
const meta = {
    title: "Design System/Components/Kiosk Booking/Slot Cards",
    component: AllSlotCards,
    parameters: { layout: "fullscreen" },
} satisfies Meta<typeof AllSlotCards>;
export default meta;
type Story = StoryObj<typeof meta>;

export const TodayAndNew: Story = { name: "All cards, today and new", args: { show: "both" } };
export const NewOnly: Story = { name: "New", args: { show: "new" } };
export const TodayOnly: Story = { name: "Today", args: { show: "today" } };
