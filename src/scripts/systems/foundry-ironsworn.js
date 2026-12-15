/** Ironsworn & Starforged (foundry-ironsworn). */
const NOTES = 'token-note-hover.Notes';

/**
 * Is the character using a Starforged sheet? Checks the explicitly chosen sheet first so the
 * sheet does not have to be instantiated, then falls back to the live sheet's class name.
 *
 * @param {object} actor
 * @returns {boolean}
 */
function usesStarforgedSheet(actor) {
    const sheetClass = actor.getFlag?.('core', 'sheetClass') || actor.sheet?.constructor?.name || '';
    return /starforged/i.test(sheetClass);
}

/**
 * Character notes live in `notes` (Starforged sheet) or `biography` (Ironsworn sheet). Prefer the
 * field matching the sheet, but fall back to the other so compact or renamed sheets still work.
 */
function renderCharacter(actor, h) {
    const order = usesStarforgedSheet(actor)
        ? ['system.notes', 'system.biography']
        : ['system.biography', 'system.notes'];
    return h.first(order);
}

function renderLocation(actor, h) {
    const subtype = h.get('system.subtype');
    const locationType = [h.capitalize(h.get('system.klass')), subtype === 'star' ? '' : subtype]
        .filter((part) => !h.isBlank(part))
        .join(' ');
    return h.joinHTML(h.labelled(h.t(`${NOTES}.LocationType`), locationType), h.get('system.description'));
}

function renderTreasury(actor, h) {
    return h.joinHTML(
        h.labelled(h.t(`${NOTES}.Ship`), h.get('system.ship')),
        h.labelled(h.t(`${NOTES}.Commander`), h.get('system.commander')),
        h.labelled(h.t(`${NOTES}.Upkeep`), h.get('system.upkeep')),
        h.list(h.items().map((item) => item?.name)),
        h.get('system.biography'),
    );
}

export default {
    id: 'foundry-ironsworn',
    types: {
        character: { show: 'pc', render: renderCharacter },
        foe: { show: 'npc', render: (actor, h) => h.joinHTML(h.items().map((item) => item?.system?.description)) },
        starship: { notes: 'system.notes' },
        shared: { notes: 'system.biography' },
        site: { notes: 'system.description' },
        location: { render: renderLocation },
        treasury: { render: renderTreasury },
        'starforged-custom-oracles.faction': { notes: 'system.description' },
    },
};
