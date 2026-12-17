/**
 * Ingredient modifiers for the customize screen.
 *
 * A modifier is a **level**, not a quantity: none / regular / extra. The
 * reference draws it as a stepper, but the middle segment shows a word rather
 * than a number precisely because "2 mustard" means nothing to a kitchen while
 * "Extra" does.
 *
 * `regular` is the default for anything the item comes with and `none` for
 * anything that has to be asked for. Deviation from that default is what the
 * screen colours red — not the level itself — so an item left alone shows no
 * red at all and a glance tells you what was changed.
 *
 * Dec 17: every item now gets its own realistic set instead of one shared
 * burger list (a pretzel comes with salt and a cup of mustard; a Reuben with
 * kraut, Swiss and dressing; a hot dog's toppings are relish, onions, kraut and
 * chili). Each set is split into three sections, and paid add-ons carry a
 * price that the order line picks up.
 */
export type ModifierLevel = "none" | "regular" | "extra";

/** In stepper order, so + and − are simple index moves. */
export const MODIFIER_LEVELS: ModifierLevel[] = ["none", "regular", "extra"];

export const MODIFIER_LABELS: Record<ModifierLevel, string> = {
    none: "None",
    regular: "Regular",
    extra: "Extra",
};

/** On/off add-ons ("Warmed up") read Yes / No rather than Regular. */
export const TOGGLE_LABELS: Record<ModifierLevel, string> = {
    none: "No",
    regular: "Yes",
    extra: "Yes",
};

export type ModifierSection = "comes-with" | "add-ons" | "sauces";

export const MODIFIER_SECTIONS: { id: ModifierSection; title: string }[] = [
    { id: "comes-with", title: "Comes with" },
    { id: "add-ons", title: "Add-ons" },
    { id: "sauces", title: "Sauces & dips" },
];

export interface Modifier {
    id: string;
    label: string;
    calories: number;
    /** Filename under `screen-assets/modifiers/`. */
    icon: string;
    /** What the item ships with when nothing has been touched. */
    defaultLevel: ModifierLevel;
    section: ModifierSection;
    /** Charged for each step above the default (bacon on: +1×, extra bacon: +2×). */
    priceCents?: number;
    /**
     * The bread, bun or tortilla. It can be left off but never doubled, and
     * "Make it plain" keeps it — a burger without the bun is a different order,
     * not a plainer one.
     */
    isBase?: boolean;
    /** On/off only (no Extra), shown as No / Yes. */
    isToggle?: boolean;
}

type Ingredient = Pick<Modifier, "label" | "calories" | "priceCents" | "isBase" | "isToggle"> & {
    /** Icon name when it is not the ingredient id (Rye Bread borrows "bread"). */
    icon?: string;
};

const ing = (label: string, calories: number, extra: Partial<Ingredient> = {}, icon?: string): Ingredient => ({ label, calories, icon, ...extra });

/**
 * Every ingredient the kitchen stocks, priced once. An item's set refers to
 * these by id, so "Bacon" costs the same on every sandwich.
 */
