import CONSTANTS from './constants.js';

const ID = CONSTANTS.MODULE_ID;
const key = (name) => `${ID}.Settings.${name}`;

export const PLACEMENTS = ['nw-alt', 'nw', 'n', 'ne', 'ne-alt', 'w', 'e', 'sw-alt', 'sw', 's', 'se', 'se-alt'];

const PLACEMENT_LABELS = {
    'nw-alt': 'north-west-alt',
    nw: 'north-west',
    n: 'north',
    ne: 'north-east',
    'ne-alt': 'north-east-alt',
    w: 'west',
    e: 'east',
    'sw-alt': 'south-west-alt',
    sw: 'south-west',
    s: 'south',
    se: 'south-east',
    'se-alt': 'south-east-alt',
};

export const SCREEN_POSITIONS = ['adjacent-to-token', 'top-left', 'top-right', 'bottom-left', 'bottom-right'];

export const THEMES = [
    'default', 'blue', 'dark', 'green', 'light', 'oceanic', 'orange', 'phosphor', 'purple', 'red', 'yellow', 'zinc',
];

export const HOTKEYS = ['ControlLeft', 'ControlRight', 'AltLeft', 'AltRight', 'MetaLeft', 'MetaRight'];

/**
 * Build a `choices` object mapping each value to its i18n label.
 *
 * @param {string[]} values
 * @param {(value: string) => string} label
 * @returns {Record<string, string>}
 */
function choices(values, label) {
    return Object.fromEntries(values.map((value) => [value, label(value)]));
}

/**
 * Register a setting with the module's naming conventions.
 *
 * @param {string} name      Setting key.
 * @param {string} i18nName  Name of the i18n block under `Settings`.
 * @param {object} config    Remaining setting config.
 */
function register(name, i18nName, config) {
    game.settings.register(ID, name, {
        name: key(`${i18nName}.Name`),
        hint: key(`${i18nName}.Hint`),
        scope: 'client',
        config: true,
        ...config,
    });
}

/**
 * Register all module settings.
 */
export default function registerSettings() {
    register('hoverEnabled', 'HoverEnabled', { type: Boolean, default: true });
    register('displayImages', 'DisplayImages', { type: Boolean, default: true });
    register('displayPC', 'DisplayPC', { type: Boolean, default: true });
    register('displayNPC', 'DisplayNPC', { type: Boolean, default: true });

    register('ownershipPermissionsRequired', 'OwnershipPermissionsRequired', {
        scope: 'world',
        restricted: true,
        type: Number,
        default: 0,
        choices: {
            0: key('OwnershipPermissionsRequired.Choices.None'),
            1: key('OwnershipPermissionsRequired.Choices.Limited'),
            2: key('OwnershipPermissionsRequired.Choices.Observer'),
            3: key('OwnershipPermissionsRequired.Choices.Owner'),
        },
    });

    register('tooltipPlacement', 'TooltipPlacement', {
        type: String,
        default: 'e',
        choices: choices(PLACEMENTS, (p) => key(`TooltipPlacement.Choices.${PLACEMENT_LABELS[p]}`)),
    });

    register('tooltipScreenPosition', 'TooltipScreenPosition', {
        type: String,
        default: 'adjacent-to-token',
        choices: choices(SCREEN_POSITIONS, (p) => key(`TooltipScreenPosition.Choices.${p}`)),
    });

    register('smartPlacement', 'SmartPlacement', { type: Boolean, default: true });

    register('tooltipOpenDelay', 'TooltipOpenDelay', {
        type: Number,
        default: 200,
        range: { min: 100, max: 3000, step: 100 },
    });

    register('tooltipCloseDelay', 'TooltipCloseDelay', {
        type: Number,
        default: 300,
        range: { min: 100, max: 3000, step: 100 },
    });

    register('tooltipColor', 'TooltipColor', {
        type: String,
        default: 'system',
        choices: choices(['system', ...THEMES], (t) => key(`TooltipColor.${t.charAt(0).toUpperCase()}${t.slice(1)}`)),
    });

    register('fontSize', 'FontSize', { type: String, default: '1rem' });
    register('maxWidth', 'MaxWidth', { type: Number, default: 800 });
    register('maxLines', 'MaxLines', {
        type: Number,
        default: 0,
        range: { min: 0, max: 100, step: 1 },
    });
    register('useMousePositionForCoordinates', 'UseMousePositionForCoordinates', { type: Boolean, default: false });
    register('showTitle', 'ShowTitle', { type: Boolean, default: true });
    register('hidePrivateNotes', 'HidePrivateNotes', { type: Boolean, default: false });
    register('useHotkeyToOpenTooltip', 'UseHotkeyToOpenTooltip', { type: Boolean, default: false });

    register('hotkeyToOpenTooltip', 'HotkeyToOpenTooltip', {
        type: String,
        default: 'ControlLeft',
        choices: choices(HOTKEYS, (k) => key(`HotkeyToOpenTooltip.Choices.${k}`)),
    });
}

/**
 * @typedef {object} TooltipSettings
 * @property {boolean} hoverEnabled
 * @property {number} ownershipPermissionsRequired
 * @property {string} placement
 * @property {string} screenPosition
 * @property {boolean} smartPlacement
 * @property {number} openDelay
 * @property {number} closeDelay
 * @property {string} theme
 * @property {string} fontSize
 * @property {number} maxWidth
 * @property {number} maxLines  Visible body lines before scrolling; 0 keeps the default height.
 * @property {boolean} useMousePosition
 * @property {boolean} showTitle
 * @property {boolean} useHotkey
 * @property {string} hotkey
 */

/**
 * Read the tooltip settings once, validating values that may have been stored by older versions.
 *
 * @param {(name: string) => unknown} get  Setting accessor, e.g. `(n) => game.settings.get(ID, n)`.
 * @returns {TooltipSettings}
 */
export function readTooltipSettings(get) {
    const oneOf = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);
    const number = (value, fallback) => (Number.isFinite(Number(value)) ? Number(value) : fallback);
    return {
        hoverEnabled: Boolean(get('hoverEnabled')),
        ownershipPermissionsRequired: number(get('ownershipPermissionsRequired'), 0),
        placement: oneOf(get('tooltipPlacement'), PLACEMENTS, 'e'),
        screenPosition: oneOf(get('tooltipScreenPosition'), SCREEN_POSITIONS, 'adjacent-to-token'),
        smartPlacement: Boolean(get('smartPlacement')),
        openDelay: number(get('tooltipOpenDelay'), 200),
        closeDelay: number(get('tooltipCloseDelay'), 300),
        theme: String(get('tooltipColor') ?? 'system'),
        fontSize: String(get('fontSize') || '1rem'),
        maxWidth: number(get('maxWidth'), 800),
        maxLines: Math.max(0, Math.floor(number(get('maxLines'), 0))),
        useMousePosition: Boolean(get('useMousePositionForCoordinates')),
        showTitle: Boolean(get('showTitle')),
        useHotkey: Boolean(get('useHotkeyToOpenTooltip')),
        hotkey: String(get('hotkeyToOpenTooltip') ?? 'ControlLeft'),
    };
}
