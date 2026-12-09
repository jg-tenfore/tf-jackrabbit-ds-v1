"use client";

import type { CSSProperties, ReactNode } from "react";
import { Award03, Calendar, ChevronLeft, ChevronRight, Clock, CreditCard02, FaceId, Flag01, Home02, MessageChatCircle, QrCode01, Ticket01, User01, Users01, Wallet02 } from "@untitledui/icons";
import { motion } from "motion/react";
import type { Options as QRCodeStylingOptions } from "qr-code-styling";
import { QRCode } from "@/components/shared-assets/qr-code";
import { assetUrl } from "@/utils/asset-url";
import { cx } from "@/utils/cx";
import { CRANE_KIOSK_CODE, KIOSK_PAIRING_CODE, REVIEW_MEMBER, TODAY_BOOKING, craneKioskPayload } from "./data";
import { AppGlyph, ClubCrest, DoneCheck, TapWaves } from "./hf-icons";
import { groupCode } from "./use-pairing-code";

/*
 * Option B's phone screens, authored the way TF Crane authors its iPhone screens (checked
 * with the TF Crane session, Dec 9; see tf-crane-ds-v1 src/styles/cupertino.css and
 * src/components/device/*):
 *
 * - Canvas: iPhone 17, 402×874 pt; safe area 62 top, 34 bottom; 16 pt gutters.
 * - Type: SF Pro (system font) on the iOS Dynamic Type scale, never a web display font.
 * - Status bar: 54 pt tall, time on the left of the Dynamic Island in SF Pro Display 17/22
 *   semibold, cellular / Wi-Fi / battery on the right. Dark glyphs on light screens, light on
 *   dark ones.
 * - Radii: controls 12, cards 16, sheets 38.
 *
 * These are captured at 3× (1206×2622, the iPhone 18 Pro screen in the ls.graphics mockup)
 * and rendered into real device mockups for the "On the phone" story. The lock screen and the
 * raised pass are NEW: Crane has no lock screen or wallet pass yet.
 */

export const IOS_SCREEN = { width: 402, height: 874 } as const;

/** SF Pro first (Chromium on a Mac resolves system-ui to it), Inter as the fallback. */
const SF_TEXT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, Inter, sans-serif';
const SF_DISPLAY = '-apple-system, BlinkMacSystemFont, "SF Pro Display", system-ui, Inter, sans-serif';
const SF_ROUNDED = 'ui-rounded, "SF Pro Rounded", -apple-system, BlinkMacSystemFont, system-ui, sans-serif';

/** Dynamic Type (Large, the default content size), as Crane's text-ios-* classes define it. */
const type = {
    largeTitle: { fontSize: 34, lineHeight: "41px", letterSpacing: 0.4, fontWeight: 700 },
    title2: { fontSize: 22, lineHeight: "28px", letterSpacing: -0.26, fontWeight: 700 },
    title3: { fontSize: 20, lineHeight: "25px", letterSpacing: -0.45, fontWeight: 600 },
    headline: { fontSize: 17, lineHeight: "22px", letterSpacing: -0.43, fontWeight: 600 },
    body: { fontSize: 17, lineHeight: "22px", letterSpacing: -0.43 },
    subheadline: { fontSize: 15, lineHeight: "20px", letterSpacing: -0.23 },
    footnote: { fontSize: 13, lineHeight: "18px", letterSpacing: -0.08 },
    caption1: { fontSize: 12, lineHeight: "16px" },
} satisfies Record<string, CSSProperties>;

/**
 * Liquid Glass, with Crane's values (ported in Crane from react-cupertino-ui's glass mixin):
 * 24px blur, 180% saturation, a white surface at 72%, a hairline border and edge, a soft
 * shadow and a diagonal highlight.
 */
const GLASS: CSSProperties = {
    background: "rgba(255, 255, 255, 0.72)",
    backgroundImage: "linear-gradient(135deg, rgba(255, 255, 255, 0.55) 0%, transparent 55%)",
    backdropFilter: "blur(24px) saturate(180%)",
    WebkitBackdropFilter: "blur(24px) saturate(180%)",
    boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.6), 0 0 0 0.5px rgba(0, 0, 0, 0.06), 0 8px 32px rgba(0, 0, 0, 0.12)",
};

const PASS_CLUB = "Sagamore Spring Golf Club";
/** A sample member number: no real account details in stories. */
const PASS_MEMBER_NO = "SSGC 000142";

