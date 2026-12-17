"use client";

import type { FC } from "react";
import { Bell01, Clock, CloudRaining01, Ticket01 } from "@untitledui/icons";
import { InfoSheetFullScreen } from "@/components/kiosk/modals/full-screen-variants";
import { assetUrl } from "@/utils/asset-url";

/**
 * "Learn more" for booking text updates (Dec 17).
 *
 * The toggle says what the messages are; this says why they are worth having.
 * Every reason is something that would otherwise mean coming back to the kiosk
 * or the pro shop: the reminder, the waitlist call, a weather change, the
 * confirmation number. It closes on what people worry about when asked for a
 * number: only booking messages, no marketing, and STOP works.
 */
const REASONS: { icon: FC<{ className?: string }>; title: string; body: string }[] = [
    {
        icon: Bell01,
        title: "Never miss your time",
        body: "A reminder the day before and an hour before you play, with your time, court or tee and how many are in your group.",
    },
    {
        icon: Clock,
        title: "Wait anywhere, not by the kiosk",
        body: "On the waitlist, we tell you the moment your group is up. Grab a coffee or hit the range until then.",
    },
    {
        icon: CloudRaining01,
        title: "Hear about changes first",
        body: "Frost or rain delays, course closures, cart path only. You find out before you drive over.",
    },
    {
        icon: Ticket01,
        title: "Your booking in your pocket",
        body: "Your confirmation number and receipt come with it, so checking in next time is one step.",
    },
];

export const BookingUpdatesInfoSheet = ({ isOpen, onOpenChange }: { isOpen: boolean; onOpenChange: (open: boolean) => void }) => (
    <InfoSheetFullScreen isOpen={isOpen} onOpenChange={onOpenChange} title="Why get booking updates?">
        <div className="flex flex-col gap-8 text-left">
            <div className="flex items-center justify-center gap-10">
                <img src={assetUrl("screen-assets/waitlist/notify-sms.svg")} alt="" aria-hidden="true" className="h-[150px] w-auto" />
                <img src={assetUrl("screen-assets/waitlist/notify-email.svg")} alt="" aria-hidden="true" className="h-[150px] w-auto" />
            </div>

            <p className="text-center text-xl text-secondary">
                Updates go straight to the phone number or email on your booking, by text or email, so you don't have to come back to the kiosk to find out
                what's happening.
            </p>

            <ul className="flex flex-col gap-6">
                {REASONS.map(({ icon: Icon, title, body }) => (
                    <li key={title} className="flex gap-5">
                        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-brand-secondary">
                            <Icon className="size-7 text-fg-brand-primary" aria-hidden="true" />
                        </span>
                        <span className="flex flex-col gap-1">
                            <span className="text-2xl font-semibold text-primary">{title}</span>
                            <span className="text-lg text-tertiary">{body}</span>
                        </span>
                    </li>
                ))}
            </ul>

            <p className="rounded-xl bg-secondary px-6 py-4 text-center text-lg text-tertiary">
                Only messages about your bookings. No marketing. Reply STOP to any text, or turn this off here, at any time.
            </p>
        </div>
    </InfoSheetFullScreen>
);
