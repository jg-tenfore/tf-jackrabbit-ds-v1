"use client";

import { type ReactNode, createContext, useCallback, useContext, useMemo, useState } from "react";
import { DestructiveConfirmFullScreen } from "@/components/kiosk/modals/full-screen-variants";
import { useKioskSession } from "@/providers/kiosk-session";
import { usePrototype } from "./prototype-state";
import { useEndSession } from "./session-lifecycle";

/**
 * Log out in the middle of an order (Dec 17).
 *
 * Logging out with something in the bag, or a booking half made, would drop it
 * without a word. So Log out asks first, full screen: "Are you sure you want to
 * cancel this order?" Cancel keeps everything as it was. Remove empties the bag,
 * signs out and goes back to the start screen, as Start Over does for a guest.
 * With nothing in progress, Log out signs out at once, as before.
 *
 * One confirm for the whole prototype, so every bar's Log out shares it.
 */
const LogOutContext = createContext<(() => void) | null>(null);

export const LogOutConfirmProvider = ({ children }: { children: ReactNode }) => {
    const [isOpen, setIsOpen] = useState(false);
    const { lines, booking } = usePrototype();
    const { signOut } = useKioskSession();
    const endSession = useEndSession();
    const hasOrder = lines.length > 0 || booking !== null;

    const logOut = useCallback(() => (hasOrder ? setIsOpen(true) : signOut()), [hasOrder, signOut]);
    const value = useMemo(() => logOut, [logOut]);

    return (
        <LogOutContext.Provider value={value}>
            {children}
            <DestructiveConfirmFullScreen
                isOpen={isOpen}
                onOpenChange={setIsOpen}
                title="Are you sure you want to cancel this order?"
                body="The selections you have chosen will be removed and you'll be logged out."
                onConfirm={() => {
                    setIsOpen(false);
                    endSession();
                }}
            />
        </LogOutContext.Provider>
    );
};

/** What Log out does in the prototype's bars. Outside the provider it signs out at once. */
export const useLogOut = () => {
    const logOut = useContext(LogOutContext);
    const { signOut } = useKioskSession();
    return logOut ?? signOut;
};
