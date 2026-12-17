"use client";

import { useState } from "react";
import { Minus, Plus } from "@untitledui/icons";
import { BrandMark } from "@/components/kiosk/brand-mark";
import { KioskScrollbar } from "@/components/kiosk/kiosk-scrollbar";
import { ProductImage } from "@/components/kiosk/product-image/product-image";
import type { MenuItem } from "@/data/menu-catalog";
import {
    MODIFIER_LABELS,
    MODIFIER_LEVELS,
    MODIFIER_SECTIONS,
    type Modifier,
    type ModifierLevel,
    TOGGLE_LABELS,
    defaultLevels,
    maxLevel,
    modifierSurchargeCents,
    modifiersFor,
    plainLevels,
    plainRemovals,
} from "@/data/modifiers";
import { assetUrl } from "@/utils/asset-url";
import { cx } from "@/utils/cx";

const centsToUsd = (cents: number) => `$${(cents / 100).toFixed(2)}`;

/**
 * "Customize it" — add and remove ingredients before the item goes in the bag.
 *
 * Each row is a **level**, not a quantity: none / regular / extra. The control
 * looks like a stepper but its middle segment shows a word, because "2 mustard"
 * means nothing to a kitchen while "Extra" does.
 *
 * Only **deviations from the default** are coloured red. An untouched sandwich
 * shows no red anywhere, so a glance down the list tells you what was changed
 * rather than making you read every row. That is also what `summariseModifiers`
 * puts on the order line: "No Pickles, Extra Mayo" and nothing when unchanged.
 *
 * Two escape hatches sit above the list, and they are not the same thing. **Make
 * it plain** is a destination — strip it to the bread and the protein. **Start
 * fresh** is an undo — put it back how it arrived. A user who has made six
 * changes and wants out needs the second; a user who wants a plain sandwich
 * needs the first, and conflating them would silently do the wrong one.
 *
 * Dec 17: the list is the item's own set (`modifiersFor`), in three sections —
 * what it comes with, what can be added, and sauces & dips — and paid add-ons
 * show their price on the row and in the running price at the top.
 *
 * The list scrolls with a kiosk scrollbar beside it rather than only by drag:
 * chevrons for a standing user with a tray in one hand, who is not reliably
 * going to flick a list, and a thumb that shows how long the list is.
 */
