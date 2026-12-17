"use client";

import { type PointerEvent as ReactPointerEvent, useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp } from "@untitledui/icons";
import { cx } from "@/utils/cx";

/**
 * The cursor shown over the thumb: a fingertip with an arrow above and below.
 *
 * The kiosk is a touch screen, so the prototype's pointer stands in for a
 * finger. A plain arrow says "click"; this one says "press and drag up or
 * down", which is the gesture the thumb wants. `ns-resize` is the fallback for
 * browsers that refuse SVG cursors.
 */
const DRAG_CURSOR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2.5 12.5 8h11z" fill="#fff" stroke="#fff" stroke-width="4"/><path d="M18 2.5 12.5 8h11z" fill="#181d27" stroke="#181d27" stroke-width="1.5"/><path d="M18 33.5 12.5 28h11z" fill="#fff" stroke="#fff" stroke-width="4"/><path d="M18 33.5 12.5 28h11z" fill="#181d27" stroke="#181d27" stroke-width="1.5"/><circle cx="18" cy="18" r="7.5" fill="#181d27" fill-opacity=".18" stroke="#fff" stroke-width="4"/><circle cx="18" cy="18" r="7.5" fill="#181d27" fill-opacity=".18" stroke="#181d27" stroke-width="1.75"/></g></svg>`;
export const KIOSK_DRAG_CURSOR = `url("data:image/svg+xml,${encodeURIComponent(DRAG_CURSOR_SVG)}") 18 18, ns-resize`;

const MIN_THUMB = 64;

type Metrics = { scrollTop: number; scrollHeight: number; clientHeight: number };

/**
 * A kiosk scrollbar: a round button at each end, a track, and a thumb you can
 * press and drag.
 *
 * Kiosk panels hide the native scrollbar, which leaves a long list with no sign
 * of how long it is or where you are in it. This puts both back, sized for a
 * finger: the thumb's length is the share of the list on screen and its place
 * is how far down you are. The buttons page by most of a screen, for a standing
 * user who will not flick; the thumb is for the one who wants to drag.
 *
 * Pass the element that scrolls. The bar renders nothing until it has one, and
 * stays in the layout but invisible while the content fits, so the content
 * beside it never changes width as a list grows or shrinks.
 */
