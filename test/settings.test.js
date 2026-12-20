import { describe, expect, it } from 'vitest';
import { readTooltipSettings } from '../src/scripts/settings.js';

describe('readTooltipSettings', () => {
    it('repairs invalid values stored by older versions', () => {
        const stored = {
            tooltipPlacement: 'token-note-hover.Settings.TooltipPlacement.Choices.east',
            tooltipScreenPosition: 'token-note-hover.Settings.TooltipScreenPosition.Choices.adjacent-to-token',
            ownershipPermissionsRequired: '2',
            tooltipOpenDelay: 'abc',
        };
        const settings = readTooltipSettings((name) => stored[name]);
        expect(settings.placement).toBe('e');
        expect(settings.screenPosition).toBe('adjacent-to-token');
        expect(settings.ownershipPermissionsRequired).toBe(2);
        expect(settings.openDelay).toBe(200);
        expect(settings.fontSize).toBe('1rem');
    });

    it('keeps valid values', () => {
        const stored = { tooltipPlacement: 'sw-alt', tooltipScreenPosition: 'top-right', tooltipColor: 'zinc' };
        const settings = readTooltipSettings((name) => stored[name]);
        expect(settings).toMatchObject({ placement: 'sw-alt', screenPosition: 'top-right', theme: 'zinc' });
    });

    it('reads the maximum lines as a whole number of zero or more', () => {
        const read = (maxLines) => readTooltipSettings((name) => ({ maxLines })[name]).maxLines;
        expect(read(undefined)).toBe(0);
        expect(read('abc')).toBe(0);
        expect(read(-5)).toBe(0);
        expect(read(12.7)).toBe(12);
        expect(read('20')).toBe(20);
    });
});
