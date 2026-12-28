/** Pages and pieces of the Dec 28 developer brief. Content lives in `features/`. */
import { type ReactNode, useState } from "react";
import { Check, Copy01, Download01 } from "@untitledui/icons";
import {
    Banner,
    Callout,
    DOC,
    DocButton,
    DocLink,
    DocPage,
    DocTable,
    Eyebrow,
    Grid,
    NavCard,
    Pill,
    Section,
    kioskPrototype,
    linkProps,
} from "../../docs-kit/docs-kit";
import { type Asset, KIND, RELEASE, assetsIn, featureAssets, featureFolder, folderName, kb, requestMarkdown, requestsCsv, save, shotSrc } from "./export";
import { FEATURES, REQUESTS, featureByKey, shotIds } from "./features";
import type { AssetGroup, Feature, FeatureRequest, Kind, Release, Shot } from "./types";

const ROOT = "reviews-dec-28-developer-brief";

export type FeaturePage = "prd" | "screens" | "elements-and-assets";

export const featurePage = (f: Feature, page: FeaturePage) => `${ROOT}-${f.n}-${f.title.toLowerCase().replaceAll(" ", "-")}-${page}--docs`;

/* ------------------------------------------------------------ small pieces */

const KIND_STYLE: Record<Kind, { background: string; color: string }> = {
    restyle: { background: "#eef1ed", color: "#3f4b44" },
    change: { background: DOC.mint, color: DOC.brandDeep },
    app: { background: "#e6eefb", color: "#24508f" },
    backend: { background: "#f9e4e1", color: "#93291c" },
    design: { background: DOC.amber, color: "#7a4e0b" },
};

export const KindPill = ({ kind }: { kind: Kind }) => (
    <span className="inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold whitespace-nowrap" style={KIND_STYLE[kind]}>
        {KIND[kind]}
    </span>
);

export const Bullets = ({ items }: { items: ReactNode[] }) => (
    <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm" style={{ lineHeight: "22px" }}>
        {items.map((item, i) => (
            <li key={i} className="m-0 flex gap-2.5">
                <span aria-hidden="true" className="mt-[9px] size-1.5 shrink-0 rounded-full" style={{ background: DOC.brand }} />
                <span>{item}</span>
            </li>
        ))}
    </ul>
);

const ActionButton = ({
    onClick,
    icon: Icon,
    children,
    small,
    disabled,
}: {
    onClick: () => void;
    icon: typeof Check;
    children: ReactNode;
    small?: boolean;
    disabled?: boolean;
}) => (
    <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={`inline-flex cursor-pointer items-center gap-2 rounded-full bg-white font-semibold whitespace-nowrap transition duration-100 ease-linear hover:brightness-95 disabled:cursor-wait disabled:opacity-50 ${small ? "h-8 px-3.5 text-xs" : "h-11 px-5 text-md"}`}
        style={{ color: DOC.ink, boxShadow: `inset 0 0 0 1px ${DOC.line}` }}
    >
        <Icon className="size-4" aria-hidden="true" />
        {children}
    </button>
);

/** One feature as a zip: prd.md, screens and assets. */
export const DownloadFolder = ({ feature, small }: { feature: Feature; small?: boolean }) => {
    const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
    const run = async () => {
        setState("busy");
        try {
            save(await featureFolder(feature), `${folderName(feature)}.zip`);
            setState("idle");
        } catch {
            setState("failed");
        }
    };
    const size = featureAssets(feature).reduce((n, a) => n + a.bytes, 0);
    return (
        <ActionButton onClick={run} icon={Download01} small={small} disabled={state === "busy"}>
            {state === "busy"
                ? "Packing…"
                : state === "failed"
                  ? "Didn't work. Try again"
                  : small
                    ? "Download"
                    : `Download this folder (${kb(size)} of assets)`}
        </ActionButton>
    );
};

export const DownloadCsv = () => (
    <ActionButton onClick={() => save(new Blob([requestsCsv()], { type: "text/csv;charset=utf-8" }), "jackrabbit-feature-requests.csv")} icon={Download01}>
        Download all as CSV
    </ActionButton>
);

