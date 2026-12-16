"use client";

import { type ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { ScenarioRail } from "@/components/kiosk/demo/scenario-rail";
import { DEMO_PERSONAS, type DemoPersona } from "@/data/demo-personas";
import { useKioskSession } from "@/providers/kiosk-session";
import { PrototypeViewport } from "./prototype-viewport";
import { useEndSession } from "./session-lifecycle";

/**
 * Demo scenarios in the prototype: who is at the kiosk (Explorations › Demo user picker, option C).
 *
 * DEMO ONLY. The list sits beside the kiosk, outside the panel, so it is never part
 * of the kiosk itself. Picking someone ends whatever session is open and signs in as
 * them; the attract screen's scan hand-off then lands them where they would land.
 * Log In on the kiosk then goes through "Do you want to log in?" like anyone else's,
 * and any scan there (or on the rail) reads the picked person's pass.
 *
 * `?presenter=0` hides the list for recordings or a kiosk running the prototype full
 * screen. Folded or open is remembered between visits.
 *
 * `?who=<scenario id>` is who is picked, kept in the URL beside `?screen=` so a link
 * opens one person on one screen: `?who=member-guests&screen=check-in-extras`.
 * `prototype-app.tsx` reads it on load to sign in as them; this file keeps it current.
 */

const RAIL_OPEN = 340;
const RAIL_FOLDED = 56;
const FOLDED_KEY = "jr-demo-scenarios-folded";
const WHO_PARAM = "who";

/** The scenario a link names with `?who=`, if it names a real one. */
export const personaFromUrl = (url: URL): DemoPersona | null => {
    const id = url.searchParams.get(WHO_PARAM);
    return (id && DEMO_PERSONAS.find((p) => p.id === id)) || null;
};

/** Whether this person's pass signs them in (an account and a pass that scans). */
export const signsIn = (p: DemoPersona) => p.scan === "success" && p.member !== null;

/** Write who is picked into the current history entry, leaving `?screen=` and the rest alone. */
const writeWho = (id: string | null) => {
    const url = new URL(window.location.href);
    if (id) url.searchParams.set(WHO_PARAM, id);
    else url.searchParams.delete(WHO_PARAM);
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url);
};

interface DemoScenarioValue {
    active: DemoPersona | null;
}

const DemoScenarioContext = createContext<DemoScenarioValue>({ active: null });

/** Who is picked in the scenario list, if anyone. */
export const useDemoScenario = () => useContext(DemoScenarioContext);

/** A guest has no pass to scan: picking one leaves the kiosk on attract, untouched. */
const isAnonymousGuest = (p: DemoPersona) => p.group === "Guests";

/** Whether typing a code or email finds this person (an account, or a booking under their name). */
export const foundByCode = (p: DemoPersona) => p.member !== null;

/** The scan a person's pass would produce. */
const scanOutcome = (p: DemoPersona) => (p.scan === "success" && p.member ? p.member : p.scan === "expired" ? "expired" : "not-found");

export const DemoScenarioViewport = ({ children, initialId = null }: { children: ReactNode; /** From `?who=` on load. */ initialId?: string | null }) => {
    const { simulateScan, signInAs, setDemoScanOutcome } = useKioskSession();
    const endSession = useEndSession();
    const [activeId, setActiveId] = useState<string | null>(initialId);

    // Keep `?who=` in step with the pick. This runs after the URL sync has written a
    // new screen, so the entry a pick creates carries the new person.
    useEffect(() => writeWho(activeId), [activeId]);

    // Back and Forward restore a screen, not a person: the person stays who is picked,
    // so the address bar always names who is on the kiosk.
    useEffect(() => {
        const onPopState = () => writeWho(activeId);
        window.addEventListener("popstate", onPopState);
        return () => window.removeEventListener("popstate", onPopState);
    }, [activeId]);
    const [shown] = useState(() => new URL(window.location.href).searchParams.get("presenter") !== "0");
    const [folded, setFolded] = useState(() => window.localStorage.getItem(FOLDED_KEY) === "1");

    useEffect(() => {
        window.localStorage.setItem(FOLDED_KEY, folded ? "1" : "0");
    }, [folded]);

    const active = DEMO_PERSONAS.find((p) => p.id === activeId) ?? null;

    const pick = useCallback(
        (p: DemoPersona) => {
            setActiveId(p.id);
            // A clean kiosk first, as if the last person walked away.
            endSession();
            if (isAnonymousGuest(p)) return;
            if (p.scan === "success" && p.member) signInAs(p.member);
            else simulateScan(scanOutcome(p));
        },
        [endSession, signInAs, simulateScan],
    );

    // Back to attract but keep who is picked, so the next Log In tap is them:
    // the way to demo the real sign-in rather than the jump.
    const startOver = endSession;

    // Every bare scan on the kiosk reads the picked person's pass; nobody picked
    // means the default demo member, as before.
    useEffect(() => {
        setDemoScanOutcome(active ? scanOutcome(active) : null);
    }, [active, setDemoScanOutcome]);

    const value = useMemo(() => ({ active }), [active]);

    return (
        <DemoScenarioContext.Provider value={value}>
            <PrototypeViewport
                railWidth={shown ? (folded ? RAIL_FOLDED : RAIL_OPEN) : 0}
                rail={
                    shown && (
                        <ScenarioRail
                            activeId={activeId}
                            onPick={pick}
                            onStartOver={startOver}
                            collapsed={folded}
                            onToggleCollapsed={() => setFolded((f) => !f)}
                        />
                    )
                }
            >
                {children}
            </PrototypeViewport>
        </DemoScenarioContext.Provider>
    );
};