export const KioskScrollbar = ({ target, size = "md", className }: { target: HTMLElement | null; size?: "sm" | "md"; className?: string }) => {
    const trackRef = useRef<HTMLDivElement>(null);
    const [metrics, setMetrics] = useState<Metrics>({ scrollTop: 0, scrollHeight: 0, clientHeight: 0 });
    const [trackHeight, setTrackHeight] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const drag = useRef<{ startY: number; startTop: number } | null>(null);

    const measure = useCallback(() => {
        if (!target) return;
        setMetrics({ scrollTop: target.scrollTop, scrollHeight: target.scrollHeight, clientHeight: target.clientHeight });
        if (trackRef.current) setTrackHeight(trackRef.current.clientHeight);
    }, [target]);

    // Scroll moves the thumb; size changes (a filter, a new day, a row added)
    // change its length. Watch the scroller, its children and the track.
    useEffect(() => {
        if (!target) return;
        // No first measure() here: a ResizeObserver reports every box it is
        // given once on observe, which takes the first reading.
        target.addEventListener("scroll", measure, { passive: true });
        const observer = new ResizeObserver(measure);
        observer.observe(target);
        Array.from(target.children).forEach((child) => observer.observe(child));
        if (trackRef.current) observer.observe(trackRef.current);
        return () => {
            target.removeEventListener("scroll", measure);
            observer.disconnect();
        };
    }, [target, measure]);

    const { scrollTop, scrollHeight, clientHeight } = metrics;
    const maxScroll = Math.max(0, scrollHeight - clientHeight);
    const overflows = maxScroll > 4;
    const thumbHeight = overflows ? Math.max(MIN_THUMB, Math.round((trackHeight * clientHeight) / scrollHeight)) : trackHeight;
    const thumbTravel = Math.max(0, trackHeight - thumbHeight);
    const thumbTop = maxScroll > 0 ? Math.round((scrollTop / maxScroll) * thumbTravel) : 0;
    const atTop = scrollTop <= 2;
    const atBottom = scrollTop >= maxScroll - 2;

    const page = (direction: 1 | -1) => target?.scrollBy({ top: direction * Math.round(clientHeight * 0.8), behavior: "smooth" });

    const onThumbDown = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (!target) return;
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { startY: event.clientY, startTop: target.scrollTop };
        setIsDragging(true);
    };

    const onThumbMove = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (!drag.current || !target || thumbTravel === 0) return;
        const delta = event.clientY - drag.current.startY;
        target.scrollTo({ top: drag.current.startTop + (delta * maxScroll) / thumbTravel });
    };

    const onThumbUp = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
        drag.current = null;
        setIsDragging(false);
    };

    // A tap on the bare track pages toward it, like a desktop scrollbar.
    const onTrackDown = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (!trackRef.current) return;
        const y = event.clientY - trackRef.current.getBoundingClientRect().top;
        page(y < thumbTop ? -1 : 1);
    };

    const button = size === "sm" ? "size-9" : "size-11";
    const width = size === "sm" ? "w-9" : "w-11";
    // The thumb overhangs the track by 2px a side, as in the reference rail:
    // a white pill riding a light groove.
    const track = size === "sm" ? "w-6" : "w-7";

    return (
        <div
            className={cx(
                "flex shrink-0 flex-col items-center gap-2 transition-opacity duration-150 ease-linear",
                width,
                overflows ? "opacity-100" : "pointer-events-none opacity-0",
                className,
            )}
            aria-hidden={!overflows}
        >
            <RailButton icon={ChevronUp} label="Scroll up" className={button} isDisabled={atTop} onPress={() => page(-1)} />

            <div
                ref={trackRef}
                onPointerDown={onTrackDown}
                className={cx("relative min-h-0 flex-1 rounded-full bg-secondary ring-1 ring-border-secondary ring-inset", track)}
            >
                <div
                    role="scrollbar"
                    aria-orientation="vertical"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={maxScroll > 0 ? Math.round((scrollTop / maxScroll) * 100) : 0}
                    aria-label="Drag to scroll"
                    onPointerDown={onThumbDown}
                    onPointerMove={onThumbMove}
                    onPointerUp={onThumbUp}
                    onPointerCancel={onThumbUp}
                    style={{ height: thumbHeight, transform: `translateY(${thumbTop}px)`, cursor: KIOSK_DRAG_CURSOR }}
                    className={cx(
                        "absolute -inset-x-0.5 top-0 flex touch-none items-center justify-center rounded-full bg-primary ring-2 ring-border-primary transition-[box-shadow,background-color] duration-100 ease-linear select-none ring-inset",
                        isDragging ? "bg-secondary shadow-md" : "shadow-xs",
                    )}
                >
                    <GripDots />
                </div>
            </div>

            <RailButton icon={ChevronDown} label="Scroll down" className={button} isDisabled={atBottom} onPress={() => page(1)} />
        </div>
    );
};

/** Two columns of four dots: the mark for "this part moves". */
const GripDots = () => (
    <span aria-hidden="true" className="grid grid-cols-2 gap-1">
        {Array.from({ length: 8 }, (_, i) => (
            <span key={i} className="size-1 rounded-full bg-fg-tertiary" />
        ))}
    </span>
);

const RailButton = ({
    icon: Icon,
    label,
    className,
    isDisabled,
    onPress,
}: {
    icon: typeof ChevronUp;
    label: string;
    className?: string;
    isDisabled?: boolean;
    onPress: () => void;
}) => (
    <button
        type="button"
        onClick={onPress}
        disabled={isDisabled}
        aria-label={label}
        className={cx(
            "flex shrink-0 items-center justify-center rounded-full bg-primary ring-2 ring-border-secondary transition duration-100 ease-linear ring-inset active:bg-secondary disabled:cursor-not-allowed disabled:opacity-50",
            className,
        )}
    >
        <Icon className="size-5 text-fg-tertiary" aria-hidden="true" strokeWidth={2.5} />
    </button>
);