const CopyRequest = ({ request }: { request: FeatureRequest }) => {
    const [copied, setCopied] = useState(false);
    const run = async () => {
        await navigator.clipboard.writeText(requestMarkdown(request));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };
    return (
        <ActionButton onClick={run} icon={copied ? Check : Copy01} small>
            {copied ? "Copied" : "Copy as Markdown"}
        </ActionButton>
    );
};

/* ----------------------------------------------------------------- screens */

/** Small picture that opens the live screen. */
export const ShotThumb = ({ id, width = 84, label }: { id: string; width?: number; label?: string }) => (
    <a
        {...linkProps({ to: id })}
        className="block shrink-0 overflow-hidden rounded-lg bg-white"
        style={{ width, boxShadow: `0 0 0 1px ${DOC.line}` }}
        aria-label={label ?? "Open this screen"}
    >
        <img src={shotSrc(id)} alt="" loading="lazy" className="block w-full" style={{ margin: 0 }} />
    </a>
);

/** Whole kiosk screens in a grid, each linked to its story and the prototype. */
export const ShotGrid = ({ shots }: { shots: Shot[] }) => (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {shots.map((s) => (
            <figure key={s.id} className="m-0 flex flex-col rounded-2xl p-3" style={{ background: DOC.creamDeep }}>
                <a
                    {...linkProps({ to: s.id })}
                    className="flex items-center overflow-hidden rounded-lg bg-white"
                    style={{ aspectRatio: "750 / 1298", boxShadow: "0 1px 2px rgba(20,33,26,0.08), 0 6px 16px rgba(20,33,26,0.08)" }}
                    aria-label={`Open ${s.title}`}
                >
                    <img src={shotSrc(s.id)} alt={s.title} loading="lazy" className="block w-full" style={{ margin: 0 }} />
                </a>
                <figcaption className="flex flex-1 flex-col gap-1 px-1 pt-3 pb-1 text-sm">
                    <strong style={{ color: DOC.ink }}>{s.title}</strong>
                    {s.note && <span>{s.note}</span>}
                    <span className="mt-auto flex flex-wrap gap-x-3 pt-1">
                        <DocLink to={s.id}>Story</DocLink>
                        {s.proto && <DocLink href={kioskPrototype(s.proto)}>Prototype</DocLink>}
                    </span>
                </figcaption>
            </figure>
        ))}
    </div>
);

/** The flow as numbered screens in a row. */
const Flow = ({ feature }: { feature: Feature }) => (
    <ol className="m-0 grid list-none grid-cols-2 gap-4 p-0 md:grid-cols-3 lg:grid-cols-4">
        {feature.flow.map((s, i) => (
            <li key={s.title} className="m-0 flex flex-col gap-3">
                <a
                    {...linkProps({ to: s.screen })}
                    className="block overflow-hidden rounded-xl bg-white"
                    style={{ aspectRatio: "750 / 1298", boxShadow: `0 0 0 1px ${DOC.line}, 0 6px 16px rgba(20,33,26,0.07)` }}
                    aria-label={`Open ${s.title}`}
                >
                    <img src={shotSrc(s.screen)} alt={s.title} loading="lazy" className="block w-full" style={{ margin: 0 }} />
                </a>
                <div className="text-sm" style={{ lineHeight: "21px" }}>
                    <strong style={{ color: DOC.ink }}>
                        {i + 1}. {s.title}
                    </strong>
                    <div>{s.text}</div>
                </div>
            </li>
        ))}
    </ol>
);

/* ---------------------------------------------------------------- requests */

const Fact = ({ label, children }: { label: string; children: ReactNode }) => (
    <div className="text-sm" style={{ lineHeight: "22px" }}>
        <strong style={{ color: DOC.ink }}>{label}</strong> {children}
    </div>
);

