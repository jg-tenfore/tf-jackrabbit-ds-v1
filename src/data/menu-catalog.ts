import { PRO_SHOP_PRODUCTS } from "@/data/pro-shop-catalog";
import type { ProShopProduct } from "@/data/pro-shop-types";

/**
 * Rail icon path for a category or destination.
 *
 * Base-relative, like every other catalogue path — the rail resolves it through
 * `assetUrl`, which is what makes these survive being served from a Pages
 * subpath.
 */
const icon = (name: string) => `screen-assets/store/${name}.png`;

/** Rail icon for a category — the Dec 17 set, drawn to match each other. */
const railIcon = (name: string) => `screen-assets/store/rail-${name}.webp`;

/**
 * Food & beverage catalogue.
 *
 * Every item has a real photograph on a **white ground**, built by
 * `scripts/build-menu-images.mjs` from `references/food-imagery`,
 * `references/cocktails` and the food shots in `references/pos-item-imagery`.
 * The white ground is enforced in the build rather than trusted: these sit on
 * white cards, and a cut-out on grey reads as broken rather than as a
 * photograph — invisible in a contact sheet, obvious on a 750px panel.
 *
 * The catalogue is shaped by what the captures actually contain rather than by
 * a wishlist, which is why there is a quesadilla and no BLT.
 *
 * It uses the same `ProShopProduct` shape as the pro-shop catalogue so both
 * feed the same card and grid components.
 */
export interface MenuItem extends Omit<ProShopProduct, "image"> {
    /**
     * Optional, unlike the generated pro-shop catalogue where every row is
     * derived from a photograph that exists. An item can be added ahead of its
     * shot, and `ProductImage` renders its own empty state rather than a 404.
     */
    image?: string;
    /** Shown under the name, as the references draw it. */
    calories?: number;
    /**
     * A short line under the name for things that have no calories — "About 80
     * balls" on a range bucket. Shown in place of calories when set.
     */
    detail?: string;
    /** The sub-filter chip it shows under ("Hot", "Snacks", "Beer"…). Without one, it shows under All only. */
    group?: string;
    /** Chosen modifiers, e.g. "No Pickles, Extra Mayo". */
    modifiers?: string[];
    /** Demo offer information shown in curated shopping collections. */
    offerLabel?: string;
    originalPriceCents?: number;
}

const item = (
    id: string,
    name: string,
    category: string,
    priceCents: number,
    calories: number,
    /** Set false for an item whose photography has not landed yet. */
    hasImage = true,
): MenuItem => ({
    id,
    name,
    brand: "",
    model: name,
    packaging: "single",
    category,
    priceCents,
    calories,
    image: hasImage ? `menu-images/${id}.webp` : undefined,
});

/**
 * A pro-shop item sold from the kiosk menu. No calories, so the line under the
 * name says what it is ("Pack of 50", "Unlimited buckets · 30 days").
 */
const gear = (id: string, name: string, category: string, priceCents: number, detail: string): MenuItem => ({
    ...item(id, name, category, priceCents, 0),
    calories: undefined,
    detail,
});

const BALLS_PER_PACK: Record<ProShopProduct["packaging"], string> = { box: "12 balls", sleeve: "3 balls", single: "1 ball", bucket: "" };
const PACK_GROUP: Record<ProShopProduct["packaging"], string> = { box: "Dozens", sleeve: "Sleeves", single: "Singles", bucket: "" };

/**
 * Golf balls, straight from the generated pro-shop catalogue so the photos and
 * prices stay in one place. Chipped by how they are sold, because "a sleeve"
 * is how a guest at the counter actually asks.
 */
const GOLF_BALL_ITEMS: MenuItem[] = PRO_SHOP_PRODUCTS.filter((product) => product.category === "golf-balls").map((product) => ({
    ...product,
    detail: BALLS_PER_PACK[product.packaging],
    group: PACK_GROUP[product.packaging],
}));

/** Tags a run of items with the sub-filter chip they appear under ("Hot", "Beer"…). */
const inGroup = (group: string, items: MenuItem[]) => items.map((entry) => ({ ...entry, group }));

