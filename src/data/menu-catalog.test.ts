import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MENU_CATEGORIES, MENU_ITEMS, MENU_SUBFILTERS, itemsInCategory } from "./menu-catalog";
import { STORE_HOME_SECTIONS } from "./store-home";

describe("menu catalogue", () => {
    it("keeps the rail to seven categories, so it never has to scroll, each with an icon and at least five items", () => {
        expect(MENU_CATEGORIES).toHaveLength(7);
        for (const category of MENU_CATEGORIES) {
            expect(existsSync(join(process.cwd(), "public", category.iconSrc)), category.iconSrc).toBe(true);
            expect(itemsInCategory(category.id).length, category.id).toBeGreaterThanOrEqual(5);
        }
    });

    it("puts every item in a rail category", () => {
        const ids = new Set<string>(MENU_CATEGORIES.map((category) => category.id));
        for (const item of MENU_ITEMS) expect(ids.has(item.category), item.id).toBe(true);
    });

    it("sells golf balls from the pro-shop catalogue, chipped by pack, with the bag accessories alongside", () => {
        expect(itemsInCategory("golf-balls").length).toBeGreaterThan(20);
        expect(MENU_SUBFILTERS["golf-balls"]).toEqual(["All", "Dozens", "Sleeves", "Singles", "Accessories"]);
    });

    it("gives every sub-filter chip at least one item, and tags no item with a chip its category lacks", () => {
        for (const [category, chips] of Object.entries(MENU_SUBFILTERS)) {
            for (const chip of chips.filter((chip) => chip !== "All")) {
                expect(itemsInCategory(category).filter((item) => item.group === chip).length, `${category} › ${chip}`).toBeGreaterThan(0);
            }
            if (chips.length === 0) continue;
            for (const item of itemsInCategory(category)) {
                if (item.group) expect(chips, item.id).toContain(item.group);
            }
        }
    });

    it("has unique ids and a photo on disk for every item", () => {
        expect(new Set(MENU_ITEMS.map((item) => item.id)).size).toBe(MENU_ITEMS.length);
        for (const item of MENU_ITEMS) {
            expect(item.image, item.id).toBeDefined();
            expect(existsSync(join(process.cwd(), "public", item.image!)), item.image).toBe(true);
        }
    });
});

describe("store home", () => {
    it("shows 30 items in total, with no item twice", () => {
        const ids = STORE_HOME_SECTIONS.flatMap((section) => section.items.map((item) => item.id));
        expect(ids).toHaveLength(30);
        expect(new Set(ids).size).toBe(30);
    });
});
