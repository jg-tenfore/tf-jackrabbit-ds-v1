"use client";

import type { ReactNode } from "react";
import { StepMarker, stepStateFor } from "@/components/kiosk/booking/step-marker";
import { useCourseBrand } from "@/providers/course-brand";
import { assetUrl } from "@/utils/asset-url";
import { cx } from "@/utils/cx";

export interface BookingStep {
    id: string;
    label: string;
}

/**
 * The left rail shared by the booking flows.
 *
 * It is pinned to the left edge and deliberately clipped by the canvas: only
 * the right portion of each card is on screen, which reads as a stack of tabs
 * hanging off the edge. That peeking treatment is what tells a user the rail is
 * a surface they can reach for, without spending the horizontal room a fully
 * visible sidebar would cost — and horizontal room is exactly what the slot
 * grid needs.
 *
 * `progress` mode drives the activity flows (Duration, Start time, Bay
 * location, Review); `filter` mode drives the tee sheet.
 */
export const StepRail = ({
    steps,
    currentStepId,
    completedStepIds = [],
    onStepSelect,
    className,
}: {
    steps: BookingStep[];
    currentStepId: string;
    completedStepIds?: string[];
    onStepSelect?: (id: string) => void;
    className?: string;
}) => (
    <nav
        aria-label="Booking progress"
        // Negative inset is the point: the cards are anchored off-canvas so only
        // their inner edge shows, exactly as drawn in the references.
        className={cx("absolute top-0 -left-16 z-10 flex w-[272px] flex-col", className)}
    >
        {/* One card with hairline rules, like the menu rail (Dec 17) — a stack
            of separately rounded cards read as jagged at the right edge. */}
        <RailGroup>
            {steps.map((step) => {
                const isComplete = completedStepIds.includes(step.id);
                const isCurrent = step.id === currentStepId;
                const isReachable = isComplete || isCurrent;

                return (
                    <button
                        key={step.id}
                        type="button"
                        disabled={!isReachable}
                        onClick={() => onStepSelect?.(step.id)}
                        aria-current={isCurrent ? "step" : undefined}
                        className={cx(
                            "flex h-[68px] items-center gap-3 pr-6 pl-20 text-left transition duration-100 ease-linear active:bg-secondary",
                            !isReachable && "cursor-not-allowed",
                        )}
                    >
                        <StepMarker state={stepStateFor(step.id, currentStepId, completedStepIds)} />
                        <span
                            className={cx(
                                // nowrap: a two-word step label ("Bay location")
                                // wraps and breaks the rail's fixed row height.
                                "text-lg whitespace-nowrap",
                                isCurrent
                                    ? "font-semibold text-brand-secondary underline decoration-[3px] underline-offset-[10px]"
                                    : isComplete
                                      ? "text-primary"
                                      : "text-quaternary",
                            )}
                        >
                            {step.label}
                        </span>
                    </button>
                );
            })}
        </RailGroup>
    </nav>
);

/**
 * The tee sheet's filter rail. Same peeking geometry as `StepRail`, but the
 * groups are independent filters rather than sequential steps.
 */
export const FilterRail = ({
    groups,
    values,
    onChange,
    className,
}: {
    /** `icon` sits after the label: a flame beside a part of the day that has a deal. */
    groups: { id: string; options: { id: string; label: string; icon?: ReactNode }[] }[];
    values: Record<string, string>;
    onChange: (groupId: string, optionId: string) => void;
    className?: string;
}) => (
    <nav aria-label="Tee sheet filters" className={cx("absolute top-0 -left-16 z-10 flex w-[272px] flex-col gap-5", className)}>
        {groups.map((group) => (
            // One card per group with hairline rules, matching the menu rail.
            <RailGroup key={group.id}>
                {group.options.map((option) => {
                    const isActive = values[group.id] === option.id;
                    return (
                        <button
                            key={option.id}
                            type="button"
                            onClick={() => onChange(group.id, option.id)}
                            aria-pressed={isActive}
                            className="flex h-16 items-center gap-2 pr-6 pl-20 text-left transition duration-100 ease-linear active:bg-secondary"
                        >
                            <span
                                className={cx(
                                    "text-lg whitespace-nowrap",
                                    isActive ? "font-semibold text-brand-secondary underline decoration-[3px] underline-offset-[10px]" : "text-primary",
                                )}
                            >
                                {option.label}
                            </span>
                            {option.icon}
                        </button>
                    );
                })}
            </RailGroup>
        ))}
    </nav>
);

