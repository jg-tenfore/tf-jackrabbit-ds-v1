import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MENU_ITEMS } from "@/data/menu-catalog";
import {
    CUSTOMIZABLE_ITEM_IDS,
    canCustomizeItem,
    defaultLevels,
    modifierSurchargeCents,
    modifiersFor,
    plainLevels,
    plainRemovals,
    summariseModifiers,
} from "@/data/modifiers";

// The hot kitchen is the Sandwiches row (snacks and sweets moved out on Dec 17).
const hot = MENU_ITEMS.filter((item) => item.category === "sandwiches");

describe("per-item modifiers", () => {
    it("gives every hot item its own set", () => {
        for (const item of hot) expect(modifiersFor(item.id).length, item.id).toBeGreaterThan(0);
    });

    it("only keys real menu items", () => {
        const ids = new Set(MENU_ITEMS.map((item) => item.id));
        for (const id of CUSTOMIZABLE_ITEM_IDS) expect(ids.has(id), id).toBe(true);
    });

    it("leaves packaged snacks and candy without a Customize button", () => {
        for (const id of ["potato-chips", "mms", "snickers", "granola-bar", "ice-cream-sandwich"]) expect(canCustomizeItem(id), id).toBe(false);
    });

    it("has an icon on disk for every row", () => {
        for (const id of CUSTOMIZABLE_ITEM_IDS)
            for (const m of modifiersFor(id)) expect(existsSync(join("public/screen-assets/modifiers", m.icon)), `${id} › ${m.icon}`).toBe(true);
    });

    it("never repeats an ingredient within one item", () => {
        for (const id of CUSTOMIZABLE_ITEM_IDS) {
            const ids = modifiersFor(id).map((m) => m.id);
            expect(new Set(ids).size, id).toBe(ids.length);
        }
    });

    it("serves the soft pretzel with salt and a cup of mustard, and offers more dips", () => {
        const pretzel = modifiersFor("soft-pretzel");
        const defaults = defaultLevels(pretzel);
        expect(defaults.salt).toBe("regular");
        expect(defaults.mustard).toBe("regular");
        expect(pretzel.filter((m) => m.section === "sauces").map((m) => m.id)).toEqual(
            expect.arrayContaining(["spicy-brown-mustard", "honey-mustard", "beer-cheese"]),
        );
    });

    it("keeps the bun when made plain", () => {
        const burger = modifiersFor("cheeseburger");
        const plain = plainLevels(burger);
        expect(plain.bun).toBe("regular");
        expect(plain.pickles).toBe("none");
        expect(plainRemovals(burger)).not.toContain("Bun");
    });

    it("prices paid add-ons per step above the default", () => {
        const burger = modifiersFor("cheeseburger");
        const levels = { ...defaultLevels(burger), bacon: "extra" as const, pickles: "none" as const };
        expect(modifierSurchargeCents(burger, levels)).toBe(400);
        expect(summariseModifiers(burger, levels)).toEqual(["No Pickles", "Extra Bacon"]);
        expect(summariseModifiers(burger, { ...defaultLevels(burger), bacon: "regular" })).toEqual(["Add Bacon"]);
    });
});
