import { type PointerEvent as ReactPointerEvent, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, ChevronLeft, ChevronRight, Maximize02, Minimize02, Minus, Plus, X } from "@untitledui/icons";
import { DOC, kioskPrototype } from "../../docs-kit/docs-kit";
import { JOURNEYS, type Journey, type RefStep, type ScreenStep, isRef, shotLink, shotSrc, shotTitle } from "./app-flow-data";
import { CHIP_H, type FlowLayout, type LaidEdge, type LaidNode, type Point, SCREEN_W, TITLE_H, layoutJourney } from "./flow-layout";

/* ------------------------------------------------------------------ theme */

const THEMES = {
    light: {
        bg: "#f7f7f5",
        dot: "#d4d6d2",
        ink: DOC.ink,
        muted: "#8a938d",
        line: "#b8beb9",
        card: "#ffffff",
        border: "#e3e6e2",
        shadow: "0 10px 30px rgba(20,33,26,0.10), 0 2px 6px rgba(20,33,26,0.06)",
        control: "rgba(255,255,255,0.92)",
        start: "#14211a",
    },
    dark: {
        bg: "#121513",
        dot: "#2c322e",
        ink: "#eef1ee",
        muted: "#8f9a93",
        line: "#56605a",
        card: "#1c201d",
        border: "#2e3530",
        shadow: "0 10px 30px rgba(0,0,0,0.45)",
        control: "rgba(28,32,29,0.92)",
        start: "#eef1ee",
    },
} as const;
type Theme = (typeof THEMES)[keyof typeof THEMES];

const MIN_ZOOM = 0.15;
const MAX_ZOOM = 2;
/** Space the header and the bottom controls take, kept clear when fitting. */
const FIT_TOP = 150;
const FIT_BOTTOM = 96;

interface View {
    x: number;
    y: number;
    k: number;
}

const fitView = (layout: FlowLayout, vw: number, vh: number): View => {
    const k = Math.min(Math.max(MIN_ZOOM, Math.min((vw - 80) / layout.width, (vh - FIT_TOP - FIT_BOTTOM) / layout.height)), 1);
    return { k, x: (vw - layout.width * k) / 2, y: FIT_TOP + (vh - FIT_TOP - FIT_BOTTOM - layout.height * k) / 2 };
};

/** Below this, screens are too small to read, so a journey opens here instead and Fit shows the whole map. */
const READABLE_ZOOM = 0.5;

/** How a journey opens: the whole map when it fits readably, else its start at a readable zoom. */
const openingView = (layout: FlowLayout, vw: number, vh: number): View => {
    const fit = fitView(layout, vw, vh);
    if (fit.k >= READABLE_ZOOM) return fit;
    return { k: READABLE_ZOOM, x: 24, y: FIT_TOP - 30 * READABLE_ZOOM };
};

/* ------------------------------------------------------------- the canvas */

/**
 * Start Here › App Flow: every kiosk journey as a map of real screens.
 *
 * Drag to pan, Ctrl/⌘ + scroll to zoom (plain scroll still scrolls the page,
 * so the docs page around it stays usable), click a screen to see it large and
 * open it in the prototype. Screens are the prototype's own, captured by
 * `scripts/capture-app-flow.mjs`.
 */
