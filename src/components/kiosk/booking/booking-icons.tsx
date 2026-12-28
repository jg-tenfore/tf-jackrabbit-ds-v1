import type { ReactNode, SVGProps } from "react";
import { cx } from "@/utils/cx";

/**
 * Icons for booking cards (Dec 29).
 *
 * The line icons the cards used were general ones: two people for open spots, a
 * road car for a golf cart, a map route for walking. At arm's length they all
 * read as "some small grey icon". These are drawn for golf, on one 24px grid
 * with one 1.75 stroke, and a soft fill of the same colour so each still has a
 * shape at 20px. They take the text colour around them.
 */
export type BookingIconProps = SVGProps<SVGSVGElement>;

const Icon = ({ children, className, ...props }: BookingIconProps & { children: ReactNode }) => (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden={props["aria-label"] ? undefined : true}
        role={props["aria-label"] ? "img" : undefined}
        className={cx("size-6 shrink-0", className)}
        {...props}
    >
        {children}
    </svg>
);

/** The soft fill behind a line. */
const tint = { fill: "currentColor", fillOpacity: 0.16 } as const;

/** Riding: roof, posts, seat and two wheels. */
export const CartIcon = (props: BookingIconProps) => (
    <Icon {...props}>
        <path d="M3.8 4.2h13" />
        <path d="M5.6 4.2v7.6M15.2 4.2l2.2 7.6" />
        <path d="M2.8 11.8h5.9v3.1h4.1l1.6-3.1h4.2a2.6 2.6 0 0 1 2.6 2.6v2.8H2.8Z" {...tint} />
        <circle cx="7" cy="18.2" r="2.2" fill="var(--color-bg-primary, #fff)" />
        <circle cx="17" cy="18.2" r="2.2" fill="var(--color-bg-primary, #fff)" />
    </Icon>
);

/** Walking: mid-stride, bag on the back. */
export const WalkingIcon = (props: BookingIconProps) => (
    <Icon {...props}>
        <circle cx="14" cy="4.4" r="2" {...tint} />
        <path d="M13.2 8.8 12 14l3.2 2.7L16.6 21" />
        <path d="M12 14l-1.4 3.4L8 21" />
        <path d="M13.2 8.8l2.4 2.6 2.8.8" />
        <path d="M9.9 7.6 7.2 14.4 4.7 13.4 7.4 6.6Z" {...tint} />
        <path d="M7.9 6.5 7.6 3.6M9.4 7.1l1-2.4" />
        <path d="M9.6 9.2h3.4" />
    </Icon>
);

/** 9 holes is one flag; 18 is two. */
export const HolesIcon = ({ holes = 18, ...props }: BookingIconProps & { holes?: 9 | 18 }) =>
    holes === 9 ? (
        <Icon {...props}>
            <path d="M10 18.6V3.2l7.6 3.2L10 9.6" {...tint} />
            <ellipse cx="11" cy="19" rx="7" ry="2.2" />
        </Icon>
    ) : (
        <Icon {...props}>
            <path d="M6 18.4V3.2l6 2.7-6 2.7" {...tint} />
            <path d="M14.6 18.4V7.4l5.4 2.4-5.4 2.4" {...tint} />
            <ellipse cx="11.8" cy="19" rx="9.2" ry="2.2" />
        </Icon>
    );

/** Up to noon: the sun coming over the ground. */
export const MorningIcon = (props: BookingIconProps) => (
    <Icon {...props}>
        <path d="M7 17.5a5 5 0 0 1 10 0Z" {...tint} />
        <path d="M2.5 17.5h19M7 21h10" />
        <path d="M12 9V4M9.8 6 12 3.8 14.2 6M4.9 11.2l1.3 1.2M19.1 11.2l-1.3 1.2" />
    </Icon>
);

/** Noon to 5: the sun high. */
export const AfternoonIcon = (props: BookingIconProps) => (
    <Icon {...props}>
        <circle cx="12" cy="12" r="4.4" {...tint} />
        <path d="M12 2.6v2M12 19.4v2M2.6 12h2M19.4 12h2M5.4 5.4l1.4 1.4M17.2 17.2l1.4 1.4M18.6 5.4l-1.4 1.4M6.8 17.2l-1.4 1.4" />
    </Icon>
);