export const INGREDIENTS = {
    // Bread
    bun: ing("Bun", 150, { isBase: true }),
    "brioche-bun": ing("Brioche Bun", 180, { isBase: true }, "bun"),
    "english-muffin": ing("English Muffin", 130, { isBase: true }, "bun"),
    bread: ing("Toasted Bread", 160, { isBase: true }),
    "rye-bread": ing("Rye Bread", 160, { isBase: true }, "bread"),
    sourdough: ing("Sourdough", 180, { isBase: true }, "bread"),
    "hoagie-roll": ing("Hoagie Roll", 220, { isBase: true }),
    tortilla: ing("Flour Tortilla", 210, { isBase: true }),

    // Produce
    lettuce: ing("Lettuce", 5),
    romaine: ing("Romaine", 5, {}, "lettuce"),
    tomato: ing("Tomato", 5, { priceCents: 50 }),
    onions: ing("Raw Onions", 10),
    "grilled-onions": ing("Grilled Onions", 40, { priceCents: 50 }),
    "grilled-peppers": ing("Grilled Peppers", 30, { priceCents: 75 }),
    mushrooms: ing("Mushrooms", 20, { priceCents: 100 }),
    pickles: ing("Pickles", 5),
    jalapenos: ing("Jalapeños", 5, { priceCents: 50 }),
    avocado: ing("Avocado", 80, { priceCents: 150 }),
    coleslaw: ing("Coleslaw", 90, { priceCents: 75 }),
    relish: ing("Relish", 20),
    sauerkraut: ing("Sauerkraut", 10),

    // Proteins
    bacon: ing("Bacon", 90, { priceCents: 200 }),
    "extra-patty": ing("Extra Patty", 290, { priceCents: 400 }, "beef-patty"),
    sausage: ing("Sausage", 190, { priceCents: 200 }),
    egg: ing("Fried Egg", 90, { priceCents: 150 }, "egg"),
    "add-chicken": ing("Grilled Chicken", 180, { priceCents: 300 }, "chicken"),
    chili: ing("Chili", 120, { priceCents: 150 }),

    // Cheese
    "american-cheese": ing("American Cheese", 70, { priceCents: 100 }),
    cheddar: ing("Cheddar", 110, { priceCents: 100 }),
    "mexican-cheese": ing("Cheddar Jack Blend", 110, { priceCents: 100 }, "cheddar"),
    swiss: ing("Swiss", 100, { priceCents: 100 }),
    provolone: ing("Provolone", 100, { priceCents: 100 }),
    "pepper-jack": ing("Pepper Jack", 100, { priceCents: 100 }),
    mozzarella: ing("Mozzarella", 85, { priceCents: 100 }),
    "blue-cheese": ing("Blue Cheese Crumbles", 100, { priceCents: 100 }, "blue-cheese"),
    parmesan: ing("Parmesan", 40, { priceCents: 75 }),

    // Spreads and sauces on the item
    ketchup: ing("Ketchup", 20),
    mustard: ing("Yellow Mustard", 5, {}, "mustard"),
    mayo: ing("Mayo", 90),
    butter: ing("Butter", 100),
    "bbq-sauce": ing("BBQ Sauce", 70),
    "buffalo-sauce": ing("Buffalo Sauce", 20),
    "hot-sauce": ing("Hot Sauce", 0),
    "italian-dressing": ing("Oil & Vinegar", 80, {}, "italian-dressing"),
    "russian-dressing": ing("Thousand Island", 110, {}, "russian-dressing"),
    "caesar-dressing": ing("Caesar Dressing", 150),
    hummus: ing("Hummus", 70),

    // Dips on the side
    ranch: ing("Ranch", 130),
    "honey-mustard": ing("Honey Mustard", 110),
    "spicy-brown-mustard": ing("Spicy Brown Mustard", 10),
    "beer-cheese": ing("Beer Cheese", 120, { priceCents: 150 }),
    "cheese-sauce": ing("Cheese Sauce", 100, { priceCents: 100 }),
    salsa: ing("Salsa", 10),
    "sour-cream": ing("Sour Cream", 60),
    guacamole: ing("Guacamole", 90, { priceCents: 150 }),

    // Pretzels and bakery
    salt: ing("Salt", 0),
    "cinnamon-sugar": ing("Cinnamon Sugar", 60, { priceCents: 50 }),
    icing: ing("Cream Cheese Icing", 120, { priceCents: 50 }),
    "ice-cream": ing("Scoop of Ice Cream", 140, { priceCents: 250 }),
    "chocolate-sauce": ing("Chocolate Drizzle", 60, { priceCents: 50 }),
    "caramel-sauce": ing("Caramel Drizzle", 60, { priceCents: 50 }),
    "whipped-cream": ing("Whipped Cream", 50, { priceCents: 50 }),
    warmed: ing("Warmed Up", 0, { isToggle: true }),
} satisfies Record<string, Ingredient>;

export type IngredientId = keyof typeof INGREDIENTS;

interface ItemSpec {
    /** On the item when it arrives. */
    with?: IngredientId[];
    /** Can be asked for. */
    add?: IngredientId[];
    /** Sauces and dips that come with it, e.g. the pretzel's mustard. */
    dipsWith?: IngredientId[];
    /** Sauces and dips that can be asked for. */
    dips?: IngredientId[];
}

const build = (spec: ItemSpec): Modifier[] => {
    const rows = (ids: IngredientId[] = [], defaultLevel: ModifierLevel, section: ModifierSection) =>
        ids.map((id) => {
            const { icon, ...ingredient }: Ingredient = INGREDIENTS[id];
            return { id, ...ingredient, icon: `${icon ?? id}.webp`, defaultLevel, section };
        });
    return [
        ...rows(spec.with, "regular", "comes-with"),
        ...rows(spec.add, "none", "add-ons"),
        ...rows(spec.dipsWith, "regular", "sauces"),
        ...rows(spec.dips, "none", "sauces"),
    ];
};

/**
 * What each item realistically comes with and can take. Keyed by menu item id;
 * an item missing here (packaged chips, candy, drinks) has no Customize button.
 */
