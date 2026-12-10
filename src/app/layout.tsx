import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/styles/globals.css";

export const metadata: Metadata = {
    // This app *is* the prototype — Storybook is the sibling deploy at the root
    // and carries the design-system name. Naming both the same thing makes two
    // open tabs indistinguishable.
    title: "JackRabbit Kiosk Prototype",
    description: "Clickable prototype for the TenFore Golf self-service kiosk.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="en">
            <head>
                {/* Inter, the kiosk's typeface (theme.css). Loaded so every viewer gets it, not just machines that have it installed. */}
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
                <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
            </head>
            <body className="font-body text-primary antialiased">{children}</body>
        </html>
    );
}