export const FlowCanvas = ({ height = 820 }: { height?: number }) => {
    const [journeyIndex, setJourneyIndex] = useState(0);
    const [themeName, setThemeName] = useState<keyof typeof THEMES>("light");
    const [view, setView] = useState<View>({ x: 0, y: 0, k: 0.5 });
    const [size, setSize] = useState({ w: 0, h: 0 });
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [fullscreenEl, setFullscreenEl] = useState<HTMLDivElement | null>(null);
    const [isPickerOpen, setIsPickerOpen] = useState(false);
    const [enlarged, setEnlarged] = useState<number | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const drag = useRef<{ x: number; y: number; vx: number; vy: number; id: number; moving: boolean } | null>(null);
    const justDragged = useRef(false);

    const journey = JOURNEYS[journeyIndex];
    const layout = useMemo(() => layoutJourney(journey), [journey]);
    const theme = THEMES[themeName];
    const screenNodes = useMemo(() => layout.nodes.filter((n) => !isRef(n.step)), [layout]);

    // Track the canvas size; the first reading (and every journey change) fits the map.
    useLayoutEffect(() => {
        const root = rootRef.current;
        if (!root) return;
        const observer = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
        observer.observe(root);
        return () => observer.disconnect();
    }, []);

    const fit = useCallback(() => {
        if (size.w > 0) setView(fitView(layout, size.w, size.h));
    }, [layout, size.w, size.h]);

    // Refit when the journey or the canvas size changes (fullscreen, window resize).
    // (Adjusting state while rendering, React's pattern for state derived from props.)
    const fitKey = `${journey.id}-${size.w}-${size.h}`;
    const [fittedKey, setFittedKey] = useState("");
    if (size.w > 0 && fittedKey !== fitKey) {
        setFittedKey(fitKey);
        setView(openingView(layout, size.w, size.h));
    }

    const zoomAt = useCallback((factor: number, px: number, py: number) => {
        setView((v) => {
            const k = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, v.k * factor));
            return { k, x: px - (px - v.x) * (k / v.k), y: py - (py - v.y) * (k / v.k) };
        });
    }, []);

    // Ctrl/⌘ + wheel (and trackpad pinch, which arrives as ctrl + wheel) zooms
    // around the cursor. Needs a non-passive listener to stop the page zooming.
    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;
        const onWheel = (event: WheelEvent) => {
            if (!(event.ctrlKey || event.metaKey)) return;
            event.preventDefault();
            const rect = root.getBoundingClientRect();
            zoomAt(Math.exp(-event.deltaY * 0.01), event.clientX - rect.left, event.clientY - rect.top);
        };
        root.addEventListener("wheel", onWheel, { passive: false });
        return () => root.removeEventListener("wheel", onWheel);
    }, [zoomAt]);

    useEffect(() => {
        const onChange = () => {
            const el = document.fullscreenElement === rootRef.current ? rootRef.current : null;
            setIsFullscreen(el !== null);
            setFullscreenEl(el);
        };
        document.addEventListener("fullscreenchange", onChange);
        return () => document.removeEventListener("fullscreenchange", onChange);
    }, []);

    const goJourney = useCallback((index: number) => {
        setJourneyIndex((index + JOURNEYS.length) % JOURNEYS.length);
        setEnlarged(null);
        setIsPickerOpen(false);
    }, []);

    useEffect(() => {
        if (enlarged === null) return;
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") setEnlarged(null);
            if (event.key === "ArrowRight") setEnlarged((i) => (i === null ? i : (i + 1) % screenNodes.length));
            if (event.key === "ArrowLeft") setEnlarged((i) => (i === null ? i : (i - 1 + screenNodes.length) % screenNodes.length));
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [enlarged, screenNodes.length]);

    // Drag pans. Capture starts only once the pointer has moved, so a plain click
    // still reaches the screen under it.
    const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (event.button !== 0 || (event.target as HTMLElement).closest("[data-flow-control]")) return;
        drag.current = { x: event.clientX, y: event.clientY, vx: view.x, vy: view.y, id: event.pointerId, moving: false };
    };
    const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
        const d = drag.current;
        if (!d) return;
        const dx = event.clientX - d.x;
        const dy = event.clientY - d.y;
        if (!d.moving && Math.hypot(dx, dy) > 4) {
            d.moving = true;
            setIsDragging(true);
            event.currentTarget.setPointerCapture(d.id);
        }
        if (d.moving) setView((v) => ({ ...v, x: d.vx + dx, y: d.vy + dy }));
    };
    const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
        const d = drag.current;
        if (d?.moving) {
            justDragged.current = true;
            requestAnimationFrame(() => (justDragged.current = false));
            if (event.currentTarget.hasPointerCapture(d.id)) event.currentTarget.releasePointerCapture(d.id);
        }
        drag.current = null;
        setIsDragging(false);
    };

    const toggleFullscreen = () => {
        if (document.fullscreenElement) void document.exitFullscreen();
        else void rootRef.current?.requestFullscreen();
    };

    const openScreen = (node: LaidNode) => {
        if (justDragged.current) return;
        setEnlarged(screenNodes.indexOf(node));
    };

    const openRef = (step: RefStep) => {
        if (justDragged.current || !step.journey) return;
        const index = JOURNEYS.findIndex((j) => j.id === step.journey);
        if (index >= 0) goJourney(index);
    };

    const dotSize = 24 * view.k;

    return (
        <div
            ref={rootRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className="relative overflow-hidden select-none"
            style={{
                height: isFullscreen ? "100vh" : height,
                borderRadius: isFullscreen ? 0 : 28,
                border: isFullscreen ? "none" : `1px solid ${theme.border}`,
                fontFamily: DOC.font,
                color: theme.ink,
                cursor: isDragging ? "grabbing" : "grab",
                backgroundColor: theme.bg,
                // The dot grid moves and scales with the map, so panning reads as
                // moving over a surface rather than sliding pictures about.
                backgroundImage: `radial-gradient(${theme.dot} ${Math.max(1, 1.4 * view.k)}px, transparent ${Math.max(1.2, 1.6 * view.k)}px)`,
                backgroundSize: `${dotSize}px ${dotSize}px`,
                backgroundPosition: `${view.x}px ${view.y}px`,
                touchAction: "none",
            }}
        >
            {/* The map */}
            <div
                className="absolute top-0 left-0"
                style={{
                    width: layout.width,
                    height: layout.height,
                    transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})`,
                    transformOrigin: "0 0",
                }}
            >
                <Edges layout={layout} theme={theme} />
                <StartDot point={layout.start} theme={theme} />
                {layout.edges.map((edge) => (
                    <EdgeLabel key={edge.key} edge={edge} theme={theme} />
                ))}
                {layout.chips.map((chip) => (
                    <div
                        key={chip.key}
                        className="absolute flex items-center gap-1 rounded-full pr-3 pl-4 text-[18px] whitespace-nowrap"
                        style={{
                            left: chip.x,
                            top: chip.y,
                            maxWidth: chip.w,
                            height: CHIP_H,
                            background: theme.card,
                            border: `1px solid ${theme.border}`,
                            color: theme.ink,
                        }}
                        title={chip.label}
                    >
                        <span className="truncate">{chip.label}</span>
                        <ChevronRight className="size-5 shrink-0" style={{ color: theme.muted }} aria-hidden="true" />
                    </div>
                ))}
                {layout.nodes.map((node) =>
                    isRef(node.step) ? (
                        <RefPill key={node.key} node={node} step={node.step} theme={theme} onOpen={openRef} />
                    ) : (
                        <ScreenNode key={node.key} node={node} step={node.step} theme={theme} onOpen={() => openScreen(node)} />
                    ),
                )}
            </div>

            {/* Header: journey picker, summary, prev/next, theme, fullscreen */}
            <div data-flow-control className="absolute top-6 left-6 flex flex-col gap-3" style={{ maxWidth: "calc(100% - 340px)" }}>
                <div className="relative">
                    <button
                        type="button"
                        onClick={() => setIsPickerOpen((o) => !o)}
                        aria-expanded={isPickerOpen}
                        className="flex items-center gap-2 rounded-full px-5 py-2.5 text-[20px] backdrop-blur"
                        style={{ background: theme.control, border: `1px solid ${theme.border}`, color: theme.ink }}
                    >
                        <span className="font-medium">
                            {journey.id} · {journey.name}
                        </span>
                        <ChevronDown className="size-4" style={{ color: theme.muted }} aria-hidden="true" />
                    </button>
                    {isPickerOpen && (
                        <ul
                            className="absolute top-[calc(100%+8px)] left-0 z-20 flex w-[340px] flex-col overflow-hidden rounded-2xl py-1.5"
                            style={{ background: theme.card, border: `1px solid ${theme.border}`, boxShadow: theme.shadow }}
                        >
                            {JOURNEYS.map((j, i) => (
                                <li key={j.id}>
                                    <button
                                        type="button"
                                        onClick={() => goJourney(i)}
                                        className="flex w-full items-baseline gap-2 px-4 py-2 text-left text-[15px]"
                                        style={{ background: i === journeyIndex ? theme.bg : "transparent", color: theme.ink }}
                                    >
                                        <span style={{ color: theme.muted }}>{j.id}</span>
                                        <span className={i === journeyIndex ? "font-semibold" : ""}>{j.name}</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
                <p className="text-[15px]" style={{ color: theme.muted, margin: 0 }}>
                    {layout.screens} screens · {layout.decisions} {layout.decisions === 1 ? "decision" : "decisions"} · {journey.summary}
                </p>
            </div>

            <div data-flow-control className="absolute top-6 right-6 flex items-center gap-2.5">
                <Segment theme={theme}>
                    <IconButton label="Previous journey" theme={theme} onPress={() => goJourney(journeyIndex - 1)}>
                        <ChevronLeft className="size-4" />
                    </IconButton>
                    <IconButton label="Next journey" theme={theme} onPress={() => goJourney(journeyIndex + 1)}>
                        <ChevronRight className="size-4" />
                    </IconButton>
                </Segment>
                <Segment theme={theme}>
                    {(["light", "dark"] as const).map((name) => (
                        <button
                            key={name}
                            type="button"
                            onClick={() => setThemeName(name)}
                            aria-pressed={themeName === name}
                            className="rounded-full px-4 py-1.5 text-[15px] capitalize"
                            style={{
                                background: themeName === name ? theme.card : "transparent",
                                color: themeName === name ? theme.ink : theme.muted,
                                boxShadow: themeName === name ? theme.shadow : "none",
                            }}
                        >
                            {name}
                        </button>
                    ))}
                </Segment>
                <Segment theme={theme}>
                    <IconButton label={isFullscreen ? "Exit full screen" : "Full screen"} theme={theme} onPress={toggleFullscreen}>
                        {isFullscreen ? <Minimize02 className="size-4" /> : <Maximize02 className="size-4" />}
                    </IconButton>
                </Segment>
            </div>

            {/* Bottom: minimap, hint, zoom */}
            <Minimap
                layout={layout}
                view={view}
                size={size}
                theme={theme}
                onCenter={(wx, wy) => setView((v) => ({ ...v, x: size.w / 2 - wx * v.k, y: size.h / 2 - wy * v.k }))}
            />

            <p
                className="pointer-events-none absolute bottom-7 left-1/2 -translate-x-1/2 text-[14px] whitespace-nowrap"
                style={{ color: theme.muted, margin: 0 }}
            >
                Drag to pan · ⌘ / Ctrl + scroll to zoom · Click a screen to enlarge
            </p>

            <div data-flow-control className="absolute right-6 bottom-6">
                <Segment theme={theme}>
                    <IconButton label="Zoom out" theme={theme} onPress={() => zoomAt(1 / 1.25, size.w / 2, size.h / 2)}>
                        <Minus className="size-4" />
                    </IconButton>
                    <span className="w-[92px] text-center text-[15px] tabular-nums" style={{ color: theme.ink }}>
                        Zoom {Math.round(view.k * 100)}%
                    </span>
                    <IconButton label="Zoom in" theme={theme} onPress={() => zoomAt(1.25, size.w / 2, size.h / 2)}>
                        <Plus className="size-4" />
                    </IconButton>
                    <span className="mx-1 h-5 w-px" style={{ background: theme.border }} />
                    <button type="button" onClick={fit} className="rounded-full px-3 py-1.5 text-[15px]" style={{ color: theme.ink }}>
                        Fit
                    </button>
                </Segment>
            </div>

            {/* Over the whole window, or over the canvas when it is the full-screen element. */}
            {enlarged !== null &&
                screenNodes[enlarged] &&
                createPortal(
                    <Lightbox
                        node={screenNodes[enlarged]}
                        index={enlarged}
                        count={screenNodes.length}
                        journey={journey}
                        theme={theme}
                        onClose={() => setEnlarged(null)}
                        onStep={(delta) => setEnlarged((i) => (i === null ? i : (i + delta + screenNodes.length) % screenNodes.length))}
                    />,
                    fullscreenEl ?? document.body,
                )}
        </div>
    );
};

/* ----------------------------------------------------------------- pieces */

const Segment = ({ theme, children }: { theme: Theme; children: React.ReactNode }) => (
    <div className="flex items-center gap-1 rounded-full p-1.5 backdrop-blur" style={{ background: theme.control, border: `1px solid ${theme.border}` }}>
        {children}
    </div>
);

const IconButton = ({ label, theme, onPress, children }: { label: string; theme: Theme; onPress: () => void; children: React.ReactNode }) => (
    <button
        type="button"
        aria-label={label}
        title={label}
        onClick={onPress}
        className="flex size-9 items-center justify-center rounded-full"
        style={{ color: theme.ink }}
    >
        {children}
    </button>
);

const StartDot = ({ point, theme }: { point: Point; theme: Theme }) => (
    <span
        className="absolute rounded-full"
        style={{
            left: point[0] - 12,
            top: point[1] - 12,
            width: 24,
            height: 24,
            background: theme.start,
            boxShadow: `0 0 0 6px ${theme.card}, 0 0 0 7px ${theme.border}`,
        }}
        aria-hidden="true"
    />
);

const Edges = ({ layout, theme }: { layout: FlowLayout; theme: Theme }) => (
    <svg className="pointer-events-none absolute top-0 left-0" width={layout.width} height={layout.height} aria-hidden="true">
        <defs>
            <marker id="flow-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse">
                <path d="M1 1 L9 5 L1 9" fill="none" stroke={theme.line} strokeWidth="1.6" />
            </marker>
        </defs>
        {layout.edges.map((edge) => (
            <polyline
                key={edge.key}
                // Stop 6px short of the screen so the arrowhead sits in the gap.
                points={edge.points.map(([x, y], i) => (i === edge.points.length - 1 ? `${x - 8},${y}` : `${x},${y}`)).join(" ")}
                fill="none"
                stroke={theme.line}
                strokeWidth={2.5}
                strokeLinejoin="round"
                markerEnd="url(#flow-arrow)"
            />
        ))}
    </svg>
);

/** The label sits above the middle of the edge's last segment, the one that enters the screen. */
const EdgeLabel = ({ edge, theme }: { edge: LaidEdge; theme: Theme }) => {
    if (!edge.label) return null;
    const [ax, ay] = edge.points[edge.points.length - 2];
    const [bx, by] = edge.points[edge.points.length - 1];
    return (
        <span
            className="absolute text-center text-[22px] leading-tight"
            style={{ left: (ax + bx) / 2, top: (ay + by) / 2 - 12, transform: "translate(-50%, -100%)", width: 210, color: theme.ink }}
        >
            {edge.label}
        </span>
    );
};

const ScreenNode = ({ node, step, theme, onOpen }: { node: LaidNode; step: ScreenStep; theme: Theme; onOpen: () => void }) => (
    <>
        <p
            className="absolute truncate text-[26px]"
            style={{ left: node.x, top: node.y - TITLE_H, width: SCREEN_W + 240, lineHeight: "44px", margin: 0, color: theme.ink }}
        >
            <span className="font-medium">{shotTitle(step.shot)}</span>
            {step.note && <span style={{ color: theme.muted }}> · {step.note}</span>}
        </p>
        <button
            type="button"
            onClick={onOpen}
            aria-label={`Enlarge ${shotTitle(step.shot)}`}
            className="absolute overflow-hidden transition duration-100 ease-linear hover:-translate-y-0.5"
            style={{
                left: node.x,
                top: node.y,
                width: node.w,
                height: node.h,
                borderRadius: 22,
                background: "#fff",
                border: `1px solid ${theme.border}`,
                boxShadow: theme.shadow,
                cursor: "zoom-in",
            }}
        >
            <img src={shotSrc(step.shot)} alt="" draggable={false} className="block size-full object-cover object-top" style={{ margin: 0 }} />
        </button>
    </>
);

const RefPill = ({ node, step, theme, onOpen }: { node: LaidNode; step: RefStep; theme: Theme; onOpen: (step: RefStep) => void }) => (
    <button
        type="button"
        onClick={() => onOpen(step)}
        disabled={!step.journey}
        className="absolute flex items-center justify-center rounded-full px-5 text-center text-[21px] leading-tight"
        style={{
            left: node.x,
            top: node.y,
            width: node.w,
            height: node.h,
            background: theme.card,
            border: `2px dashed ${theme.line}`,
            color: step.journey ? DOC.brand : theme.ink,
            cursor: step.journey ? "pointer" : "default",
            fontWeight: step.journey ? 600 : 400,
        }}
    >
        {step.ref}
    </button>
);

const MINI_W = 190;
const MINI_H = 104;

const Minimap = ({
    layout,
    view,
    size,
    theme,
    onCenter,
}: {
    layout: FlowLayout;
    view: View;
    size: { w: number; h: number };
    theme: Theme;
    onCenter: (wx: number, wy: number) => void;
}) => {
    const m = Math.min((MINI_W - 24) / layout.width, (MINI_H - 24) / layout.height);
    const ox = (MINI_W - layout.width * m) / 2;
    const oy = (MINI_H - layout.height * m) / 2;
    // The visible part of the map, in map coordinates.
    const vx = -view.x / view.k;
    const vy = -view.y / view.k;
    const center = (event: ReactPointerEvent<HTMLDivElement>) => {
        const rect = event.currentTarget.getBoundingClientRect();
        onCenter((event.clientX - rect.left - ox) / m, (event.clientY - rect.top - oy) / m);
    };
    return (
        <div
            data-flow-control
            onPointerDown={center}
            className="absolute bottom-6 left-6 overflow-hidden rounded-2xl"
            style={{ width: MINI_W, height: MINI_H, background: theme.control, border: `1px solid ${theme.border}`, cursor: "pointer" }}
            aria-label="Map overview: click to jump there"
            role="img"
        >
            {layout.nodes.map((n) => (
                <span
                    key={n.key}
                    className="absolute rounded-[2px]"
                    style={{
                        left: ox + n.x * m,
                        top: oy + n.y * m,
                        width: Math.max(3, n.w * m),
                        height: Math.max(2, n.h * m),
                        background: isRef(n.step) ? theme.border : theme.line,
                    }}
                />
            ))}
            <span
                className="absolute rounded-md"
                style={{
                    left: ox + vx * m,
                    top: oy + vy * m,
                    width: (size.w / view.k) * m,
                    height: (size.h / view.k) * m,
                    border: `2px solid ${theme.ink}`,
                    opacity: 0.55,
                }}
            />
        </div>
    );
};

const Lightbox = ({
    node,
    index,
    count,
    journey,
    theme,
    onClose,
    onStep,
}: {
    node: LaidNode;
    index: number;
    count: number;
    journey: Journey;
    theme: Theme;
    onClose: () => void;
    onStep: (delta: 1 | -1) => void;
}) => {
    const step = node.step as ScreenStep;
    return (
        <div
            data-flow-control
            className="fixed inset-0 z-[1000] flex items-center justify-center gap-6"
            style={{ background: "rgba(10,14,12,0.78)", cursor: "default" }}
            onClick={onClose}
        >
            <IconRound label="Previous screen" onPress={() => onStep(-1)}>
                <ChevronLeft className="size-5" />
            </IconRound>
            <div className="flex flex-col items-center gap-3" onClick={(event) => event.stopPropagation()}>
                <div className="flex w-full min-w-[420px] items-baseline justify-between gap-6 text-white">
                    <p className="text-[18px]" style={{ margin: 0 }}>
                        <span className="font-semibold">{shotTitle(step.shot)}</span>
                        {step.note && <span className="opacity-70"> · {step.note}</span>}
                    </p>
                    <span className="text-[14px] whitespace-nowrap opacity-70">
                        {journey.id} · {index + 1} of {count}
                    </span>
                </div>
                <img
                    src={shotSrc(step.shot)}
                    alt={shotTitle(step.shot)}
                    className="block rounded-2xl bg-white"
                    style={{ margin: 0, height: "calc(100vh - 150px)", width: "auto", aspectRatio: "750 / 1298", boxShadow: theme.shadow }}
                />
                <div className="flex gap-2">
                    <a
                        href={kioskPrototype(shotLink(step.shot))}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full px-4 py-2 text-[15px] font-semibold"
                        style={{ background: "#fff", color: DOC.ink, textDecoration: "none" }}
                    >
                        Open in the prototype ↗
                    </a>
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex items-center gap-1 rounded-full px-4 py-2 text-[15px] text-white"
                        style={{ border: "1px solid rgba(255,255,255,0.4)" }}
                    >
                        <X className="size-4" /> Close
                    </button>
                </div>
            </div>
            <IconRound label="Next screen" onPress={() => onStep(1)}>
                <ChevronRight className="size-5" />
            </IconRound>
        </div>
    );
};

const IconRound = ({ label, onPress, children }: { label: string; onPress: () => void; children: React.ReactNode }) => (
    <button
        type="button"
        aria-label={label}
        onClick={(event) => {
            event.stopPropagation();
            onPress();
        }}
        className="flex size-12 shrink-0 items-center justify-center rounded-full text-white"
        style={{ background: "rgba(255,255,255,0.14)", border: "1px solid rgba(255,255,255,0.3)" }}
    >
        {children}
    </button>
);