const ITEM_SPECS: Record<string, ItemSpec> = {
    cheeseburger: {
        with: ["bun", "american-cheese", "lettuce", "tomato", "onions", "pickles", "ketchup", "mustard"],
        add: ["bacon", "extra-patty", "grilled-onions", "mushrooms", "jalapenos", "avocado", "egg", "pepper-jack", "blue-cheese"],
        dips: ["mayo", "bbq-sauce", "hot-sauce", "ranch"],
    },
    "chicken-sandwich": {
        with: ["brioche-bun", "lettuce", "tomato", "pickles", "mayo"],
        add: ["bacon", "pepper-jack", "american-cheese", "coleslaw", "jalapenos", "avocado"],
        dips: ["honey-mustard", "ranch", "buffalo-sauce", "bbq-sauce", "hot-sauce"],
    },
    "pulled-pork-sandwich": {
        with: ["brioche-bun", "bbq-sauce", "coleslaw", "pickles"],
        add: ["cheddar", "bacon", "grilled-onions", "jalapenos"],
        dips: ["hot-sauce", "honey-mustard"],
    },
    "hot-dog": {
        with: ["bun", "mustard"],
        add: ["ketchup", "relish", "onions", "sauerkraut", "jalapenos", "chili", "cheese-sauce", "bacon"],
        dips: ["spicy-brown-mustard"],
    },
    bratwurst: {
        with: ["hoagie-roll", "grilled-onions", "sauerkraut", "spicy-brown-mustard"],
        add: ["grilled-peppers", "jalapenos", "chili", "cheese-sauce"],
        dips: ["mustard", "ketchup", "beer-cheese"],
    },
    "grilled-cheese": {
        with: ["sourdough", "american-cheese", "butter"],
        add: ["cheddar", "swiss", "tomato", "bacon", "avocado"],
        dips: ["ketchup", "ranch"],
    },
    quesadilla: {
        with: ["tortilla", "mexican-cheese"],
        add: ["grilled-peppers", "grilled-onions", "jalapenos", "bacon"],
        dipsWith: ["salsa", "sour-cream"],
        dips: ["guacamole", "hot-sauce"],
    },
    "french-fries": {
        with: ["salt"],
        add: ["cheese-sauce", "chili", "parmesan"],
        dipsWith: ["ketchup"],
        dips: ["ranch", "honey-mustard", "bbq-sauce", "mayo"],
    },
    "onion-rings": {
        with: ["salt"],
        dipsWith: ["ranch"],
        dips: ["bbq-sauce", "ketchup", "honey-mustard", "cheese-sauce"],
    },
    "soft-pretzel": {
        with: ["salt"],
        add: ["butter", "cinnamon-sugar", "warmed"],
        dipsWith: ["mustard"],
        dips: ["spicy-brown-mustard", "honey-mustard", "beer-cheese", "cheese-sauce", "icing"],
    },
    "turkey-club": {
        with: ["bread", "bacon", "lettuce", "tomato", "mayo"],
        add: ["swiss", "cheddar", "avocado"],
        dips: ["honey-mustard", "mustard", "ranch"],
    },
    blt: {
        with: ["bread", "bacon", "lettuce", "tomato", "mayo"],
        add: ["avocado", "egg", "american-cheese"],
        dips: ["ranch"],
    },
    "philly-cheesesteak": {
        with: ["hoagie-roll", "provolone", "grilled-onions"],
        add: ["grilled-peppers", "mushrooms", "jalapenos", "cheese-sauce"],
        dips: ["mayo", "ketchup", "hot-sauce"],
    },
    "italian-sub": {
        with: ["hoagie-roll", "provolone", "lettuce", "tomato", "onions", "italian-dressing"],
        add: ["pickles", "jalapenos", "mozzarella"],
        dips: ["mayo", "mustard", "spicy-brown-mustard"],
    },
    reuben: {
        with: ["rye-bread", "sauerkraut", "swiss", "russian-dressing"],
        add: ["coleslaw", "pickles"],
        dips: ["spicy-brown-mustard"],
    },
    "patty-melt": {
        with: ["rye-bread", "grilled-onions", "swiss", "american-cheese"],
        add: ["bacon", "mushrooms", "jalapenos", "pepper-jack"],
        dips: ["russian-dressing", "ketchup", "mustard"],
    },
    "buffalo-chicken-wrap": {
        with: ["tortilla", "buffalo-sauce", "romaine", "tomato", "blue-cheese"],
        add: ["bacon", "avocado", "cheddar"],
        dipsWith: ["ranch"],
    },
    "chicken-caesar-wrap": {
        with: ["tortilla", "romaine", "parmesan", "caesar-dressing"],
        add: ["bacon", "tomato", "avocado"],
        dips: ["ranch", "hot-sauce"],
    },
    "veggie-wrap": {
        with: ["tortilla", "hummus", "grilled-peppers", "mushrooms", "grilled-onions", "romaine"],
        add: ["avocado", "mozzarella", "add-chicken"],
        dips: ["italian-dressing", "ranch"],
    },
    "chicken-tenders": {
        add: ["cheese-sauce"],
        dipsWith: ["honey-mustard"],
        dips: ["ranch", "bbq-sauce", "buffalo-sauce", "ketchup", "hot-sauce"],
    },
    "breakfast-sandwich": {
        with: ["english-muffin", "egg", "american-cheese", "bacon"],
        add: ["sausage", "avocado", "tomato"],
        dips: ["hot-sauce", "ketchup"],
    },

    // Snacks and sweets that are made to order rather than packaged.
    nachos: {
        with: ["cheese-sauce", "jalapenos"],
        add: ["chili", "add-chicken", "mexican-cheese"],
        dipsWith: ["salsa"],
        dips: ["sour-cream", "guacamole"],
    },
    cookie: { add: ["warmed", "ice-cream"] },
    brownie: { add: ["warmed", "ice-cream", "chocolate-sauce", "caramel-sauce", "whipped-cream"] },
    "blueberry-muffin": { add: ["warmed", "butter"] },
    "cinnamon-roll": { with: ["icing"], add: ["warmed"] },
};

