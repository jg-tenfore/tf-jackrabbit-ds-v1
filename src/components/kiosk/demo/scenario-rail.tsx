"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, RefreshCcw01, Users01 } from "@untitledui/icons";
import { Button } from "@/components/base/buttons/button";
import { DEMO_CLOCK, DEMO_PERSONAS, type DemoPersona, PERSONA_GROUPS } from "@/data/demo-personas";
import { cx } from "@/utils/cx";

/**
 * Who's at the kiosk: every demo scenario in a column beside the kiosk.
 *
 * DEMO ONLY, never on a real kiosk. One click signs in as that person and lands
 * where they would; the dots say whether the kiosk has a screen for the case yet.
 * Folds to a thin strip so it can stay out of the way during a demo.
 */
export const ScenarioRail  = ({
    activeId,
    onPick,
    onStartOver,
    collapsed = false,
    onToggleCollapsed,
}: {
    activeId: string | null;
    onPick: (p: DemoPersona) => void;
    onStartOver: () => void;
    /** Folded to a thin strip that only says who is picked. */
    collapsed?: boolean;
    /** Shows the fold button when given. */
    onToggleCollapsed?: () => void;
}) => {
    const [onlyGaps, setOnlyGaps] = useState(false);
    const active = DEMO_PERSONAS.find((p) => p.id === activeId) ?? null;

    if (collapsed) {
        return (
            <aside aria-label="Scenarios" className="flex h-full flex-col items-center bg-primary py-4">
                <button
                    type="button"
                    onClick={onToggleCollapsed}
                    aria-label="Show scenarios"
                    aria-expanded={false}
                    className="flex flex-1 flex-col items-center gap-3 rounded-lg px-2 py-2 text-fg-quaternary transition duration-100 ease-linear hover:bg-primary_hover hover:text-fg-quaternary_hover"
                >
                    <ChevronRight className="size-5" aria-hidden="true" />
                    <Users01 className="size-5" aria-hidden="true" />
                    <span className="text-sm font-semibold text-secondary [writing-mode:vertical-rl]">
                        {active ? active.label : "Who's at the kiosk"}
                    </span>
                    {active && (
                        <span aria-hidden="true" className={cx("size-2 rounded-full", active.designed ? "bg-success-solid" : "bg-warning-solid")} />
                    )}
                </button>
            </aside>
        );
    }

    const gaps = DEMO_PERSONAS.filter((p) => !p.designed).length;
    const shown = onlyGaps ? DEMO_PERSONAS.filter((p) => !p.designed) : DEMO_PERSONAS;

    return (
        <aside aria-label="Scenarios" className="flex h-full flex-col bg-primary">
            <div className="shrink-0 border-b border-secondary px-5 pt-5 pb-4">
                <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-semibold text-primary">Who&apos;s at the kiosk</h2>
                    {onToggleCollapsed && (
                        <button
                            type="button"
                            onClick={onToggleCollapsed}
                            aria-label="Hide scenarios"
                            aria-expanded={true}
                            className="rounded-md p-1 text-fg-quaternary transition duration-100 ease-linear hover:bg-primary_hover hover:text-fg-quaternary_hover"
                        >
                            <ChevronLeft className="size-5" aria-hidden="true" />
                        </button>
                    )}
                </div>
                <p className="mt-0.5 text-xs text-quaternary">Demo only · clock {DEMO_CLOCK} · pick someone, or tap Log In as them</p>
                <div className="mt-3 flex gap-1 rounded-lg bg-secondary p-1 text-sm font-semibold" role="group" aria-label="Filter">
                    {[
                        { id: false, label: `All (${DEMO_PERSONAS.length})` },
                        { id: true, label: `Not designed (${gaps})` },
                    ].map((tab) => (
                        <button
                            key={String(tab.id)}
                            type="button"
                            aria-pressed={onlyGaps === tab.id}
                            onClick={() => setOnlyGaps(tab.id)}
                            className={cx(
                                "flex-1 rounded-md px-3 py-1.5 transition duration-100 ease-linear",
                                onlyGaps === tab.id ? "bg-primary text-primary shadow-xs" : "text-tertiary hover:text-secondary",
                            )}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="scrollbar-hide min-h-0 flex-1 overflow-y-auto px-3 pb-3">
                {PERSONA_GROUPS.map((group) => {
                    const rows = shown.filter((p) => p.group === group);
                    if (!rows.length) return null;
                    return (
                        <section key={group} className="mt-4">
                            <h3 className="px-2 pb-1 text-xs font-semibold tracking-wide text-quaternary uppercase">{group}</h3>
                            <ul className="flex flex-col gap-0.5">
                                {rows.map((p) => {
                                    const isActive = p.id === activeId;
                                    return (
                                        <li key={p.id}>
                                            <button
                                                type="button"
                                                aria-current={isActive ? "true" : undefined}
                                                onClick={() => onPick(p)}
                                                className={cx(
                                                    "flex w-full items-start gap-2.5 rounded-lg px-2 py-2 text-left transition duration-100 ease-linear",
                                                    isActive ? "bg-active" : "hover:bg-primary_hover",
                                                )}
                                            >
                                                <span
                                                    aria-hidden="true"
                                                    className={cx("mt-1.5 size-2 shrink-0 rounded-full", p.designed ? "bg-success-solid" : "bg-warning-solid")}
                                                />
                                                <span className="min-w-0 flex-1">
                                                    <span className={cx("block text-sm font-semibold", isActive ? "text-brand-secondary" : "text-primary")}>{p.label}</span>
                                                    <span className="mt-0.5 line-clamp-2 block text-xs leading-snug text-tertiary">{p.summary}</span>
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </section>
                    );
                })}
            </div>

            <div className="flex shrink-0 items-center justify-between border-t border-secondary px-5 py-3 text-xs text-tertiary">
                <span className="flex items-center gap-3">
                    <span className="flex items-center gap-1.5">
                        <span className="size-2 rounded-full bg-success-solid" aria-hidden="true" /> Designed
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="size-2 rounded-full bg-warning-solid" aria-hidden="true" /> Not yet
                    </span>
                </span>
                <Button size="sm" color="link-gray" iconLeading={RefreshCcw01} onClick={onStartOver}>
                    Start over
                </Button>
            </div>
        </aside>
    );
};
