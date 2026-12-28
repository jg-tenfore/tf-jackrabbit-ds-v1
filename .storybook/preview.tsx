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
                // Same shape as the Crane Storybook (tf-crane-ds-v1), so the two
                // read as siblings: Start Here → Prototypes → Explorations →
                // Design System → Reviews, then Archive.
                order: [
                    // Where a new reader starts: the prototype link, the product
                    // mockups, the rules, and how to leave feedback.
                    "Start Here",
                    ["Overview", "App Flow", "Product mockups", "Style guide", "How to review"],
                    // The kiosk as a guest meets it. Flows are in the order a guest
                    // reaches them, not alphabetically, so the sidebar reads as the
                    // product does. Golf Courses is the same screens per venue.
                    "Prototypes",
                    [
                        "Kiosk",
                        [
                            "Screen index",
                            "Welcome Screen",
                            "Check In",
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
                        "Golf Courses",
                        ["Montgomery County Golf", "Memorial Park"],
                    ],
                    // Ideas that are mocked up to be felt, not decided. Not wired
                    // into the prototype until one is picked.
                    "Explorations",
                    ["Check-in upsell", "*"],
                    // Tokens, then the kiosk parts the flows are built from, then the
                    // persistent chrome that frames every screen.
                    "Design System",
                    [
                        "Styles",
                        ["Colors", "Typography", "Spacing", "Radius", "Border", "Effect Styles", "Touch Targets", "Icons", "Logos"],
                        "Components",
                        ["Kiosk Frame", "Kiosk Button", "Kiosk Keyboard", "Kiosk Overlays", "Kiosk Booking", "Kiosk Store", "Marquee"],
                        // Every item photo, one story each, and every placeholder
                        // still waiting for its picture (Dec 17).
                        "Product Images",
                        ["Placeholders", "Menu", "Pro Shop", "Range", "Check-in extras", "Bookings"],
                        "App Chrome",
                    ],
                    // One dated folder per call or feedback round, newest first, each
                    // with a Summary. Kept apart from the system so every update reads
                    // on its own; once an option is picked its screens move into
                    // Prototypes and the review stays as the record.
                    "Reviews",
                    [
                        "Dec 29 – Tee time cards",
                        ["Summary", "Tee times", "Deals", "Bays and courts", "Icons"],
                        "Dec 28 – Developer brief",
                        [
                            "Summary",
                            "Build guide",
                            "Feature requests",
                            "1 Shared kit and session",
                            ["PRD", "Screens", "Elements and assets"],
                            "2 Welcome and Get Started",
                            ["PRD", "Screens", "Elements and assets"],
                            "3 Sign in and accounts",
                            ["PRD", "Screens", "Elements and assets"],
                            "4 Check-in",
                            ["PRD", "Screens", "Elements and assets"],
                            "5 Shop and order",
                            ["PRD", "Screens", "Elements and assets"],
                            "6 Checkout and payment",
                            ["PRD", "Screens", "Elements and assets"],
                            "7 Buy range balls",
                            ["PRD", "Screens", "Elements and assets"],
                            "8 Book a tee time",
                            ["PRD", "Screens", "Elements and assets"],
                            "9 Book a bay or court",
                            ["PRD", "Screens", "Elements and assets"],
                            "10 Waitlist and standby board",
                            ["PRD", "Screens", "Elements and assets"],
                            "11 Course branding",
                            ["PRD", "Screens", "Elements and assets"],
                        ],
                        "Dec 16 – Log in and pay",
                        ["Summary", "Changes", "Component audit"],
                        "Dec 16 – Waitlist course",
                        ["Summary", "Options"],
                        "Dec 10 – Weston feedback",
                        ["Summary", "Changes"],
                        "Dec 9 – Faster check-in",
                        ["Summary", "Option A – Scan your Crane code", "Option B – Tap phone or card", "Option C – Approve on your phone"],
                    ],
                    // The ported Untitled UI library. Nothing in any flow imports it,
                    // so it is archived: kept as source material, out of the way.
                    "Archive",
                    ["Untitled UI library", ["Actions", "Forms", "Feedback & Status", "Layout & Structure", "Media & Visuals", "Navigation"]],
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
