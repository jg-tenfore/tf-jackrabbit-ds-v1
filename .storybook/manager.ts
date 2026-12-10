import { addons } from "storybook/manager-api";
import { create } from "storybook/theming/create";

/**
 * Manager chrome: the TenFore Golf wordmark over "Kiosk Design System", the kiosk's
 * green as the accent, and the same soft-neutral sidebar as the Crane
 * Storybook (tf-crane-ds-v1), so the two read as siblings. The image path is relative,
 * so it works at / locally and at /tf-jackrabbit-ds-v1/ on GitHub Pages.
 */
const jackrabbit = create({
    base: "light",
    brandTitle: `<span style="display:flex;flex-direction:column;gap:6px;font-family:'Inter',system-ui,sans-serif">
        <img src="brand/tenfore-golf-wordmark.svg" width="148" height="40" alt="TenFore Golf" style="display:block" />
        <span style="font-size:11px;font-weight:600;letter-spacing:1.2px;text-transform:uppercase;color:#6b7a70">JackRabbit · Kiosk Design System</span>
    </span>`,
    brandUrl: "./",
    brandTarget: "_self",

    colorPrimary: "#339C5D",
    colorSecondary: "#2C7C4D",

    appBg: "#f7f8f6",
    appContentBg: "#ffffff",
    appPreviewBg: "#ffffff",
    appBorderColor: "#e3e7e2",
    appBorderRadius: 10,

    textColor: "#14211a",
    textMutedColor: "#6b7a70",

    barBg: "#ffffff",
    barTextColor: "#6b7a70",
    barSelectedColor: "#2C7C4D",
    barHoverColor: "#2C7C4D",

    inputBg: "#ffffff",
    inputBorder: "#e3e7e2",
    inputTextColor: "#14211a",
    inputBorderRadius: 8,

    fontBase: "'Inter', system-ui, -apple-system, sans-serif",
});

addons.setConfig({
    theme: jackrabbit,
    sidebar: { showRoots: true },
});
