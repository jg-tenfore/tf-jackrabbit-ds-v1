import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CheckInExtrasScreen } from "@/components/kiosk/screens/check-in-extras-screen";
import { MEMBERS } from "@/data/members";
import { CHECK_IN_EXTRAS, CHECK_IN_WARM_UP } from "@/data/check-in-extras";
import type { MenuItem } from "@/data/menu-catalog";
import { TODAY_RESERVATIONS } from "@/data/reservations";
import { KioskScreen } from "@/kiosk/kiosk-frame";
import { withKioskFrame, withKioskSession } from "@/kiosk/story-helpers";

const EXTRAS = CHECK_IN_EXTRAS;
const WARM_UP = CHECK_IN_WARM_UP;
const DUE_CENTS = Math.round((TODAY_RESERVATIONS[0].due?.amount ?? 0) * 100);

const totalFor = (ids: string[]) => {
    const cents = DUE_CENTS + [...EXTRAS, WARM_UP].filter((i) => ids.includes(i.id)).reduce((sum, i) => sum + i.priceCents, 0);
    return `$${(cents / 100).toFixed(2)}`;
};

/** Live toggles, so the total and the Added states can be tried in the story. */
const Upsell = ({ initial = [] as string[] }) => {
    const [ids, setIds] = useState(initial);
    const toggle = (item: MenuItem) => setIds((cur) => (cur.includes(item.id) ? cur.filter((x) => x !== item.id) : [...cur, item.id]));
    return (
        <KioskScreen scroll={false}>
            <CheckInExtrasScreen items={EXTRAS} bucket={WARM_UP} addedIds={ids} onToggle={toggle} total={totalFor(ids)} />
        </KioskScreen>
    );
};

const meta = {
    title: "Explorations/Check-in upsell",
    decorators: [withKioskSession({ member: MEMBERS[0] }), withKioskFrame()],
    parameters: {
        layout: "fullscreen",
        docs: {
            description: {
                component: `**Exploration, not decided.** From the Dec 10 review: Weston wants check-in to sell, and checking in is the one moment we know the golfer is about to play.

One screen between Check in and paying, with everything on the same payment: food and drink for the turn, a bucket to warm up, what membership would have saved today, and two things to book later (a lesson, the next event).

"No thanks, just check in" sits right under the main button on every visit, so skipping is one tap and never feels like a trap. It's wired into the prototype so it can be felt in the flow.`,
            },
        },
    },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** As it opens: the cart fee only. Try the Add buttons. */
export const NothingAdded: Story = { name: "Nothing added", render: () => <Upsell /> };

/** A sandwich, a drink and a bucket: still one payment. */
export const SomeAdded: Story = { name: "A few things added", render: () => <Upsell initial={["chicken-sandwich", "sports-drink", WARM_UP.id]} /> };
