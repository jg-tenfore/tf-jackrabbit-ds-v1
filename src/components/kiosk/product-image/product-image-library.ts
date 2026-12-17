import { BOOKING_IMAGES } from "@/data/booking-images";
import { CHECK_IN_EXTRAS } from "@/data/check-in-extras";
import { MENU_ITEMS } from "@/data/menu-catalog";
import { PRO_SHOP_PRODUCTS } from "@/data/pro-shop-catalog";
import { RANGE_MENU_FULL } from "@/data/range-catalog";

export type ProductImageGroup = "menu" | "pro-shop" | "range" | "check-in" | "booking";

export interface LibraryImage {
    id: string;
    name: string;
    /** Base-relative path; absent when the item has no photo yet. */
    src?: string;
    group: ProductImageGroup;
}

/** Where each group's photos appear in the prototype, so a story can say so. */
export const GROUP_USES: Record<ProductImageGroup, { label: string; usedIn: string[] }> = {
    menu: { label: "Menu", usedIn: ["Menu grid card", "Item detail dialog", "Customize header", "Order review row"] },
    "pro-shop": { label: "Pro Shop", usedIn: ["Pro shop grid card", "Item detail dialog", "Order review row"] },
    range: { label: "Range", usedIn: ["Bucket picker", "Bucket size dialog", "Ball code screen", "Order review row"] },
    "check-in": { label: "Check-in extras", usedIn: ["Check-in extras cards (landscape shots, not the menu photos)"] },
    booking: { label: "Bookings", usedIn: ["Order review row, after a booking or a check-in"] },
};

const BOOKING_ITEMS: LibraryImage[] = [
    { id: "tee-time", name: "Tee Time", src: BOOKING_IMAGES["tee-time"], group: "booking" },
    { id: "pickleball", name: "Pickleball Court", src: BOOKING_IMAGES.pickleball, group: "booking" },
    { id: "simulator", name: "Simulator Bay", src: BOOKING_IMAGES.simulator, group: "booking" },
];

/**
 * Every item photo the kiosk draws through `ProductImage`, read live from the
 * catalogs so a new item or a swapped photo shows up here without an edit.
 */
export const PRODUCT_IMAGE_LIBRARY: Record<ProductImageGroup, LibraryImage[]> = {
    menu: MENU_ITEMS.map((i) => ({ id: i.id, name: i.name, src: i.image, group: "menu" })),
    "pro-shop": PRO_SHOP_PRODUCTS.map((i) => ({ id: i.id, name: i.name, src: i.image, group: "pro-shop" })),
    range: RANGE_MENU_FULL.map((i) => ({ id: i.id, name: i.name, src: i.image, group: "range" })),
    "check-in": CHECK_IN_EXTRAS.map((i) => ({ id: i.id, name: i.name, src: i.image, group: "check-in" })),
    booking: BOOKING_ITEMS,
};

export const findLibraryImage = (group: ProductImageGroup, id: string): LibraryImage => {
    const found = PRODUCT_IMAGE_LIBRARY[group].find((i) => i.id === id);
    if (!found) throw new Error(`No ${group} image "${id}" in the product image library`);
    return found;
};

/**
 * Every stand-in for a missing picture, across the kiosk. Each is marked in
 * code with `data-placeholder-asset`, so `grep -r data-placeholder-asset src`
 * finds them all. `live` is whether the prototype shows it today.
 */
export const PLACEHOLDER_SPOTS = [
    {
        asset: "product-photo",
        component: "ProductImage",
        file: "src/components/kiosk/product-image/product-image.tsx",
        live: true,
        where: "Any item with no photo, or a path that fails to load. Today every booking line has a photo, so it shows only for an item added without one.",
    },
    {
        asset: "menu-item-photo",
        component: "ProductDetailDialog",
        file: "src/components/kiosk/modals/dialog-variants.tsx",
        live: false,
        where: "The detail dialog when no imageSlot is passed. Every live caller passes one.",
    },
    {
        asset: "category-icon",
        component: "CategoryRail",
        file: "src/components/kiosk/booking/step-rail.tsx",
        live: false,
        where: "A rail row with no iconSrc. The rail is in Storybook only.",
    },
    {
        asset: "tenfore-wordmark",
        component: "KioskHeader",
        file: "src/components/kiosk/nav/kiosk-header.tsx",
        live: false,
        where: "The header when no logo is passed. The prototype draws its own header.",
    },
    {
        asset: "tenfore-mark",
        component: "ScanPrompt · HowToLogIn",
        file: "src/components/kiosk/auth/scan-prompt.tsx",
        live: false,
        where: "The TF circle above both titles. Earlier log-in screens, in Storybook only.",
    },
    {
        asset: "kiosk-and-phone-render",
        component: "ScanPrompt",
        file: "src/components/kiosk/auth/scan-prompt.tsx",
        live: false,
        where: "The gray box that stands in for a kiosk-and-phone render.",
    },
    {
        asset: "wallet-in-hand-illustration",
        component: "WalletLoginDrawer",
        file: "src/components/kiosk/nav/wallet-login-drawer.tsx",
        live: false,
        where: "The outlined phone glyph in the older wallet drawer.",
    },
] as const;
