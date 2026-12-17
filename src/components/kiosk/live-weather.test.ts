import { describe, expect, it } from "vitest";
import { parseWind, spokenDirection } from "./live-weather";

describe("live weather", () => {
    it("points the arrow where the wind blows, the opposite of where it comes from", () => {
        expect(parseWind("12mph NE")).toEqual({ speed: 12, from: "NE", toward: 225 });
        expect(parseWind("8mph NW").toward).toBe(135);
        expect(parseWind("9mph SE").toward).toBe(315);
        expect(parseWind("6mph SW").toward).toBe(45);
        expect(parseWind("5mph N").toward).toBe(180);
    });

    it("keeps the words and drops the arrow when it can't read a direction", () => {
        expect(parseWind("Calm")).toEqual({ speed: undefined, from: undefined, toward: undefined });
        expect(parseWind("10mph").toward).toBeUndefined();
    });

    it("says the direction in words", () => {
        expect(spokenDirection("N")).toBe("north");
        expect(spokenDirection("NE")).toBe("northeast");
        expect(spokenDirection("NNE")).toBe("north-northeast");
    });
});
