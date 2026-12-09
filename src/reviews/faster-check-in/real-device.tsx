"use client";

import type { ReactNode } from "react";
import { assetUrl } from "@/utils/asset-url";
import { IOS_SCREEN } from "./ios-screens";

/*
 * A real iPhone 18 Pro (ls.graphics "iPhone 18 Pro Isolated, Scene 13") with a LIVE 402×874
 * screen behind its glass, so the screens keep their animations inside a photographic device.
 *
 * How the frame was made (Dec 9): the mockup was rendered as a transparent, trimmed PNG with a
 * solid magenta screen, then the magenta was cut out (anti-aliased edges kept) to leave a hole
 * the exact shape of the glass. The live screen sits BEHIND the frame, so the bezel, its
 * rounded corners and the device's own Dynamic Island cover its edge, and a mask cut from the same
 * render trims it to the glass: flush by construction, no radius
 * to match by hand.
 *
 *   frame  1169 × 2387 px
 *   glass  x 55, y 46, 1060 × 2292 px (the hole; the screen is scaled to cover it, centred)
 */
const FRAME = { width: 1169, height: 2387 };
const GLASS = { x: 55, y: 46, width: 1060, height: 2292 };
/** The glass as an alpha mask (1060 × 2292, anti-aliased), cut from the same magenta render. */
const MASK = assetUrl("reviews/faster-check-in/iphone-18-pro-glass-mask.png");

export const RealDevice = ({ children, width = 320, still, caption }: { children: ReactNode; width?: number; still?: string; caption?: ReactNode }) => {
    const k = width / FRAME.width;
    const cover = Math.max(GLASS.width / IOS_SCREEN.width, GLASS.height / IOS_SCREEN.height);
    const drawnWidth = IOS_SCREEN.width * cover;
    const drawnHeight = IOS_SCREEN.height * cover;

    return (
        <figure className="flex flex-col items-center gap-4" style={{ width: Math.max(width, 300) }}>
            <div className="relative drop-shadow-[0_24px_40px_rgba(16,24,40,0.22)]" style={{ width, height: FRAME.height * k }}>
                {/* The live screen, behind the glass, masked to the glass's exact shape (same render). */}
                <div
                    className="absolute overflow-hidden"
                    style={{
                        left: GLASS.x * k,
                        top: GLASS.y * k,
                        width: GLASS.width * k,
                        height: GLASS.height * k,
                        maskImage: `url(${MASK})`,
                        WebkitMaskImage: `url(${MASK})`,
                        maskSize: "100% 100%",
                        WebkitMaskSize: "100% 100%",
                    }}
                >
                    <div
                        style={{
                            width: IOS_SCREEN.width,
                            height: IOS_SCREEN.height,
                            transformOrigin: "top left",
                            transform: `translate(${((GLASS.width - drawnWidth) / 2) * k}px, ${((GLASS.height - drawnHeight) / 2) * k}px) scale(${cover * k})`,
                        }}
                    >
                        {children}
                    </div>
                </div>
                {/* The device on top. Assets under public/ resolve through assetUrl so the Pages build finds them too. */}
                <img
                    src={assetUrl("reviews/faster-check-in/iphone-18-pro-frame.png")}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="pointer-events-none absolute inset-0 size-full select-none"
                />
            </div>
            {(caption || still) && (
                <figcaption className="max-w-[340px] text-center text-sm text-tertiary">
                    {caption}
                    {still && (
                        <>
                            {" "}
                            <a className="font-semibold text-brand-secondary underline-offset-2 hover:underline" href={assetUrl(still)} target="_blank" rel="noreferrer">
                                Still image
                            </a>
                        </>
                    )}
                </figcaption>
            )}
        </figure>
    );
};
