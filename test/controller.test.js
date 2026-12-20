import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import TooltipController from '../src/scripts/tooltip/TooltipController.js';

const baseSettings = {
    hoverEnabled: true,
    ownershipPermissionsRequired: 0,
    placement: 'e',
    screenPosition: 'adjacent-to-token',
    smartPlacement: true,
    openDelay: 200,
    closeDelay: 300,
    theme: 'default',
    fontSize: '1rem',
    maxWidth: 800,
    maxLines: 0,
    useMousePosition: false,
    showTitle: true,
    useHotkey: false,
    hotkey: 'ControlLeft',
};

function makeToken(name, overrides = {}) {
    return {
        hover: true,
        hasActiveHUD: false,
        controlled: false,
        x: 0,
        y: 0,
        w: 100,
        h: 100,
        actor: { name, permission: 3 },
        ...overrides,
    };
}

function setup({ settings = {}, render, heldKeys = [] } = {}) {
    const current = { ...baseSettings, ...settings };
    const renderContent = vi.fn(render ?? (async (token) => ({ title: token.actor.name, html: `<p>${token.actor.name} notes</p>` })));
    const controller = new TooltipController({
        getSettings: () => current,
        renderContent,
        getAnchorRect: () => ({ left: 100, top: 100, width: 50, height: 50 }),
        getViewport: () => ({ width: 1600, height: 900 }),
        isKeyHeld: (code) => heldKeys.includes(code),
        resolveTheme: (theme) => (theme === 'system' ? 'zinc' : theme),
    });
    return { controller, renderContent, settings: current };
}

