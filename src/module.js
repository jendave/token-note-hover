import CONSTANTS from './scripts/constants.js';
import registerSettings, { readTooltipSettings } from './scripts/settings.js';
import { foundryRenderOptions, renderNotes } from './scripts/notes/render.js';
import { loadSystemDefinition } from './scripts/systems/index.js';
import TooltipController from './scripts/tooltip/TooltipController.js';

/** @type {Promise<import('./scripts/notes/engine.js').SystemDefinition|null>|null} */
let definitionPromise = null;

/** @type {TooltipController|null} */
let controller = null;

const setting = (name) => game.settings.get(CONSTANTS.MODULE_ID, name);

/**
 * Lazily load the active system's definition once.
 *
 * @returns {Promise<import('./scripts/notes/engine.js').SystemDefinition|null>}
 */
function systemDefinition() {
    definitionPromise ??= loadSystemDefinition(game.system.id).catch((error) => {
        console.error(`${CONSTANTS.MODULE_TITLE} | Failed to load support for system "${game.system.id}"`, error);
        return null;
    });
    return definitionPromise;
}

/**
 * Resolve the "system" theme to a concrete theme name.
 *
 * @param {string} theme
 * @returns {string}
 */
function resolveTheme(theme) {
    if (theme !== 'system') return theme;
    if (game.system.id === 'foundry-ironsworn' && game.settings.settings.has('foundry-ironsworn.color-scheme')) {
        return game.settings.get('foundry-ironsworn', 'color-scheme') || 'default';
    }
    return 'default';
}

/**
 * The token's bounds (or the mouse position) in viewport coordinates.
 *
 * @param {object} token
 * @param {import('./scripts/settings.js').TooltipSettings} settings
 * @returns {import('./scripts/tooltip/position.js').Rect}
 */
function anchorRect(token, settings) {
    if (settings.useMousePosition) {
        const { x, y } = canvas.clientCoordinatesFromCanvas(canvas.mousePosition);
        return { left: x, top: y, width: 0, height: 0 };
    }
    const topLeft = canvas.clientCoordinatesFromCanvas({ x: token.x, y: token.y });
    const bottomRight = canvas.clientCoordinatesFromCanvas({ x: token.x + token.w, y: token.y + token.h });
    return { left: topLeft.x, top: topLeft.y, width: bottomRight.x - topLeft.x, height: bottomRight.y - topLeft.y };
}

/**
 * Width taken by the sidebar on the right of the screen.
 *
 * @returns {number}
 */
function sidebarInset() {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return 0;
    return Math.max(0, window.innerWidth - sidebar.getBoundingClientRect().left);
}

/**
 * Render the tooltip content for a token.
 *
 * @param {object} token
 * @returns {Promise<import('./scripts/tooltip/TooltipController.js').TooltipContent|null>}
 */
async function renderContent(token) {
    const { actor } = token;
    const html = await renderNotes(actor, foundryRenderOptions(await systemDefinition()));
    return html ? { title: actor.name, html } : null;
}

/**
 * @returns {TooltipController}
 */
function getController() {
    controller ??= new TooltipController({
        getSettings: () => readTooltipSettings(setting),
        renderContent,
        getAnchorRect: anchorRect,
        getRightInset: sidebarInset,
        isKeyHeld: (code) => game.keyboard?.downKeys?.has(code) ?? false,
        resolveTheme,
    });
    return controller;
}

const hide = () => controller?.hide();

Hooks.once('init', () => {
    registerSettings();
});

Hooks.once('ready', () => {
    systemDefinition();
});

Hooks.on('hoverToken', (token, hovered) => getController().onHover(token, hovered));

for (const hook of ['controlToken', 'renderTokenHUD', 'canvasPan', 'canvasTearDown', 'deleteToken']) {
    Hooks.on(hook, hide);
}
