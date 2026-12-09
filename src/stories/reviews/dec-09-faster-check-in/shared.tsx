import type { ReactNode } from "react";
import { WindowScreen } from "@/components/kiosk/screens/window-screen";
import { KioskScreen } from "@/kiosk/kiosk-frame";
import { REVIEW_MEMBER, TODAY_BOOKING } from "@/reviews/faster-check-in/data";
import type { SignInMethod } from "@/reviews/faster-check-in/data";
import { CheckedInScreen, PayAtCheckInScreen, ReviewWelcomeNav, WelcomeBackScreen } from "@/reviews/faster-check-in/kiosk-screens";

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

/** The card-terminal hand-off: check-in takes what's due (decided Dec 9). */
export const PayAtCheckIn = () => (
    <Full>
        <PayAtCheckInScreen booking={TODAY_BOOKING} />
    </Full>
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