describe('TooltipController', () => {
    let controller;

    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        controller?.destroy();
        vi.useRealTimers();
        document.body.replaceChildren();
    });

    it('opens after the open delay', async () => {
        ({ controller } = setup());
        controller.onHover(makeToken('Aria'), true);
        await vi.advanceTimersByTimeAsync(199);
        expect(controller.isVisible).toBe(false);
        await vi.advanceTimersByTimeAsync(1);
        expect(controller.isVisible).toBe(true);
        expect(controller.element.textContent).toContain('Aria notes');
    });

    it('closes after the close delay', async () => {
        ({ controller } = setup());
        const token = makeToken('Aria');
        controller.onHover(token, true);
        await vi.advanceTimersByTimeAsync(200);
        controller.onHover(token, false);
        await vi.advanceTimersByTimeAsync(299);
        expect(controller.isVisible).toBe(true);
        await vi.advanceTimersByTimeAsync(1);
        expect(controller.isVisible).toBe(false);
    });

    it('only shows the last token when moving quickly between tokens', async () => {
        let renderSetup;
        ({ controller, renderContent: renderSetup } = setup());
        const a = makeToken('A');
        const b = makeToken('B');
        controller.onHover(a, true);
        await vi.advanceTimersByTimeAsync(100);
        controller.onHover(a, false);
        controller.onHover(b, true);
        await vi.advanceTimersByTimeAsync(200);
        expect(renderSetup).toHaveBeenCalledTimes(1);
        expect(controller.token).toBe(b);
        expect(controller.element.textContent).toContain('B notes');
    });

    it('discards a slow render that finishes after the hover moved on', async () => {
        let resolveSlow;
        const render = vi.fn((token) => (token.actor.name === 'Slow'
            ? new Promise((resolve) => { resolveSlow = resolve; })
            : Promise.resolve({ title: 'Fast', html: '<p>Fast notes</p>' })));
        ({ controller } = setup({ render }));

        const slow = makeToken('Slow');
        controller.onHover(slow, true);
        await vi.advanceTimersByTimeAsync(200);
        controller.onHover(slow, false);
        controller.onHover(makeToken('Fast'), true);
        await vi.advanceTimersByTimeAsync(200);
        resolveSlow({ title: 'Slow', html: '<p>Slow notes</p>' });
        await vi.runAllTimersAsync();

        expect(controller.element.textContent).toContain('Fast notes');
        expect(controller.element.textContent).not.toContain('Slow notes');
    });

    it('ignores a late hover-out from a previous token', async () => {
        ({ controller } = setup());
        const a = makeToken('A');
        const b = makeToken('B');
        controller.onHover(b, true);
        await vi.advanceTimersByTimeAsync(200);
        controller.onHover(a, false);
        await vi.advanceTimersByTimeAsync(1000);
        expect(controller.isVisible).toBe(true);
    });

    it('stays open while the pointer is over the tooltip', async () => {
        ({ controller } = setup());
        const token = makeToken('Aria');
        controller.onHover(token, true);
        await vi.advanceTimersByTimeAsync(200);
        controller.onHover(token, false);
        controller.element.dispatchEvent(new Event('pointerenter'));
        await vi.advanceTimersByTimeAsync(1000);
        expect(controller.isVisible).toBe(true);

        controller.element.dispatchEvent(new Event('pointerleave'));
        await vi.advanceTimersByTimeAsync(300);
        expect(controller.isVisible).toBe(false);
    });

    it('does not open for controlled tokens or tokens with an open HUD', async () => {
        ({ controller } = setup());
        controller.onHover(makeToken('A', { controlled: true }), true);
        controller.onHover(makeToken('B', { hasActiveHUD: true }), true);
        await vi.advanceTimersByTimeAsync(1000);
        expect(controller.isVisible).toBe(false);
    });

    it('does not open if the pointer left before the delay elapsed', async () => {
        ({ controller } = setup());
        const token = makeToken('A');
        controller.onHover(token, true);
        token.hover = false;
        await vi.advanceTimersByTimeAsync(1000);
        expect(controller.isVisible).toBe(false);
    });

    it('requires the hotkey when configured', async () => {
        ({ controller } = setup({ settings: { useHotkey: true } }));
        controller.onHover(makeToken('A'), true);
        await vi.advanceTimersByTimeAsync(1000);
        expect(controller.isVisible).toBe(false);

        controller.destroy();
        ({ controller } = setup({ settings: { useHotkey: true }, heldKeys: ['ControlLeft'] }));
        controller.onHover(makeToken('A'), true);
        await vi.advanceTimersByTimeAsync(200);
        expect(controller.isVisible).toBe(true);
    });

    it('enforces the ownership requirement', async () => {
        let renderContent;
        ({ controller, renderContent } = setup({ settings: { ownershipPermissionsRequired: 2 } }));
        controller.onHover(makeToken('A', { actor: { name: 'A', permission: 1 } }), true);
        await vi.advanceTimersByTimeAsync(1000);
        expect(renderContent).not.toHaveBeenCalled();
        expect(controller.isVisible).toBe(false);
    });

    it('does nothing for tokens without an actor', async () => {
        ({ controller } = setup());
        controller.onHover(makeToken('A', { actor: null }), true);
        await vi.advanceTimersByTimeAsync(1000);
        expect(controller.isVisible).toBe(false);
    });

    it('hides when hover is disabled', async () => {
        let settings;
        ({ controller, settings } = setup());
        const token = makeToken('A');
        controller.onHover(token, true);
        await vi.advanceTimersByTimeAsync(200);
        settings.hoverEnabled = false;
        controller.onHover(token, true);
        expect(controller.isVisible).toBe(false);
    });

    it('stays hidden when there is no content', async () => {
        ({ controller } = setup({ render: async () => null }));
        controller.onHover(makeToken('A'), true);
        await vi.advanceTimersByTimeAsync(200);
        expect(controller.isVisible).toBe(false);
    });

    it('logs render failures instead of throwing', async () => {
        const error = vi.spyOn(console, 'error').mockImplementation(() => {});
        ({ controller } = setup({ render: async () => { throw new Error('boom'); } }));
        controller.onHover(makeToken('A'), true);
        await vi.advanceTimersByTimeAsync(200);
        expect(controller.isVisible).toBe(false);
        expect(error).toHaveBeenCalled();
    });

    it('renders the title as text, never as HTML', async () => {
        ({ controller } = setup({ render: async () => ({ title: '<img src=x onerror=alert(1)>', html: '<p>Body</p>' }) }));
        controller.onHover(makeToken('A'), true);
        await vi.advanceTimersByTimeAsync(200);
        const title = controller.element.querySelector('.token-note-hover-hud-h2');
        expect(title.textContent).toBe('<img src=x onerror=alert(1)>');
        expect(controller.element.querySelector('img')).toBeNull();
    });

    it('omits the title when disabled', async () => {
        ({ controller } = setup({ settings: { showTitle: false } }));
        controller.onHover(makeToken('A'), true);
        await vi.advanceTimersByTimeAsync(200);
        expect(controller.element.querySelector('.token-note-hover-hud-h2')).toBeNull();
    });

    it('applies theme, size settings and a placement', async () => {
        ({ controller } = setup({ settings: { theme: 'system', fontSize: '14px', maxWidth: 500 } }));
        controller.onHover(makeToken('A'), true);
        await vi.advanceTimersByTimeAsync(200);
        const { element } = controller;
        expect(element.id).toBe('token-note-hover');
        expect(element.dataset.theme).toBe('zinc');
        expect(element.style.getPropertyValue('--tnh-font-size')).toBe('14px');
        expect(element.style.getPropertyValue('--tnh-max-width')).toBe('500px');
        expect(element.dataset.placement).toBe('e');
        expect(element.style.left).toBe('160px');
    });

    it('limits the body to the maximum lines and clears the limit for the next tooltip', async () => {
        let current;
        ({ controller, settings: current } = setup({ settings: { maxLines: 12 } }));
        controller.onHover(makeToken('A'), true);
        await vi.advanceTimersByTimeAsync(200);
        const { element } = controller;
        expect(element.dataset.maxLines).toBe('12');
        expect(element.style.getPropertyValue('--tnh-max-lines')).toBe('12');

        current.maxLines = 0;
        controller.onHover(makeToken('B'), true);
        await vi.advanceTimersByTimeAsync(200);
        expect(element.dataset.maxLines).toBeUndefined();
        expect(element.style.getPropertyValue('--tnh-max-lines')).toBe('');
    });

    it('uses a screen corner when configured', async () => {
        ({ controller } = setup({ settings: { screenPosition: 'top-left' } }));
        controller.onHover(makeToken('A'), true);
        await vi.advanceTimersByTimeAsync(200);
        expect(controller.element.dataset.placement).toBe('top-left');
        expect(controller.element.style.left).toBe('10px');
    });

    it('reuses a single element and cleans up on destroy', async () => {
        ({ controller } = setup());
        for (const name of ['A', 'B', 'C']) {
            const token = makeToken(name);
            controller.onHover(token, true);
            await vi.advanceTimersByTimeAsync(200);
            controller.onHover(token, false);
            await vi.advanceTimersByTimeAsync(300);
        }
        expect(document.querySelectorAll('#token-note-hover')).toHaveLength(1);
        controller.destroy();
        expect(document.querySelectorAll('#token-note-hover')).toHaveLength(0);
    });
});
