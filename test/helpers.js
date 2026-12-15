/**
 * Test doubles for the small slice of Foundry the module touches.
 */

/**
 * Set a dot-separated path on an object, creating intermediate objects.
 *
 * @param {object} target
 * @param {string} path
 * @param {unknown} value
 * @returns {object} The target.
 */
export function setPath(target, path, value) {
    const keys = path.split('.');
    let node = target;
    for (const key of keys.slice(0, -1)) {
        node[key] ??= {};
        node = node[key];
    }
    node[keys.at(-1)] = value;
    return target;
}

/**
 * Build a fake actor.
 *
 * @param {object} [overrides]
 * @returns {object}
 */
export function makeActor({ type = 'character', system = {}, items = [], isOwner = true, ...rest } = {}) {
    return { name: 'Test Actor', type, system, items, isOwner, permission: 3, ...rest };
}

/** Localize by returning the last segment of the key, so tests can assert on readable labels. */
export const localize = (key) => key.split('.').at(-1);

/**
 * A notes context with everything enabled for a GM who owns the actor.
 *
 * @param {object} [overrides]
 */
export function makeCtx(overrides = {}) {
    return {
        displayPC: true,
        displayNPC: true,
        showPrivateNotes: true,
        isGM: true,
        isOwner: true,
        localize,
        ...overrides,
    };
}

/**
 * Mimic TextEditor.enrichHTML's secret handling: without `secrets`, unrevealed
 * `section.secret` blocks are removed. Records every call.
 */
export function makeEnricher() {
    const calls = [];
    const enrich = async (content, options = {}) => {
        calls.push({ content, options });
        const template = document.createElement('template');
        template.innerHTML = content;
        if (!options.secrets) {
            template.content.querySelectorAll('section.secret:not(.revealed)').forEach((el) => el.remove());
        }
        return template.innerHTML;
    };
    return { enrich, calls };
}

/**
 * Render options for `renderNotes` with sensible defaults.
 *
 * @param {object} [overrides]
 */
export function makeRenderOptions(overrides = {}) {
    const { enrich, calls } = makeEnricher();
    const hookCalls = [];
    return {
        options: {
            definition: null,
            displayImages: true,
            displayPC: true,
            displayNPC: true,
            showPrivateNotes: true,
            isGM: true,
            localize,
            enrich,
            callHook: (...args) => hookCalls.push(args),
            ...overrides,
        },
        enrichCalls: calls,
        hookCalls,
    };
}