/* ------------------------------------------------------------------ chrome */

const StatusBar = ({ tone }: { tone: "dark" | "light" }) => {
    const color = tone === "light" ? "#ffffff" : "#000000";
    return (
        <div className="relative flex h-[54px] items-center justify-between px-[38px] pt-[6px]" style={{ color }}>
            <span className="w-16 text-center tabular-nums" style={{ fontFamily: SF_DISPLAY, fontSize: 17, lineHeight: "22px", fontWeight: 600, letterSpacing: -0.4 }}>
                9:41
            </span>
            <span className="flex items-center gap-[7px]" aria-hidden="true">
                <svg width="19" height="12" viewBox="0 0 19 12" fill={color}>
                    <rect x="0" y="7.5" width="3.2" height="4.5" rx="1" />
                    <rect x="5" y="5" width="3.2" height="7" rx="1" />
                    <rect x="10" y="2.5" width="3.2" height="9.5" rx="1" />
                    <rect x="15" y="0" width="3.2" height="12" rx="1" />
                </svg>
                <svg width="17" height="12" viewBox="0 0 17 12" fill={color}>
                    <path d="M8.5 2.6c2.3 0 4.4.9 6 2.4l1.2-1.2A10.2 10.2 0 0 0 8.5.9 10.2 10.2 0 0 0 1.3 3.8L2.5 5a8.5 8.5 0 0 1 6-2.4Z" />
                    <path d="M8.5 6c1.4 0 2.6.5 3.6 1.4l1.2-1.2a6.8 6.8 0 0 0-9.6 0l1.2 1.2c1-.9 2.2-1.4 3.6-1.4Z" />
                    <path d="M8.5 9.3c.5 0 .9.2 1.2.5L8.5 11 7.3 9.8c.3-.3.7-.5 1.2-.5Z" />
                </svg>
                <svg width="27" height="13" viewBox="0 0 27 13">
                    <rect x="0.5" y="0.5" width="23" height="12" rx="3.8" fill="none" stroke={color} strokeOpacity="0.4" />
                    <rect x="2" y="2" width="20" height="9" rx="2.5" fill={color} />
                    <path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2Z" fill={color} fillOpacity="0.45" />
                </svg>
            </span>
        </div>
    );
};

/* No Dynamic Island here: every screen is shown inside the ls.graphics iPhone 18 Pro, which draws its own. */

const HomeIndicator = ({ tone }: { tone: "dark" | "light" }) => (
    <span
        aria-hidden="true"
        className={cx("absolute bottom-[8px] left-1/2 h-[5px] w-[139px] -translate-x-1/2 rounded-full", tone === "light" ? "bg-white" : "bg-black")}
    />
);

/** A 402×874 iPhone screen. */
export const IosScreen = ({ children, tone, background }: { children: ReactNode; tone: "dark" | "light"; background: string }) => (
    <div
        className="relative overflow-hidden"
        style={{ width: IOS_SCREEN.width, height: IOS_SCREEN.height, background, fontFamily: SF_TEXT, WebkitFontSmoothing: "antialiased" }}
    >
        <StatusBar tone={tone} />
        {children}
        <HomeIndicator tone={tone} />
    </div>
);

/* ----------------------------------------------------- 1 · Crane › Profile */

const AppleLogo = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 17 20" fill="currentColor" className={className} aria-hidden="true">
        <path d="M14.06 10.63c-.02-2.2 1.8-3.26 1.88-3.31-1.03-1.5-2.62-1.7-3.18-1.73-1.35-.14-2.64.8-3.33.8-.69 0-1.74-.78-2.87-.76-1.47.02-2.83.86-3.59 2.18-1.53 2.66-.39 6.6 1.1 8.75.73 1.05 1.6 2.24 2.73 2.2 1.1-.05 1.51-.71 2.84-.71 1.32 0 1.7.71 2.86.69 1.18-.02 1.93-1.07 2.65-2.13.84-1.22 1.18-2.4 1.2-2.46-.03-.01-2.3-.88-2.33-3.5ZM11.88 4.16c.6-.73 1.01-1.75.9-2.76-.87.04-1.92.58-2.54 1.31-.56.64-1.05 1.67-.92 2.66.97.08 1.96-.49 2.56-1.21Z" />
    </svg>
);

