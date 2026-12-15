import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { makeEnricher } from './helpers.js';

/**
 * End-to-end smoke test: load module.js against stubbed Foundry globals and hover a token.
 */
const hooks = new Map();
const registered = new Map();

function stubFoundry() {
    const { enrich } = makeEnricher();
    globalThis.Hooks = {
        on: (name, fn) => hooks.set(name, [...(hooks.get(name) ?? []), fn]),
        once: (name, fn) => hooks.set(name, [...(hooks.get(name) ?? []), fn]),
        callAll: (name, ...args) => (hooks.get(name) ?? []).forEach((fn) => fn(...args)),
    };
    globalThis.game = {
        system: { id: 'a5e' },
        user: { isGM: false },
        i18n: { localize: (key) => key },
        keyboard: { downKeys: new Set() },
        settings: {
            settings: new Map(),
            register: (scope, key, config) => registered.set(key, config),
            get: (scope, key) => registered.get(key)?.default,
        },
    };
    globalThis.foundry = { applications: { ux: { TextEditor: { implementation: { enrichHTML: enrich } } } } };
    globalThis.canvas = {
        mousePosition: { x: 0, y: 0 },
        clientCoordinatesFromCanvas: ({ x, y }) => ({ x, y }),
    };
}

const fire = (name, ...args) => (hooks.get(name) ?? []).forEach((fn) => fn(...args));

describe('module.js', () => {
    beforeAll(async () => {
        stubFoundry();
        await import('../src/module.js');
        fire('init');
        fire('ready');
    });

    afterAll(() => {
        for (const key of ['Hooks', 'game', 'foundry', 'canvas']) delete globalThis[key];
    });

    it('registers settings with valid defaults', () => {
        expect(registered.get('tooltipPlacement').default).toBe('e');
        expect(registered.get('tooltipScreenPosition').default).toBe('adjacent-to-token');
        expect(registered.get('ownershipPermissionsRequired').default).toBe(0);
    });

    it('hiding before any hover does not throw', () => {
        expect(() => fire('controlToken', {}, true)).not.toThrow();
        expect(() => fire('renderTokenHUD', {}, document.createElement('div'))).not.toThrow();
    });

    it('shows a tooltip for a hovered token', async () => {
        vi.useFakeTimers();
        const token = {
            hover: true,
            hasActiveHUD: false,
            controlled: false,
            x: 10,
            y: 10,
            w: 100,
            h: 100,
            actor: {
                name: 'Goblin <Boss>',
                type: 'npc',
                isOwner: false,
                permission: 0,
                system: { details: { notes: '<p>Sneaky</p><section class="secret"><p>Hidden</p></section>' } },
            },
        };
        fire('hoverToken', token, true);
        await vi.advanceTimersByTimeAsync(200);
        vi.useRealTimers();

        // Rendering awaits a real dynamic import of the system file, which fake timers don't drive.
        const tooltip = await vi.waitFor(() => {
            const element = document.getElementById('token-note-hover');
            if (!element || element.hidden) throw new Error('tooltip not shown yet');
            return element;
        });
        expect(tooltip.hidden).toBe(false);
        expect(tooltip.querySelector('.token-note-hover-hud-h2').textContent).toBe('Goblin <Boss>');
        expect(tooltip.textContent).toContain('Sneaky');
        expect(tooltip.textContent).not.toContain('Hidden');
        expect(tooltip.style.left).toBe('120px');

        fire('canvasPan');
        expect(tooltip.hidden).toBe(true);
    });
});
