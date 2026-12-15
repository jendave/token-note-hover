import * as html from './html.js';

/**
 * @typedef {'pc'|'npc'|'always'} ShowCategory
 *   Which "Display Notes for PC/NPC Tokens" setting gates an actor type. `always` ignores both.
 */

/**
 * @typedef {object} NotesContext
 * @property {boolean} displayPC          The "Display Notes for PC Tokens" setting.
 * @property {boolean} displayNPC         The "Display Notes for NPC Tokens" setting.
 * @property {boolean} showPrivateNotes   Inverse of the "Hide Private Notes" setting.
 * @property {boolean} isGM               Is the current user a GM?
 * @property {boolean} isOwner            Does the current user own the hovered actor?
 * @property {(key: string) => string} localize  i18n lookup.
 */

/**
 * @typedef {object} TypeDefinition
 * @property {ShowCategory} [show='always']
 * @property {string|string[]} [notes]     Path (or ordered fallback paths) to the public notes field.
 * @property {'html'|'text'} [format='html'] `text` escapes the field and keeps line breaks.
 * @property {string} [gmNotes]            Path to a private notes field.
 * @property {string} [gmNotesLabel]       i18n key for the private notes heading.
 * @property {'gm'|'owner'} [gmNotesVisibleTo='gm']  Who may see the private notes.
 * @property {(actor: object, h: NoteHelpers, ctx: NotesContext) => string|null} [render]
 *   Custom renderer, used instead of `notes`/`gmNotes`.
 */

/**
 * @typedef {object} SystemDefinition
 * @property {string} id                              The Foundry system id.
 * @property {Record<string, TypeDefinition>} types   Keyed by actor type.
 */

export const DEFAULT_GM_NOTES_LABEL = 'token-note-hover.Notes.GMNotes';

/**
 * Read a dot-separated property path from an object without throwing on missing segments.
 *
 * @param {object} object
 * @param {string} path
 * @returns {unknown}
 */
export function getPath(object, path) {
    if (!object || !path) return undefined;
    let target = object;
    for (const key of path.split('.')) {
        if (target === null || target === undefined) return undefined;
        target = target[key];
    }
    return target;
}

/**
 * Is the given display category enabled by the current settings?
 *
 * @param {ShowCategory|undefined} show
 * @param {NotesContext} ctx
 * @returns {boolean}
 */
export function isCategoryEnabled(show, ctx) {
    if (show === 'pc') return Boolean(ctx.displayPC);
    if (show === 'npc') return Boolean(ctx.displayNPC);
    return true;
}

/**
 * May the current user see private notes, given who they are meant for?
 *
 * @param {'gm'|'owner'|undefined} visibleTo
 * @param {NotesContext} ctx
 * @returns {boolean}
 */
export function canSeePrivateNotes(visibleTo, ctx) {
    if (!ctx.showPrivateNotes) return false;
    if (visibleTo === 'owner') return Boolean(ctx.isOwner);
    return Boolean(ctx.isGM);
}

/**
 * Normalise Foundry collections, arrays, Sets and plain objects into an array of values.
 *
 * @param {unknown} value
 * @returns {unknown[]}
 */
export function toArray(value) {
    if (value === null || value === undefined) return [];
    if (Array.isArray(value)) return value;
    if (Array.isArray(value.contents)) return value.contents;
    if (typeof value === 'object' && typeof value[Symbol.iterator] === 'function') {
        return Array.from(value instanceof Map ? value.values() : value);
    }
    if (typeof value === 'object') return Object.values(value);
    return [];
}

/**
 * @typedef {ReturnType<typeof createHelpers>} NoteHelpers
 */

/**
 * Build the helper object passed to custom `render` functions.
 *
 * @param {object} actor
 * @param {NotesContext} ctx
 */
export function createHelpers(actor, ctx) {
    return {
        ...html,
        /** Read a path from the actor. */
        get: (path) => getPath(actor, path),
        /** Read the first non-blank value from a list of paths. */
        first: (...paths) => paths.flat().map((path) => getPath(actor, path)).find((v) => !html.isBlank(v)),
        /** The actor's embedded items as an array. */
        items: () => toArray(actor.items),
        toArray,
        /** Localize an i18n key. */
        t: (key) => ctx.localize(key),
        /** A private notes section, shown only to users allowed to see it. */
        privateSection: (label, value, visibleTo = 'gm') => (
            canSeePrivateNotes(visibleTo, ctx) ? html.section(label, value) : ''
        ),
        ctx,
    };
}

/**
 * Read a notes field using a type definition's `notes` + `format`.
 *
 * @param {NoteHelpers} h
 * @param {TypeDefinition} type
 * @returns {string}
 */
function readNotes(h, type) {
    if (!type.notes) return '';
    const value = h.first(type.notes);
    return type.format === 'text' ? html.textToHTML(value) : html.htmlOrEmpty(value);
}

/**
 * Build the raw (un-enriched) notes HTML for an actor.
 *
 * @param {object} actor
 * @param {SystemDefinition|null} definition
 * @param {NotesContext} ctx
 * @returns {string|null} HTML, or null when nothing should be shown.
 */
export function buildNotes(actor, definition, ctx) {
    if (!actor || !definition) return null;
    const type = definition.types?.[actor.type];
    if (!type) return null;
    if (!isCategoryEnabled(type.show, ctx)) return null;

    const h = createHelpers(actor, ctx);
    let content;
    if (typeof type.render === 'function') {
        content = type.render(actor, h, ctx);
    } else {
        const label = h.t(type.gmNotesLabel ?? DEFAULT_GM_NOTES_LABEL);
        const privateNotes = type.gmNotes ? h.privateSection(label, h.get(type.gmNotes), type.gmNotesVisibleTo) : '';
        content = html.joinHTML(readNotes(h, type), privateNotes);
    }

    return html.isBlank(content) ? null : content;
}