export const CustomizeItemScreen = ({
    item,
    modifiers: modifiersProp,
    onSave,
    onCancel,
    className,
}: {
    item: MenuItem;
    modifiers?: Modifier[];
    /** Extra cents rides along so the caller can price the line without re-deriving it. */
    onSave?: (levels: Record<string, ModifierLevel>, surchargeCents: number) => void;
    onCancel?: () => void;
    className?: string;
}) => {
    const [modifiers] = useState(() => modifiersProp ?? modifiersFor(item.id));
    const [levels, setLevels] = useState<Record<string, ModifierLevel>>(() => defaultLevels(modifiers));
    const [list, setList] = useState<HTMLDivElement | null>(null);

    const step = (modifier: Modifier, direction: 1 | -1) =>
        setLevels((prev) => {
            const index = MODIFIER_LEVELS.indexOf(prev[modifier.id]);
            const top = MODIFIER_LEVELS.indexOf(maxLevel(modifier));
            const next = Math.min(top, Math.max(0, index + direction));
            return { ...prev, [modifier.id]: MODIFIER_LEVELS[next] };
        });

    // "Plain" is every removable ingredient off, but the bread, bun or tortilla
    // stays: without it the order is a different item, not a plainer one. The
    // button says what it will take off, from this item's own list.
    const removals = plainRemovals(modifiers);
    const plainBody =
        removals.length > 3 ? `No ${removals.slice(0, 2).join(", No ")} and ${removals.length - 2} more` : removals.map((r) => `No ${r}`).join(", ");
    const surcharge = modifierSurchargeCents(modifiers, levels);
    const sections = MODIFIER_SECTIONS.map((section) => ({ ...section, rows: modifiers.filter((m) => m.section === section.id) })).filter((s) => s.rows.length);

    return (
        <div className={cx("flex h-full w-full flex-col pt-[70px]", className)}>
            <div className="flex flex-col items-center">
                <BrandMark />
                <h1 className="mt-4 text-[48px] leading-tight font-bold text-primary">Customize it</h1>
            </div>

            <div className="mt-7 px-20">
                <div className="rounded-2xl p-5 ring-1 ring-border-secondary ring-inset">
                    <div className="flex items-center gap-4">
                        <ProductImage src={item.image} alt={item.name} className="size-14 shrink-0" />
                        <div>
                            <p className="text-[20px] font-bold text-primary">{item.name}</p>
                            <p className="text-[18px] text-secondary tabular-nums">
                                {centsToUsd(item.priceCents + surcharge)}
                                {surcharge > 0 && <span className="ml-2 text-[15px] text-tertiary">incl. {centsToUsd(surcharge)} in add-ons</span>}
                            </p>
                        </div>
                    </div>

                    <div className={cx("mt-4 grid gap-3", removals.length ? "grid-cols-2" : "grid-cols-1")}>
                        {removals.length > 0 && <PresetButton title="Make it plain" body={plainBody} onPress={() => setLevels(plainLevels(modifiers))} />}
                        <PresetButton title="Start fresh" body="Clear any changes you've made" onPress={() => setLevels(defaultLevels(modifiers))} />
                    </div>
                </div>
            </div>

            <div className="mt-6 flex min-h-0 flex-1 gap-3 px-20">
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl ring-1 ring-border-secondary ring-inset">
                    <div ref={setList} className="scrollbar-hide min-h-0 flex-1 overflow-y-auto">
                        {sections.map((section) => (
                            <section key={section.id} aria-label={section.title}>
                                {/* Sticky so a long list still says which part you are in. */}
                                <p className="sticky top-0 z-10 border-b border-secondary bg-secondary px-5 py-3 text-[16px] font-semibold text-secondary">
                                    {section.title}
                                </p>
                                <div className="divide-y divide-border-secondary">
                                    {section.rows.map((modifier) => (
                                        <ModifierRow
                                            key={modifier.id}
                                            modifier={modifier}
                                            level={levels[modifier.id]}
                                            onStep={(direction) => step(modifier, direction)}
                                        />
                                    ))}
                                </div>
                            </section>
                        ))}
                    </div>
                </div>

                <KioskScrollbar target={list} size="sm" />
            </div>

            <div className="shrink-0 px-16 pt-5 pb-8">
                <div className="flex gap-4">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="h-[56px] flex-1 rounded-lg text-[19px] text-tertiary ring-1 ring-border-primary transition duration-100 ease-linear ring-inset active:bg-secondary"
                    >
                        Cancel Changes
                    </button>
                    <button
                        type="button"
                        onClick={() => onSave?.(levels, surcharge)}
                        className="h-[56px] flex-[1.6] rounded-lg bg-brand-solid text-[19px] font-bold text-white transition duration-100 ease-linear active:bg-brand-solid_hover"
                    >
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
};

/** The two escape hatches. Body text explains which is which — see the screen doc. */
const PresetButton = ({ title, body, onPress }: { title: string; body: string; onPress?: () => void }) => (
    <button
        type="button"
        onClick={onPress}
        className="rounded-xl px-4 py-3 text-left ring-1 ring-border-secondary transition duration-100 ease-linear ring-inset active:bg-secondary"
    >
        <span className="block text-[17px] font-bold text-primary">{title}</span>
        <span className="mt-1 block text-[14px] leading-snug text-tertiary">{body}</span>
    </button>
);

const ModifierRow = ({ modifier, level, onStep }: { modifier: Modifier; level: ModifierLevel; onStep: (direction: 1 | -1) => void }) => {
    const isChanged = level !== modifier.defaultLevel;
    const top = maxLevel(modifier);
    const labels = modifier.isToggle ? TOGGLE_LABELS : MODIFIER_LABELS;

    return (
        <div className="flex items-center gap-4 px-5 py-4">
            <img src={assetUrl(`screen-assets/modifiers/${modifier.icon}`)} alt="" aria-hidden="true" className="size-12 shrink-0 object-contain" />
            <div className="min-w-0 flex-1">
                <p className="text-[18px] font-bold text-primary">{modifier.label}</p>
                <p className="text-[14px] text-tertiary tabular-nums">
                    {modifier.priceCents ? `+${centsToUsd(modifier.priceCents)} · ` : ""}
                    {modifier.calories} cal
                </p>
            </div>

            {/* One control, three segments. The middle is a label rather than a
                button: tapping the word would have no obvious meaning, and the
                two arrows already cover every move. */}
            <div className="flex h-[44px] shrink-0 items-stretch rounded-lg ring-1 ring-border-primary ring-inset">
                <StepButton icon={Minus} label={`Less ${modifier.label}`} onPress={() => onStep(-1)} isDisabled={level === "none"} />
                <span
                    aria-live="polite"
                    className={cx(
                        "flex w-[88px] items-center justify-center border-x border-secondary text-[15px] font-semibold",
                        // Red marks a deviation, not a level — an untouched item
                        // shows none at all, so what changed is visible at a glance.
                        isChanged ? "text-error-primary" : "text-primary",
                    )}
                >
                    {labels[level]}
                </span>
                <StepButton icon={Plus} label={`More ${modifier.label}`} onPress={() => onStep(1)} isDisabled={level === top} />
            </div>
        </div>
    );
};

const StepButton = ({ icon: Icon, label, onPress, isDisabled }: { icon: typeof Minus; label: string; onPress: () => void; isDisabled: boolean }) => (
    <button
        type="button"
        onClick={onPress}
        disabled={isDisabled}
        aria-label={label}
        className="flex w-[46px] items-center justify-center text-fg-quaternary transition duration-100 ease-linear active:bg-secondary disabled:opacity-30"
    >
        <Icon className="size-5" aria-hidden="true" />
    </button>
);
