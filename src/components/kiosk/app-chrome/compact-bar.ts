"use client";

import { createContext, useContext } from "react";

/**
 * Whether the bottom bar is inside a step footer (Dec 16). Step screens use the
 * compact bar from the earlier designs: Start Over right under Go Back /
 * Continue, the short 90px Log In tab, and no bag row. StepFooter provides it,
 * so every step screen gets the compact bar without passing a prop.
 */
export const CompactBarContext = createContext(false);

export const useIsCompactBar = () => useContext(CompactBarContext);
