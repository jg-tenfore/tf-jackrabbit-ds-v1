import { MENU_ITEMS, type MenuItem } from "@/data/menu-catalog";
import { RANGE_BUCKETS } from "@/data/range-catalog";

/**
 * What the check-in upsell offers (Explorations › Check-in upsell): the three things a golfer
 * about to play most often grabs for the turn, and a bucket to warm up.
 *
 * The food and drink use their own product shots (Higgsfield, Dec 10): clean, unbranded, and
 * landscape, to fit the upsell's cards. The menu's own photos stay as they are elsewhere.
 */
const UPSELL_IMAGE: Record<string, string> = {
    "chicken-sandwich": "screen-assets/upsell/chicken-sandwich.webp",
    "bottle-of-water": "screen-assets/upsell/bottle-of-water.webp",
    "sports-drink": "screen-assets/upsell/sports-drink.webp",
};

export const CHECK_IN_EXTRAS: MenuItem[] = Object.keys(UPSELL_IMAGE)
    .map((id) => MENU_ITEMS.find((item) => item.id === id))
    .filter((item): item is MenuItem => Boolean(item))
    .map((item) => ({ ...item, image: UPSELL_IMAGE[item.id] }));

export const CHECK_IN_WARM_UP = RANGE_BUCKETS[1];
