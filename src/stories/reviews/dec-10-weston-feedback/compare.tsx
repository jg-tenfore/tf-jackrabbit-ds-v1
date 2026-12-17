/**
 * Before / after for a review's Changes stories: kiosk screens shrunk side by side, each in its
 * own 750 × 1298 canvas (with its own portal, so full-screen modals stay inside it), and a
 * caption that says what changed and why.
 */
import { type ReactNode, useState } from "react";
import { UNSAFE_PortalProvider } from "react-aria";
import { KIOSK_HEIGHT, KIOSK_WIDTH } from "@/kiosk/constants";
import { DOC } from "../../docs-kit/docs-kit";

const SCALE = 0.46;

const MiniKiosk = ({ children }: { children: ReactNode }) => {
    const [canvas, setCanvas] = useState<HTMLDivElement | null>(null);
    return (
        <div className="overflow-hidden rounded-[18px] bg-primary" style={{ width: KIOSK_WIDTH * SCALE, height: KIOSK_HEIGHT * SCALE, boxShadow: "0 0 0 8px #1b1f1d, 0 18px 40px rgba(20,33,26,0.25)" }}>
            <div ref={setCanvas} className="relative overflow-hidden bg-primary" style={{ width: KIOSK_WIDTH, height: KIOSK_HEIGHT, transform: `scale(${SCALE})`, transformOrigin: "top left" }}>
                <UNSAFE_PortalProvider getContainer={() => canvas}>{children}</UNSAFE_PortalProvider>
            </div>
        </div>
    );
};

const Label = ({ children, tone }: { children: ReactNode; tone: "before" | "after" }) => (
    <span
        className="inline-flex h-7 items-center rounded-full px-3 text-xs font-semibold tracking-[0.6px] uppercase"
        style={tone === "after" ? { background: DOC.brand, color: "#fff" } : { background: "#e6e9e5", color: DOC.body }}
    >
        {children}
    </span>
);

export interface CompareProps {
    title: ReactNode;
    /** What changed and why, in a sentence or two. */
    caption: ReactNode;
    /** The point being answered, paraphrased. */
    feedback: ReactNode;
    /** Who made the point. Defaults to Weston, for the Dec 10 review. */
    feedbackFrom?: string;
    before?: ReactNode;
    beforeLabel?: ReactNode;
    after: ReactNode;
    afterLabel?: ReactNode;
}

export const Compare = ({ title, caption, feedback, feedbackFrom = "Weston", before, beforeLabel = "Before", after, afterLabel = "After" }: CompareProps) => (
    <div className="jr-doc flex min-h-screen flex-col items-center gap-8 px-10 py-10" style={{ background: "#f6f7f5", fontFamily: DOC.font }}>
        <div className="flex w-full max-w-[900px] flex-col gap-2">
            <h1 className="m-0 text-[26px] leading-8 font-semibold" style={{ color: DOC.ink }}>
                {title}
            </h1>
            <p className="m-0 text-[15px] leading-6" style={{ color: DOC.muted }}>
                <strong style={{ color: DOC.body }}>{feedbackFrom}:</strong> {feedback}
            </p>
            <p className="m-0 text-[16px] leading-[26px]" style={{ color: DOC.body }}>
                {caption}
            </p>
        </div>
        <div className="flex flex-wrap items-start justify-center gap-14">
            {before && (
                <figure className="m-0 flex flex-col items-center gap-4">
                    <Label tone="before">{beforeLabel}</Label>
                    <MiniKiosk>{before}</MiniKiosk>
                </figure>
            )}
            <figure className="m-0 flex flex-col items-center gap-4">
                <Label tone="after">{afterLabel}</Label>
                <MiniKiosk>{after}</MiniKiosk>
            </figure>
        </div>
    </div>
);
