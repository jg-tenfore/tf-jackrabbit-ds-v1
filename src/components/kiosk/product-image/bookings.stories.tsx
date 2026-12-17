import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PRODUCT_IMAGE_LIBRARY } from "@/components/kiosk/product-image/product-image-library";
import { ImageGrid, ImageSpec, imageStory } from "@/components/kiosk/product-image/product-image-story-kit";
import { SIMULATOR_IMAGE_OPTIONS } from "@/data/booking-images";

// One story per photo, generated from the catalog ids (Dec 17). Names and
// paths are read live from the catalog, so only a new or removed item needs
// an edit here.
const meta = {
    title: "Design System/Product Images/Bookings",
    parameters: { layout: "padded" },
} satisfies Meta;

export default meta;

/** Every bookings image at once. */
export const All: StoryObj = { name: "All bookings", render: () => <ImageGrid images={PRODUCT_IMAGE_LIBRARY["booking"]} /> };

export const TeeTime = imageStory("booking", "tee-time");
export const Pickleball = imageStory("booking", "pickleball");
export const Simulator = imageStory("booking", "simulator");

/** Dec 17: three candidate simulator shots, side by side. A is live until one is picked. */
export const SimulatorOptions: StoryObj = {
    name: "Simulator options (A–C)",
    render: () => (
        <ImageGrid
            images={Object.entries(SIMULATOR_IMAGE_OPTIONS).map(([id, o]) => ({ id: `simulator-${id}`, name: o.label, src: o.src, group: "booking" }))}
        />
    ),
};

const simulatorOption = (key: keyof typeof SIMULATOR_IMAGE_OPTIONS): StoryObj => ({
    name: `Simulator ${SIMULATOR_IMAGE_OPTIONS[key].label}`,
    render: () => (
        <ImageSpec image={{ id: `simulator-${key}`, name: SIMULATOR_IMAGE_OPTIONS[key].label, src: SIMULATOR_IMAGE_OPTIONS[key].src, group: "booking" }} />
    ),
});

export const SimulatorA = simulatorOption("a");
export const SimulatorB = simulatorOption("b");
export const SimulatorC = simulatorOption("c");
