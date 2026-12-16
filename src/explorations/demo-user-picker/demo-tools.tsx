"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, ChevronRight, ChevronUp, RefreshCcw01 } from "@untitledui/icons";
import { GlobalNav } from "@/components/kiosk/app-chrome/global-nav";
import { WelcomeNav } from "@/components/kiosk/app-chrome/welcome-nav";
import { ATTRACT_OPTIONS_WITH_ACTIVITIES_AND_RANGE } from "@/components/kiosk/screens/get-started-screen";
import { HomeScreen } from "@/components/kiosk/screens/home-screen";
import { WelcomeBackScreen } from "@/components/kiosk/screens/welcome-back-screen";
import { WindowScreen } from "@/components/kiosk/screens/window-screen";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import {
    DEFAULT_PERSONA,
    DEMO_CLOCK,
    DEMO_PERSONAS,
    type DemoPersona,
    PERSONA_GROUPS,
    accountLabel,
    dueLabel,
    landingLabel,
} from "@/data/demo-personas";
import { MENU_ITEMS } from "@/data/menu-catalog";
import { KIOSK_HEIGHT, KIOSK_WIDTH } from "@/kiosk/constants";
import { KioskFrame, KioskScreen } from "@/kiosk/kiosk-frame";
import { useKioskSession } from "@/providers/kiosk-session";

/**
 * Demo user picker: three ways a presenter could choose who is at the kiosk.
 *
 * EXPLORATION. Nothing here ships on a real kiosk. The shared pieces are the run
 * (sign in as a scenario, then show where that person lands) and the stage (the
 * kiosk scaled into the window on a dark backdrop, with room for a tool beside or
 * over it). Each option only differs in how the presenter picks.
 */

const FEATURED = MENU_ITEMS.filter((item) => ["cheeseburger", "chicken-sandwich", "soft-pretzel"].includes(item.id));

/** Sign in as a scenario, by scan or at once, and remember where it lands. */
export const useDemoRun = (initial: DemoPersona = DEFAULT_PERSONA) => {
    const { simulateScan, signInAs, scanStatus, resetSession } = useKioskSession();
    const [persona, setPersona] = useState<DemoPersona>(initial);
    const [landed, setLanded] = useState<DemoPersona | null>(null);
    const pending = useRef<DemoPersona | null>(null);

    // A scan that succeeds moves on to the landing screen, as the prototype does.
    useEffect(() => {
        if (scanStatus === "success" && pending.current) {
            setLanded(pending.current);
            pending.current = null;
        }
    }, [scanStatus]);

    /** As if they tapped their pass: the scan runs, then the kiosk moves on. */
    const scanAs = (p: DemoPersona) => {
        setPersona(p);
        setLanded(null);
        pending.current = p;
        simulateScan(p.scan === "success" && p.member ? p.member : p.scan === "expired" ? "expired" : "not-found");
    };

    /** Straight to where they land, no scan. Failures still show the failed scan. */
    const jumpTo = (p: DemoPersona) => {
        setPersona(p);
        if (p.scan === "success" && p.member) {
            pending.current = null;
            signInAs(p.member);
            setLanded(p);
        } else {
            resetSession();
            setLanded(null);
            scanAs(p);
        }
    };

    const startOver = () => {
        pending.current = null;
        resetSession();
        setLanded(null);
    };

    return { persona, setPersona, landed, scanAs, jumpTo, startOver };
};

/** The attract screen, or where the scenario landed. */
export const DemoKiosk = ({ landed, onLogIn, onStartOver }: { landed: DemoPersona | null; onLogIn?: () => void; onStartOver: () => void }) => {
    if (!landed || landed.lands === "attract") {
        return (
            <KioskScreen scroll={false} footer={<WelcomeNav onLogIn={onLogIn} />}>
                <WindowScreen courseName="Sagamore Golf Club" options={ATTRACT_OPTIONS_WITH_ACTIVITIES_AND_RANGE} />
            </KioskScreen>
        );
    }

    const nav = <GlobalNav onStartOver={onStartOver} />;
    if (landed.lands === "home") {
        return (
            <KioskScreen scroll={false} footer={nav}>
                <HomeScreen featuredTitle="New This Week" featuredItems={FEATURED} />
            </KioskScreen>
        );
    }
    return (
        <KioskScreen scroll={false} footer={nav}>
            <WelcomeBackScreen firstName={landed.member?.firstName ?? "there"} reservations={landed.reservations} />
        </KioskScreen>
    );
};

/**
 * The kiosk scaled into the window on a dark backdrop, the way the prototype and
 * the POS prototype present a device. `rail` sits to the left and takes its width
 * out of the fit; `floating` sits over the backdrop (bottom-right tools).
 */