export const MENU_ITEMS: MenuItem[] = [
    // Sandwiches — the hot kitchen. Dec 17: split out of one "Hot" chip into
    // what a guest actually scans for.
    ...inGroup("Burgers & Dogs", [
        item("cheeseburger", "Cheeseburger", "sandwiches", 1499, 1000),
        item("patty-melt", "Patty Melt", "sandwiches", 1499, 940),
        item("hot-dog", "Hot Dog", "sandwiches", 899, 380),
        item("bratwurst", "Bratwurst", "sandwiches", 999, 520),
    ]),
    ...inGroup("Sandwiches", [
        item("chicken-sandwich", "Chicken Sandwich", "sandwiches", 1399, 890),
        item("pulled-pork-sandwich", "Pulled Pork Sandwich", "sandwiches", 1449, 950),
        item("grilled-cheese", "Grilled Cheese", "sandwiches", 999, 640),
        item("turkey-club", "Turkey Club", "sandwiches", 1299, 720),
        item("blt", "BLT", "sandwiches", 1099, 560),
        item("philly-cheesesteak", "Philly Cheesesteak", "sandwiches", 1599, 980),
        item("italian-sub", "Italian Sub", "sandwiches", 1399, 840),
        item("reuben", "Reuben", "sandwiches", 1499, 870),
        item("breakfast-sandwich", "Breakfast Sandwich", "sandwiches", 899, 450),
    ]),
    ...inGroup("Wraps", [
        item("quesadilla", "Chicken Quesadilla", "sandwiches", 1299, 780),
        item("buffalo-chicken-wrap", "Buffalo Chicken Wrap", "sandwiches", 1299, 720),
        item("chicken-caesar-wrap", "Chicken Caesar Wrap", "sandwiches", 1249, 650),
        item("veggie-wrap", "Grilled Veggie Wrap", "sandwiches", 1099, 480),
    ]),
    ...inGroup("Sides", [
        item("french-fries", "French Fries", "sandwiches", 599, 420),
        item("soft-pretzel", "Soft Pretzel", "sandwiches", 699, 480),
        item("chicken-tenders", "Chicken Tenders", "sandwiches", 1199, 760),
        item("onion-rings", "Onion Rings", "sandwiches", 649, 480),
    ]),

    // Snacks — everything grab-and-go that is not a drink, sweets included.
    ...inGroup("Chips & Nuts", [
        item("potato-chips", "Cape Cod Chips", "snacks", 299, 240),
        item("kettle-chips", "Utz Kettle Chips", "snacks", 299, 250),
        item("pretzel-crisps", "Pretzel Crisps", "snacks", 349, 220),
        item("popcorn", "SkinnyPop Popcorn", "snacks", 299, 150),
        item("takis", "Takis", "snacks", 325, 280),
        item("pita-chips", "Pita Chips", "snacks", 349, 210),
    ]),
    ...inGroup("Hot Snacks", [item("nachos", "Nachos", "snacks", 799, 620), item("mozzarella-sticks", "Mozzarella Sticks", "snacks", 849, 560)]),
    ...inGroup("Chips & Nuts", [
        item("beef-jerky", "Beef Jerky", "snacks", 799, 160),
        item("peanuts", "Salted Peanuts", "snacks", 299, 170),
        item("trail-mix", "Trail Mix", "snacks", 399, 280),
        item("sunflower-seeds", "Sunflower Seeds", "snacks", 299, 190),
    ]),
    ...inGroup("Lighter", [
        item("hummus", "Hummus Cup", "snacks", 599, 310),
        item("fruit-cup", "Fruit Cup", "snacks", 599, 90),
        item("granola-bar", "Granola Bar", "snacks", 275, 100),
        item("veggie-cup", "Veggie Cup & Ranch", "snacks", 549, 120),
        item("protein-bar", "Protein Bar", "snacks", 399, 210),
        item("cheese-crackers", "Cheese & Crackers", "snacks", 499, 280),
    ]),

    ...inGroup("Candy", [
        item("mms", "M&M's", "snacks", 325, 240),
        item("snickers", "Snickers", "snacks", 325, 250),
        item("chocolate-bar", "Hershey's Bar", "snacks", 275, 220),
        item("peanut-butter-cups", "Reese's Sticks", "snacks", 275, 220),
    ]),
    ...inGroup("Bakery", [
        item("cookie", "Chocolate Chip Cookie", "snacks", 350, 300),
        item("brownie", "Fudge Brownie", "snacks", 399, 380),
        item("blueberry-muffin", "Blueberry Muffin", "snacks", 399, 420),
        item("cinnamon-roll", "Cinnamon Roll", "snacks", 499, 510),
        item("glazed-donut", "Glazed Donut", "snacks", 299, 260),
        item("banana-bread", "Banana Bread", "snacks", 399, 330),
        item("lemon-bar", "Lemon Bar", "snacks", 399, 290),
        item("crispy-rice-treat", "Crispy Rice Treat", "snacks", 349, 240),
    ]),
    ...inGroup("Frozen", [
        item("ice-cream-sandwich", "Ice Cream Sandwich", "snacks", 450, 240),
        item("ice-cream-cup", "Vanilla Ice Cream Cup", "snacks", 450, 250),
        item("milkshake", "Milkshake", "snacks", 699, 550),
    ]),

    // Drinks — everything non-alcoholic, coffee and tea included.
    ...inGroup("Water", [
        item("bottle-of-water", "Bottle of Water", "beverages", 250, 0),
        item("sparkling-water", "Sparkling Water", "beverages", 300, 0),
        item("coconut-water", "Coconut Water", "beverages", 450, 60),
    ]),
    ...inGroup("Soft Drinks", [
        item("soda", "Fountain Soda", "beverages", 300, 140),
        item("lemon-lime-soda", "Lemon-Lime Soda", "beverages", 300, 140),
        item("iced-tea", "Iced Tea", "beverages", 375, 90),
        item("diet-cola", "Diet Cola", "beverages", 300, 0),
        item("lemonade", "Lemonade", "beverages", 400, 150),
        item("iced-tea-lemonade", "Iced Tea Lemonade", "beverages", 425, 120),
    ]),
    ...inGroup("Sports & Energy", [item("sports-drink", "Sports Drink", "beverages", 450, 140), item("energy-drink", "Energy Drink", "beverages", 550, 210)]),
    ...inGroup("Juice & Milk", [
        item("orange-juice", "Orange Juice", "beverages", 475, 160),
        item("apple-juice", "Apple Juice", "beverages", 375, 120),
        item("chocolate-milk", "Chocolate Milk", "beverages", 350, 190),
    ]),

    ...inGroup("Coffee & Tea", [
        item("coffee", "Coffee", "beverages", 325, 5),
        item("latte", "Latte", "beverages", 475, 190),
        item("cappuccino", "Cappuccino", "beverages", 475, 130),
        item("chai-latte", "Chai Latte", "beverages", 499, 240),
        item("hot-chocolate", "Hot Chocolate", "beverages", 399, 320),
        item("hot-tea", "Hot Tea", "beverages", 275, 0),
    ]),
    ...inGroup("Coffee & Tea", [item("cold-brew", "Cold Brew", "beverages", 450, 5), item("iced-latte", "Iced Latte", "beverages", 500, 170)]),

    // Bar — keeps the "alcohol" id so links into it still work. Transfusions
    // live here rather than under Drinks: they are a 7% ready-to-drink
    // cocktail, and a guest scanning Drinks for a soft drink should not find
    // one.
    ...inGroup("Beer", [
        item("domestic-beer", "Domestic Beer", "alcohol", 700, 150),
        item("craft-beer", "Craft Beer", "alcohol", 900, 210),
        item("light-lager", "Light Lager", "alcohol", 700, 110),
        item("ipa", "IPA", "alcohol", 900, 220),
        item("wheat-beer", "Wheat Beer", "alcohol", 850, 180),
        item("beer-bucket", "Bucket of Five", "alcohol", 3000, 750),
    ]),
    ...inGroup("Seltzer & Cider", [item("hard-seltzer", "Hard Seltzer", "alcohol", 800, 100), item("hard-cider", "Hard Cider", "alcohol", 850, 200)]),
    ...inGroup("Beer", [item("na-beer", "Non-Alcoholic Beer", "alcohol", 600, 70)]),

    ...inGroup("Cocktails", [
        item("aperol-spritz", "Aperol Spritz", "alcohol", 1300, 180),
        item("old-fashioned", "Old Fashioned", "alcohol", 1400, 200),
        item("negroni", "Negroni", "alcohol", 1400, 210),
        item("whiskey-sour", "Whiskey Sour", "alcohol", 1300, 190),
        item("moscow-mule", "Moscow Mule", "alcohol", 1300, 180),
        item("gin-and-tonic", "Gin & Tonic", "alcohol", 1200, 170),
        item("vodka-tonic", "Vodka Tonic", "alcohol", 1200, 170),
        item("cosmopolitan", "Cosmopolitan", "alcohol", 1300, 200),
        item("mango-margarita", "Mango Margarita", "alcohol", 1400, 260),
        item("paloma", "Paloma", "alcohol", 1300, 190),
        item("cape-codder", "Cape Codder", "alcohol", 1200, 170),
        item("strawberry-daiquiri", "Strawberry Daiquiri", "alcohol", 1400, 300),
        item("lemon-drop-martini", "Lemon Drop Martini", "alcohol", 1400, 220),
        item("bloody-mary", "Bloody Mary", "alcohol", 1200, 200),
    ]),
    ...inGroup("Transfusions", [
        item("transfusion-classic", "Classic Transfusion", "alcohol", 1200, 220),
        item("transfusion-back-nine", "Back Nine Transfusion", "alcohol", 1200, 220),
        item("transfusion-front-nine", "Front Nine Transfusion", "alcohol", 1200, 220),
    ]),
    ...inGroup("Wine", [
        item("wine", "White Wine", "alcohol", 1100, 125),
        item("red-wine", "Red Wine", "alcohol", 1200, 125),
        item("rose", "Rosé", "alcohol", 1100, 120),
        item("prosecco", "Prosecco", "alcohol", 1100, 90),
        item("mimosa", "Mimosa", "alcohol", 1100, 130),
    ]),

    // Apparel — gloves, hats and clothes.
    ...inGroup("Gloves", [gear("mens-glove", "Men's Leather Glove", "apparel", 2499, "Cabretta leather · left hand")]),
    ...inGroup("Gloves", [gear("womens-glove", "Women's Glove", "apparel", 2499, "Slim fit · left hand")]),
    ...inGroup("Gloves", [gear("junior-glove", "Junior Glove", "apparel", 1699, "Ages 6–12")]),
    ...inGroup("Gloves", [
        gear("rain-gloves", "Rain Gloves (Pair)", "apparel", 2999, "Grip when wet"),
        gear("cart-mitts", "Winter Cart Mitts", "apparel", 3499, "Fleece lined"),
    ]),

    ...inGroup("Hats", [
        gear("logo-cap", "Club Logo Cap", "apparel", 3200, "Adjustable · navy"),
        gear("rope-cap", "Rope Cap", "apparel", 3400, "Adjustable · white"),
    ]),
    ...inGroup("Hats", [gear("visor", "Club Visor", "apparel", 2800, "One size")]),
    ...inGroup("Hats", [
        gear("bucket-hat", "Bucket Hat", "apparel", 3400, "UPF 50"),
        gear("sun-hat", "Straw Sun Hat", "apparel", 3800, "Wide brim"),
        gear("beanie", "Pom Beanie", "apparel", 2800, "Knit · green"),
    ]),

    // Balls & Gear — golf balls from the pro-shop catalogue, chipped by how
    // they are sold, then the small things that go in the bag with them.
    ...GOLF_BALL_ITEMS,
    ...inGroup("Accessories", [
        gear("wooden-tees", "Wooden Tees", "golf-balls", 599, "Pack of 50"),
        gear("ball-marker", "Ball Marker & Hat Clip", "golf-balls", 999, "Magnetic"),
        gear("divot-tool", "Divot Tool", "golf-balls", 1499, "Stainless steel"),
        gear("golf-towel", "Club Towel", "golf-balls", 2499, "Microfiber · with clip"),
    ]),
    ...inGroup("Accessories", [
        gear("sunscreen", "Sport Sunscreen", "golf-balls", 1299, "SPF 50"),
        gear("golf-umbrella", "Golf Umbrella", "golf-balls", 4499, "62-inch canopy"),
        gear("hand-warmers", "Hand Warmers", "golf-balls", 399, "Pair · 8 hours"),
    ]),

    ...inGroup("Tops", [
        gear("polo", "Club Polo", "apparel", 6500, "Men's · navy"),
        gear("womens-polo", "Women's Sleeveless Polo", "apparel", 6000, "Women's · white"),
    ]),
    ...inGroup("Bottoms", [
        gear("golf-shorts", "Golf Shorts", "apparel", 6500, "Men's · khaki"),
        gear("skort", "Golf Skort", "apparel", 6500, "Women's · navy"),
        gear("golf-socks", "Golf Socks (3-Pack)", "apparel", 1800, "Ankle · white"),
    ]),
    ...inGroup("Layers", [
        gear("quarter-zip", "Quarter-Zip Pullover", "apparel", 8500, "Heather gray"),
        gear("vest", "Club Vest", "apparel", 7500, "Quilted · green"),
        gear("rain-jacket", "Rain Jacket", "apparel", 12000, "Waterproof · packable"),
    ]),

    ...inGroup("Passes", [
        gear("range-pass", "Range Pass", "memberships", 9900, "Unlimited buckets · 30 days"),
        gear("twilight-pass", "Twilight Pass", "memberships", 29900, "After 4 PM · all season"),
        gear("simulator-membership", "Simulator Membership", "memberships", 14900, "8 bay hours a month"),
    ]),
    ...inGroup("Punch Cards", [gear("punch-card", "10-Round Punch Card", "memberships", 45000, "18 holes with cart · 10 rounds")]),
    ...inGroup("Junior", [gear("junior-membership", "Junior Membership", "memberships", 19900, "Under 18 · all season")]),
];