export const RequestCard = ({ request: r }: { request: FeatureRequest }) => (
    <article className="flex flex-col gap-4 rounded-2xl bg-white p-6" style={{ boxShadow: `inset 0 0 0 1px ${DOC.line}` }}>
        <header className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-2">
                <span className="flex flex-wrap items-center gap-2 text-sm">
                    <strong className="tabular-nums" style={{ color: DOC.brand }}>
                        {r.id}
                    </strong>
                    <KindPill kind={r.kind} />
                    <span style={{ color: DOC.muted }}>
                        Size {r.size} · {RELEASE[r.release]}
                    </span>
                </span>
                <h3 className="m-0 text-xl font-semibold" style={{ color: DOC.ink, lineHeight: "28px" }}>
                    {r.title}
                </h3>
            </div>
            <CopyRequest request={r} />
        </header>
        <p className="m-0 text-md" style={{ lineHeight: "24px", maxWidth: 720 }}>
            {r.why}
        </p>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="flex flex-col gap-2">
                <Eyebrow>Build</Eyebrow>
                <Bullets items={r.build} />
            </div>
            <div className="flex flex-col gap-2">
                <Eyebrow>Done when</Eyebrow>
                <Bullets items={r.accept} />
            </div>
        </div>
        {r.needs && (
            <div className="rounded-xl px-4 py-3 text-sm" style={{ background: DOC.amber, lineHeight: "22px" }}>
                <strong style={{ color: DOC.ink }}>Needs:</strong> {r.needs}
            </div>
        )}
        {(r.screens || r.after || r.linear) && (
            <footer className="flex flex-wrap items-end justify-between gap-4">
                {r.screens && (
                    <div className="flex flex-wrap gap-3">
                        {r.screens.map((id) => (
                            <ShotThumb key={id} id={id} />
                        ))}
                    </div>
                )}
                <div className="flex flex-col gap-1">
                    {r.after && <Fact label="After:">{r.after.join(", ")}</Fact>}
                    {r.linear && <Fact label="Related on Linear:">{r.linear.join(", ")}</Fact>}
                </div>
            </footer>
        )}
    </article>
);

/** Every request in one table, filtered by release and type. */
export const RequestTable = () => {
    const [release, setRelease] = useState<Release | "all">("all");
    const [kind, setKind] = useState<Kind | "all">("all");
    const rows = REQUESTS.filter((r) => (release === "all" || r.release === release) && (kind === "all" || r.kind === kind));
    const chips = <T extends string>(label: string, value: T, set: (v: T) => void, options: [T, string][]) => (
        <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2">
            <span className="w-16 text-sm font-semibold" style={{ color: DOC.ink }}>
                {label}
            </span>
            {options.map(([v, text]) => (
                <button
                    key={v}
                    type="button"
                    aria-pressed={v === value}
                    onClick={() => set(v)}
                    className="h-8 cursor-pointer rounded-full px-3.5 text-sm font-semibold transition duration-100 ease-linear"
                    style={
                        v === value ? { background: DOC.ink, color: "#fff" } : { background: "#fff", color: DOC.ink, boxShadow: `inset 0 0 0 1px ${DOC.line}` }
                    }
                >
                    {text}
                </button>
            ))}
        </div>
    );
    return (
        <div className="flex flex-col gap-4">
            {chips("Release", release, setRelease, [["all", "All"], ...(Object.entries(RELEASE) as [Release, string][])])}
            {chips("Type", kind, setKind, [["all", "All"], ...(Object.entries(KIND) as [Kind, string][])])}
            <p className="m-0 text-sm" aria-live="polite" style={{ color: DOC.muted }}>
                {rows.length} of {REQUESTS.length} requests
            </p>
            <DocTable
                columns={["", "Request", "Type", "Size", "Release", "After"]}
                widths={["9%", "39%", "15%", "7%", "14%", "16%"]}
                rows={rows.map((r) => [
                    <strong key="id" className="whitespace-nowrap tabular-nums">
                        {r.id}
                    </strong>,
                    <span key="t" className="flex flex-col">
                        <DocLink to={featurePage(r.feature, "prd")}>{r.title}</DocLink>
                        <span className="text-xs" style={{ color: DOC.muted }}>
                            {r.feature.title}
                        </span>
                    </span>,
                    <KindPill key="k" kind={r.kind} />,
                    r.size,
                    RELEASE[r.release],
                    (r.after ?? []).join(", ") || "Nothing",
                ])}
            />
        </div>
    );
};