export const DemoStage = ({ children, rail, railWidth = 0, floating }: { children: ReactNode; rail?: ReactNode; railWidth?: number; floating?: ReactNode }) => {
    const [scale, setScale] = useState(0);

    useEffect(() => {
        const fit = () => setScale(Math.min((window.innerWidth - railWidth - 64) / KIOSK_WIDTH, (window.innerHeight - 48) / KIOSK_HEIGHT));
        fit();
        window.addEventListener("resize", fit);
        return () => window.removeEventListener("resize", fit);
    }, [railWidth]);

    return (
        <div className="fixed inset-0 flex overflow-hidden bg-primary-solid">
            {rail && (
                <div className="h-full shrink-0" style={{ width: railWidth }}>
                    {rail}
                </div>
            )}
            <div className="flex min-w-0 flex-1 items-center justify-center">
                <div className="relative shrink-0 overflow-hidden rounded-2xl shadow-2xl" style={{ width: KIOSK_WIDTH * scale, height: KIOSK_HEIGHT * scale, visibility: scale ? "visible" : "hidden" }}>
                    <div className="absolute top-0 left-0 origin-top-left" style={{ width: KIOSK_WIDTH, height: KIOSK_HEIGHT, transform: `scale(${scale})` }}>
                        <KioskFrame target="design">
                            <div className="relative size-full">{children}</div>
                        </KioskFrame>
                    </div>
                </div>
            </div>
            {floating}
        </div>
    );
};

const DesignedBadge = ({ persona, size = "sm" }: { persona: DemoPersona; size?: "sm" | "md" }) =>
    persona.designed ? (
        <Badge type="pill-color" color="success" size={size}>
            Designed
        </Badge>
    ) : (
        <Badge type="pill-color" color="warning" size={size}>
            Not designed yet
        </Badge>
    );

/* ------------------------------------------------------------------ */
/* A · Ask on Log In: a sheet inside the kiosk                         */
/* ------------------------------------------------------------------ */

/**
 * Tapping Log In asks who is tapping before the scan runs. Sized for the kiosk
 * (64px rows, big type) because it lives on the kiosk's own screen.
 */
