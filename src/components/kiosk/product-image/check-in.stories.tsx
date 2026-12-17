import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PRODUCT_IMAGE_LIBRARY } from "@/components/kiosk/product-image/product-image-library";
import { ImageGrid, imageStory } from "@/components/kiosk/product-image/product-image-story-kit";

// One story per photo, generated from the catalog ids (Dec 17). Names and
// paths are read live from the catalog, so only a new or removed item needs
// an edit here.
const meta = {
    title: "Design System/Product Images/Check-in extras",
    parameters: { layout: "padded" },
} satisfies Meta;

export default meta;

/** Every check-in extras image at once. */
export const All: StoryObj = { name: "All check-in extras", render: () => <ImageGrid images={PRODUCT_IMAGE_LIBRARY["check-in"]} /> };

export const ChickenSandwich = imageStory("check-in", "chicken-sandwich");
export const BottleOfWater = imageStory("check-in", "bottle-of-water");
export const SportsDrink = imageStory("check-in", "sports-drink");