export const count = (test: (r: (typeof REQUESTS)[number]) => boolean = () => true) => REQUESTS.filter(test).length;

/** The features in build order, with what's in each. */
export const FeatureTable = () => (
    <DocTable
        columns={["Feature", "What it is", "Requests", "First release", "Needs back end", "Folder"]}
        widths={["22%", "34%", "10%", "10%", "11%", "13%"]}
        rows={FEATURES.map((f) => [
            <DocLink key="l" to={featurePage(f, "prd")}>
                {f.n}. {f.title}
            </DocLink>,
            f.line,
            f.requests.length,
            f.requests.filter((r) => r.release === "first").length || (f.key === "range-balls" ? "Own launch" : "Later"),
            f.requests.filter((r) => r.kind === "backend").length || "None",
            <DownloadFolder key="d" feature={f} small />,
        ])}
    />
);

export const FeatureCards = () => (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => (
            <div key={f.key} className="flex gap-4 rounded-2xl bg-white p-4" style={{ boxShadow: `inset 0 0 0 1px ${DOC.line}` }}>
                <ShotThumb id={f.flow[0].screen} width={92} label={`Open the first screen of ${f.title}`} />
                <div className="flex min-w-0 flex-col gap-1.5">
                    <h3 className="m-0 text-md font-semibold" style={{ color: DOC.ink }}>
                        {f.n}. {f.title}
                    </h3>
                    <span className="text-sm" style={{ lineHeight: "20px" }}>
                        {f.line}
                    </span>
                    <span className="mt-auto flex flex-wrap gap-x-3 pt-1">
                        <DocLink to={featurePage(f, "prd")}>PRD</DocLink>
                        <DocLink to={featurePage(f, "screens")}>Screens</DocLink>
                        <DocLink to={featurePage(f, "elements-and-assets")}>Assets</DocLink>
                    </span>
                </div>
            </div>
        ))}
    </div>
);

/* ------------------------------------------------------------------- pages */

const Head = ({ feature: f, page, title, children }: { feature: Feature; page: FeaturePage; title: string; children: ReactNode }) => (
    <Banner
        eyebrow={`Feature ${f.n} of ${FEATURES.length} · ${f.title}`}
        title={title}
        pills={
            <>
                <Pill tone="mint">{f.requests.length} requests</Pill>
                <Pill>{shotIds(f).length} pictures</Pill>
                <Pill>{featureAssets(f).length} asset files</Pill>
            </>
        }
        actions={
            <>
                <DocButton href={kioskPrototype(f.start)}>Try it in the prototype</DocButton>
                <DownloadFolder feature={f} />
                {page !== "prd" && <DocLink to={featurePage(f, "prd")}>PRD</DocLink>}
                {page !== "screens" && <DocLink to={featurePage(f, "screens")}>Screens</DocLink>}
                {page !== "elements-and-assets" && <DocLink to={featurePage(f, "elements-and-assets")}>Elements and assets</DocLink>}
            </>
        }
    >
        {children}
    </Banner>
);

