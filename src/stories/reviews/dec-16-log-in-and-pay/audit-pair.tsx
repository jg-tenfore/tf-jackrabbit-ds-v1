/**
 * The Dec 16 audit: an earlier design beside today's prototype, at the same size, with what
 * differs underneath. Earlier designs come from `references/flows` (served at
 * `reference-flows/`); today's are screenshots in `public/docs/audit/dec-16`.
 */
import type { ReactNode } from "react";
import { DOC } from "../../docs-kit/docs-kit";

/** Relative, so it works under the GitHub Pages subpath as well as locally. */
const earlier = (path: string) => encodeURI(`reference-flows/${path}`);
const today = (file: string) => `docs/audit/dec-16/${file}.webp`;

const SEVERITY = {
    high: { label: "High", bg: "#fde8e6", fg: "#a3261b" },
    medium: { label: "Medium", bg: DOC.amber, fg: "#8a5a10" },
    low: { label: "Low", bg: "#eef0ed", fg: DOC.muted },
};

const Shot = ({ src, label, alt }: { src: string | null; label: string; alt: string }) => (
    <figure className="m-0 flex flex-col gap-2">
        <span className="text-xs font-semibold tracking-[0.6px] uppercase" style={{ color: DOC.muted }}>
            {label}
        </span>
        {src ? (
            <img src={src} alt={alt} className="block w-[260px] rounded-xl" style={{ boxShadow: `0 0 0 1px ${DOC.line}` }} />
        ) : (
            <div className="flex h-[450px] w-[260px] items-center justify-center rounded-xl text-sm" style={{ boxShadow: `inset 0 0 0 1px ${DOC.line}`, color: DOC.muted }}>
                No earlier design
            </div>
        )}
    </figure>
);

export const AuditPair = ({
    title,
    severity,
    reference,
    current,
    owner,
    children,
}: {
    title: ReactNode;
    severity: keyof typeof SEVERITY;
    /** Path under references/flows, or null when there is none. */
    reference: string | null;
    /** File name (no extension) in public/docs/audit/dec-16. */
    current: string;
    /** The file that owns the fix. */
    owner: string;
    children: ReactNode;
}) => {
    const s = SEVERITY[severity];
    return (
        <section className="my-6 flex flex-wrap gap-6 rounded-2xl bg-white p-6" style={{ boxShadow: `inset 0 0 0 1px ${DOC.line}` }}>
            <Shot src={reference ? earlier(reference) : null} label="Earlier design" alt={`Earlier design: ${reference ?? "none"}`} />
            <Shot src={today(current)} label="Today" alt={`Today's prototype: ${current}`} />
            <div className="flex min-w-[240px] flex-1 flex-col gap-3">
                <span className="inline-flex h-6 w-fit items-center rounded-full px-2.5 text-xs font-semibold" style={{ background: s.bg, color: s.fg }}>
                    {s.label}
                </span>
                <h3 className="m-0 text-[18px] leading-6 font-semibold" style={{ color: DOC.ink }}>
                    {title}
                </h3>
                <div className="text-[15px] leading-6" style={{ color: DOC.body }}>
                    {children}
                </div>
                <code className="mt-auto text-xs" style={{ color: DOC.muted }}>
                    {owner}
                </code>
            </div>
        </section>
    );
};

/** Two wide close-ups, one above the other. */
export const RailCloseUps = () => (
    <div className="my-6 flex flex-col gap-6">
        <figure className="m-0 flex flex-col gap-2">
            <span className="text-xs font-semibold tracking-[0.6px] uppercase" style={{ color: DOC.muted }}>
                Earlier designs · the bottom of twelve screens
            </span>
            <img src={today("earlier-rails")} alt="The bottom bar in twelve earlier designs: no line, no shadow, and a grey fade only where content runs under it." className="block w-full max-w-[900px] rounded-xl" />
        </figure>
        <figure className="m-0 flex flex-col gap-2">
            <span className="text-xs font-semibold tracking-[0.6px] uppercase" style={{ color: DOC.muted }}>
                Today · the bottom of six screens
            </span>
            <img src={today("today-rails")} alt="The bottom bar today on six screens: a shadow and a grey line across empty white, and a tall empty band on step screens." className="block w-full max-w-[900px] rounded-xl" />
        </figure>
    </div>
);
