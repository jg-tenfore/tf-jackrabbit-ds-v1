import type { StoryObj } from "@storybook/nextjs-vite";
import { ProductImage } from "@/components/kiosk/product-image/product-image";
import { GROUP_USES, type LibraryImage, type ProductImageGroup, findLibraryImage } from "@/components/kiosk/product-image/product-image-library";
import { cx } from "@/utils/cx";

/**
 * One photo at the three sizes the kiosk draws it: a grid card, the detail
 * dialog and an order row. Seeing all three at once is the point: a shot that
 * reads at 192px can turn to mush at 76px, and a missing one shows the same
 * placeholder everywhere it appears.
 */
export const ImageSpec = ({ image }: { image: LibraryImage }) => {
    const uses = GROUP_USES[image.group];
    return (
        <div className="flex w-[680px] flex-col gap-6 rounded-2xl bg-primary p-8 ring-1 ring-border-secondary">
            <div className="flex flex-col gap-1">
                <div className="flex items-center gap-3">
                    <h2 className="text-2xl font-bold text-primary">{image.name}</h2>
                    <span
                        className={cx(
                            "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                            image.src ? "bg-success-secondary text-success-primary" : "bg-warning-secondary text-warning-primary",
                        )}
                    >
                        {image.src ? "Photo" : "Placeholder"}
                    </span>
                </div>
                <code className="text-sm text-tertiary">{image.src ?? "no image: shows the product-photo placeholder"}</code>
            </div>

            <div className="flex items-end gap-8">
                <Size label="Grid card · 220×150">
                    <ProductImage src={image.src} alt={image.name} className="h-[150px] w-[220px] rounded-xl p-3 ring-1 ring-border-secondary" />
                </Size>
                <Size label="Detail dialog · 192">
                    <ProductImage src={image.src} alt={image.name} className="size-48 rounded-2xl" />
                </Size>
                <Size label="Order row · 76">
                    <ProductImage src={image.src} alt={image.name} className="size-[76px] rounded-lg" />
                </Size>
            </div>

            <p className="text-sm text-tertiary">
                <span className="font-semibold text-secondary">Used in:</span> {uses.usedIn.join(" · ")}
            </p>
        </div>
    );
};

const Size = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <figure className="flex flex-col items-center gap-2">
        {children}
        <figcaption className="text-xs text-quaternary">{label}</figcaption>
    </figure>
);

/** A story for one library image; the story's name is the item's name. */
export const imageStory = (group: ProductImageGroup, id: string): StoryObj => {
    const image = findLibraryImage(group, id);
    return { name: image.name, render: () => <ImageSpec image={image} /> };
};

/** Every image in a group, small, for the group's first story. */
export const ImageGrid = ({ images }: { images: LibraryImage[] }) => (
    <div className="grid w-[1040px] grid-cols-6 gap-4">
        {images.map((image) => (
            <figure key={`${image.group}-${image.id}`} className="flex flex-col gap-2">
                <ProductImage src={image.src} alt={image.name} className="aspect-square w-full rounded-xl bg-primary p-2 ring-1 ring-border-secondary" />
                <figcaption className="truncate text-xs text-secondary">{image.name}</figcaption>
            </figure>
        ))}
    </div>
);