export const PrdPage = ({ feature: key }: { feature: string }) => {
    const f = featureByKey(key);
    const next = FEATURES[f.n];
    return (
        <DocPage>
            <Head feature={f} page="prd" title={f.line}>
                {f.brief}
            </Head>

            <Section title="The problem">
                <p className="m-0 text-md" style={{ lineHeight: "26px", maxWidth: 760 }}>
                    {f.problem}
                </p>
                <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div className="flex flex-col gap-2">
                        <Eyebrow>Who it's for</Eyebrow>
                        <p className="m-0 text-sm" style={{ lineHeight: "22px" }}>
                            {f.who}
                        </p>
                    </div>
                    <div className="flex flex-col gap-2">
                        <Eyebrow>How we'll know it worked</Eyebrow>
                        <Bullets items={f.success} />
                    </div>
                </div>
            </Section>

            <Section title="In and out">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="flex flex-col gap-3 rounded-2xl p-5" style={{ background: DOC.mint }}>
                        <Eyebrow>In</Eyebrow>
                        <Bullets items={f.inScope} />
                    </div>
                    <div className="flex flex-col gap-3 rounded-2xl p-5" style={{ background: DOC.creamDeep }}>
                        <Eyebrow color={DOC.muted}>Out</Eyebrow>
                        <Bullets items={f.outScope} />
                    </div>
                </div>
            </Section>

            <Section title="The flow" intro="Each picture opens the live screen.">
                <Flow feature={f} />
            </Section>

            <Section
                title="The app today, and what changes"
                intro="From reading a copy of the Android app that's about a year old. Check each row against the current build before starting."
            >
                <DocTable
                    columns={["Part", "Today", "Change"]}
                    widths={["20%", "40%", "40%"]}
                    rows={f.today.map((t) => [<strong key="p">{t.part}</strong>, t.today, t.change])}
                />
            </Section>

            <Section title="Feature requests" intro="One card is one ticket. Sizes are design estimates for development to confirm.">
                <div className="flex flex-col gap-4">
                    {f.requests.map((r) => (
                        <RequestCard key={r.id} request={r} />
                    ))}
                </div>
            </Section>

            <Section title="Edge cases" intro="“Not drawn” means it needs a design before it's built.">
                <DocTable
                    columns={["When", "Then", "Screen"]}
                    widths={["32%", "52%", "16%"]}
                    rows={f.edges.map((e) => [<strong key="w">{e.when}</strong>, e.then, e.screen ? <DocLink to={e.screen}>See it</DocLink> : "None"])}
                />
            </Section>

            <Section title="Data it needs">
                <DocTable
                    columns={["What", "Used for", "Status"]}
                    widths={["50%", "30%", "20%"]}
                    rows={f.data.map((d) => [
                        <strong key="w">{d.what}</strong>,
                        d.used,
                        { "in the app": "In the app today", confirm: "To confirm", new: "New" }[d.status],
                    ])}
                />
            </Section>

            <Section title="Open questions">
                <DocTable
                    columns={["Question", "Recommended", "Who decides"]}
                    widths={["34%", "48%", "18%"]}
                    rows={f.open.map((o) => [<strong key="q">{o.q}</strong>, o.recommend, o.who])}
                />
            </Section>

            {next && (
                <div className="mt-10">
                    <DocLink to={featurePage(next, "prd")}>
                        Next: {next.n}. {next.title}
                    </DocLink>
                </div>
            )}
        </DocPage>
    );
};

export const ScreensPage = ({ feature: key }: { feature: string }) => {
    const f = featureByKey(key);
    return (
        <DocPage>
            <Head feature={f} page="screens" title="Every screen, and every state that's drawn.">
                Story opens the live screen at full size. Prototype opens it in the flow, so you can tap through what comes before and after.
            </Head>
            {f.screens.map((g) => (
                <Section key={g.title} title={g.title} intro={g.intro}>
                    <ShotGrid shots={g.shots} />
                </Section>
            ))}
            {f.edges.some((e) => !e.screen) && (
                <Section title="Not drawn yet" intro="States the PRD asks for that have no screen of their own.">
                    <DocTable
                        columns={["When", "For now"]}
                        widths={["36%", "64%"]}
                        rows={f.edges.filter((e) => !e.screen).map((e) => [<strong key="w">{e.when}</strong>, e.then])}
                    />
                </Section>
            )}
        </DocPage>
    );
};

