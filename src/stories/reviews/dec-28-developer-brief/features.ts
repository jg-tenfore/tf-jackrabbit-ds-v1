import { sharedKit } from "./01-shared-kit/feature";
import { welcome } from "./02-welcome/feature";
import { signIn } from "./03-sign-in/feature";
import { checkIn } from "./04-check-in/feature";
import { shop } from "./05-shop/feature";
import { checkout } from "./06-checkout/feature";
import { rangeBalls } from "./07-range-balls/feature";
import { teeTimes } from "./08-tee-times/feature";
import { baysAndCourts } from "./09-bays-and-courts/feature";
import { waitlist } from "./10-waitlist/feature";
import { branding } from "./11-branding/feature";
import type { Feature, FeatureRequest } from "./types";

/** In build order: each feature leans on the ones before it. */
export const FEATURES: Feature[] = [sharedKit, welcome, signIn, checkIn, shop, checkout, rangeBalls, teeTimes, baysAndCourts, waitlist, branding];

export const featureByKey = (key: string): Feature => {
    const feature = FEATURES.find((f) => f.key === key);
    if (!feature) throw new Error(`No feature "${key}" in the Dec 28 brief`);
    return feature;
};

export const REQUESTS: (FeatureRequest & { feature: Feature })[] = FEATURES.flatMap((feature) => feature.requests.map((r) => ({ ...r, feature })));

/** Every Storybook id the brief shows a picture of. */
export const shotIds = (f: Feature): string[] => [
    ...new Set([
        ...f.screens.flatMap((g) => g.shots.map((s) => s.id)),
        ...f.flow.map((s) => s.screen),
        ...f.requests.flatMap((r) => r.screens ?? []),
        ...f.edges.flatMap((e) => (e.screen ? [e.screen] : [])),
        ...f.elements.map((e) => e.story),
    ]),
];
