import type { ReactNode } from "react";
import { GlobalNav } from "@/components/kiosk/app-chrome/global-nav";
import { OrderSummaryNav } from "@/components/kiosk/app-chrome/order-summary-nav";
import { CheckoutMethodFullScreen } from "@/components/kiosk/modals/full-screen-variants";
import { FollowInstructionsScreen } from "@/components/kiosk/order/follow-instructions-screen";
import { WindowScreen } from "@/components/kiosk/screens/window-screen";
import { KioskScreen } from "@/kiosk/kiosk-frame";
import { REVIEW_MEMBER, TODAY_BOOKING } from "@/reviews/faster-check-in/data";
import type { SignInMethod } from "@/reviews/faster-check-in/data";
import { CheckedInScreen, ReviewWelcomeNav, WelcomeBackScreen } from "@/reviews/faster-check-in/kiosk-screens";

/** The welcome screen with an option's bottom bar. */
export const WelcomeWith = ({ variant }: { variant: "scan" | "tap" }) => (
    <KioskScreen scroll={false} footer={<ReviewWelcomeNav variant={variant} />}>
        <WindowScreen onSelect={() => {}} />
    </KioskScreen>
);

/** Full-screen kiosk step, no rail: these are moments, not places to browse from. */
export const Full = ({ children }: { children: ReactNode }) => <KioskScreen scroll={false}>{children}</KioskScreen>;

export const WelcomeBack = ({ method, hasBooking = true }: { method: SignInMethod; hasBooking?: boolean }) => (
    <Full>
        <WelcomeBackScreen
            firstName={REVIEW_MEMBER.firstName}
            lastName={REVIEW_MEMBER.lastName}
            method={method}
            booking={hasBooking ? TODAY_BOOKING : undefined}
        />
    </Full>
);

/*
 * Paying at check-in uses the kiosk's one checkout, exactly as every order and booking does
 * (User Flows › Order Sandwich › Checkout, then Follow Instructions):
 *   1. "Where would you like to check out?": Pay Right Here (Card, Mobile Pay) or at the counter.
 *   2. The terminal hand-off: the standard sentence, deliberately empty below it, with the
 *      totals rail kept at the bottom, so Start Over stays where it has been all session.
 */
const DUE_CENTS = Math.round((TODAY_BOOKING.due?.amount ?? 0) * 100);

/** Step 1, shown over the Welcome back screen the golfer pressed "Check in & pay" on. */
export const ChooseHowToPay = ({ method }: { method: SignInMethod }) => (
    <KioskScreen scroll={false} footer={<GlobalNav />}>
        <WelcomeBackScreen firstName={REVIEW_MEMBER.firstName} lastName={REVIEW_MEMBER.lastName} method={method} booking={TODAY_BOOKING} />
        <CheckoutMethodFullScreen isOpen onOpenChange={() => {}} onPayHere={() => {}} onPayAtCounter={() => {}} onBack={() => {}} onStartOver={() => {}} />
    </KioskScreen>
);

/** Step 2: the card-terminal hand-off with the order flow's totals rail (the cart fee, no tax). */
export const PayAtCheckIn = () => (
    <KioskScreen scroll={false} footer={<OrderSummaryNav subtotalCents={DUE_CENTS} taxCents={0} onCompleteOrder={() => {}} onStartOver={() => {}} />}>
        <FollowInstructionsScreen />
    </KioskScreen>
);

export const CheckedIn = ({ auto = false, nothingDue = false }: { auto?: boolean; nothingDue?: boolean }) => (
    <Full>
        <CheckedInScreen
            firstName={REVIEW_MEMBER.firstName}
            lastName={REVIEW_MEMBER.lastName}
            booking={nothingDue ? { ...TODAY_BOOKING, due: undefined } : TODAY_BOOKING}
            auto={auto}
        />
    </Full>
);

/** Phones side by side, on the docs canvas rather than in a kiosk frame. */
export const Phones = ({ children }: { children: ReactNode }) => <div className="flex flex-wrap items-start justify-center gap-10 p-10">{children}</div>;