const AssetTile = ({ asset: a }: { asset: Asset }) => (
    <a
        href={a.path}
        download={a.name}
        className="flex flex-col gap-2 rounded-xl bg-white p-2.5 transition duration-100 ease-linear hover:brightness-95"
        style={{ textDecoration: "none", boxShadow: `inset 0 0 0 1px ${DOC.line}` }}
    >
        <span
            className="flex h-24 items-center justify-center overflow-hidden rounded-lg p-2"
            style={{ background: /dark/.test(a.name) ? "#24332a" : DOC.creamDeep }}
        >
            {a.path.endsWith(".mp4") ? (
                <video src={`${a.path}#t=1`} muted playsInline preload="metadata" className="max-h-full max-w-full" />
            ) : (
                <img src={a.path} alt="" loading="lazy" className="max-h-full max-w-full object-contain" style={{ margin: 0 }} />
            )}
        </span>
        <span className="flex flex-col px-0.5">
            <span className="truncate text-xs font-semibold" style={{ color: DOC.ink }} title={a.name}>
                {a.name}
            </span>
            <span className="text-xs tabular-nums" style={{ color: DOC.muted }}>
                {a.width ? `${a.width} × ${a.height} · ` : "Video · "}
                {kb(a.bytes)}
            </span>
        </span>
    </a>
);

const SHOWN = 18;

const AssetGrid = ({ group }: { group: AssetGroup }) => {
    const [all, setAll] = useState(false);
    const files = assetsIn(group);
    return (
        <div className="mb-8">
            <h3 className="m-0 text-md font-semibold" style={{ color: DOC.ink }}>
                {group.title} <span style={{ color: DOC.muted, fontWeight: 400 }}>({files.length})</span>
            </h3>
            <p className="m-0 mt-1 mb-3 text-sm">{group.note}</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                {(all ? files : files.slice(0, SHOWN)).map((a) => (
                    <AssetTile key={a.path} asset={a} />
                ))}
            </div>
            {!all && files.length > SHOWN && (
                <button
                    type="button"
                    onClick={() => setAll(true)}
                    className="mt-3 h-8 cursor-pointer rounded-full bg-white px-3.5 text-sm font-semibold"
                    style={{ color: DOC.ink, boxShadow: `inset 0 0 0 1px ${DOC.line}` }}
                >
                    Show all {files.length}
                </button>
            )}
        </div>
    );
};

export const ElementsPage = ({ feature: key }: { feature: string }) => {
    const f = featureByKey(key);
    return (
        <DocPage>
            <Head feature={f} page="elements-and-assets" title="The parts to build, and the files to build them with.">
                Each element links to the live component, where you can see its states and measure it. The files are the originals. Click one to download it, or
                take the whole folder.
            </Head>
            <Section title="Elements" intro="File paths are the React prototype's, under src/components/kiosk. Read them for behaviour and measurements.">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {f.elements.map((e) => (
                        <div key={e.name} className="flex flex-col gap-3 rounded-2xl bg-white p-3" style={{ boxShadow: `inset 0 0 0 1px ${DOC.line}` }}>
                            <a
                                {...linkProps({ to: e.story })}
                                className="flex h-52 items-center justify-center overflow-hidden rounded-xl p-3"
                                style={{ background: DOC.creamDeep }}
                                aria-label={`Open ${e.name}`}
                            >
                                <img
                                    src={shotSrc(e.story)}
                                    alt=""
                                    loading="lazy"
                                    className="max-h-full max-w-full rounded-md object-contain"
                                    style={{ margin: 0 }}
                                />
                            </a>
                            <div className="flex flex-1 flex-col gap-1.5 px-2 pb-2 text-sm" style={{ lineHeight: "21px" }}>
                                <h3 className="m-0 text-md font-semibold" style={{ color: DOC.ink }}>
                                    {e.name}
                                </h3>
                                <span>{e.does}</span>
                                <Fact label="States:">{e.states}</Fact>
                                <code className="text-xs break-all" style={{ color: DOC.muted }}>
                                    {e.file}
                                </code>
                                <span className="mt-auto pt-1">
                                    <DocLink to={e.story}>Open it live</DocLink>
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </Section>
            <Section title="Assets">
                {f.assets.map((g) => (
                    <AssetGrid key={g.title} group={g} />
                ))}
                <Callout title="Using these on Android.">
                    SVGs import as vector drawables; check gradients after import. WebP, JPG and MP4 work as they are. Put photos in <code>drawable-nodpi</code>{" "}
                    so they aren't scaled twice. Product, menu and stock photos are samples: live ones come from the course's own products.
                </Callout>
            </Section>
        </DocPage>
    );
};

export { FEATURES, Grid, NavCard };