/**
 * The menu's category rail — the third mode of this geometry.
 *
 * Same peeking treatment as `StepRail` and `FilterRail`: anchored off-canvas so
 * only each card's inner edge shows. It lives beside them rather than in its
 * own file precisely so the clip offset, width and radius stay one set of
 * numbers — three copies of `-left-16 w-[272px]` would drift the first time one
 * of them was nudged.
 *
 * It differs in carrying two sections. The top group is destinations (Home,
 * Deals, Members); the bottom is the category the grid is currently showing.
 * They are separated by a gap rather than a divider, because a divider would
 * read as one list with a rule through it rather than two lists.
 *
 * Each group is **one card** with hairline rules between its rows, not a stack
 * of separate cards. Per-row cards gave every entry its own shadow and rounded
 * edge, which made ten peers read as ten objects; grouping them makes the two
 * lists the objects and the rows their contents, which is what the sections are
 * for in the first place.
 */
export interface RailEntry {
    id: string;
    label: string;
    /** Small leading glyph. Exported artwork, so it is a path not a component. */
    iconSrc?: string;
}

export const CategoryRail = ({
    destinations,
    categories,
    activeCategoryId,
    onSelect,
    logoSrc,
    className,
}: {
    destinations: RailEntry[];
    categories: RailEntry[];
    activeCategoryId?: string;
    onSelect?: (id: string) => void;
    logoSrc?: string;
    className?: string;
}) => {
    // The tile shows whoever the kiosk belongs to: a branded course's mark
    // replaces the TenFore one the caller passes, and `object-contain` lets a
    // wide lettermark sit in the same 112px box as a round mark.
    const brand = useCourseBrand();

    return (
        // Never scrolls: the catalogue is kept to seven categories so every row
        // is visible at once (see MENU_CATEGORIES).
        <nav aria-label="Menu categories" className={cx("absolute top-0 -left-16 z-10 flex w-[272px] flex-col gap-5", className)}>
            {/* Centred in the *visible* tile, as the store references draw it.
                `pl-16` is the 64px the canvas clips off the left, so centring
                inside the padding box centres on what the user can see —
                `justify-start` left the mark hugging the bezel. */}
            {logoSrc && (
                <div className="flex h-[152px] items-center justify-center rounded-r-2xl bg-primary pl-16 shadow-sm ring-1 ring-border-secondary">
                    <img src={brand ? assetUrl(brand.mark.src) : logoSrc} alt="" aria-hidden="true" className="size-28 object-contain" />
                </div>
            )}

            <RailGroup>
                {destinations.map((entry) => (
                    <RailRow key={entry.id} entry={entry} isActive={entry.id === activeCategoryId} onPress={() => onSelect?.(entry.id)} />
                ))}
            </RailGroup>

            <RailGroup>
                {categories.map((entry) => (
                    <RailRow key={entry.id} entry={entry} isActive={entry.id === activeCategoryId} onPress={() => onSelect?.(entry.id)} />
                ))}
            </RailGroup>
        </nav>
    );
};

/**
 * One card per group. `divide-y` puts the rule *between* rows only, so the
 * card's own top and bottom edges stay clean; `overflow-hidden` is what lets a
 * pressed row's background stop at the rounded corner.
 */
const RailGroup = ({ children }: { children: ReactNode }) => (
    <div className="flex flex-col divide-y divide-border-secondary overflow-hidden rounded-r-2xl bg-primary shadow-sm ring-1 ring-border-secondary">
        {children}
    </div>
);

const RailRow = ({ entry, isActive = false, onPress }: { entry: RailEntry; isActive?: boolean; onPress?: () => void }) => (
    <button
        type="button"
        onClick={onPress}
        aria-current={isActive ? "true" : undefined}
        // pl-16 exactly cancels the rail's -left-16, so the icon starts on the
        // canvas edge. The card itself still runs off-screen to the left, which
        // is what gives the group its one-sided rounding.
        className="flex h-16 items-center gap-3 pr-6 pl-16 text-left transition duration-100 ease-linear active:bg-secondary"
    >
        {entry.iconSrc ? (
            // Full row height. The exports are 128x128 with the artwork inset in
            // its box, so a 32px slot was drawing a ~24px glyph — which is why
            // these read as small next to their labels at any label size.
            <img src={entry.iconSrc} alt="" aria-hidden="true" className="size-16 shrink-0 object-contain mix-blend-multiply" />
        ) : (
            <span data-placeholder-asset="category-icon" className="size-7 shrink-0 rounded bg-secondary" aria-hidden="true" />
        )}
        <span
            className={cx(
                "text-[17px] whitespace-nowrap",
                // A thicker rule further from the baseline than the default: at
                // arm's length a 2px underline sitting tight under the text
                // reads as part of the letterforms rather than as a marker.
                isActive ? "font-semibold text-brand-secondary underline decoration-[3px] underline-offset-[10px]" : "text-primary",
            )}
        >
            {entry.label}
        </span>
    </button>
);