const ProfileRow = ({ icon: Icon, title, subtitle, last = false }: { icon: typeof User01; title: string; subtitle: string; last?: boolean }) => (
    <div className="flex min-h-[60px] items-center gap-3 pl-4">
        <span className="flex size-[30px] shrink-0 items-center justify-center rounded-[8px] bg-brand-solid text-white">
            <Icon className="size-[18px]" aria-hidden="true" />
        </span>
        <span className={cx("flex min-h-[60px] flex-1 items-center justify-between py-2 pr-4", !last && "border-b border-secondary")}>
            <span className="min-w-0">
                <span style={type.body} className="block text-primary">
                    {title}
                </span>
                <span style={type.subheadline} className="block text-tertiary">
                    {subtitle}
                </span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-fg-quaternary" aria-hidden="true" />
        </span>
    </div>
);

const RowCard = ({ children }: { children: ReactNode }) => <div className="mx-4 mt-3 overflow-hidden rounded-[16px] bg-primary">{children}</div>;

type Tab = "Home" | "Bookings" | "Profile";

/** Crane's floating Liquid Glass tab bar (src/components/navigation/tab-bar.tsx). */
const GlassTabBar = ({ selected: current = "Profile" }: { selected?: Tab }) => (
    <nav aria-label="App navigation" className="absolute inset-x-0 bottom-[22px] flex justify-center">
        <div style={GLASS} className="flex h-[62px] items-center gap-0.5 rounded-full p-[4px]">
            {(
                [
                    { label: "Home", icon: Home02 },
                    { label: "Bookings", icon: Calendar },
                    { label: "Profile", icon: User01 },
                ] as const
            ).map(({ label, icon: Icon }) => {
                const selected = label === current;
                return (
                <span
                    key={label}
                    className={cx(
                        "flex h-full w-[86px] flex-col items-center justify-center gap-[2px] rounded-full",
                        selected ? "bg-black/[0.07] text-fg-brand-primary" : "text-primary",
                    )}
                >
                    <Icon className="size-[24px]" aria-hidden="true" />
                    <span className="text-[10px] leading-[12px] font-semibold">{label}</span>
                </span>
                );
            })}
        </div>
    </nav>
);

/**
 * Crane's Profile today, with its "Wallet Pass · Quick check-in at kiosk" card (a copy of
 * Crane's WalletPassCard). Today its button only shows a message; in Option B it adds the
 * real, tappable pass to Wallet once.
 */
export const CraneProfileAddPass = () => (
    <IosScreen tone="dark" background="var(--color-bg-secondary)">
        <div className="px-4 pt-[14px]">
            <h1 style={type.largeTitle} className="text-primary">
                Profile
            </h1>
        </div>

        {/* Crane's WalletPassCard, unchanged apart from what its button does. */}
        <div className="mx-4 mt-3">
            <div className="relative overflow-hidden rounded-[16px] bg-brand-solid shadow-md">
                <div aria-hidden="true" className="absolute inset-0 bg-linear-to-r from-black/35 via-black/15 to-white/5" />
                <div className="relative flex min-h-[88px] items-center gap-3 px-4 py-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-[10px] bg-white/15 text-white">
                        <Wallet02 className="size-6" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                        <div style={type.headline} className="text-white">
                            Wallet Pass
                        </div>
                        <div style={type.subheadline} className="text-white/80">
                            Quick check-in at kiosk
                        </div>
                    </div>
                    <span className="flex h-9 items-center gap-1.5 rounded-[8px] bg-black px-3 text-white" style={{ ...type.body, fontWeight: 600 }}>
                        <AppleLogo className="h-[15px] w-[13px]" />
                        Add to Wallet
                    </span>
                </div>
            </div>
            <p style={type.footnote} className="mt-1.5 px-1 text-tertiary">
                Add it once. Then hold your phone near the kiosk to sign in and check in, no app to open.
            </p>
        </div>

        <RowCard>
            <ProfileRow icon={MessageChatCircle} title="Community" subtitle="Ideas & feedback" last />
        </RowCard>
        <RowCard>
            <ProfileRow icon={QrCode01} title="Sign in to Kiosk" subtitle="Show a QR at the course's kiosk" last />
        </RowCard>
        <RowCard>
            <ProfileRow icon={User01} title={`${REVIEW_MEMBER.firstName} ${REVIEW_MEMBER.lastName}`} subtitle={`Member · ${PASS_CLUB}`} />
            <ProfileRow icon={Wallet02} title="Account Balance" subtitle="$0.00" />
            <ProfileRow icon={CreditCard02} title="Payment Methods" subtitle="1 card" />
            <ProfileRow icon={Users01} title="Golf Buddies" subtitle="3 buddies" />
            <ProfileRow icon={Award03} title="Memberships" subtitle="1 active" />
            <ProfileRow icon={Ticket01} title="Punch Cards" subtitle="2 cards" last />
        </RowCard>
        <GlassTabBar />
    </IosScreen>
);

