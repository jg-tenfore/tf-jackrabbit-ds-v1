/**
 * Product mockups for presentations: the kiosk screens on real hardware, for both courses, in
 * four stands and three angles each. Pick a course, stand and angle; the seven screens of the
 * walk-up flow show in order, and any one opens large on its own stage (right-click › Save image
 * to drop it into a deck). Images come from `scripts/build-mockups.mjs`.
 */
import { useMemo, useState } from "react";
import { DOC, mockup } from "../docs-kit/docs-kit";
import { MOCKUPS, type Mockup } from "./mockups-data";

const COURSES = ["Montgomery County Golf", "Memorial Park"];
const DEVICES = ["Floor Stand with Topper", "Slim Floor Stand", "Pedestal Kiosk", "Screen Only"];

const uniq = <T,>(xs: T[]) => [...new Set(xs)];

const Chip = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) => (
    <button
        type="button"
        onClick={onClick}
        className="inline-flex h-9 cursor-pointer items-center rounded-full px-4 text-sm font-semibold transition duration-100 ease-linear"
        style={
            active
                ? { background: DOC.ink, color: "#fff", border: `1px solid ${DOC.ink}` }
                : { background: "#fff", color: DOC.body, border: `1px solid ${DOC.line}` }
        }
    >
        {children}
    </button>
);

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="flex flex-wrap items-center gap-2">
        <span className="w-20 text-xs font-semibold tracking-[0.6px] uppercase" style={{ color: DOC.muted }}>
            {label}
        </span>
        {children}
    </div>
);

/** One mockup on a soft stage, at its own width (the cutouts are transparent PNG → WebP). */
const Stage = ({ m, height, onClick, selected }: { m: Mockup; height: number; onClick?: () => void; selected?: boolean }) => (
    <figure className="m-0 flex flex-col items-center gap-2">
        <button
            type="button"
            onClick={onClick}
            disabled={!onClick}
            className="flex w-full items-end justify-center rounded-2xl px-3 pt-4 pb-3 transition duration-100 ease-linear enabled:cursor-pointer"
            style={{
                background: "linear-gradient(180deg, #f4f6f2 0%, #e9ece6 100%)",
                boxShadow: selected ? `inset 0 0 0 2px ${DOC.brand}` : `inset 0 0 0 1px ${DOC.line}`,
                height: height + 28,
            }}
            aria-label={`${m.screen}, ${m.device}, ${m.variant}`}
        >
            <img src={mockup(m.name)} alt="" loading="lazy" style={{ height, width: "auto", maxWidth: "100%", objectFit: "contain", margin: 0 }} />
        </button>
        <figcaption className="text-center text-sm" style={{ color: DOC.body }}>
            <strong style={{ color: DOC.ink }}>{m.step}.</strong> {m.screen}
        </figcaption>
    </figure>
);

export const MockupGallery = () => {
    const [course, setCourse] = useState(COURSES[0]);
    const [device, setDevice] = useState(DEVICES[0]);
    const variants = useMemo(() => uniq(MOCKUPS.filter((m) => m.course === course && m.device === device).map((m) => m.variant)), [course, device]);
    const [variantPick, setVariant] = useState<string | null>(null);
    const variant = variantPick && variants.includes(variantPick) ? variantPick : variants[0];
    const set = MOCKUPS.filter((m) => m.course === course && m.device === device && m.variant === variant).sort((a, b) => a.step - b.step);
    const [step, setStep] = useState(1);
    const big = set.find((m) => m.step === step) ?? set[0];

    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-3 rounded-2xl bg-white p-5" style={{ boxShadow: `inset 0 0 0 1px ${DOC.line}` }}>
                <Row label="Course">
                    {COURSES.map((c) => (
                        <Chip key={c} active={c === course} onClick={() => setCourse(c)}>
                            {c}
                        </Chip>
                    ))}
                </Row>
                <Row label="Stand">
                    {DEVICES.map((d) => (
                        <Chip key={d} active={d === device} onClick={() => setDevice(d)}>
                            {d}
                        </Chip>
                    ))}
                </Row>
                <Row label="Angle">
                    {variants.map((v) => (
                        <Chip key={v} active={v === variant} onClick={() => setVariant(v)}>
                            {v}
                        </Chip>
                    ))}
                </Row>
            </div>

            {big && (
                <div className="grid grid-cols-1 items-center gap-6 rounded-2xl bg-white p-6 md:grid-cols-[minmax(0,1fr)_260px]" style={{ boxShadow: `inset 0 0 0 1px ${DOC.line}` }}>
                    <Stage m={big} height={560} />
                    <div className="flex flex-col gap-2 text-sm" style={{ lineHeight: "22px" }}>
                        <span className="text-xs font-semibold tracking-[0.6px] uppercase" style={{ color: DOC.brand }}>
                            {big.course}
                        </span>
                        <span className="text-lg font-semibold" style={{ color: DOC.ink }}>
                            {big.step}. {big.screen}
                        </span>
                        <span>
                            {big.device} · {big.variant}
                        </span>
                        <a href={mockup(big.name)} download className="mt-2 font-semibold" style={{ color: DOC.brand }}>
                            Download this image
                        </a>
                        <span style={{ color: DOC.muted }}>Transparent background, 1100 px tall. Drops straight onto a slide.</span>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
                {set.map((m) => (
                    <Stage key={m.name} m={m} height={200} onClick={() => setStep(m.step)} selected={m.step === big?.step} />
                ))}
            </div>
        </div>
    );
};

/** Every stand side by side on one screen, for a "which hardware" slide. */
export const StandLineup = ({ course = COURSES[0], step = 1 }: { course?: string; step?: number }) => {
    const picks = DEVICES.map((d) => MOCKUPS.find((m) => m.course === course && m.device === d && m.step === step)).filter((m): m is Mockup => !!m);
    return (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {picks.map((m) => (
                <figure key={m.name} className="m-0 flex flex-col items-center gap-2">
                    <div className="flex w-full items-end justify-center rounded-2xl px-3 pt-4 pb-3" style={{ background: "linear-gradient(180deg, #f4f6f2 0%, #e9ece6 100%)", boxShadow: `inset 0 0 0 1px ${DOC.line}`, height: 328 }}>
                        <img src={mockup(m.name)} alt="" loading="lazy" style={{ height: 300, width: "auto", maxWidth: "100%", objectFit: "contain", margin: 0 }} />
                    </div>
                    <figcaption className="text-sm font-semibold" style={{ color: DOC.ink }}>
                        {m.device}
                    </figcaption>
                </figure>
            ))}
        </div>
    );
};

/** One mockup for the Overview hero strip, with a caption, linking to the gallery. */
export const HeroMockup = ({ name, label }: { name: string; label: string }) => (
    <figure className="m-0 flex flex-col items-center gap-2.5">
        <div className="flex h-[230px] items-end justify-center">
            <img src={mockup(name)} alt="" style={{ height: 220, width: "auto", margin: 0 }} />
        </div>
        <figcaption className="text-sm font-semibold" style={{ color: DOC.body }}>
            {label}
        </figcaption>
    </figure>
);