/** 5 to 7: the sun going down. */
export const EveningIcon = (props: BookingIconProps) => (
    <Icon {...props}>
        <path d="M7 17.5a5 5 0 0 1 10 0Z" {...tint} />
        <path d="M2.5 17.5h19M7 21h10" />
        <path d="M12 3.8v5M9.8 6.8 12 9l2.2-2.2M4.9 11.2l1.3 1.2M19.1 11.2l-1.3 1.2" />
    </Icon>
);

/** After 7: moon and first star. */
export const TwilightIcon = (props: BookingIconProps) => (
    <Icon {...props}>
        <path d="M19.8 14.6A8.2 8.2 0 1 1 9.6 4.2a6.6 6.6 0 0 0 10.2 10.4Z" {...tint} />
        <path d="M17.4 3.4v4.2M15.3 5.5h4.2" />
    </Icon>
);

/** All day: a clock. */
export const AllDayIcon = (props: BookingIconProps) => (
    <Icon {...props}>
        <circle cx="12" cy="12" r="9" {...tint} />
        <path d="M12 6.8V12l3.4 2.1" />
    </Icon>
);

/** Someone else is halfway through booking it. */
export const OnHoldIcon = (props: BookingIconProps) => (
    <Icon {...props}>
        <path d="M6 3h12M6 21h12" />
        <path d="M7.4 3v3.4c0 2.6 4.6 3.6 4.6 5.6s-4.6 3-4.6 5.6V21M16.6 3v3.4c0 2.6-4.6 3.6-4.6 5.6s4.6 3 4.6 5.6V21" />
        <path d="M9 21c0-2 1.4-3 3-3s3 1 3 3Z" {...tint} />
    </Icon>
);

/** A ball on a tee: the tee time itself. */
export const BallOnTeeIcon = (props: BookingIconProps) => (
    <Icon {...props}>
        <circle cx="12" cy="8.2" r="5.4" {...tint} />
        <path d="M8.6 14.8h6.8l-2.2 2.6V21h-2.4v-3.6Z" />
        <path d="M10.4 7h.01M13.2 6.4h.01M12.2 9.2h.01" strokeWidth={2} />
    </Icon>
);

/** An indoor bay: the screen, and a ball hit at it. */
export const BayIcon = (props: BookingIconProps) => (
    <Icon {...props}>
        <rect x="3" y="3.6" width="18" height="11.6" rx="1.8" {...tint} />
        <path d="M6.4 12.4c1.6-3.4 4-5.2 7.6-5.6" strokeDasharray="0.1 2.9" />
        <circle cx="16" cy="6.8" r="1" fill="currentColor" stroke="none" />
        <path d="M5 20.4 8 15.2M19 20.4l-3-5.2M3.6 20.4h16.8" />
    </Icon>
);

/** Pickleball: paddle and ball. */
export const PaddleIcon = (props: BookingIconProps) => (
    <Icon {...props}>
        <rect x="8.6" y="1.9" width="9.6" height="13" rx="3.6" transform="rotate(38 13.4 8.4)" {...tint} />
        <path d="m8.3 14.9-4.1 5.2" strokeWidth={3} />
        <circle cx="18" cy="18.2" r="2.9" {...tint} />
        <path d="M17.2 17.6h.01M19 18.2h.01M17.8 19.4h.01" strokeWidth={1.5} />
    </Icon>
);

/** The lowest price of the day. */
export const LowestPriceIcon = (props: BookingIconProps) => (
    <Icon {...props}>
        <path
            d="M3.2 11.4V4.8a1.6 1.6 0 0 1 1.6-1.6h6.6a2 2 0 0 1 1.4.6l7.6 7.6a2 2 0 0 1 0 2.8l-6.2 6.2a2 2 0 0 1-2.8 0l-7.6-7.6a2 2 0 0 1-.6-1.4Z"
            {...tint}
        />
        <circle cx="7.6" cy="7.6" r="1.1" fill="currentColor" stroke="none" />
        <path d="M13.2 9.8v5.6M10.8 13.2l2.4 2.4 2.4-2.4" />
    </Icon>
);