/* ------------------------------------------------ 2–3 · lock screen + pass */

const LOCK_WALLPAPER = "radial-gradient(120% 80% at 50% 0%, #2f6b4a 0%, #153524 45%, #07130d 100%)";

const LockClock = () => (
    <div className="mt-2 text-center text-white">
        <p style={{ ...type.title3, fontWeight: 600 }} className="text-white/90">
            Wednesday, December 9
        </p>
        {/* The lock-screen clock: a very large, heavy rounded numeral. */}
        <p className="tabular-nums" style={{ fontFamily: SF_ROUNDED, fontSize: 104, lineHeight: "104px", fontWeight: 700, letterSpacing: -2 }}>
            10:12
        </p>
    </div>
);

/** The club's member pass as Wallet shows it raised: a card, not an app screen. */
const MemberPass = ({ done = false }: { done?: boolean }) => (
    <div className="relative overflow-hidden rounded-[16px] bg-brand-solid text-white shadow-2xl">
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-br from-white/10 via-transparent to-black/30" />
        <div className="relative px-5 pt-4 pb-5">
            <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                    <ClubCrest className="size-8 text-white" />
                    <span style={{ ...type.footnote, fontWeight: 600, letterSpacing: 0.6 }} className="uppercase">
                        {PASS_CLUB}
                    </span>
                </span>
            </div>
            <div className="mt-6 flex items-end justify-between">
                <div>
                    <p style={type.caption1} className="text-white/70 uppercase">
                        Member
                    </p>
                    <p style={type.title2}>
                        {REVIEW_MEMBER.firstName} {REVIEW_MEMBER.lastName}
                    </p>
                </div>
                <div className="text-right">
                    <p style={type.caption1} className="text-white/70 uppercase">
                        Today
                    </p>
                    <p style={type.headline} className="tabular-nums">
                        {TODAY_BOOKING.time}
                    </p>
                </div>
            </div>
            <div className="mt-4 flex justify-between border-t border-white/20 pt-3">
                <span style={type.footnote} className="text-white/75">
                    {PASS_MEMBER_NO}
                </span>
                <span style={type.footnote} className="text-white/75">
                    {TODAY_BOOKING.course} · {TODAY_BOOKING.players} players
                </span>
            </div>
        </div>
        {done && (
            <motion.div
                className="absolute inset-0 flex flex-col items-center justify-center bg-black/50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
            >
                <DoneCheck className="size-[76px] text-white" stroke={4.5} />
                <p style={type.headline} className="mt-2">
                    Done
                </p>
            </motion.div>
        )}
    </div>
);

