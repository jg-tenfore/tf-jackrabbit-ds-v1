"use client";

import type { ReactNode } from "react";

/**
 * One-tap demo entry: tap the field and it fills with a sample value.
 *
 * The prototype is clicked through in meetings, so every typed field fills when
 * tapped (Dec 17), the way the first ones did. The keyboard still works for
 * anyone who wants to type.
 */
export const DemoField = ({ label, onFill, children }: { label: string; onFill: () => void; children: ReactNode }) => (
    <button
        type="button"
        aria-label={label}
        onClick={onFill}
        className="block w-full cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
    >
        {children}
    </button>
);

/** Sample values for the demo fields. Generic on purpose: no real names or addresses. */
export const DEMO_VALUES = {
    name: "Alex Morgan",
    email: "alex.morgan@example.com",
    phone: "(555) 201-4477",
} as const;