/** A lower price, right now. The only icon drawn in orange. */
export const FlameIcon = ({ isFilled = false, ...props }: BookingIconProps & { isFilled?: boolean }) => (
    <Icon {...props}>
        <path
            d="M12.4 2.4c.7 3.2 2.4 4.6 4 6.4 1.5 1.7 2.4 3.4 2.4 5.7a6.8 6.8 0 0 1-13.6 0c0-2.4 1-4.2 2.4-5.6.3 1.5 1 2.4 2 2.8-.4-3.6.4-7 2.8-9.3Z"
            {...(isFilled ? { fill: "currentColor" } : tint)}
        />
        <path
            d="M12 21.3a3.3 3.3 0 0 1-3.3-3.3c0-1.9 1.4-2.8 3.3-5 1.9 2.2 3.3 3.1 3.3 5a3.3 3.3 0 0 1-3.3 3.3Z"
            stroke="none"
            fill={isFilled ? "var(--flame-core, #fff)" : "currentColor"}
            fillOpacity={isFilled ? 0.9 : 0.5}
        />
    </Icon>
);

/** Something extra comes with it. */
export const GiftIcon = (props: BookingIconProps) => (
    <Icon {...props}>
        <path d="M4.6 11.4h14.8v7.4a1.8 1.8 0 0 1-1.8 1.8H6.4a1.8 1.8 0 0 1-1.8-1.8Z" {...tint} />
        <rect x="3" y="7.4" width="18" height="4" rx="1.2" {...tint} />
        <path d="M12 7.4v13.2" />
        <path d="M12 7.4C9 7.4 7 6.4 7 4.8c0-1.2.9-2 2-2 1.9 0 3 2 3 4.600Zm0 0c3 0 5-1 5-2.6 0-1.2-.9-2-2-2-1.9 0-3 2-3 4.600Z" />
    </Icon>
);

/** Money off for a group: four play, three pay. */
export const GroupDealIcon = (props: BookingIconProps) => (
    <Icon {...props}>
        <circle cx="8" cy="7.6" r="3" {...tint} />
        <path d="M2.4 18.800c0-3.1 2.4-5.2 5.6-5.2 1.7 0 3.1.6 4.1 1.5" />
        <path d="M13.4 5.100a3 3 0 0 1 0 5" />
        <circle cx="17.2" cy="17.2" r="4.8" {...tint} />
        <path d="M17.2 14.900v4.600M14.9 17.200h4.6" />
    </Icon>
);

/** A price for members. */
export const MemberIcon = (props: BookingIconProps) => (
    <Icon {...props}>
        <rect x="2.8" y="5" width="18.4" height="14" rx="2.4" {...tint} />
        <path d="m8.6 8.8 1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3Z" fill="currentColor" strokeWidth={1} />
        <path d="M14.8 10.200h3.200M14.8 13.800h3.2" />
    </Icon>
);

/** Range balls included. */
export const BucketIcon = (props: BookingIconProps) => (
    <Icon {...props}>
        <path d="M4.6 10h14.800l-1.7 9.400a1.9 1.9 0 0 1-1.9 1.600H8.200a1.9 1.9 0 0 1-1.9-1.600Z" {...tint} />
        <path d="M5.8 10a3 3 0 0 1 4-3.4 3.2 3.2 0 0 1 5.4-.8A3 3 0 0 1 18.4 10" />
        <path d="M9.4 14.200h.01M14.6 14.200h.01M12 17.200h.01" strokeWidth={2.2} />
    </Icon>
);

/** Money off, said plainly. */
export const PercentIcon = (props: BookingIconProps) => (
    <Icon {...props}>
        <path
            d="m12 2.6 2.5 1.9 3.1-.2.9 3 2.6 1.7-1.1 3 1.1 3-2.6 1.7-.9 3-3.1-.2L12 21.400l-2.5-1.9-3.1.2-.9-3L2.9 15l1.1-3-1.1-3 2.6-1.7.9-3 3.1.2Z"
            {...tint}
        />
        <path d="m9 15 6-6" />
        <path d="M9.3 9.500h.01M14.7 14.500h.01" strokeWidth={2.6} />
    </Icon>
);
