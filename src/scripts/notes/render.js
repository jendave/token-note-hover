import CONSTANTS from '../constants.js';
import { buildNotes } from './engine.js';
import { isBlank, stripImages } from './html.js';

/**
 * @typedef {object} RenderOptions
 * @property {import('./engine.js').SystemDefinition|null} definition  The active system's definition.
 * @property {boolean} displayImages
 * @property {boolean} displayPC
 * @property {boolean} displayNPC
 * @property {boolean} showPrivateNotes
 * @property {boolean} isGM
 * @property {(key: string) => string} localize
 * @property {(content: string, options: object) => Promise<string>} enrich  TextEditor.enrichHTML.
 * @property {(hook: string, ...args: unknown[]) => void} callHook             Hooks.callAll.
 */

/**
 * Produce the final tooltip body HTML for an actor.
 *
 * Pipeline: system definition -> `tokenNoteHover.createContent` hook -> a single enrichHTML pass
 * (with secrets visible only to owners) -> optional image removal.
 *
 * @param {object} actor
 * @param {RenderOptions} options
 * @returns {Promise<string|null>} HTML, or null when there is nothing to show.
 */
export async function renderNotes(actor, options) {
    if (!actor) return null;

    const isOwner = Boolean(actor.isOwner);
    const content = buildNotes(actor, options.definition, {
        displayPC: options.displayPC,
        displayNPC: options.displayNPC,
        showPrivateNotes: options.showPrivateNotes,
        isGM: options.isGM,
        isOwner,
        localize: options.localize,
    });

    // Public API: other modules may replace or extend the content. The object is mutable on purpose.
    // An empty string (not null) lets listeners append with `+` without producing "null".
    const callData = { content: content ?? '' };
    options.callHook(CONSTANTS.HOOK_CREATE_CONTENT, actor, options.displayImages, callData);
    if (isBlank(callData.content)) return null;

    let enriched = await options.enrich(String(callData.content), {
        secrets: isOwner,
        documents: true,
        links: true,
        rolls: true,
        relativeTo: actor,
    });

    if (!options.displayImages) enriched = stripImages(enriched);
    return isBlank(enriched) ? null : enriched;
}

/**
 * Build {@link RenderOptions} from the live Foundry environment.
 *
 * @param {import('../systems/index.js').SystemDefinition|null} definition
 * @returns {RenderOptions}
 */
export function foundryRenderOptions(definition) {
    const setting = (key) => game.settings.get(CONSTANTS.MODULE_ID, key);
    const TextEditor = foundry.applications.ux.TextEditor.implementation;
    return {
        definition,
        displayImages: setting('displayImages'),
        displayPC: setting('displayPC'),
        displayNPC: setting('displayNPC'),
        showPrivateNotes: !setting('hidePrivateNotes'),
        isGM: game.user.isGM,
        localize: (key) => game.i18n.localize(key),
        enrich: (content, opts) => TextEditor.enrichHTML(content, opts),
        callHook: (hook, ...args) => Hooks.callAll(hook, ...args),
    };
}
