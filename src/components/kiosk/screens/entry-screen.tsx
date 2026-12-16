"use client";

import type { ReactNode } from "react";
import { BrandMark } from "@/components/kiosk/brand-mark";
import { KioskKey } from "@/components/kiosk/keyboard/kiosk-key";
import type { LayoutName } from "@/components/kiosk/keyboard/layouts";
import { OnScreenKeyboard } from "@/components/kiosk/keyboard/on-screen-keyboard";
import { cx } from "@/utils/cx";

/**
 * The shared template behind every "enter something" screen.
 *
 * Enter your code, Enter your email and Enter your name are one layout with
 * different fields: brand mark, title, subtitle, the field, a keyboard, and a
 * Go Back / Continue pair. Building them separately would duplicate the header,
 * the keyboard wiring and the footer three ways and let them drift — which is
 * exactly what happened with the two nav components earlier in this project.
 *
 * The field is a slot rather than a prop union, because the three fields have
 * genuinely different shapes: six segmented cells, a single wide input, a
 * free-text line. Trying to express all of them through one `type` prop would
 * push the differences into this file instead of removing them.
 *
 * The green "Scan your code" band is **not** rendered here. It belongs to
 * `GlobalNav`, which draws it and the wallet drawer together from one expanded
 * flag. Rendering it inside the screen instead left the two halves of the same
 * control disagreeing: the band said the drawer was open while the drawer below
 * it still drew its collapsed 214px card and hand illustration, which is the
 * state it takes when the band is *closed*. A screen that wants the band asks
 * the nav for it — `<GlobalNav isPromptExpanded />` — so the pair cannot drift
 * again.
 */
export const EntryScreen = ({
    title,
    subtitle,
    illustration,
    field,
    value,
    onChange,
    layout = "qwerty",
    maxLength,
    onBack,
    onContinue,
    continueLabel = "Continue",
    isContinueDisabled,
    className,
}: {
    title: string;
    subtitle?: string;
    /**
     * Artwork between the subtitle and the field. The waitlist screens put a
     * participant avatar here; auth entry has none. A slot rather than an image
     * path, so a caller can pass a component when one is warranted.
     */
    illustration?: ReactNode;
    /** The field itself — segmented cells, a text line, whatever the screen needs. */
    field: ReactNode;
    value: string;
    onChange: (next: string) => void;
    layout?: LayoutName;
    maxLength?: number;
    onBack?: () => void;
    onContinue?: () => void;
    continueLabel?: string;
    /** Defaults to "nothing typed yet" when omitted. */
    isContinueDisabled?: boolean;
    className?: string;
}) => (
    <div className={cx("flex h-full w-full flex-col", className)}>
        <div className="flex flex-1 flex-col items-center px-8 pt-12 text-center">
            <BrandMark />
            <h1 className="mt-5 text-[44px] leading-tight font-bold text-balance text-primary">{title}</h1>
            {subtitle && <p className="mt-3 max-w-[560px] text-[20px] text-tertiary">{subtitle}</p>}

            {illustration && <div className="mt-6">{illustration}</div>}

            <div className="mt-8 w-full px-4">{field}</div>

            <div className="mt-8 w-full">
                <OnScreenKeyboard value={value} onChange={onChange} layout={layout} maxLength={maxLength} onEnter={onContinue} />
            </div>

            <div className="mt-8 flex w-full gap-4 px-8 pb-8">
                <KioskKey size="xl" variant="action" onPress={onBack} className="flex-1">
                    Go Back
                </KioskKey>
                <KioskKey size="xl" variant="primary" onPress={onContinue} isDisabled={isContinueDisabled ?? value.length === 0} className="flex-1">
                    {continueLabel}
                </KioskKey>
            </div>
        </div>
    </div>
);

/**
 * The single-line field used by email and name entry.
 *
 * Display-only, like `CodeInput`: characters arrive from the on-screen
 * keyboard, so a focused `<input>` would only fight it for focus and risk the
 * OS keyboard appearing over the UI on some panels.
 */
export const EntryTextField = ({ value, placeholder, isInvalid = false }: { value: string; placeholder?: string; isInvalid?: boolean }) => (
    <div
        role="textbox"
        aria-readonly="true"
        className={cx(
            "flex min-h-[86px] items-center justify-center rounded-full px-8 text-center text-[30px] break-all ring-2 transition duration-100 ease-linear",
            isInvalid ? "text-error-primary ring-error" : value ? "text-brand-secondary ring-brand" : "text-placeholder ring-border-primary",
        )}
    >
        {value || placeholder}
    </div>
);

/** Confirmation numbers run longer than the 6-digit member code: 538117902 is typical. */
export const CONFIRMATION_MAX_DIGITS = 10;

/**
 * A booking's confirmation number (Dec 16): the email screen's wide field, fed by
 * the number pad. Digits show in threes ("538 117 902") so a long number can be
 * checked against the confirmation email at a glance, which six code cells could
 * not hold.
 */
export const ConfirmationField = ({ value, isInvalid }: { value: string; isInvalid?: boolean }) => (
    <EntryTextField value={value.replace(/(\d{3})(?=\d)/g, "$1 ")} placeholder="Confirmation #" isInvalid={isInvalid} />
);
