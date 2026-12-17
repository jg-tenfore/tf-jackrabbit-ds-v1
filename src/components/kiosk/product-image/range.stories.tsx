import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PRODUCT_IMAGE_LIBRARY } from "@/components/kiosk/product-image/product-image-library";
import { ImageGrid, imageStory } from "@/components/kiosk/product-image/product-image-story-kit";

// One story per photo, generated from the catalog ids (Dec 17). Names and
// paths are read live from the catalog, so only a new or removed item needs
// an edit here.
const meta = {
    title: "Design System/Product Images/Range",
    parameters: { layout: "padded" },
} satisfies Meta;

export default meta;

/** Every range image at once. */
export const All: StoryObj = { name: "All range", render: () => <ImageGrid images={PRODUCT_IMAGE_LIBRARY["range"]} /> };

export const RangeBucketSmall = imageStory("range", "range-bucket-small");
export const RangeBucketMedium = imageStory("range", "range-bucket-medium");
export const RangeBucketLarge = imageStory("range", "range-bucket-large");
export const RangePartyPack = imageStory("range", "range-party-pack");
export const RangeGiftCard = imageStory("range", "range-gift-card");
export const RangePunchCard = imageStory("range", "range-punch-card");