export const WhoIsTappingSheet = ({ onPick, onCancel }: { onPick: (p: DemoPersona) => void; onCancel: () => void }) => (
    <div className="absolute inset-0 z-[60] flex flex-col justify-end bg-overlay/70">
        <div role="dialog" aria-modal="true" aria-label="Who's tapping?" className="flex max-h-[88%] flex-col rounded-t-[32px] bg-primary shadow-2xl">
            <div className="shrink-0 px-10 pt-8 pb-5">
                <Badge type="pill-color" color="warning" size="md">
                    Demo only
                </Badge>
                <h2 className="mt-3 text-[34px] leading-tight font-bold text-primary">Who&apos;s tapping?</h2>
                <p className="mt-1 text-[18px] text-tertiary">Pick who to sign in as. A real kiosk reads it from their pass.</p>
            </div>
            <div className="scrollbar-hide min-h-0 flex-1 overflow-y-auto px-10 pb-4">
                {PERSONA_GROUPS.map((group) => (
                    <section key={group} className="mt-3">
                        <h3 className="pb-2 text-[14px] font-semibold tracking-wide text-quaternary uppercase">{group}</h3>
                        <ul className="divide-y divide-secondary overflow-hidden rounded-2xl ring-1 ring-secondary">
                            {DEMO_PERSONAS.filter((p) => p.group === group).map((p) => (
                                <li key={p.id}>
                                    <button
                                        type="button"
                                        onClick={() => onPick(p)}
                                        className="flex min-h-[72px] w-full items-center gap-4 px-5 py-3 text-left transition duration-100 ease-linear active:bg-primary_hover"
                                    >
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-[20px] leading-snug font-semibold text-primary">{p.label}</span>
                                            <span className="mt-0.5 block text-[15px] leading-snug text-tertiary">{p.summary}</span>
                                        </span>
                                        {!p.designed && <DesignedBadge persona={p} />}
                                        <ChevronRight className="size-6 shrink-0 text-fg-quaternary" aria-hidden="true" />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}
            </div>
            <div className="shrink-0 border-t border-secondary px-10 pt-4 pb-8">
                <button
                    type="button"
                    onClick={onCancel}
                    className="h-16 w-full rounded-2xl text-[20px] font-semibold text-secondary ring-1 ring-primary transition duration-100 ease-linear active:bg-primary_hover"
                >
                    Cancel
                </button>
            </div>
        </div>
    </div>
);

/* ------------------------------------------------------------------ */
/* B · Presenter pill: bottom-right, outside the kiosk                 */
/* ------------------------------------------------------------------ */

const DetailRow = ({ label, children }: { label: string; children: ReactNode }) => (
    <div className="flex items-baseline justify-between gap-4 text-sm">
        <dt className="text-tertiary">{label}</dt>
        <dd className="text-right font-semibold text-primary">{children}</dd>
    </div>
);

/**
 * A collapsed pill that opens upward into a card, like the device picker on the
 * POS prototype. Choosing someone here changes who the next Log In tap signs in
 * as; the two buttons run it without touching the kiosk.
 */
export const PresenterPill = ({
    persona,
    onChange,
    onScan,
    onJump,
    onStartOver,
    defaultOpen = false,
}: {
    persona: DemoPersona;
    onChange: (p: DemoPersona) => void;
    onScan: () => void;
    onJump: () => void;
    onStartOver: () => void;
    defaultOpen?: boolean;
}) => {
    const [open, setOpen] = useState(defaultOpen);

    if (!open) {
        return (
            <button
                type="button"
                onClick={() => setOpen(true)}
                aria-expanded={false}
                className="fixed right-4 bottom-4 z-50 flex items-center gap-2 rounded-full bg-primary py-2 pr-3 pl-4 text-sm shadow-lg ring-1 ring-secondary_alt transition duration-100 ease-linear hover:bg-primary_hover"
            >
                <span className="font-semibold text-brand-secondary">Demo user</span>
                <span className="max-w-[260px] truncate text-secondary">{persona.label}</span>
                <ChevronUp className="size-4 text-fg-quaternary" aria-hidden="true" />
            </button>
        );
    }

    return (
        <div role="region" aria-label="Demo user" className="fixed right-4 bottom-4 z-50 w-[360px] rounded-2xl bg-primary p-4 shadow-xl ring-1 ring-secondary_alt">
            <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-primary">Demo user</p>
                <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Collapse"
                    aria-expanded={true}
                    className="rounded-md p-1 text-fg-quaternary transition duration-100 ease-linear hover:bg-primary_hover hover:text-fg-quaternary_hover"
                >
                    <ChevronDown className="size-5" aria-hidden="true" />
                </button>
            </div>

            <label className="mt-3 block">
                <span className="sr-only">Who is at the kiosk</span>
                <select
                    value={persona.id}
                    onChange={(e) => onChange(DEMO_PERSONAS.find((p) => p.id === e.target.value) ?? persona)}
                    className="w-full rounded-lg bg-primary px-3 py-2.5 text-sm font-semibold text-primary shadow-xs ring-1 ring-primary outline-none ring-inset focus:ring-2 focus:ring-brand"
                >
                    {PERSONA_GROUPS.map((group) => (
                        <optgroup key={group} label={group}>
                            {DEMO_PERSONAS.filter((p) => p.group === group).map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.label}
                                </option>
                            ))}
                        </optgroup>
                    ))}
                </select>
            </label>

            <p className="mt-3 text-sm leading-snug text-secondary">{persona.summary}</p>

            <dl className="mt-3 flex flex-col gap-1.5 border-t border-secondary pt-3">
                <DetailRow label="Account">{accountLabel(persona)}</DetailRow>
                <DetailRow label="Booked today">{persona.reservations.length ? persona.reservations.map((r) => r.time).join(", ") : "Nothing"}</DetailRow>
                <DetailRow label="Owed at check-in">{dueLabel(persona)}</DetailRow>
                <DetailRow label="Lands on">{landingLabel(persona)}</DetailRow>
                <DetailRow label="Screen">
                    <DesignedBadge persona={persona} />
                </DetailRow>
            </dl>

            <div className="mt-4 grid grid-cols-2 gap-2">
                <Button size="sm" color="primary" onClick={onScan}>
                    Scan as them
                </Button>
                <Button size="sm" color="secondary" iconTrailing={ArrowRight} onClick={onJump}>
                    Jump there
                </Button>
            </div>
            <Button size="sm" color="link-gray" iconLeading={RefreshCcw01} onClick={onStartOver} className="mt-3">
                Start over
            </Button>

            <p className="mt-3 border-t border-secondary pt-3 text-xs leading-snug text-quaternary">
                Or tap Log In on the kiosk: it signs in as whoever is picked here. Demo clock {DEMO_CLOCK}. Add <code className="font-mono">?presenter=0</code> to
                hide this panel.
            </p>
        </div>
    );
};

/** C lives with the kiosk components because the prototype uses it too. */
export { ScenarioRail } from "@/components/kiosk/demo/scenario-rail";
