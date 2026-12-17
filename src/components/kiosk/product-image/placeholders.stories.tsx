import type { Decorator, Meta, StoryObj } from "@storybook/nextjs-vite";
import { HowToLogIn } from "@/components/kiosk/auth/how-to-log-in";
import { ScanPrompt } from "@/components/kiosk/auth/scan-prompt";
import { CategoryRail } from "@/components/kiosk/booking/step-rail";
import { ProductDetailDialog } from "@/components/kiosk/modals/dialog-variants";
import { KioskHeader } from "@/components/kiosk/nav/kiosk-header";
import { WalletLoginDrawer } from "@/components/kiosk/nav/wallet-login-drawer";
import { ProductImage } from "@/components/kiosk/product-image/product-image";
import { PLACEHOLDER_SPOTS, findLibraryImage } from "@/components/kiosk/product-image/product-image-library";
import { ImageSpec } from "@/components/kiosk/product-image/product-image-story-kit";
import { KioskScreen } from "@/kiosk/kiosk-frame";
import { withKioskFrame, withKioskSession } from "@/kiosk/story-helpers";
import { cx } from "@/utils/cx";

/**
 * Outlines every stand-in on the page with a dashed red box, so a placeholder
 * inside a full screen is found at a glance rather than hunted for.
 */
const withPlaceholderOutline: Decorator = (Story) => (
    <>
        <style>{`[data-placeholder-asset]{outline:3px dashed #f04438 !important;outline-offset:4px}`}</style>
        <Story />
    </>
);

const meta = {
    title: "Design System/Product Images/Placeholders",
    decorators: [withPlaceholderOutline],
    parameters: {
        layout: "padded",
        docs: {
            description: {
                component:
                    "Every place the kiosk shows an empty box instead of a picture, outlined in dashed red. Each is marked in code with `data-placeholder-asset`, so `grep -r data-placeholder-asset src` lists them all. Only the product photo placeholder shows in the prototype today; the rest live in components the prototype does not use yet.",
            },
        },
    },
} satisfies Meta;

export default meta;
type Story = StoryObj;

/** The list: what each stand-in is waiting for, where it lives, and whether a guest can see it today. */
export const AllPlaceholders: Story = {
    name: "All placeholders",
    render: () => (
        <table className="w-[960px] text-left text-sm">
            <thead className="text-xs text-tertiary">
                <tr className="border-b border-secondary">
                    <th className="py-2 pr-4 font-semibold">Waiting for</th>
                    <th className="py-2 pr-4 font-semibold">Component</th>
                    <th className="py-2 pr-4 font-semibold">In the prototype</th>
                    <th className="py-2 font-semibold">Where</th>
                </tr>
            </thead>
            <tbody>
                {PLACEHOLDER_SPOTS.map((spot) => (
                    <tr key={spot.asset} className="border-b border-secondary align-top">
                        <td className="py-3 pr-4">
                            <code className="text-primary">{spot.asset}</code>
                        </td>
                        <td className="py-3 pr-4 text-secondary">
                            {spot.component}
                            <div className="text-xs text-quaternary">{spot.file}</div>
                        </td>
                        <td className="py-3 pr-4">
                            <span
                                className={cx(
                                    "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                                    spot.live ? "bg-warning-secondary text-warning-primary" : "bg-secondary text-tertiary",
                                )}
                            >
                                {spot.live ? "Live" : "Not used yet"}
                            </span>
                        </td>
                        <td className="py-3 text-secondary">{spot.where}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    ),
};

/** Live: a Simulator Bay booking has no photo, so its order row shows the placeholder. */
export const ProductPhoto: Story = {
    name: "Product photo · Simulator Bay (live)",
    render: () => <ImageSpec image={findLibraryImage("booking", "simulator")} />,
};

/** Live whenever a catalog path is wrong: the image fails to load and the same placeholder takes its place. */
export const ProductPhotoBrokenPath: Story = {
    name: "Product photo · broken path",
    render: () => (
        <div className="flex items-end gap-6">
            <ProductImage src="screen-assets/does-not-exist.webp" alt="Missing photo" className="h-[150px] w-[220px] rounded-xl ring-1 ring-border-secondary" />
            <ProductImage src="screen-assets/does-not-exist.webp" alt="Missing photo" className="size-[76px] rounded-lg" />
        </div>
    ),
};

/** Not used yet: the detail dialog's own stand-in when a caller passes no image. */
export const MenuItemPhoto: Story = {
    name: "Menu item photo · detail dialog",
    decorators: [withKioskFrame()],
    render: () => (
        <KioskScreen>
            <ProductDetailDialog isOpen onOpenChange={() => {}} name="Cheeseburger" priceCents={1200} />
        </KioskScreen>
    ),
};

/** Not used yet: rail rows with no icon artwork. */
export const CategoryIcon: Story = {
    name: "Category icon · rail",
    render: () => (
        <div className="relative h-[420px] w-[360px] overflow-hidden bg-secondary pl-16">
            <CategoryRail
                destinations={[
                    { id: "favorites", label: "Favorites" },
                    { id: "recent", label: "Recent" },
                ]}
                categories={[
                    { id: "sandwiches", label: "Sandwiches" },
                    { id: "beverages", label: "Beverages" },
                    { id: "snacks", label: "Snacks" },
                ]}
                activeCategoryId="sandwiches"
            />
        </div>
    ),
};

/** Not used yet: the header's stand-in wordmark when no logo is passed. */
export const TenforeWordmark: Story = {
    name: "TenFore wordmark · header",
    render: () => (
        <div className="w-[750px] bg-primary">
            <KioskHeader variant="solid" />
        </div>
    ),
};

/** Not used yet: the TF mark and the gray kiosk-and-phone box on the older log-in prompt. */
export const ScanPromptPlaceholders: Story = {
    name: "TenFore mark + kiosk render · scan prompt",
    decorators: [withKioskSession(), withKioskFrame()],
    render: () => (
        <KioskScreen>
            <ScanPrompt />
        </KioskScreen>
    ),
};

/** Not used yet: the TF mark on the older how-to-log-in sheet. */
export const HowToLogInMark: Story = {
    name: "TenFore mark · how to log in",
    decorators: [withKioskFrame()],
    render: () => (
        <KioskScreen>
            <HowToLogIn />
        </KioskScreen>
    ),
};

/** Not used yet: the outlined phone glyph standing in for a wallet-in-hand illustration. */
export const WalletIllustration: Story = {
    name: "Wallet in hand · wallet drawer",
    decorators: [withKioskSession()],
    render: () => (
        <div className="w-[750px]">
            <WalletLoginDrawer isExpanded onExpandedChange={() => {}} onHowToLogIn={() => {}} />
        </div>
    ),
};
