import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { DEFAULT_PERSONA, DEMO_CLOCK, DEMO_PERSONAS, type DemoPersona, landingLabel, personaById } from "@/data/demo-personas";
import { withKioskSession } from "@/kiosk/story-helpers";
import { Callout, DOC, DocLink, DocPage, DocTable, Status } from "@/stories/docs-kit/docs-kit";
import { DemoKiosk, DemoStage, PresenterPill, ScenarioRail, WhoIsTappingSheet, useDemoRun } from "./demo-user-picker/demo-tools";

/* ---------------------------------------------------------------- options */

/** A · Tapping Log In asks who is tapping, then runs the scan as them. */
const AskOnLogIn = ({ startOpen = false }: { startOpen?: boolean }) => {
    const run = useDemoRun();
    const [asking, setAsking] = useState(startOpen);
    return (
        <DemoStage>
            <DemoKiosk landed={run.landed} onLogIn={() => setAsking(true)} onStartOver={run.startOver} />
            {asking && (
                <WhoIsTappingSheet
                    onCancel={() => setAsking(false)}
                    onPick={(p) => {
                        setAsking(false);
                        run.scanAs(p);
                    }}
                />
            )}
        </DemoStage>
    );
};

/** B · A pill in the corner picks who the next Log In tap signs in as. */
const PresenterPillDemo = ({ startOpen = false, initial = DEFAULT_PERSONA }: { startOpen?: boolean; initial?: DemoPersona }) => {
    const run = useDemoRun(initial);
    return (
        <DemoStage
            floating={
                <PresenterPill
                    defaultOpen={startOpen}
                    persona={run.persona}
                    onChange={run.setPersona}
                    onScan={() => run.scanAs(run.persona)}
                    onJump={() => run.jumpTo(run.persona)}
                    onStartOver={run.startOver}
                />
            }
        >
            <DemoKiosk landed={run.landed} onLogIn={() => run.scanAs(run.persona)} onStartOver={run.startOver} />
        </DemoStage>
    );
};

/** C · Every scenario listed beside the kiosk; one click lands there. */
const ScenarioRailDemo = () => {
    const run = useDemoRun();
    const [active, setActive] = useState<string | null>(null);
    const [folded, setFolded] = useState(false);
    return (
        <DemoStage
            railWidth={folded ? 56 : 340}
            rail={
                <ScenarioRail
                    collapsed={folded}
                    onToggleCollapsed={() => setFolded((f) => !f)}
                    activeId={active}
                    onPick={(p) => {
                        setActive(p.id);
                        run.jumpTo(p);
                    }}
                    onStartOver={() => {
                        setActive(null);
                        run.startOver();
                    }}
                />
            }
        >
            <DemoKiosk landed={run.landed} onLogIn={() => run.scanAs(run.persona)} onStartOver={run.startOver} />
        </DemoStage>
    );
};

/* ---------------------------------------------------------------- overview */

const OPTION_LINKS = [
    {
        id: "explorations-demo-user-picker--a-ask-on-log-in",
        title: "A · Ask on Log In",
        body: "Tap Log In and a sheet asks who's tapping. Pick someone and the scan runs as them.",
        good: "Nothing to explain. It happens right where you'd sign in.",
        cost: "It's on the kiosk screen, so it shows up in recordings, and it only helps at sign-in.",
    },
    {
        id: "explorations-demo-user-picker--b-presenter-pill",
        title: "B · Presenter pill",
        body: "A small pill in the bottom-right corner, like the device picker on the POS prototype. Pick who's next, then tap Log In or press Jump there.",
        good: "Always there, never on the kiosk itself, and it shows what the person has booked and where they'll land.",
        cost: "One more thing on screen. It's hidden with ?presenter=0.",
    },
    {
        id: "explorations-demo-user-picker--c-scenario-rail",
        title: "C · Scenario rail",
        body: "Every scenario listed beside the kiosk. One click signs in and lands there, with a filter for the ones not designed yet.",
        good: "Best for a walkthrough meeting: step down the list and see each case.",
        cost: "Takes width from the kiosk, and skips the scan unless you tap Log In yourself.",
    },
];

