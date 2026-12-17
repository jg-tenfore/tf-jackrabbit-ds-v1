"use client";

import { type ReactNode, createContext, useCallback, useContext, useEffect } from "react";
import { useKioskSession } from "@/providers/kiosk-session";
import { useNavigation } from "./navigation";

/**
 * Every failed log-in goes to How to log in (Dec 16).
 *
 * A scan that fails on any screen, and a typed code that matches nobody, open
 * the original "How to log in" screen. No error card, no red band, no red tab:
 * the scan is put back to idle and the instructions are the answer.
 */

const LogInTroubleContext = createContext<() => void>(() => {});

/** Send a failure the session does not report (a typed code) to How to log in. */
export const useShowLogInTrouble = () => useContext(LogInTroubleContext);

export const LogInTroubleProvider = ({ children }: { children: ReactNode }) => {
    const { scanStatus, dismissScan } = useKioskSession();
    const { go } = useNavigation();

    const showHowToLogIn = useCallback(() => go("how-to-log-in"), [go]);

    useEffect(() => {
        if (scanStatus !== "not-found" && scanStatus !== "expired") return;
        // Back to idle at once so nothing turns red, then on to the instructions.
        dismissScan();
        queueMicrotask(showHowToLogIn);
    }, [scanStatus, dismissScan, showHowToLogIn]);

    return <LogInTroubleContext.Provider value={showHowToLogIn}>{children}</LogInTroubleContext.Provider>;
};