/** The modifier set for an item, or none when it is not made to order. */
export const modifiersFor = (itemId: string): Modifier[] => {
    const spec = ITEM_SPECS[itemId];
    return spec ? build(spec) : [];
};

/** Whether an item gets a Customize button at all. */
export const canCustomizeItem = (itemId: string) => itemId in ITEM_SPECS;

/** Every item id that has a set, for tests. */
export const CUSTOMIZABLE_ITEM_IDS = Object.keys(ITEM_SPECS);

/**
 * The original burger list, kept for callers that build a generic screen
 * (the Order Sandwich flow story). Same as the cheeseburger's set.
 */
export const SANDWICH_MODIFIERS: Modifier[] = modifiersFor("cheeseburger");

/** The highest level a row's stepper reaches. */
export const maxLevel = (m: Modifier): ModifierLevel => (m.isBase || m.isToggle ? "regular" : "extra");

/** The starting state for an item: every modifier at its default. */
export const defaultLevels = (modifiers: Modifier[]): Record<string, ModifierLevel> => Object.fromEntries(modifiers.map((m) => [m.id, m.defaultLevel]));

/** "Make it plain": everything off except the bread, bun or tortilla. */
export const plainLevels = (modifiers: Modifier[]): Record<string, ModifierLevel> =>
    Object.fromEntries(modifiers.map((m) => [m.id, m.isBase ? m.defaultLevel : "none"]));

/** What "Make it plain" would take off, for its button text. Empty when there is nothing to take. */
export const plainRemovals = (modifiers: Modifier[]): string[] => modifiers.filter((m) => !m.isBase && m.defaultLevel !== "none").map((m) => m.label);

/** Extra cost of the chosen levels, in cents. */
export const modifierSurchargeCents = (modifiers: Modifier[], levels: Record<string, ModifierLevel>): number =>
    modifiers.reduce((sum, m) => {
        const steps = MODIFIER_LEVELS.indexOf(levels[m.id] ?? m.defaultLevel) - MODIFIER_LEVELS.indexOf(m.defaultLevel);
        return sum + Math.max(0, steps) * (m.priceCents ?? 0);
    }, 0);

/**
 * The short summary an order line shows, e.g. "No Pickles, Add Bacon, Extra Mayo".
 *
 * Only deviations, in list order. An unchanged item summarises as nothing at
 * all, which is what lets the order review stay quiet for most lines.
 */
export const summariseModifiers = (modifiers: Modifier[], levels: Record<string, ModifierLevel>): string[] =>
    modifiers
        .filter((m) => (levels[m.id] ?? m.defaultLevel) !== m.defaultLevel)
        .map((m) => {
            const level = levels[m.id];
            if (level === "none") return `No ${m.label}`;
            if (m.isToggle) return m.label;
            if (m.defaultLevel === "none" && level === "regular") return `Add ${m.label}`;
            return `Extra ${m.label}`;
        });