/**
 * Categories, in rail order — seven, so the rail fits the screen without
 * scrolling.
 *
 * Dec 17: the catalogue grew to ~160 items. A thirteen-row rail had to scroll,
 * and a scrolling rail hides the rows a guest has not found yet, so related
 * rows were merged instead and the sub-filter chips above the grid do the
 * separating: coffee is a chip under Drinks, gloves and hats are chips under
 * Apparel.
 *
 * Food and drink first, then the pro shop — the references show both in one
 * rail, because a guest buying a sandwich and a sleeve of balls is doing one
 * shop, not two. "alcohol" keeps its id (now labelled Bar) so existing links
 * into it still land.
 */
export const MENU_CATEGORIES = [
    { id: "sandwiches", label: "Sandwiches", iconSrc: railIcon("sandwiches") },
    { id: "snacks", label: "Snacks", iconSrc: railIcon("snacks") },
    { id: "beverages", label: "Drinks", iconSrc: railIcon("beverages") },
    { id: "alcohol", label: "Bar", iconSrc: railIcon("beer") },
    { id: "golf-balls", label: "Balls & Gear", iconSrc: railIcon("golf-balls") },
    { id: "apparel", label: "Apparel", iconSrc: railIcon("clothes") },
    { id: "memberships", label: "Memberships", iconSrc: railIcon("memberships") },
] as const;

/** The rail's upper group — destinations rather than categories. */
export const MENU_DESTINATIONS = [
    { id: "home", label: "Home", iconSrc: icon("home") },
    { id: "deals", label: "Deals", iconSrc: icon("deals") },
    { id: "members", label: "Members", iconSrc: icon("members") },
    { id: "recent", label: "Recent & Favs", iconSrc: icon("recent") },
] as const;

/**
 * Sub-filters offered above the grid, per category — derived from the groups
 * the items are tagged with, in catalogue order, so a chip can never point at
 * nothing and a new group gets its chip without a second edit. A category with
 * fewer than eight items fits on one screen already, so it gets no chips.
 */
export const MENU_SUBFILTERS: Record<string, string[]> = Object.fromEntries(
    MENU_CATEGORIES.map(({ id }) => {
        const groups = [...new Set(MENU_ITEMS.filter((entry) => entry.category === id && entry.group).map((entry) => entry.group as string))];
        const count = MENU_ITEMS.filter((entry) => entry.category === id).length;
        return [id, groups.length > 1 && count >= 8 ? ["All", ...groups] : []];
    }),
);

export const itemsInCategory = (categoryId: string) => MENU_ITEMS.filter((i) => i.category === categoryId);
