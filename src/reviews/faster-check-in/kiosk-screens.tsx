"use client";

import type { ReactNode } from "react";
import { Car01, CheckCircle, ChevronDown, Clock, CreditCard01, Flag01, Phone01, ReceiptCheck, RefreshCw01, Users01 } from "@untitledui/icons";
import { motion } from "motion/react";
import type { Options as QRCodeStylingOptions } from "qr-code-styling";
import { BrandMark } from "@/components/kiosk/brand-mark";
import { KioskButton } from "@/components/kiosk/kiosk-button";
import { FollowInstructionsScreen } from "@/components/kiosk/order/follow-instructions-screen";
import { QRCode } from "@/components/shared-assets/qr-code";
import { assetUrl } from "@/utils/asset-url";
import { cx } from "@/utils/cx";
import { METHOD_LABEL, type SignInMethod, type TodayBooking, formatMoney, kioskPairingPayload } from "./data";
import { TapWaves } from "./hf-icons";
import { PAIRING_PERIOD_SECONDS, groupCode, useRotatingPairingCode } from "./use-pairing-code";

/*
 * Review screens for "Dec 9 – Faster check-in". Exploration only: these are not wired into
 * the User Flows or the prototype until an option is chosen.
 */

/* ------------------------------------------------------------ welcome bar */

/**
 * The welcome screen's bottom bar, re-labelled per option. Same geometry as `WelcomeNav`
 * (400 tall, the green drawer pointing down at the reader, two neutral choices beside it),
 * so the only thing that differs between today and an option is what the drawer promises.
 *
 * Today the drawer says "Tap your wallet below" over a QR scanner — "tap" promises NFC the
 * hardware does not have. Option A says what really happens (scan a code); option B is
 * the version where "tap" becomes true.
 */
export const ReviewWelcomeNav = ({ variant, onPress }: { variant: "scan" | "tap"; onPress?: () => void }) => (
    <nav aria-label="Welcome" className="relative z-50 h-[400px] w-full max-w-full bg-primary px-16 pt-[62px]">
        <div className="flex h-full gap-[17px]">
            <button
                type="button"
                onClick={onPress}
                className="flex h-full w-[254px] shrink-0 flex-col items-center gap-2 rounded-t-2xl bg-brand-solid px-6 pt-8 text-center text-white transition duration-100 ease-linear active:bg-brand-solid_hover"
            >
                <span className="text-[34px] leading-none font-bold">Sign in</span>
                <span className="text-[18px] text-white/95">{variant === "scan" ? "Scan your Crane code" : "Tap your phone or card"}</span>
                {variant === "scan" ? (
                    // The kiosk's own welcome illustration (hand + phone with the JackRabbit mark), unchanged.
                    <img
                        src={assetUrl("screen-assets/global-nav/wallet-large.svg")}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className="mt-2 h-[163px] w-[130px] object-contain"
                    />
                ) : (
                    <span className="mt-3 flex size-[150px] items-center justify-center rounded-3xl bg-white/15">
                        <TapGlyph />
                    </span>
                )}
                {/* Points down at the physical reader, not a disclosure caret. */}
                <ChevronDown className={cx(variant === "scan" ? "mt-2" : "mt-3", "size-9")} aria-hidden="true" />
            </button>

            <div className="flex min-w-0 flex-1 flex-col gap-[11px]">
                <Choice title="Start Order" subtitle="Continue without signing in" height={132} />
                <Choice title="Join Waitlist" subtitle="We'll text you if a tee time opens" height={129} />
                <p className="mt-3 px-1 text-[15px] leading-snug text-tertiary">
                    {variant === "scan"
                        ? "No Crane app? Start Order works as a guest, or sign in with your email from any screen."
                        : "Member cards, bag tags and phones with your pass in Wallet all work on the reader."}
                </p>
            </div>
        </div>
    </nav>
);

const Choice = ({ title, subtitle, height }: { title: string; subtitle: string; height: number }) => (
    <button
        type="button"
        style={{ height }}
        className="flex w-full flex-col items-center justify-center gap-1 rounded-2xl bg-primary ring-1 ring-border-secondary transition duration-100 ease-linear active:bg-secondary"
    >
        <span className="text-[34px] leading-none font-bold text-primary">{title}</span>
        <span className="text-[18px] text-tertiary">{subtitle}</span>
    </button>
);

