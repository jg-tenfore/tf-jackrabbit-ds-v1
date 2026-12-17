import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PRODUCT_IMAGE_LIBRARY } from "@/components/kiosk/product-image/product-image-library";
import { ImageGrid, imageStory } from "@/components/kiosk/product-image/product-image-story-kit";

// One story per photo, generated from the catalog ids (Dec 17). Names and
// paths are read live from the catalog, so only a new or removed item needs
// an edit here.
const meta = {
    title: "Design System/Product Images/Pro Shop",
    parameters: { layout: "padded" },
} satisfies Meta;

export default meta;

/** Every pro shop image at once. */
export const All: StoryObj = { name: "All pro shop", render: () => <ImageGrid images={PRODUCT_IMAGE_LIBRARY["pro-shop"]} /> };

export const TitleistProV1Box = imageStory("pro-shop", "titleist-pro-v1-box");
export const TitleistProV1xBox = imageStory("pro-shop", "titleist-pro-v1x-box");
export const TitleistProV1Sleeve = imageStory("pro-shop", "titleist-pro-v1-sleeve");
export const TitleistProV1xSleeve = imageStory("pro-shop", "titleist-pro-v1x-sleeve");
export const TitleistAvxBox = imageStory("pro-shop", "titleist-avx-box");
export const TitleistAvxSleeve = imageStory("pro-shop", "titleist-avx-sleeve");
export const TitleistTourSpeedBox = imageStory("pro-shop", "titleist-tour-speed-box");
export const TitleistTrufeelBox = imageStory("pro-shop", "titleist-trufeel-box");
export const CallawayChromeSoftBox = imageStory("pro-shop", "callaway-chrome-soft-box");
export const CallawayChromeSoftSleeve = imageStory("pro-shop", "callaway-chrome-soft-sleeve");
export const CallawayChromeSoftXBox = imageStory("pro-shop", "callaway-chrome-soft-x-box");
export const CallawaySupersoftBox = imageStory("pro-shop", "callaway-supersoft-box");
export const CallawayWarbirdBox = imageStory("pro-shop", "callaway-warbird-box");
export const TaylormadeTp5xBox = imageStory("pro-shop", "taylormade-tp5x-box");
export const TaylormadeTp5Box = imageStory("pro-shop", "taylormade-tp5-box");
export const TaylormadeTp5Sleeve = imageStory("pro-shop", "taylormade-tp5-sleeve");
export const TaylormadeDistanceBox = imageStory("pro-shop", "taylormade-distance-box");
export const TaylormadeTourResponseBox = imageStory("pro-shop", "taylormade-tour-response-box");
export const SrixonZStarBox = imageStory("pro-shop", "srixon-z-star-box");
export const SrixonQStarTourBox = imageStory("pro-shop", "srixon-q-star-tour-box");
export const SrixonSoftFeelBox = imageStory("pro-shop", "srixon-soft-feel-box");
export const BridgestoneTourBXBox = imageStory("pro-shop", "bridgestone-tour-b-x-box");
export const BridgestoneTourBXsBox = imageStory("pro-shop", "bridgestone-tour-b-xs-box");
export const BridgestoneE6Box = imageStory("pro-shop", "bridgestone-e6-box");
export const LogoBallSingle = imageStory("pro-shop", "logo-ball-single");
export const RangeBucketSmall = imageStory("pro-shop", "range-bucket-small");
export const RangeBucketLarge = imageStory("pro-shop", "range-bucket-large");
