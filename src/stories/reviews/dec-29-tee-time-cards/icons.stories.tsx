import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {
    AfternoonIcon,
    AllDayIcon,
    BallOnTeeIcon,
    BayIcon,
    type BookingIconProps,
    BucketIcon,
    CartIcon,
    EveningIcon,
    FlameIcon,
    GiftIcon,
    GroupDealIcon,
    HolesIcon,
    LowestPriceIcon,
    MemberIcon,
    MorningIcon,
    OnHoldIcon,
    PaddleIcon,
    PercentIcon,
    TwilightIcon,
    WalkingIcon,
} from "@/components/kiosk/booking/booking-icons";

/**
 * **New booking icons, Dec 29.** Drawn for the kiosk on one 24px grid with one line weight and a
 * soft fill, so they hold up at 20px and at arm's length.
 */
const meta: Meta = { title: "Reviews/Dec 29 – Tee time cards/Icons", parameters: { layout: "padded" } };
export default meta;
type Story = StoryObj;

const GROUPS: { title: string; icons: [string, string, (props: BookingIconProps) => ReactNode][] }[] = [
    {
        title: "Holes",
        icons: [
            ["18 holes", "Two flags", (p) => <HolesIcon holes={18} {...p} />],
            ["9 holes", "One flag", (p) => <HolesIcon holes={9} {...p} />],
        ],
    },
    {
        title: "How you play",
        icons: [
            ["Cart", "Replaces the road car", CartIcon],
            ["Walking", "Replaces the map route", WalkingIcon],
            ["Tee time, course", "Ball on a tee", BallOnTeeIcon],
            ["Bay", "Simulator screen", BayIcon],
            ["Court", "Paddle and ball", PaddleIcon],
        ],
    },
    {
        title: "Part of the day",
        icons: [
            ["All day", "", AllDayIcon],
            ["Morning", "Until noon", MorningIcon],
            ["Afternoon", "Noon to 5", AfternoonIcon],
            ["Evening", "After 5, bays and courts", EveningIcon],
            ["Twilight", "After 5, golf", TwilightIcon],
        ],
    },
    {
        title: "Status",
        icons: [
            ["On hold", "Someone is booking it", OnHoldIcon],
            ["Lowest price", "Drawn, not used yet", LowestPriceIcon],
        ],
    },
    {
        title: "Deals",
        icons: [
            ["Deal", "A lower price right now", (p) => <FlameIcon isFilled {...p} className={`${p.className} text-utility-orange-600`} />],
            ["Deal, outlined", "Drawn, not used yet", FlameIcon],
            ["Foursome", "4 play, 3 pay", GroupDealIcon],
            ["Range balls", "A bucket included", BucketIcon],
            ["Something included", "Lunch, paddles", GiftIcon],
            ["Member price", "After a member signs in", MemberIcon],
            ["Percent off", "Drawn, not used yet", PercentIcon],
        ],
    },
];

/** Every icon large, and at the sizes the cards use. */
export const AllIcons: Story = {
    name: "All icons",
    render: () => (
        <div className="flex max-w-[1040px] flex-col gap-10 p-6">
            {GROUPS.map((group) => (
                <section key={group.title} className="flex flex-col gap-4">
                    <h2 className="text-xl font-bold text-primary">{group.title}</h2>
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(184px,1fr))] gap-4">
                        {group.icons.map(([name, note, Drawn]) => (
                            <div key={name} className="flex flex-col gap-4 rounded-2xl p-5 ring-1 ring-border-secondary ring-inset">
                                <div className="flex items-end gap-4 text-fg-brand-primary">
                                    <Drawn className="size-16" />
                                    <Drawn className="size-8" />
                                    <Drawn className="size-5" />
                                </div>
                                <div className="flex min-h-11 flex-col">
                                    <span className="text-md font-semibold text-primary">{name}</span>
                                    <span className="text-sm text-tertiary">{note}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            ))}
        </div>
    ),
};