/** Contactless waves inside a softly pulsing ring — the "tap here" mark. */
const TapGlyph = () => (
    <span className="relative flex size-24 items-center justify-center">
        <motion.span
            aria-hidden="true"
            className="absolute inset-0 rounded-full ring-4 ring-white/60"
            animate={{ scale: [0.8, 1.15], opacity: [0.9, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
        />
        <TapWaves className="relative size-16 text-white" stroke={3} />
    </span>
);

/* ------------------------------------------------------------- shared bits */

const Screen = ({ children, className }: { children: ReactNode; className?: string }) => (
    <div className={cx("flex h-full w-full flex-col items-center px-14 pt-14 text-center", className)}>{children}</div>
);

/** Pairs with Footer's `mt-auto`: the free height splits evenly, so the content sits centered. */
const Grow = () => <span aria-hidden="true" className="mt-auto" />;

const Footer = ({ children }: { children: ReactNode }) => <div className="mt-auto flex w-full flex-col gap-4 pb-14">{children}</div>;

const IconBadge = ({ icon: Icon, tone = "brand", pulse = false }: { icon: typeof CheckCircle; tone?: "brand" | "success" | "warning"; pulse?: boolean }) => (
    <span className="relative flex size-32 items-center justify-center">
        {pulse && (
            <motion.span
                aria-hidden="true"
                className={cx("absolute inset-0 rounded-full", tone === "warning" ? "bg-warning-secondary" : "bg-brand-secondary")}
                animate={{ scale: [1, 1.35], opacity: [0.7, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
            />
        )}
        <span
            className={cx(
                "relative flex size-32 items-center justify-center rounded-full",
                tone === "success" && "bg-success-secondary text-fg-success-primary",
                tone === "warning" && "bg-warning-secondary text-fg-warning-primary",
                tone === "brand" && "bg-brand-secondary text-fg-brand-primary",
            )}
        >
            <Icon className="size-16" aria-hidden="true" />
        </span>
    </span>
);

/** Today's tee time, as the member needs to confirm it before checking in. */
export const TeeTimeCard = ({ booking }: { booking: TodayBooking }) => (
    <div className="w-full rounded-3xl bg-secondary px-9 py-8 text-left ring-1 ring-border-secondary ring-inset">
        <p className="flex items-center gap-2 text-[18px] font-semibold text-brand-secondary">
            <Flag01 className="size-5" aria-hidden="true" />
            Your tee time today
        </p>
        <p className="mt-3 text-[68px] leading-none font-bold text-primary tabular-nums">{booking.time}</p>
        <p className="mt-2 text-[22px] text-secondary">
            {booking.course} · {booking.holes} holes
        </p>
        <div className="mt-5 flex gap-6 text-[19px] text-tertiary">
            <span className="flex items-center gap-2">
                <Users01 className="size-5 text-fg-quaternary" aria-hidden="true" />
                {booking.players} players
            </span>
            <span className="flex items-center gap-2">
                <Car01 className="size-5 text-fg-quaternary" aria-hidden="true" />
                {booking.transport}
            </span>
        </div>
        {booking.due && (
            <div className="mt-6 flex items-baseline justify-between border-t border-secondary pt-5">
                <span className="text-[20px] text-secondary">Due at check-in · {booking.due.label}</span>
                <span className="text-[28px] font-bold text-primary tabular-nums">{formatMoney(booking.due.amount)}</span>
            </div>
        )}
    </div>
);

/* ------------------------------------------------- after any sign-in method */

/**
 * Where every option lands: greeted by name, with today's tee time and a single Check in.
 * Today a scan lands on the shop; for someone at the kiosk to check in, the tee time is
 * the question, so it comes first and the shop is one button down.
 */
export const WelcomeBackScreen = ({
    firstName,
    lastName,
    method,
    booking,
}: {
    firstName: string;
    lastName: string;
    method: SignInMethod;
    booking?: TodayBooking;
}) => (
    <Screen>
        <BrandMark />
        <Grow />
        <span className="flex size-32 items-center justify-center rounded-full bg-brand-solid text-[46px] font-bold text-white">
            {firstName[0]}
            {lastName[0]}
        </span>
        <h1 className="mt-8 text-[56px] leading-tight font-bold text-primary">Welcome back, {firstName}</h1>
        <p className="mt-2 flex items-center gap-2 text-[22px] text-tertiary">
            <CheckCircle className="size-6 text-fg-success-secondary" aria-hidden="true" />
            {METHOD_LABEL[method]}
        </p>

        <div className="mt-10 w-full">
            {booking ? (
                <TeeTimeCard booking={booking} />
            ) : (
                <div className="w-full rounded-3xl bg-secondary px-8 py-10 ring-1 ring-border-secondary ring-inset">
                    <p className="text-[34px] font-bold text-primary">No tee time today</p>
                    <p className="mt-2 text-[22px] text-tertiary">Book one now, or head to the shop.</p>
                </div>
            )}
        </div>

        <div className="mt-6 w-full">
            <KioskButton tone="primary" size="xl" isFullWidth>
                {!booking ? "Book a tee time" : booking.due ? `Check in & pay ${formatMoney(booking.due.amount)}` : `Check in for ${booking.time}`}
            </KioskButton>
        </div>

        <Footer>
            <div className="grid grid-cols-2 gap-3">
                <KioskButton tone="quiet" size="lg" isFullWidth>
                    {booking ? "Go to the shop" : "Shop food & gear"}
                </KioskButton>
                <KioskButton tone="quiet" size="lg" isFullWidth>
                    Not you? Sign out
                </KioskButton>
            </div>
        </Footer>
    </Screen>
);

/** The confirmation the current flow never shows: you're checked in, and what happens next. */
export const CheckedInScreen = ({
    firstName,
    lastName,
    booking,
    auto = false,
}: {
    firstName: string;
    lastName: string;
    booking: TodayBooking;
    auto?: boolean;
}) => (
    <Screen>
        <BrandMark />
        <Grow />
        <IconBadge icon={CheckCircle} tone="success" />
        <h1 className="mt-8 text-[56px] leading-tight font-bold text-primary">You're checked in</h1>
        <p className="mt-3 text-[24px] text-secondary">
            {booking.time} · {booking.course} · {booking.players} players
        </p>
        {auto && (
            <p className="mt-1 text-[19px] text-tertiary">
                {booking.due ? "One tap to sign in, one to pay. Nothing else to press." : "Checked in with one tap. Nothing else to press."}
            </p>
        )}

        <ul className="mt-10 w-full divide-y divide-border-secondary rounded-2xl text-left ring-1 ring-border-secondary ring-inset">
            <InfoRow icon={Clock}>Be at the first tee by 10:20 AM</InfoRow>
            <InfoRow icon={Users01}>
                The starter will call “{firstName} {lastName[0]}.” for your group of {booking.players}
            </InfoRow>
            <InfoRow icon={Car01}>Your cart is waiting at the bag drop</InfoRow>
            {booking.due && (
                <InfoRow icon={ReceiptCheck}>
                    Paid {formatMoney(booking.due.amount)} for the {booking.due.label.toLowerCase()}. Receipt sent to your email.
                </InfoRow>
            )}
        </ul>

        <Footer>
            <div className="grid grid-cols-2 gap-3">
                <KioskButton tone="quiet" size="lg" isFullWidth>
                    Grab balls or a drink
                </KioskButton>
                <KioskButton tone="primary" size="lg" isFullWidth>
                    Done
                </KioskButton>
            </div>
            <p className="text-[17px] text-tertiary">This screen goes back to the start in 10 seconds.</p>
        </Footer>
    </Screen>
);

const InfoRow = ({ icon: Icon, children }: { icon: typeof Clock; children: ReactNode }) => (
    <li className="flex min-h-[88px] items-center gap-4 px-7 py-4 text-[22px] text-secondary">
        <Icon className="size-6 shrink-0 text-fg-quaternary" aria-hidden="true" />
        {children}
    </li>
);

/**
 * Check-in takes payment (decided Dec 9). The kiosk hands off to the card terminal with the
 * order flow's own screen, so paying at check-in looks exactly like paying for food.
 */
export const PayAtCheckInScreen = ({ booking }: { booking: TodayBooking }) => {
    const amount = formatMoney(booking.due?.amount ?? 0);
    return (
        <div className="flex h-full w-full flex-col">
            <FollowInstructionsScreen className="h-auto flex-1" heading={`Pay ${amount} on the terminal to finish checking in`} />
            {/* Stands in for the order flow's totals rail: what's being paid, and a way out. */}
            <div className="flex w-full flex-col gap-4 px-14 pb-14">
                <div className="w-full rounded-3xl bg-secondary px-9 py-7 ring-1 ring-border-secondary ring-inset">
                    <p className="flex items-center gap-2 text-[18px] font-semibold text-brand-secondary">
                        <Flag01 className="size-5" aria-hidden="true" />
                        {booking.time} · {booking.course}
                    </p>
                    <div className="mt-4 flex items-baseline justify-between text-[22px] text-secondary">
                        <span>{booking.due?.label}</span>
                        <span className="tabular-nums">{amount}</span>
                    </div>
                    <div className="mt-4 flex items-baseline justify-between border-t border-secondary pt-4">
                        <span className="text-[24px] font-semibold text-primary">Total</span>
                        <span className="text-[40px] font-bold text-primary tabular-nums">{amount}</span>
                    </div>
                </div>
                <KioskButton tone="quiet" size="lg" isFullWidth>
                    Cancel
                </KioskButton>
            </div>
        </div>
    );
};

/* ------------------------------------------------------------------ option A */

/** A code that has already rotated. The kiosk keeps listening, so the fix is just a fresh scan. */
export const CodeExpiredScreen = () => (
    <Screen>
        <BrandMark />
        <Grow />
        <IconBadge icon={RefreshCw01} tone="warning" />
        <h1 className="mt-8 text-[52px] leading-tight font-bold text-primary">That code has expired</h1>
        <p className="mt-3 max-w-[560px] text-[23px] text-tertiary">
            Crane makes a new code every 30 seconds. Open Sign in to Kiosk and hold up the new one. We're still scanning.
        </p>
        <p className="mt-8 flex items-center gap-3 rounded-full bg-secondary px-5 py-3 text-[19px] font-semibold text-secondary">
            <motion.span
                className="size-3 rounded-full bg-fg-success-secondary"
                animate={{ opacity: [1, 0.25, 1] }}
                transition={{ duration: 1.2, repeat: Infinity }}
            />
            Ready to scan
        </p>
        <Footer>
            <KioskButton tone="quiet" size="lg" isFullWidth>
                Sign in with my email instead
            </KioskButton>
            <KioskButton tone="quiet" size="lg" isFullWidth>
                Start over
            </KioskButton>
        </Footer>
    </Screen>
);

/* ------------------------------------------------------------------ option B */

/** The half-second between tap and answer, made visible so nobody pulls the phone away. */
export const ReadingScreen = () => (
    <Screen className="justify-center pt-0">
        <span className="relative flex size-80 items-center justify-center">
            {[0, 0.5, 1].map((delay) => (
                <motion.span
                    key={delay}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full ring-4 ring-brand"
                    animate={{ scale: [0.45, 1.1], opacity: [0.9, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut", delay }}
                />
            ))}
            <span className="relative flex size-40 items-center justify-center rounded-full bg-brand-solid">
                <TapWaves className="size-24 text-white" stroke={3.5} />
            </span>
        </span>
        <h1 className="mt-12 text-[56px] font-bold text-primary">Reading…</h1>
        <p className="mt-2 text-[22px] text-tertiary">Keep your phone or card on the reader for a second.</p>
    </Screen>
);

/** A card or tag the kiosk hasn't seen. Linking it once makes every later tap enough. */
export const NewCardScreen = () => (
    <Screen>
        <BrandMark />
        <Grow />
        <IconBadge icon={CreditCard01} />
        <h1 className="mt-8 text-[52px] leading-tight font-bold text-primary">We don't know this card yet</h1>
        <p className="mt-3 max-w-[560px] text-[23px] text-tertiary">Link it to your account once. After that, one tap signs you in and checks you in.</p>
        <div className="mt-10 flex w-full flex-col gap-3">
            <KioskButton tone="primary" size="xl" isFullWidth>
                Link with my Crane code
            </KioskButton>
            <KioskButton tone="quiet" size="lg" isFullWidth>
                Link with my email
            </KioskButton>
        </div>
        <Footer>
            <KioskButton tone="quiet" size="lg" isFullWidth>
                Continue as a guest
            </KioskButton>
        </Footer>
    </Screen>
);

/* ------------------------------------------------------------------ option C */

const PAIRING_QR: QRCodeStylingOptions = { width: 300, height: 300, dotsOptions: { color: "#101828", type: "rounded" } };

/**
 * The code runs the other way: the kiosk shows it, the golfer's phone scans it (camera or
 * Crane) and approves. Nothing to open first, and the six-character code can be typed into
 * Crane when a camera won't focus. Both are the same random code (see `use-pairing-code.ts`),
 * redrawn every 2 minutes like a one-time sign-in code.
 */
export const PhoneSignInScreen = () => {
    const { code, secondsLeft } = useRotatingPairingCode();
    return (
        <Screen>
            <BrandMark />
            <Grow />
            <h1 className="mt-5 text-[52px] leading-tight font-bold text-primary">Sign in with your phone</h1>
            <p className="mt-2 max-w-[560px] text-[23px] text-tertiary">Scan this with your camera or the Crane app, then tap Approve on your phone.</p>

            <div className="mt-8 flex flex-col items-center rounded-3xl bg-primary px-8 pt-6 pb-5 shadow-lg ring-1 ring-border-secondary ring-inset">
                <QRCode key={code} value={kioskPairingPayload(code)} options={PAIRING_QR} />
                <p className="mt-3 text-[16px] text-tertiary">or type this code in Crane</p>
                <p className="font-mono text-[52px] font-bold tracking-[0.18em] text-primary" aria-live="polite">
                    {groupCode(code)}
                </p>
                <CodeTimer secondsLeft={secondsLeft} />
            </div>

            <ol className="mt-10 flex w-full justify-center gap-6 text-[20px] text-secondary">
                {["Scan or type the code", "Tap Approve", "You're in"].map((step, i) => (
                    <li key={step} className="flex items-center gap-2">
                        <span className="flex size-8 items-center justify-center rounded-full bg-brand-secondary text-[16px] font-bold text-brand-secondary">
                            {i + 1}
                        </span>
                        {step}
                    </li>
                ))}
            </ol>

            <Footer>
                <div className="grid grid-cols-2 gap-3">
                    <KioskButton tone="quiet" size="lg" isFullWidth>
                        No app? Text me a code
                    </KioskButton>
                    <KioskButton tone="quiet" size="lg" isFullWidth>
                        Continue as a guest
                    </KioskButton>
                </div>
                <p className="text-[17px] text-tertiary">A new random code every 2 minutes. It only works at this kiosk, and only once.</p>
            </Footer>
        </Screen>
    );
};

/** Time left on the code, as a draining bar and a clock: the golfer knows to hurry, not to worry. */
const CodeTimer = ({ secondsLeft }: { secondsLeft: number }) => {
    const m = Math.floor(secondsLeft / 60);
    const s = String(secondsLeft % 60).padStart(2, "0");
    return (
        <div className="mt-3 flex w-full flex-col items-center gap-2">
            <span className="h-1.5 w-full overflow-hidden rounded-full bg-quaternary">
                <span
                    className="block h-full rounded-full bg-brand-solid transition-[width] duration-1000 ease-linear"
                    style={{ width: `${(secondsLeft / PAIRING_PERIOD_SECONDS) * 100}%` }}
                />
            </span>
            <span className="text-[16px] text-tertiary tabular-nums">
                New code in {m}:{s}
            </span>
        </div>
    );
};

/** Scanned; waiting for the golfer to approve on the phone. */
export const WaitingApprovalScreen = ({ firstName, lastName }: { firstName: string; lastName: string }) => (
    <Screen>
        <BrandMark />
        <Grow />
        <IconBadge icon={Phone01} pulse />
        <h1 className="mt-8 text-[56px] leading-tight font-bold text-primary">Check your phone</h1>
        <p className="mt-3 max-w-[560px] text-[22px] text-tertiary">
            Tap Approve in Crane to sign in as {firstName} {lastName[0]}.
        </p>
        <span className="mt-8 flex gap-2" aria-label="Waiting">
            {[0, 0.2, 0.4].map((delay) => (
                <motion.span
                    key={delay}
                    className="size-3 rounded-full bg-fg-brand-primary"
                    animate={{ opacity: [0.25, 1, 0.25] }}
                    transition={{ duration: 1.2, repeat: Infinity, delay }}
                />
            ))}
        </span>
        <Footer>
            <KioskButton tone="quiet" size="lg" isFullWidth>
                Cancel
            </KioskButton>
        </Footer>
    </Screen>
);
