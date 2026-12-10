"use client";

import { ArrowRight } from "@untitledui/icons";
import { useCourseBrand } from "@/providers/course-brand";
import { assetUrl } from "@/utils/asset-url";
import { cx, sortCx } from "@/utils/cx";

export interface ChoiceOption {
    id: string;
    /** The quiet line above the label — what kind of thing this is. */
    eyebrow: string;
    /** The label, phrased as the thing the user is about to do. */
    title: string;
    /**
     * Path under `screen-assets/get-started/`. A branded kiosk swaps in the
     * course's own photo for this option id, when it has one.
     */
    image: string;
}

/**
 * The photo-led choice card, shared by the attract screen and the Get Started
 * hub. One component at two sizes rather than two components: they are the same
 * card showing the same four options, and the last three things in this project
 * that were "nearly the same" drifted apart within a week.
 *
 * `lg` is the hub's 302x248; `sm` is the attract row's 252x213, which sits on a
 * photograph and so takes a white ground instead of the hub's grey.
 */
const styles = sortCx({
    lg: {
        card: "h-[248px] bg-secondary px-6 pt-5 pb-6",
        image: "h-[140px]",
        eyebrow: "text-[16px]",
        title: "text-[19px]",
        titleRow: "-mt-0.5 gap-3",
        // Negative margin: the 28px arrow mustn't make the 19px title's row taller.
        arrow: "size-7 -my-1.5",
    },
    sm: {
        card: "h-[213px] w-[252px] bg-primary px-[10px] pt-[13px] pb-[10px]",
        image: "h-[130px]",
        eyebrow: "text-[15px]",
        title: "text-[17px]",
        titleRow: "-mt-0.5 gap-2",
        arrow: "size-6 -my-1",
    },
});

/**
 * Fixed height with the text block bottom-anchored under the photo, so a
 * one-line and a two-line title still sit their labels on the same baseline
 * across a row. Titles are sized to keep the longest label on one line beside
 * its arrow — a wrap grows the block upward into the photo.
 *
 * Both lines set `leading-none` and overlap their line boxes by 2px (the type's own
 * ascender and descender space still keeps the glyphs apart), so eyebrow and title read as
 * a single unit rather than two stacked labels. The arrow is taller than the
 * title, so it takes a negative vertical margin: otherwise it sets the row's
 * height and centring pushes the title a few pixels away from the eyebrow.
 *
 * Separating that unit from the photograph is a *second* adjustment, and it
 * comes from the photo being shorter than the space it sits in — not from
 * padding under it. Because the text block is bottom-anchored, only shrinking
 * the image opens real air between the two; tightening the type alone just
 * shuffles the lines within the same gap.
 */
export const ChoiceCard = ({
    option,
    size = "lg",
    onPress,
    className,
}: {
    option: ChoiceOption;
    size?: "lg" | "sm";
    onPress?: () => void;
    className?: string;
}) => {
    const style = styles[size];
    const courseImage = useCourseBrand()?.optionImages[option.id];

    return (
        <button
            type="button"
            onClick={onPress}
            className={cx(
                "flex shrink-0 flex-col rounded-2xl text-left ring-1 ring-border-secondary transition duration-75 ease-linear ring-inset active:scale-[0.98] active:bg-tertiary",
                style.card,
                className,
            )}
        >
            <img
                src={assetUrl(courseImage ?? `screen-assets/get-started/${option.image}`)}
                alt=""
                aria-hidden="true"
                className={cx("w-full shrink-0 rounded-xl object-cover", style.image)}
            />

            <div className="mt-auto w-full">
                <p className={cx("leading-none text-tertiary", style.eyebrow)}>{option.eyebrow}</p>
                <div className={cx("flex items-center justify-between", style.titleRow)}>
                    <span className={cx("leading-none font-bold text-primary", style.title)}>{option.title}</span>
                    <ArrowRight className={cx("shrink-0 text-fg-primary", style.arrow)} aria-hidden="true" />
                </div>
            </div>
        </button>
    );
};
