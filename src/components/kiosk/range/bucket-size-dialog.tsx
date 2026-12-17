"use client";

import { useState } from "react";
import { DialogSplitFooter, KioskDialog } from "@/components/kiosk/modals/kiosk-dialog";
import { ProductImage } from "@/components/kiosk/product-image/product-image";
import { RANGE_BUCKETS, type RangeBucket, ballCountLabel } from "@/data/range-catalog";
import { cx } from "@/utils/cx";

/**
 * "Which bucket size?" — View details on a bucket line in the order review.
 *
 * A bucket has nothing to customise except its size, so its details are the
 * three sizes with the one in the bag already picked. Choose another and
 * Update swaps the line, keeping how many buckets it was. It mirrors the rate
 * picker: tap a row, then confirm, so a stray tap changes nothing.
 */
export const BucketSizeDialog = ({
    currentId,
    quantity = 1,
    onClose,
    onChange,
}: {
    currentId?: string;
    quantity?: number;
    onClose: () => void;
    onChange: (bucket: RangeBucket) => void;
}) => {
    const [selectedId, setSelectedId] = useState(currentId ?? RANGE_BUCKETS[1].id);
    const selected = RANGE_BUCKETS.find((b) => b.id === selectedId);

    return (
        <KioskDialog
            isOpen
            onOpenChange={(open) => !open && onClose()}
            title="Which bucket size?"
            subtitle={quantity > 1 ? `For all ${quantity} buckets on this line` : "Each bucket gets its own ball code"}
            onClose={onClose}
            footerLayout="split"
            footer={
                <DialogSplitFooter
                    confirmLabel="Update"
                    onCancel={onClose}
                    onConfirm={() => {
                        if (selected && selected.id !== currentId) onChange(selected);
                        onClose();
                    }}
                />
            }
        >
            <div className="flex flex-col gap-4">
                {RANGE_BUCKETS.map((bucket) => {
                    const isSelected = bucket.id === selectedId;
                    const dollars = Math.floor(bucket.priceCents / 100);
                    const cents = String(bucket.priceCents % 100).padStart(2, "0");
                    return (
                        <button
                            key={bucket.id}
                            type="button"
                            onClick={() => setSelectedId(bucket.id)}
                            aria-pressed={isSelected}
                            className={cx(
                                "flex items-center gap-4 rounded-xl bg-primary p-4 text-left ring-1 transition duration-100 ease-linear",
                                isSelected ? "ring-2 ring-brand" : "ring-border-secondary active:bg-secondary",
                            )}
                        >
                            <ProductImage src={bucket.image} alt="" className="size-16 shrink-0" imgClassName="object-contain" />
                            <span className="min-w-0 flex-1">
                                <span className="block text-2xl font-bold text-primary">{bucket.size}</span>
                                <span className="block text-base text-tertiary">{ballCountLabel(bucket)}</span>
                            </span>
                            <span className="shrink-0 text-2xl font-bold text-primary tabular-nums">
                                ${dollars}
                                <sup className="text-base font-semibold">{cents}</sup>
                            </span>
                        </button>
                    );
                })}
            </div>
        </KioskDialog>
    );
};
