/**
 * The shape of the Dec 28 developer brief. Every page, the request list, the
 * CSV and the downloadable folders are built from these objects, so a change
 * to a requirement is made once, in `features/<key>.ts`.
 */

/** How much of a request is really new. Drives the pill on every page. */
export type Kind = "restyle" | "change" | "app" | "backend" | "design";

/** S/M/L are design estimates. Development confirms them. */
export type Size = "S" | "M" | "L";

export type Release = "first" | "range" | "later";

export interface FeatureRequest {
    /** Stable id, e.g. "CHK-3". Never renumber: tickets will point at it. */
    id: string;
    title: string;
    kind: Kind;
    size: Size;
    release: Release;
    /** Why a golfer (or the course) needs it, in one or two sentences. */
    why: string;
    /** What to build. */
    build: string[];
    /** Done when. Each line can be checked by someone holding the kiosk. */
    accept: string[];
    /** What it needs from the back end or from a person before it can finish. */
    needs?: string;
    /** Requests that have to land first. */
    after?: string[];
    /** Storybook ids of the screens that show it. */
    screens?: string[];
    /** Related Linear issues, for reference only. */
    linear?: string[];
}

export interface FlowStep {
    title: string;
    text: string;
    /** Storybook id of the screen. */
    screen: string;
}

export interface EdgeCase {
    when: string;
    then: string;
    /** Storybook id if the state is drawn. Leave out when it isn't. */
    screen?: string;
}

export interface TodayRow {
    part: string;
    /** What the copy of the Android app we read does. */
    today: string;
    change: string;
}

export interface DataNeed {
    what: string;
    used: string;
    status: "in the app" | "confirm" | "new";
}

export interface OpenQuestion {
    q: string;
    recommend: string;
    who: string;
}

export interface Shot {
    /** Storybook id. The image is docs/dev-brief/<id>.webp. */
    id: string;
    title: string;
    note?: string;
    /** Prototype query, without "screen=". Leave out for states only Storybook shows. */
    proto?: string;
}

export interface ElementRow {
    name: string;
    /** Storybook id: the live component. */
    story: string;
    /** Path under src/components/kiosk. */
    file: string;
    does: string;
    states: string;
}

export interface AssetGroup {
    title: string;
    note: string;
    /** Path prefixes under public/. */
    match: string[];
}

export interface Feature {
    key: string;
    n: number;
    title: string;
    /** One line, for cards and tables. */
    line: string;
    /** The brief itself, two or three sentences. */
    brief: string;
    problem: string;
    who: string;
    success: string[];
    inScope: string[];
    outScope: string[];
    /** Prototype query that starts the feature. */
    start: string;
    flow: FlowStep[];
    today: TodayRow[];
    requests: FeatureRequest[];
    edges: EdgeCase[];
    data: DataNeed[];
    open: OpenQuestion[];
    screens: { title: string; intro?: string; shots: Shot[] }[];
    elements: ElementRow[];
    assets: AssetGroup[];
}

/** Shorthand for the kiosk stories, which are most of the ids here. */
export const k = (id: string) => `prototypes-kiosk-${id}`;
/** Shorthand for the design system's kiosk components. */
export const c = (id: string) => `design-system-components-kiosk-${id}`;
/** Shorthand for the bottom bar's stories. */
export const nav = (id: string) => `design-system-app-chrome-global-nav--${id}`;
