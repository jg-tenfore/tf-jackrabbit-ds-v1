import type { Preview } from "@storybook/nextjs-vite";
import { RouterProvider } from "react-aria-components";
import { KIOSK_HEIGHT, KIOSK_WIDTH } from "../src/kiosk/constants";
// The full Untitled UI + Tailwind v4 pipeline. theme.css carries the TenFore
// green brand ramp, ported unchanged from the Buck design system.
import "../src/styles/globals.css";

const preview: Preview = {
    parameters: {
        layout: "centered",
        options: {
            storySort: {
                method: "alphabetical",
                order: [
                    "Introduction",
                    // Tokens first — everything below is expressed in them.
                    "Foundations",
                    ["Colors", "Typography", "Spacing", "Radius", "Border", "Effect Styles", "Touch Targets", "Icons", "Logos"],
                    // Every reusable part: the ported Untitled UI library plus
                    // the kiosk-native primitives, which sit first because they
                    // are what the flows below are actually assembled from.
                    "Components",
                    ["Kiosk Frame", "Kiosk Keyboard", "Kiosk Overlays", "Kiosk Booking", "Kiosk Store", "Marquee"],
                    // Persistent chrome that frames every screen.
                    "App Chrome",
                    // Every flow under one parent, last: this is the assembled
                    // end of the library, and a reader who has come down through
                    // tokens, parts and chrome arrives at the screens those make.
                    // Sub-groups are in the order a guest meets them, not
                    // alphabetically, so the sidebar reads as the product does.
                    "User Flows",
                    [
                        "Welcome Screen",
                        "Interstitials",
                        "Auth w New User",
                        "Auth w Existing User",
                        "Order Sandwich",
                        "Order Sandwich Guest",
                        "Buy Range Balls",
                        "Book Tee Time",
                        "Book Activity",
                        "Waitlist Reg",
                        "Standby",
                    ],
                    // The kiosk branded per venue: the same User Flows screens
                    // rendered with a course's logo and photography. After the
                    // flows, because it is those flows under review again.
                    "Golf Courses",
                    ["Montgomery County Golf", "Memorial Park"],
                    // Explorations for review, newest first: a dated folder per call, with a
                    // Summary page and one folder per option. Not wired into the flows.
                    "Reviews",
                    [
                        "Dec 9 – Faster check-in",
                        ["Summary", "Option A – Scan your Crane code", "Option B – Tap phone or card", "Option C – Approve on your phone"],
                    ],
                    // The ported Untitled UI library. Nothing in any flow imports
                    // it — a dependency trace from every flow story reaches zero
                    // of its 221 files — so it sits last and says so in its name.
                    // Kept as source material to pull from, not as part of the
                    // kiosk system.
                    "Library (unused)",
                    ["Actions", "Forms", "Feedback & Status", "Layout & Structure", "Media & Visuals", "Navigation"],
                ],
            },
        },
        controls: {
            matchers: { color: /(background|color)$/i, date: /Date$/i },
        },
        a11y: { test: "todo" },
        // Every reference export is 750x1298, so that is the default viewport.
        viewport: {
            options: {
                kiosk: { name: "Kiosk design canvas (750x1298)", styles: { width: `${KIOSK_WIDTH}px`, height: `${KIOSK_HEIGHT}px` } },
                kioskFhd: { name: "Kiosk FHD (1080x1920)", styles: { width: "1080px", height: "1920px" } },
                kioskTall: { name: "Kiosk tall (1080x2560)", styles: { width: "1080px", height: "2560px" } },
            },
        },
        backgrounds: {
            options: {
                paper: { name: "Paper", value: "#ffffff" },
                canvas: { name: "Canvas", value: "#fafafa" },
                ink: { name: "Ink", value: "#161616" },
            },
        },
    },
    // The kiosk canvas fits the window by default, so a whole screen shows on a
    // laptop without scrolling to its buttons. The fixed 750x1298 viewport used
    // to be the default; it made the preview pane taller than most windows.
    // It is still in the viewport menu, and "Actual size" gives 1:1 for pixel
    // review against the exports.
    globalTypes: {
        kioskSize: {
            description: "Kiosk canvas size",
            toolbar: {
                title: "Kiosk size",
                icon: "zoom",
                items: [
                    { value: "fit", title: "Fit to window" },
                    { value: "actual", title: "Actual size (1:1)" },
                ],
                dynamicTitle: true,
            },
        },
    },
    initialGlobals: {
        backgrounds: { value: "canvas" },
        kioskSize: "fit",
    },
    decorators: [
        // Kiosk screens have no browser to navigate, so swallow react-aria link
        // navigation rather than letting the preview iframe route away.
        (Story) => (
            <RouterProvider navigate={() => {}}>
                <div className="font-body text-primary antialiased">
                    <Story />
                </div>
            </RouterProvider>
        ),
    ],
};

export default preview;
