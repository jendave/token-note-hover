import { describe, expect, it } from 'vitest';
import {
    clampToViewport, computeAnchoredPosition, computeCornerPosition, placementCoords, SMART_PLACEMENT_LISTS,
} from '../src/scripts/tooltip/position.js';
import { PLACEMENTS } from '../src/scripts/settings.js';

const anchor = { left: 400, top: 300, width: 100, height: 100 };
const size = { width: 200, height: 50 };
const viewport = { width: 1600, height: 900 };

describe('placementCoords', () => {
    it.each([
        ['n', { left: 350, top: 240 }],
        ['s', { left: 350, top: 410 }],
        ['e', { left: 510, top: 325 }],
        ['w', { left: 190, top: 325 }],
        ['nw', { left: 220, top: 240 }],
        ['nw-alt', { left: 400, top: 240 }],
        ['ne', { left: 480, top: 240 }],
        ['ne-alt', { left: 300, top: 240 }],
        ['sw', { left: 220, top: 410 }],
        ['sw-alt', { left: 400, top: 410 }],
        ['se', { left: 480, top: 410 }],
        ['se-alt', { left: 300, top: 410 }],
    ])('%s matches the PowerTip geometry', (placement, expected) => {
        expect(placementCoords(anchor, size, placement, 10)).toEqual(expected);
    });

    it('has a smart-placement list for every placement setting', () => {
        for (const placement of PLACEMENTS) expect(SMART_PLACEMENT_LISTS[placement]?.[0]).toBe(placement);
    });
});

describe('computeAnchoredPosition', () => {
    it('uses the preferred placement when it fits', () => {
        expect(computeAnchoredPosition({ anchor, size, viewport, placement: 'e' })).toEqual({ left: 510, top: 325, placement: 'e' });
    });

    it('falls back to a placement that fits when smart placement is on', () => {
        const nearRightEdge = { left: 1450, top: 300, width: 100, height: 100 };
        const result = computeAnchoredPosition({ anchor: nearRightEdge, size, viewport, placement: 'e' });
        expect(result.placement).toBe('w');
        expect(result.left + size.width).toBeLessThanOrEqual(viewport.width);
    });

    it('keeps the preferred placement but clamps to the screen when smart placement is off', () => {
        const nearRightEdge = { left: 1450, top: 300, width: 100, height: 100 };
        const result = computeAnchoredPosition({ anchor: nearRightEdge, size, viewport, placement: 'e', smart: false });
        expect(result).toEqual({ left: 1400, top: 325, placement: 'e' });
    });

    it('treats an unknown placement (e.g. a stale i18n key) as east', () => {
        const placement = 'token-note-hover.Settings.TooltipPlacement.Choices.east';
        expect(computeAnchoredPosition({ anchor, size, viewport, placement }).placement).toBe('e');
    });

    it('never places the tooltip off-screen even when nothing fits', () => {
        const huge = { width: 2000, height: 1200 };
        expect(computeAnchoredPosition({ anchor, size: huge, viewport, placement: 'n' })).toMatchObject({ left: 0, top: 0 });
    });
});

describe('computeCornerPosition', () => {
    it.each([
        ['top-left', { left: 10, top: 10 }],
        ['bottom-left', { left: 10, top: 840 }],
        ['top-right', { left: 1090, top: 10 }],
        ['bottom-right', { left: 1090, top: 840 }],
    ])('%s respects the sidebar inset', (corner, expected) => {
        const result = computeCornerPosition({ corner, size, viewport, rightInset: 300 });
        expect(result).toEqual({ ...expected, placement: corner });
    });
});

describe('clampToViewport', () => {
    it('pulls boxes back on screen', () => {
        expect(clampToViewport({ left: -5, top: 2000 }, size, viewport)).toEqual({ left: 0, top: 850 });
    });
});
