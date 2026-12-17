"use client";

import { ChevronRight, Plus } from "@untitledui/icons";
import { MenuItemCard } from "@/components/kiosk/order/menu-item-card";
import { ProductImage } from "@/components/kiosk/product-image/product-image";
import type { MenuItem } from "@/data/menu-catalog";
import type { HomeSection } from "@/data/store-home";
import { cx } from "@/utils/cx";

/**
 * The store home's sections, one layout each (see `HomeSectionLayout`).
 *
 * Every tile is the whole target, as on the menu, and every one shows the
 * price: a kiosk shopper decides from the tile, not from a detail screen.
 */

const price = (cents: number) => `$${(cents / 100).toFixed(2)}`;

/** "1000 cal", "About 80 balls", or nothing. */
const subline = (item: MenuItem) => item.detail ?? (item.calories !== undefined ? `${item.calories} cal` : undefined);

const press = "transition duration-100 ease-linear active:scale-[0.98] active:bg-secondary";

export const HomeSectionView = ({
    section,
    onSelectItem,
    onSeeAll,
}: {
    section: HomeSection;
    onSelectItem?: (item: MenuItem, section: HomeSection) => void;
    onSeeAll?: (section: HomeSection) => void;
}) => {
    const select = (item: MenuItem) => onSelectItem?.(item, section);

    return (
        <section className={cx("mt-9", section.layout === "list" && "-mx-4 rounded-3xl bg-secondary px-4 py-6")} aria-label={section.title}>
            <header className="flex items-end justify-between gap-4">
                <div className="flex min-w-0 flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h2 className="text-[26px] leading-none font-bold text-primary">{section.title}</h2>
                        {section.note && (
                            <span className="rounded-full bg-primary px-2.5 py-1 text-[12px] font-semibold text-secondary ring-1 ring-border-secondary">
                                {section.note}
                            </span>
                        )}
                    </div>
                    {section.subtitle && <p className="text-[15px] text-tertiary">{section.subtitle}</p>}
                </div>
                {section.seeAll && (
                    <button
                        type="button"
                        onClick={() => onSeeAll?.(section)}
                        className="flex shrink-0 items-center gap-0.5 py-1 text-[15px] font-semibold text-brand-secondary transition duration-100 ease-linear active:opacity-60"
                    >
                        See all
                        <ChevronRight className="size-4" aria-hidden="true" />
                    </button>
                )}
            </header>

            <div className="mt-4">
                {section.layout === "grid" && (
                    <div className="grid grid-cols-3 gap-4">
                        {section.items.map((item) => (
                            <MenuItemCard key={item.id} item={item} onSelect={select} />
                        ))}
                    </div>
                )}

                {section.layout === "carousel" && (
                    // Bleeds off the right edge, so the cut-off card says "there's more, swipe".
                    <div className="-mr-4 flex snap-x [scrollbar-width:none] gap-3 overflow-x-auto pr-4 pb-1 [&::-webkit-scrollbar]:hidden">
                        {section.items.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => select(item)}
                                className={cx(
                                    "flex w-[148px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl bg-primary text-left ring-1 ring-border-secondary",
                                    press,
                                )}
                            >
                                <ProductImage src={item.image} alt={item.name} className="h-[112px] w-full bg-primary p-2.5" />
                                <span className="flex flex-1 flex-col gap-0.5 px-3 pb-3">
                                    <span className="line-clamp-2 text-[15px] leading-tight font-semibold text-primary">{item.name}</span>
                                    <span className="mt-auto pt-1 text-[16px] font-semibold text-primary tabular-nums">{price(item.priceCents)}</span>
                                </span>
                            </button>
                        ))}
                    </div>
                )}

                {section.layout === "feature" && section.items.length > 0 && (
                    <div className="overflow-hidden rounded-2xl bg-primary ring-1 ring-border-secondary">
                        <button type="button" onClick={() => select(section.items[0])} className={cx("flex w-full items-center gap-5 p-4 text-left", press)}>
                            <ProductImage
                                src={section.items[0].image}
                                alt={section.items[0].name}
                                className="size-[180px] shrink-0 rounded-xl bg-secondary p-3"
                            />
                            <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                                {section.badge && (
                                    <span className="self-start rounded-full bg-brand-secondary px-2.5 py-1 text-[12px] font-semibold text-brand-secondary">
                                        {section.badge}
                                    </span>
                                )}
                                <span className="text-[26px] leading-tight font-bold text-primary">{section.items[0].name}</span>
                                {subline(section.items[0]) && <span className="text-[14px] text-tertiary">{subline(section.items[0])}</span>}
                                <span className="mt-2 flex items-center justify-between gap-3">
                                    <span className="text-[24px] font-semibold text-primary tabular-nums">{price(section.items[0].priceCents)}</span>
                                    <span className="rounded-full bg-brand-solid px-4 py-2 text-[15px] font-semibold text-white">Order</span>
                                </span>
                            </span>
                        </button>
                        <ul className="divide-y divide-border-secondary border-t border-secondary">
                            {section.items.slice(1).map((item) => (
                                <li key={item.id}>
                                    <button
                                        type="button"
                                        onClick={() => select(item)}
                                        className={cx("flex w-full items-center gap-4 px-4 py-3 text-left", press)}
                                    >
                                        <ProductImage src={item.image} alt={item.name} className="size-16 shrink-0 rounded-lg bg-secondary p-1.5" />
                                        <span className="flex min-w-0 flex-1 flex-col">
                                            <span className="truncate text-[17px] font-semibold text-primary">{item.name}</span>
                                            {subline(item) && <span className="text-[13px] text-tertiary">{subline(item)}</span>}
                                        </span>
                                        <span className="text-[17px] font-semibold text-primary tabular-nums">{price(item.priceCents)}</span>
                                        <ChevronRight className="size-5 shrink-0 text-fg-quaternary" aria-hidden="true" />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {section.layout === "wide" && (
                    <div className="grid grid-cols-2 gap-3">
                        {section.items.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => select(item)}
                                className={cx(
                                    "flex h-[124px] items-center gap-3 overflow-hidden rounded-2xl bg-primary p-3 text-left ring-1 ring-border-secondary",
                                    press,
                                )}
                            >
                                <ProductImage src={item.image} alt={item.name} className="h-full w-[92px] shrink-0 rounded-xl bg-secondary p-1.5" />
                                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                                    <span className="line-clamp-2 text-[17px] leading-tight font-semibold text-primary">{item.name}</span>
                                    {subline(item) && <span className="text-[13px] text-tertiary">{subline(item)}</span>}
                                    <span className="mt-1 text-[17px] font-semibold text-primary tabular-nums">{price(item.priceCents)}</span>
                                </span>
                            </button>
                        ))}
                    </div>
                )}

                {section.layout === "list" && (
                    <ul className="flex flex-col gap-2">
                        {section.items.map((item) => (
                            <li key={item.id}>
                                <button
                                    type="button"
                                    onClick={() => select(item)}
                                    className={cx(
                                        "flex w-full items-center gap-4 rounded-2xl bg-primary py-2.5 pr-3 pl-2.5 text-left ring-1 ring-border-secondary",
                                        press,
                                    )}
                                >
                                    <ProductImage src={item.image} alt={item.name} className="size-14 shrink-0 rounded-xl bg-secondary p-1" />
                                    <span className="flex min-w-0 flex-1 flex-col">
                                        <span className="truncate text-[17px] font-semibold text-primary">{item.name}</span>
                                        {subline(item) && <span className="text-[13px] text-tertiary">{subline(item)}</span>}
                                    </span>
                                    <span className="text-[17px] font-semibold text-primary tabular-nums">{price(item.priceCents)}</span>
                                    {/* Looks like a quick add; it opens the item, so a size or a modifier is never skipped. */}
                                    <span
                                        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-solid text-white"
                                        aria-hidden="true"
                                    >
                                        <Plus className="size-5" strokeWidth={2.5} />
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}

                {section.layout === "tiles" && (
                    <div className="grid grid-cols-4 gap-3">
                        {section.items.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => select(item)}
                                className={cx(
                                    "flex flex-col items-center gap-1 rounded-2xl bg-primary p-2.5 pb-3 text-center ring-1 ring-border-secondary",
                                    press,
                                )}
                            >
                                <ProductImage src={item.image} alt={item.name} className="aspect-square w-full rounded-xl bg-primary p-1" />
                                <span className="line-clamp-2 text-[14px] leading-tight font-semibold text-primary">{item.name}</span>
                                <span className="text-[14px] font-semibold text-secondary tabular-nums">{price(item.priceCents)}</span>
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
};
