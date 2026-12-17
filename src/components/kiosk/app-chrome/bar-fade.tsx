/**
 * The bottom bar's top edge (Dec 16): no line and no shadow, as in the earlier
 * designs. Content that scrolls under the bar fades to white just above it, so
 * the edge shows only when something is behind it; over white it is invisible.
 *
 * Drawn by whatever sits topmost in a screen's footer: the bar itself, or a
 * step footer, which hides the bar's own fade (`data-bar-fade`) and draws one
 * above its action row instead.
 */
export const BarFade = () => (
    <div
        aria-hidden="true"
        data-bar-fade=""
        className="pointer-events-none absolute inset-x-0 bottom-full h-12 bg-linear-to-t from-bg-primary to-transparent"
    />
);