const OverviewPage = () => {
    const gaps = DEMO_PERSONAS.filter((p) => !p.designed).length;
    return (
        <DocPage>
            <div className="mx-auto max-w-[1080px] px-10 py-12">
                <p className="text-sm font-semibold tracking-wide uppercase" style={{ color: DOC.brand }}>
                    Exploration · not decided
                </p>
                <h1 className="mt-2 text-[40px] leading-tight font-bold" style={{ color: DOC.ink }}>
                    Demo user picker
                </h1>
                <p className="mt-3 max-w-[760px] text-lg leading-relaxed">
                    In a demo, we want to show what the kiosk does for different people without a wallet pass for each one. Here are three ways to pick who's
                    signing in, and the {DEMO_PERSONAS.length} people to pick from. {gaps} of them don't have a screen yet, which is part of why this tool is useful.
                </p>

                <div className="mt-8 grid grid-cols-3 gap-4">
                    {OPTION_LINKS.map((o) => (
                        <div key={o.id} className="flex flex-col rounded-2xl p-5" style={{ boxShadow: `inset 0 0 0 1px ${DOC.line}`, background: "#fff" }}>
                            <h2 className="text-lg font-bold" style={{ color: DOC.ink }}>
                                {o.title}
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed">{o.body}</p>
                            <p className="mt-3 text-sm leading-relaxed">
                                <strong style={{ color: DOC.ink }}>Good: </strong>
                                {o.good}
                            </p>
                            <p className="mt-1.5 text-sm leading-relaxed">
                                <strong style={{ color: DOC.ink }}>Cost: </strong>
                                {o.cost}
                            </p>
                            <div className="mt-auto pt-4">
                                <DocLink to={o.id}>Try it</DocLink>
                            </div>
                        </div>
                    ))}
                </div>

                <Callout title="They combine.">
                    B and A work well together: the pill sets who's next, and a switch on it could turn on asking at Log In for people who'd rather pick on the
                    kiosk. C is the same list as B, laid out in full for meetings.
                </Callout>

                <h2 className="mt-10 text-2xl font-bold" style={{ color: DOC.ink }}>
                    Who can be at the kiosk
                </h2>
                <p className="mt-2 mb-4 text-sm">
                    Your four are marked. The rest are ones we think a demo should cover. The demo clock is {DEMO_CLOCK}, so "too early" and "running late" make sense.
                </p>
                <DocTable
                    widths={["24%", "44%", "20%", "12%"]}
                    columns={["Who", "What's tricky", "Lands on", "Screen"]}
                    rows={DEMO_PERSONAS.map((p) => [
                        <span key="who">
                            <span className="block text-xs font-semibold tracking-wide uppercase" style={{ color: DOC.muted }}>
                                {p.group}
                            </span>
                            <strong style={{ color: DOC.ink }}>{p.label}</strong>
                            {p.asked && (
                                <span className="ml-1.5">
                                    <Status tone="now">Yours</Status>
                                </span>
                            )}
                        </span>,
                        p.summary,
                        landingLabel(p),
                        p.designed ? <Status tone="done">Designed</Status> : <Status tone="open">Not yet</Status>,
                    ])}
                />
            </div>
        </DocPage>
    );
};

/* ---------------------------------------------------------------- meta */

const meta = {
    title: "Explorations/Demo user picker",
    decorators: [withKioskSession()],
    parameters: {
        layout: "fullscreen",
        docs: {
            description: {
                component: `**Exploration, demo only.** Three ways to choose who is standing at the kiosk, so a demo can show a first-timer, a member bringing guests or someone who's too early without a wallet pass for each. None of it ships on a real kiosk.`,
            },
        },
    },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** The three options side by side, and every scenario with whether it has a screen yet. */
export const Overview: Story = { render: () => <OverviewPage /> };

/** Tap Log In on the kiosk: a sheet asks who's tapping, then the scan runs as them. */
export const AAskOnLogIn: Story = { name: "A · Ask on Log In", render: () => <AskOnLogIn /> };

/** The sheet open, as it looks right after tapping Log In. */
export const AAskOnLogInOpen: Story = { name: "A · Ask on Log In, sheet open", render: () => <AskOnLogIn startOpen /> };

/** Collapsed in the corner. Open it, pick someone, then tap Log In or press Jump there. */
export const BPresenterPill: Story = { name: "B · Presenter pill", render: () => <PresenterPillDemo /> };

/** Open, with a scenario that has no screen yet picked. */
export const BPresenterPillOpen: Story = {
    name: "B · Presenter pill, open",
    render: () => <PresenterPillDemo startOpen initial={personaById("member-guests") ?? DEFAULT_PERSONA} />,
};

/** Every scenario beside the kiosk. Click one to land there; filter to the ones not designed yet; fold it to a strip. Chosen for the prototype. */
export const CScenarioRail: Story = { name: "C · Scenario rail (in the prototype)", render: () => <ScenarioRailDemo /> };
