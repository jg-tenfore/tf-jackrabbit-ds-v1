"use client";

import { useCallback } from "react";
import { useKioskSession } from "@/providers/kiosk-session";
import { type ScreenId, useNavigation } from "./navigation";
import { usePrototype } from "./prototype-state";

/**
 * Ending a session, in one place.
 *
 * A kiosk session ends for exactly two reasons — Start Over, or an order that
 * completed — and both have to leave the machine as the next stranger should
 * find it. That is more than emptying the cart: the previous customer is still
 * *signed in* until `resetSession()` is called, so a half-finished reset hands
 * person B person A's name, membership and saved cards. Every screen that ends
 * a session goes through this hook so that cannot be got wrong one screen at a
 * time.
 *
 * Order matters. Transient state clears first, then the cart and identity, and
 * navigation last — unwinding to the attract screen before the state behind it
 * is gone renders one frame of the old session on the way out.
 */

/**
 * Per-flow transient state that must die with the session.
 *
 * The food and booking flows each keep a little pointer state outside the cart
 * — which card was tapped, which activity is being booked. It is deliberately
 * not session state, but it still cannot outlive the session: left alone, the
 * next customer opens the menu in the category the last one was browsing.
 *
 * A registry rather than imports because the dependency only runs one way. This
 * module must not know what the flow modules keep; the flow modules already
 * know they own something transient, so they are the ones to say so.
 */
const resetters = new Set<() => void>();

/**
 * Registers transient state to be cleared when the session ends.
 *
 * Returns an unregister, so state that lives in a provider can register from an
 * effect and drop out cleanly when that provider unmounts. Module-scoped stores
 * can register once at import and ignore the return.
 */
export const registerSessionReset = (reset: () => void) => {
    resetters.add(reset);
    return () => {
        resetters.delete(reset);
    };
};

export const useEndSession = () => {
    const { resetOrder } = usePrototype();
    const { resetSession } = useKioskSession();
    const { reset } = useNavigation();

    return useCallback(() => {
        resetters.forEach((resetFlow) => resetFlow());
        resetOrder();
        resetSession();
        reset();
    }, [resetOrder, resetSession, reset]);
};

/**
 * The Start Over button (Dec 17).
 *
 * Signed out, it ends the session like an order finishing does. Signed in, it
 * clears the bag and whatever flow was in progress but keeps the person signed
 * in, and puts them back on the Get Started menu so they can pick again: check
 * in, book, shop. That menu drops the "First time here" card once someone is
 * signed in. Signing out is the drawer's Log out.
 */
export const useStartOver = () => {
    const endSession = useEndSession();
    const { resetOrder } = usePrototype();
    const { mode } = useKioskSession();
    const { reset, go } = useNavigation();

    return useCallback(() => {
        if (mode !== "authenticated") return endSession();
        resetters.forEach((resetFlow) => resetFlow());
        resetOrder();
        reset();
        go("get-started");
    }, [mode, endSession, resetOrder, reset, go]);
};

/**
 * Where a successful log-in returns to, when it interrupted an order.
 *
 * Logging in from the checkout or the menu with something in the bag should
 * bring the person back to that order, signed in, rather than to the home
 * screen. With nothing in the bag they land as anyone else who logs in does.
 * Module scope, like the reset registry, and cleared when the session ends.
 */
let loginReturnTo: ScreenId | null = null;
registerSessionReset(() => {
    loginReturnTo = null;
});

/** Read and clear where the log-in should return to. */
export const takeLoginReturn = () => {
    const to = loginReturnTo;
    loginReturnTo = null;
    return to;
};

/**
 * Every Log In tap goes to "Do you want to log in?" first.
 *
 * Dec 16: Log In used to start the scan where it was tapped, so a guest whose
 * wallet would not come up was left on a red "Try again" with no other way in.
 * The question screen offers the scan, Enter Code for the PIN on their wallet
 * pass, No Thanks and help, so it is the one way into logging in from anywhere.
 * Any scan left over from an earlier tap is cleared so the screen opens clean.
 */
export const useOpenLogIn = () => {
    const { dismissScan } = useKioskSession();
    const { go, screen } = useNavigation();
    const { lines } = usePrototype();

    return useCallback(() => {
        loginReturnTo = lines.length > 0 ? screen : null;
        dismissScan();
        go("do-you-want-to-log-in");
    }, [dismissScan, go, screen, lines.length]);
};
