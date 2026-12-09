"use client";

import { useEffect, useState } from "react";
import { KIOSK_PAIRING_CODE } from "./data";

/**
 * Option C's kiosk code, made the way a one-time sign-in code is made.
 *
 * - **Random, not counted.** Each character is drawn from the platform's cryptographic random
 *   source (`crypto.getRandomValues`), never `Math.random`, so the next code can't be guessed
 *   from the last one.
 * - **No modulo bias.** A random byte is only used if it falls below the largest multiple of
 *   the alphabet size; anything above is thrown away and redrawn, so every character is
 *   equally likely.
 * - **Easy to read aloud and type.** Crane's alphabet: 0–9 and A–Z without I and O, so nothing
 *   is mistaken for 1 or 0. Six characters from 34 is about 1.5 billion codes.
 * - **Short-lived and single-kiosk.** A new code every 2 minutes; in production the server
 *   issues it, ties it to one kiosk and accepts it once (the kiosk only displays it).
 *
 * The QR and the typed code are the same code, so scanning and typing always agree.
 */
export const PAIRING_ALPHABET = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const PAIRING_CODE_LENGTH = 6;
export const PAIRING_PERIOD_SECONDS = 120;

export const randomPairingCode = (length = PAIRING_CODE_LENGTH, alphabet = PAIRING_ALPHABET): string => {
    const limit = 256 - (256 % alphabet.length);
    const out: string[] = [];
    // getRandomValues refuses more than 65,536 bytes a call, so draw in small chunks.
    const bytes = new Uint8Array(Math.min(length * 2, 1024));
    while (out.length < length) {
        crypto.getRandomValues(bytes);
        for (const byte of bytes) {
            if (byte >= limit) continue;
            out.push(alphabet[byte % alphabet.length]);
            if (out.length === length) break;
        }
    }
    return out.join("");
};

/** "4K7Q9M" → "4K7 Q9M": two groups of three are easier to hold in your head. */
export const groupCode = (code: string) => `${code.slice(0, 3)} ${code.slice(3)}`;

/**
 * A code that rotates every `periodSeconds`, with the seconds left on it. The first render
 * uses the fixed review code so server and client agree; a random one replaces it on mount.
 */
export const useRotatingPairingCode = (periodSeconds = PAIRING_PERIOD_SECONDS) => {
    const [state, setState] = useState({ code: KIOSK_PAIRING_CODE, secondsLeft: periodSeconds });

    useEffect(() => {
        // Expiry is kept as a wall-clock time, so a throttled background tab still rotates on time.
        let expiresAt = 0;
        const tick = () => {
            const now = Date.now();
            if (now >= expiresAt) {
                expiresAt = now + periodSeconds * 1000;
                setState({ code: randomPairingCode(), secondsLeft: periodSeconds });
            } else {
                const secondsLeft = Math.ceil((expiresAt - now) / 1000);
                setState((s) => (s.secondsLeft === secondsLeft ? s : { ...s, secondsLeft }));
            }
        };
        const first = window.setTimeout(tick, 0);
        const id = window.setInterval(tick, 1000);
        return () => {
            window.clearTimeout(first);
            window.clearInterval(id);
        };
    }, [periodSeconds]);

    return state;
};
