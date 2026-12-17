import { MENU_ITEMS, type MenuItem } from "@/data/menu-catalog";
import { PRO_SHOP_PRODUCTS } from "@/data/pro-shop-catalog";

/**
 * The store home's merchandising, below the promo and the shortcut tiles.
 *
 * Thirty items in seven sections, each laid out differently, so the screen
 * reads as a shop window rather than one long grid: a row of cards, a row you
 * swipe, one big pick with a short list under it, wide cards, a plain list,
 * small tiles. Every item is a real catalogue item, so a tap opens the same
 * detail screen the menu does.
 */

export type HomeSectionLayout =
    /** Three across, the menu's own card. */
    | "grid"
    /** One row of compact cards that scrolls sideways. */
    | "carousel"
    /** The first item large, the rest as rows under it. */
    | "feature"
    /** Two across, picture left and words right. */
    | "wide"
    /** Rows with a + button, on a tinted band. */
    | "list"
    /** Four small tiles across. */
    | "tiles";

export interface HomeSection {
    id: string;
    title: string;
    subtitle?: string;
    layout: HomeSectionLayout;
    items: MenuItem[];
    /** A small line beside the title, e.g. "21+ · ID at pickup". */
    note?: string;
    /** "See all" opens this menu category, or the Pro Shop. */
    seeAll?: { categoryId: string } | { screen: "pro-shop" };
    /** Pro Shop items open the Pro Shop rather than the menu's detail screen. */
    source?: "menu" | "pro-shop";
    /** The feature card's ribbon. */
    badge?: string;
}

const CATALOGUE: MenuItem[] = [...MENU_ITEMS, ...PRO_SHOP_PRODUCTS];

const pick = (...ids: string[]): MenuItem[] =>
    ids.map((id) => {
        const item = CATALOGUE.find((candidate) => candidate.id === id);
        if (!item) throw new Error(`store-home: no catalogue item "${id}"`);
        return item;
    });

export const STORE_HOME_SECTIONS: HomeSection[] = [
    {
        id: "new",
        title: "New This Week",
        layout: "grid",
        items: pick("cheeseburger", "chicken-sandwich", "soft-pretzel"),
        seeAll: { categoryId: "sandwiches" },
    },
    {
        id: "grab-and-go",
        title: "Grab & Go",
        subtitle: "Ready before you reach the tee",
        layout: "carousel",
        items: pick("hot-dog", "french-fries", "popcorn", "hummus", "fruit-cup", "granola-bar"),
        seeAll: { categoryId: "snacks" },
    },
    {
        id: "lunch",
        title: "Lunch at the Turn",
        subtitle: "Hot from the kitchen in about 10 minutes",
        layout: "feature",
        badge: "Kitchen favorite",
        items: pick("pulled-pork-sandwich", "quesadilla", "grilled-cheese", "kettle-chips"),
        seeAll: { categoryId: "sandwiches" },
    },
    {
        id: "cocktails",
        title: "Cocktails on the Course",
        layout: "wide",
        note: "21+ · ID at pickup",
        items: pick("transfusion-classic", "mango-margarita", "aperol-spritz", "moscow-mule"),
        seeAll: { categoryId: "alcohol" },
    },
    {
        id: "cold-drinks",
        title: "Cold Drinks",
        subtitle: "Stay hydrated out there",
        layout: "list",
        items: pick("bottle-of-water", "sports-drink", "iced-tea", "energy-drink", "lemon-lime-soda"),
        seeAll: { categoryId: "beverages" },
    },
    {
        id: "sweet",
        title: "Sweet Tooth",
        layout: "tiles",
        items: pick("mms", "snickers", "cookie", "peanut-butter-cups"),
        seeAll: { categoryId: "snacks" },
    },
    {
        id: "pro-shop",
        title: "Pro Shop Picks",
        subtitle: "Restock the bag",
        layout: "carousel",
        source: "pro-shop",
        items: pick("titleist-pro-v1-sleeve", "callaway-chrome-soft-sleeve", "taylormade-tp5-sleeve", "logo-ball-single"),
        seeAll: { screen: "pro-shop" },
    },
];
