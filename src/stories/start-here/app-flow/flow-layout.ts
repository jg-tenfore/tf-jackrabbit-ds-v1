import { type FlowStep, type Journey, type RefStep, type ScreenStep, isRef } from "./app-flow-data";

/** Screen thumbnail size on the canvas: the kiosk's 750x1298 at 240 wide. */
export const SCREEN_W = 240;
export const SCREEN_H = Math.round((SCREEN_W * 1298) / 750);
/** Room between columns for an arrow and its label. */
export const GAP = 280;
const COL = SCREEN_W + GAP;
/** Room above a screen for its title. */
export const TITLE_H = 58;
export const REF_W = 270;
export const REF_H = 64;
export const CHIP_H = 44;
const CHIP_STEP = 56;
/** Space between a row's last chip (or its screens) and the next row. */
const ROW_GAP = 70;
/** Branch lines drop just right of their screen, left of any arrow label in that gap. */
const TRUNK_OFFSET = 22;
const PAD = 40;

export type Point = [number, number];

export interface LaidNode {
    key: string;
    step: FlowStep;
    x: number;
    y: number;
    w: number;
    h: number;
}

export interface LaidEdge {
    key: string;
    points: Point[];
    label?: string;
    branch: boolean;
}

export interface LaidChip {
    key: string;
    x: number;
    y: number;
    w: number;
    label: string;
}

export interface FlowLayout {
    nodes: LaidNode[];
    edges: LaidEdge[];
    chips: LaidChip[];
    start: Point;
    width: number;
    height: number;
    screens: number;
    decisions: number;
}

/**
 * A generous guess at a chip's width (18px text runs about 9.6px a character,
 * plus padding and the chevron). The chip itself sizes to its text; this only
 * keeps the branch line clear of the widest chip under a screen.
 */
const chipWidth = (label: string) => Math.round(label.length * 9.6 + 56);

/** A row of screens is a screen tall plus its chips; a row of only hand-off pills is short. */
const rowHeight = (steps: FlowStep[]) => {
    const screens = steps.filter((step): step is ScreenStep => !isRef(step));
    if (screens.length === 0) return REF_H + ROW_GAP;
    const chips = Math.max(0, ...screens.map((step) => step.branches?.length ?? 0));
    return TITLE_H + SCREEN_H + (chips ? 20 + chips * CHIP_STEP : 0) + ROW_GAP;
};

/**
 * Lays one journey out as a map: the main path runs left to right on the top
 * row, and every branch gets a row of its own below (only as tall as what it
 * holds, so a hand-off pill takes a thin row), entered from a chip under
 * the screen it leaves. Each branch starts one column to the right of that
 * screen and its line drops through the gap beside it, which no screen ever
 * occupies, so a branch line never crosses a screen however many rows it skips.
 */
export const layoutJourney = (journey: Journey): FlowLayout => {
    const nodes: LaidNode[] = [];
    const edges: LaidEdge[] = [];
    const chips: LaidChip[] = [];
    // Rows are numbered in the order they're made, so every earlier row's height
    // is known when a new one is placed under them.
    const rowTops: number[] = [PAD];
    const rowHeights: number[] = [rowHeight(journey.steps)];
    const rowIsScreens: boolean[] = [journey.steps.some((step) => !isRef(step))];
    const addRow = (steps: FlowStep[]) => {
        const row = rowTops.length;
        rowTops.push(rowTops[row - 1] + rowHeights[row - 1]);
        rowHeights.push(rowHeight(steps));
        rowIsScreens.push(steps.some((step) => !isRef(step)));
        return row;
    };
    let maxRight = 0;
    let screens = 0;
    let decisions = 0;

    // World coordinates start at the start dot; everything shifts right by GAP.
    const colX = (col: number) => GAP + col * COL;
    const rowCenter = (row: number) => rowTops[row] + (rowIsScreens[row] ? TITLE_H + SCREEN_H / 2 : REF_H / 2);

    const placeChain = (steps: FlowStep[], startCol: number, row: number, lead: Point[], keyPrefix: string, isBranch: boolean) => {
        let from = lead;
        steps.forEach((step, i) => {
            const col = startCol + i;
            const x = colX(col);
            const cy = rowCenter(row);
            const key = `${keyPrefix}-${i}`;
            const ref = isRef(step);
            const w = ref ? REF_W : SCREEN_W;
            const h = ref ? REF_H : SCREEN_H;
            const y = cy - h / 2;
            nodes.push({ key, step, x, y, w, h });
            if (!ref) screens += 1;
            maxRight = Math.max(maxRight, x + w);

            edges.push({ key: `${key}-in`, points: [...from, [x, cy]], label: (step as ScreenStep | RefStep).via, branch: isBranch && i === 0 });
            from = [[x + w, cy]];

            if (!ref && step.branches) {
                const widest = Math.max(...step.branches.map((branch) => chipWidth(branch.when)));
                const trunkX = x + Math.max(w, widest) + TRUNK_OFFSET;
                step.branches.forEach((branch, bi) => {
                    decisions += 1;
                    const branchRow = addRow(branch.steps);
                    const chipY = y + h + 16 + bi * CHIP_STEP;
                    const chipW = chipWidth(branch.when);
                    chips.push({ key: `${key}-chip-${bi}`, x, y: chipY, w: chipW, label: branch.when });
                    const chipMid = chipY + CHIP_H / 2;
                    placeChain(
                        branch.steps,
                        col + 1,
                        branchRow,
                        [
                            // Starts under the chip (it's drawn on top), so the chip's real width never matters.
                            [x + 24, chipMid],
                            [trunkX, chipMid],
                            [trunkX, rowCenter(branchRow)],
                        ],
                        `${key}-b${bi}`,
                        true,
                    );
                });
            }
        });
    };

    const start: Point = [40, rowCenter(0)];
    placeChain(journey.steps, 0, 0, [start], journey.id, false);

    return {
        nodes,
        edges,
        chips,
        start,
        width: maxRight + PAD,
        height: rowTops[rowTops.length - 1] + rowHeights[rowHeights.length - 1] - ROW_GAP + PAD,
        screens,
        decisions,
    };
};
