import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { GlobalNav } from "@/components/kiosk/app-chrome/global-nav";
import { SlotCard } from "@/components/kiosk/booking/slot-card";
import { KioskKey } from "@/components/kiosk/keyboard/kiosk-key";
import { ProductDetailDialog, RatePickerDialog } from "@/components/kiosk/modals/dialog-variants";
import { KioskDialog } from "@/components/kiosk/modals/kiosk-dialog";
import type { FavoriteButtonStyle } from "@/components/kiosk/order/favorite-button";
import { MenuScreen } from "@/components/kiosk/order/menu-screen";
import { ProductImage } from "@/components/kiosk/product-image/product-image";
import { RATES_FOR_TIME, TEE_TIMES } from "@/data/booking";
import { MENU_ITEMS } from "@/data/menu-catalog";
import { KioskScreen } from "@/kiosk/kiosk-frame";
import { withKioskFrame, withKioskSession } from "@/kiosk/story-helpers";

const meta = {
    title: "Design System/Components/Kiosk Overlays/Dialog (card)",
    component: KioskDialog,
    parameters: {
        // "centered" wraps the story in a padded box. At the kiosk viewport
        // (750x1298) a full-canvas frame then overflows by exactly that padding
        // — 32px — and the preview scrolls sideways on a panel that cannot.
        layout: "fullscreen",
        docs: {
            description: {
                component: `A **card overlay**: a rounded card that sits *on* the current screen. The page stays visible around and beneath it, including the persistent footer rail, so the user can see what they were doing and that they have not left it.

Use a dialog when the overlay is a **step inside the current task** — choosing a rate for the tee time you just tapped, setting a quantity for the item you just picked. Backing out should cost nothing and return you to exactly where you were.

**There is no scrim by default.** Every card overlay in \`references/flows\` sits on an undimmed page — the standby card overlays the hero photograph at full brightness. \`scrim\` is available for pages that are genuinely distracting behind, but it is not the house style, and turning it on makes a dialog read as a full-screen takeover when it is not one.

For an overlay that replaces the screen entirely, see **Overlays/Full Screen**.`,
            },
        },
    },
} satisfies Meta<typeof KioskDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Real page content behind the card, so the "sits on the page" behaviour is visible. */
const Stage = ({ children }: { children: (open: boolean, set: (v: boolean) => void) => React.ReactNode }) => {
    const [isOpen, setIsOpen] = useState(true);
    return (
        <KioskScreen footer={<GlobalNav />}>
            <div className="flex flex-col gap-4 p-8">
                <h1 className="text-4xl font-bold text-primary">Book a time</h1>
                <div className="grid grid-cols-2 gap-3">
                    {TEE_TIMES.slice(0, 8).map((slot) => (
                        <SlotCard key={slot.id} slot={slot} />
                    ))}
                </div>
                <KioskKey size="lg" variant="action" span={0} onPress={() => setIsOpen(true)} className="w-full">
                    Reopen dialog
                </KioskKey>
            </div>
            {children(isOpen, setIsOpen)}
        </KioskScreen>
    );
};

/** Rate picker. The tee sheet behind is the context for the choice. */
export const RatePicker: Story = {
    args: {},
    decorators: [withKioskSession(), withKioskFrame()],
    render: () => <Stage>{(o, s) => <RatePickerDialog isOpen={o} onOpenChange={s} time="11:30 AM" rates={RATES_FOR_TIME("11:30 AM")} />}</Stage>,
};

/** Product detail. Closing returns the shopper to their scroll position. */
export const ProductDetail: Story = {
    args: {},
    decorators: [withKioskSession(), withKioskFrame()],
    render: () => (
        <Stage>{(o, s) => <ProductDetailDialog isOpen={o} onOpenChange={s} name="Fried Chicken Sandwich" priceCents={1499} onCustomize={() => {}} />}</Stage>
    ),
};

const FavoriteWaterPreview = ({ variant, initiallySaved = false }: { variant: FavoriteButtonStyle; initiallySaved?: boolean }) => {
    const [isOpen, setIsOpen] = useState(true);
    const [isFavorite, setIsFavorite] = useState(initiallySaved);
    const item = MENU_ITEMS.find((item) => item.id === "bottle-of-water")!;
    return (
        <KioskScreen scroll={false} footer={<GlobalNav />}>
            <MenuScreen initialCategoryId="beverages" favoriteIds={isFavorite ? [item.id] : []} onSelectItem={() => setIsOpen(true)} />
            <ProductDetailDialog
                isOpen={isOpen}
                onOpenChange={setIsOpen}
                name={item.name}
                priceCents={item.priceCents}
                imageSlot={<ProductImage src={item.image} alt={item.name} className="size-48" />}
                favoriteStyle={variant}
                isFavorite={isFavorite}
                onFavoriteChange={setIsFavorite}
                onConfirm={() => setIsOpen(false)}
            />
        </KioskScreen>
    );
};

/** A: a circular star mirroring the close control. Tap to save or unsave. */
export const FavoriteIcon: Story = {
    decorators: [withKioskSession(), withKioskFrame()],
    render: () => <FavoriteWaterPreview variant="icon" />,
};

/** B: star and an explicit Save/Saved label, with the same touch target height. */
export const FavoriteLabeled: Story = {
    decorators: [withKioskSession(), withKioskFrame()],
    render: () => <FavoriteWaterPreview variant="labeled" />,
};

export const FavoriteIconSaved: Story = {
    decorators: [withKioskSession(), withKioskFrame()],
    render: () => <FavoriteWaterPreview variant="icon" initiallySaved />,
};

export const FavoriteLabeledSaved: Story = {
    decorators: [withKioskSession(), withKioskFrame()],
    render: () => <FavoriteWaterPreview variant="labeled" initiallySaved />,
};