/** The contactless glyph Wallet shows under a raised pass. */
const HoldNearReader = () => (
    <div className="mt-8 flex flex-col items-center text-white">
        <span className="relative flex size-[96px] items-center justify-center">
            {/* A ring breathing outward from the glyph: the phone is looking for the reader. */}
            <motion.span
                aria-hidden="true"
                className="absolute inset-0 rounded-full ring-2 ring-white/50"
                animate={{ scale: [0.7, 1.15], opacity: [0.8, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
            />
            <span className="absolute inset-[10px] rounded-full bg-white/10 ring-1 ring-white/30" />
            <TapWaves className="relative size-[54px]" stroke={2.5} />
        </span>
        <p style={type.headline} className="mt-3">
            Hold Near Reader
        </p>
        <p style={type.subheadline} className="mt-1 text-white/70">
            Pro shop kiosk
        </p>
    </div>
);

/**
 * NEW (not a Crane pattern yet): near the kiosk, the phone raises the member pass on the
 * lock screen, the way a payment card comes up at a terminal. No app to open, no code to find.
 */
export const LockScreenPassRaised = () => (
    <IosScreen tone="light" background={LOCK_WALLPAPER}>
        <LockClock />
        <div className="absolute inset-x-0 top-[210px] bottom-0 bg-linear-to-b from-black/0 via-black/40 to-black/60">
            <div className="px-5 pt-[96px]">
                <MemberPass />
                <HoldNearReader />
            </div>
        </div>
    </IosScreen>
);

/** After the tap: the pass says Done and Crane confirms the check-in as a notification. */
export const LockScreenCheckedIn = () => (
    <IosScreen tone="light" background={LOCK_WALLPAPER}>
        <LockClock />
        <div className="absolute inset-x-0 top-[210px] bottom-0 bg-linear-to-b from-black/0 via-black/40 to-black/60">
            <div className="px-5 pt-[96px]">
                <MemberPass done />
                {/* Crane's notification, in the system banner shape: app icon, title, one line. */}
                <motion.div
                    style={GLASS}
                    className="mt-6 flex gap-3 rounded-[22px] p-3 text-black"
                    initial={{ opacity: 0, y: -16, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.42, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
                >
                    <span className="flex size-[38px] shrink-0 items-center justify-center rounded-[9px] bg-brand-solid text-white">
                        <AppGlyph className="size-6" />
                    </span>
                    <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between">
                            <p style={{ ...type.subheadline, fontWeight: 600 }}>You're checked in</p>
                            <p style={type.footnote} className="text-black/50">
                                now
                            </p>
                        </div>
                        <p style={type.subheadline} className="text-black/80">
                            {TODAY_BOOKING.time} on {TODAY_BOOKING.course}. Be at the first tee by 10:20. Your cart is at the bag drop.
                        </p>
                    </div>
                </motion.div>
            </div>
        </div>
    </IosScreen>
);

/* ------------------------------------------- option A · Crane Home + code */

/** Crane's inset card: white, 16 pt corners, the hairline ring and soft shadow. */
const IosCard = ({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) => (
    <div className={cx("rounded-[16px] bg-primary shadow-[0_1px_3px_rgba(16,24,40,0.08)] ring-1 ring-secondary/60", className)} style={style}>
        {children}
    </div>
);

/**
 * NEW for Option A: on a day with a tee time, Crane Home leads with the kiosk code, so it is
 * one tap from unlocking the phone (today it is Profile › Sign in to Kiosk).
 */
export const CraneHomeTeeTimeToday = () => (
    <IosScreen tone="dark" background="var(--color-bg-secondary)">
        <div className="px-4 pt-[14px]">
            <p style={type.footnote} className="font-semibold tracking-wide text-tertiary uppercase">
                {PASS_CLUB}
            </p>
            <h1 style={type.largeTitle} className="text-primary">
                Good morning, {REVIEW_MEMBER.firstName}
            </h1>
        </div>

        <div className="mx-4 mt-4 overflow-hidden rounded-[16px] bg-brand-solid text-white shadow-md">
            <div className="relative px-4 pt-4 pb-4">
                <div aria-hidden="true" className="absolute inset-0 bg-linear-to-r from-black/30 via-black/10 to-white/5" />
                <div className="relative">
                    <p style={{ ...type.subheadline, fontWeight: 600 }} className="text-white/80">
                        Tee time today · {TODAY_BOOKING.time}
                    </p>
                    <p style={type.title2} className="mt-0.5 text-white">
                        Check in at the kiosk
                    </p>
                    <span style={type.headline} className="mt-3 flex h-[50px] items-center justify-center gap-2 rounded-[12px] bg-white text-brand-secondary">
                        <QrCode01 className="size-5" aria-hidden="true" />
                        Show my kiosk code
                    </span>
                </div>
            </div>
        </div>

        <div className="mx-4 mt-3">
            <IosCard className="px-4 py-3.5">
                <p style={{ ...type.footnote, fontWeight: 600 }} className="flex items-center gap-1.5 text-brand-secondary">
                    <Flag01 className="size-4" aria-hidden="true" />
                    Today
                </p>
                <p style={type.title2} className="mt-1 text-primary">
                    {TODAY_BOOKING.time}
                </p>
                <p style={type.subheadline} className="text-tertiary">
                    {TODAY_BOOKING.course} · {TODAY_BOOKING.holes} holes · {TODAY_BOOKING.players} players
                </p>
            </IosCard>
        </div>

        <div className="mx-4 mt-3">
            <IosCard className="flex min-h-[52px] items-center justify-between px-4">
                <span style={type.body} className="text-primary">
                    Punch cards
                </span>
                <ChevronRight className="size-5 text-fg-quaternary" aria-hidden="true" />
            </IosCard>
        </div>
        <GlassTabBar selected="Home" />
    </IosScreen>
);

const KIOSK_QR: QRCodeStylingOptions = { width: 244, height: 244, dotsOptions: { color: "#101828", type: "square" } };

/**
 * Crane's Kiosk Sign-In, UNCHANGED (tf-crane-ds-v1 src/screens/profile/kiosk-sign-in-screen.tsx):
 * a navigation bar back to Profile, a 278 pt card with the 244 pt QR and its code, and the
 * expiry pill. Option A's kiosk reads this code as it is today.
 */
export const CraneKioskSignIn = () => (
    <IosScreen tone="dark" background="var(--color-bg-secondary)">
        <div className="relative flex h-[44px] items-center justify-center px-2">
            <span style={type.body} className="absolute left-2 flex items-center text-brand-secondary">
                <ChevronLeft className="size-7" aria-hidden="true" />
                Profile
            </span>
            <span style={type.headline} className="text-primary">
                Kiosk Sign-In
            </span>
        </div>
        <div className="flex flex-col items-center px-4 pt-3.5">
            <p style={type.subheadline} className="text-tertiary">
                Show this code at the kiosk to sign in.
            </p>
            <IosCard className="mt-3.5 flex w-[278px] flex-col items-center px-4 pt-4 pb-3.5">
                <QRCode value={craneKioskPayload()} options={KIOSK_QR} />
                <span className="mt-2 font-mono text-[13px] tracking-[0.22em] text-quaternary">{CRANE_KIOSK_CODE}</span>
            </IosCard>
            <span style={type.subheadline} className="mt-4 flex h-[30px] items-center gap-1.5 rounded-full bg-primary px-3 text-secondary tabular-nums">
                <Clock className="size-4" aria-hidden="true" />
                Expires in 24s
            </span>
        </div>
    </IosScreen>
);

/* ------------------------------------------ option C · approve the kiosk */

/**
 * NEW for Option C: scanning the kiosk's code (with Crane or the phone's camera) raises this
 * sheet over whatever Crane was showing. The course's logo says which kiosk it is; Face ID
 * approves. Sheet corners are Crane's 38 pt.
 */
export const CraneApproveSheet = () => (
    <IosScreen tone="dark" background="var(--color-bg-secondary)">
        {/* Crane Home behind the sheet, dimmed the way iOS dims under a sheet. */}
        <div className="px-4 pt-[14px]">
            <h1 style={type.largeTitle} className="text-primary">
                Home
            </h1>
        </div>
        <div className="mx-4 mt-4 rounded-[16px] bg-brand-solid px-4 py-4 text-white">
            <p style={{ ...type.subheadline, fontWeight: 600 }} className="text-white/80">
                Tee time today · {TODAY_BOOKING.time}
            </p>
            <p style={type.title2}>Check in at the kiosk</p>
        </div>
        <div aria-hidden="true" className="absolute inset-0 bg-black/40" />

        <div className="absolute inset-x-0 bottom-0 rounded-t-[38px] bg-primary px-5 pt-[6px] pb-[42px] text-center shadow-[0_-8px_32px_rgba(0,0,0,0.18)]">
            <span aria-hidden="true" className="mx-auto block h-[5px] w-[36px] rounded-full bg-[#c7c7cc]" />
            {/* The course's own logo (the same file Crane uses for Sagamore); it carries its own rounded frame. */}
            <img
                src={assetUrl("reviews/faster-check-in/sagamore-logo.webp")}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="mx-auto mt-6 block h-[72px] w-auto object-contain"
            />
            <p style={type.title2} className="mt-4 text-primary">
                Sign in to the Sagamore Spring kiosk?
            </p>
            <p style={type.subheadline} className="mt-1.5 text-tertiary">
                Pro shop kiosk · just now
            </p>
            <p style={type.subheadline} className="mt-1 font-mono tracking-[0.15em] text-secondary">
                Code {groupCode(KIOSK_PAIRING_CODE)}
            </p>
            <span style={type.headline} className="mt-6 flex h-[50px] items-center justify-center gap-2 rounded-[12px] bg-brand-solid text-white">
                <FaceId className="size-5" aria-hidden="true" />
                Approve with Face ID
            </span>
            <span style={type.headline} className="mt-2 flex h-[50px] items-center justify-center rounded-[12px] text-error-primary">
                Not me
            </span>
            <p style={type.footnote} className="mt-1 text-quaternary">
                Only approve if you're standing at this kiosk.
            </p>
        </div>
    </IosScreen>
);
