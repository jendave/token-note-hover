import { readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildNotes } from '../src/scripts/notes/engine.js';
import { loadSystemDefinition, SYSTEM_LOADERS } from '../src/scripts/systems/index.js';
import { makeActor, makeCtx, setPath } from './helpers.js';

const SYSTEM_IDS = Object.keys(SYSTEM_LOADERS);
const definitions = Object.fromEntries(
    await Promise.all(SYSTEM_IDS.map(async (id) => [id, await loadSystemDefinition(id)])),
);

/** Every (system, actor type) pair, for table-driven tests. */
const ALL_TYPES = SYSTEM_IDS.flatMap((id) => (
    Object.entries(definitions[id].types).map(([type, typeDef]) => ({ id, type, typeDef }))
));

/** Path-based types only (custom renderers have their own fixtures below). */
const PATH_TYPES = ALL_TYPES.filter(({ typeDef }) => !typeDef.render);

const notes = (id, actor, ctx = makeCtx()) => buildNotes(actor, definitions[id], ctx);

describe('system registry', () => {
    it('registers every file in src/scripts/systems', () => {
        const files = readdirSync(path.join(process.cwd(), 'src/scripts/systems'))
            .filter((file) => file.endsWith('.js') && file !== 'index.js');
        expect(SYSTEM_IDS.length).toBe(files.length);
    });

    it.each(SYSTEM_IDS)('%s: definition id matches its registry key', (id) => {
        expect(definitions[id]?.id).toBe(id);
    });

    it('returns null for unsupported systems', async () => {
        expect(await loadSystemDefinition('not-a-real-system')).toBeNull();
    });

    it.each(ALL_TYPES)('$id/$type: has a valid shape', ({ typeDef }) => {
        expect(['pc', 'npc', 'always', undefined]).toContain(typeDef.show);
        expect(['html', 'text', undefined]).toContain(typeDef.format);
        expect(['gm', 'owner', undefined]).toContain(typeDef.gmNotesVisibleTo);
        expect(Boolean(typeDef.render || typeDef.notes || typeDef.gmNotes)).toBe(true);
    });
});

describe('every actor type', () => {
    it.each(ALL_TYPES)('$id/$type: an actor with no data renders nothing and does not throw', ({ id, type }) => {
        expect(notes(id, makeActor({ type, system: {}, items: [] }))).toBeNull();
    });

    it.each(ALL_TYPES)('$id/$type: an actor with a null system does not throw', ({ id, type }) => {
        expect(() => notes(id, makeActor({ type, system: null, items: undefined }))).not.toThrow();
    });

    it.each(ALL_TYPES.filter(({ typeDef }) => typeDef.show))(
        '$id/$type: hidden when its display setting is off',
        ({ id, type, typeDef }) => {
            const actor = makeActor({ type, system: {} });
            fillAllPaths(actor, typeDef);
            const ctx = makeCtx(typeDef.show === 'pc' ? { displayPC: false } : { displayNPC: false });
            expect(notes(id, actor, ctx)).toBeNull();
        },
    );
});

/**
 * Fill every path a type definition reads with a recognisable marker.
 */
function fillAllPaths(actor, typeDef) {
    const paths = [typeDef.notes, typeDef.gmNotes].flat().filter(Boolean);
    for (const path of paths) setPath(actor, path, `<p>MARK:${path}</p>`);
    return paths;
}

describe('path-based types', () => {
    it.each(PATH_TYPES.filter(({ typeDef }) => typeDef.notes))('$id/$type: shows its notes field', ({ id, type, typeDef }) => {
        const actor = makeActor({ type, system: {} });
        const [path] = [typeDef.notes].flat();
        setPath(actor, path, '<p>Public note</p>');
        const result = notes(id, actor);
        expect(result).toContain('Public note');
        expect(result).not.toMatch(/undefined|null/);
    });

    it.each(PATH_TYPES.filter(({ typeDef }) => typeDef.gmNotes))(
        '$id/$type: private notes are visible only to the right users',
        ({ id, type, typeDef }) => {
            const actor = makeActor({ type, system: {} });
            setPath(actor, typeDef.gmNotes, '<p>Private note</p>');
            const allowed = typeDef.gmNotesVisibleTo === 'owner'
                ? makeCtx({ isGM: false, isOwner: true })
                : makeCtx({ isGM: true, isOwner: false });
            const denied = typeDef.gmNotesVisibleTo === 'owner'
                ? makeCtx({ isGM: true, isOwner: false })
                : makeCtx({ isGM: false, isOwner: true });

            const shown = notes(id, actor, allowed);
            expect(shown).toContain('Private note');
            expect(shown).not.toMatch(/undefined|null/);
            expect(notes(id, actor, denied) ?? '').not.toContain('Private note');
            expect(notes(id, actor, { ...allowed, showPrivateNotes: false }) ?? '').not.toContain('Private note');
        },
    );
});

describe('gating fixes', () => {
    it.each([
        ['tor2e', 'adversary'],
        ['mutant-year-zero', 'npc'],
        ['cyberpunk-red-core', 'demon'],
        ['cyberpunk-red-core', 'blackIce'],
        ['shadowrun5e', 'ic'],
    ])('%s/%s follows the NPC setting', (id, type) => {
        expect(definitions[id].types[type].show).toBe('npc');
    });

    it.each([
        ['dcc', 'Party'],
        ['worldofdarkness', 'Changeling'],
    ])('%s/%s follows the PC setting', (id, type) => {
        expect(definitions[id].types[type].show).toBe('pc');
    });

    it('cyberpunk containers are always shown', () => {
        expect(definitions['cyberpunk-red-core'].types.container.show).toBeUndefined();
    });

    it.each(['vtm5e', 'wod5e'])('%s private notes are for the actor owner, not any user', (id) => {
        const actor = makeActor({ type: 'vampire', system: { privatenotes: '<p>Mine</p>' } });
        expect(notes(id, actor, makeCtx({ isGM: false, isOwner: false }))).toBeNull();
        expect(notes(id, actor, makeCtx({ isGM: false, isOwner: true }))).toContain('Mine');
    });

    it.each([['D35E', 'npc'], ['lancer', 'npc']])('%s/%s notes stay GM-only', (id, type) => {
        const path = definitions[id].types[type].gmNotes;
        const actor = makeActor({ type, system: {} });
        setPath(actor, path, '<p>GM content</p>');
        expect(notes(id, actor, makeCtx({ isGM: false }))).toBeNull();
        expect(notes(id, actor, makeCtx({ isGM: true }))).toContain('GM content');
    });
});

describe('foundry-ironsworn', () => {
    const id = 'foundry-ironsworn';
    const character = (sheet, system) => makeActor({
        type: 'character',
        system,
        getFlag: (scope, key) => (scope === 'core' && key === 'sheetClass' ? sheet : undefined),
    });

    it('uses biography on the Ironsworn sheet', () => {
        const actor = character('ironsworn.IronswornCharacterSheetV2', { biography: '<p>Bio</p>', notes: '<p>Notes</p>' });
        expect(notes(id, actor)).toBe('<p>Bio</p>');
    });

    it('uses notes on the Starforged sheet', () => {
        const actor = character('ironsworn.StarforgedCharacterSheet', { biography: '<p>Bio</p>', notes: '<p>Notes</p>' });
        expect(notes(id, actor)).toBe('<p>Notes</p>');
    });

    it('detects the sheet from the live sheet class when no sheet is chosen explicitly', () => {
        const actor = makeActor({
            type: 'character',
            system: { biography: '<p>Bio</p>', notes: '<p>Notes</p>' },
            getFlag: () => undefined,
            sheet: { constructor: { name: '_StarforgedCharacterSheet' } },
        });
        expect(notes(id, actor)).toBe('<p>Notes</p>');
    });

    it('falls back to the other field when the preferred one is empty (e.g. compact sheet)', () => {
        const actor = character('ironsworn.CompactPCSheet', { biography: '', notes: '<p>Notes</p>' });
        expect(notes(id, actor)).toBe('<p>Notes</p>');
    });

    it('joins foe descriptions instead of passing an array', () => {
        const actor = makeActor({
            type: 'foe',
            items: [{ system: { description: '<p>Fangs</p>' } }, { system: { description: '<p>Claws</p>' } }, { system: {} }],
        });
        expect(notes(id, actor)).toBe('<p>Fangs</p><p>Claws</p>');
    });

    it('renders locations with a well-formed type line', () => {
        const actor = makeActor({ type: 'location', system: { klass: 'desert', subtype: 'planet', description: '<p>Hot</p>' } });
        expect(notes(id, actor)).toBe('<p><strong>LocationType:</strong> Desert planet</p><p>Hot</p>');
    });

    it('omits the "star" subtype and tolerates a missing klass', () => {
        const actor = makeActor({ type: 'location', system: { klass: null, subtype: 'star', description: '<p>Bright</p>' } });
        expect(notes(id, actor)).toBe('<p>Bright</p>');
    });

    it('renders treasuries and escapes item names', () => {
        const actor = makeActor({
            type: 'treasury',
            system: { ship: 'Wayfinder', commander: '', upkeep: '3', biography: '<p>Bio</p>' },
            items: [{ name: 'Fuel <cells>' }, { name: 'Rations' }],
        });
        expect(notes(id, actor)).toBe(
            '<p><strong>Ship:</strong> Wayfinder</p><p><strong>Upkeep:</strong> 3</p>'
            + '<ul><li>Fuel &lt;cells&gt;</li><li>Rations</li></ul><p>Bio</p>',
        );
    });
});

describe('custom renderers', () => {
    it('blades-in-the-dark: factions list items, clocks show progress', () => {
        const factions = makeActor({
            type: 'factions',
            items: [{ name: 'Red Sashes', system: { description: '<p>Swordsmen</p>' } }],
        });
        expect(notes('blades-in-the-dark', factions)).toBe(
            '<div class="token-note-hover-hud-h3">Red Sashes</div><p>Swordsmen</p>',
        );
        expect(notes('blades-in-the-dark', makeActor({ type: '🕛 clock', system: { value: 2, type: 6 } }))).toBe('<p>2 / 6</p>');
    });

    it('blades-in-the-dark: plain-text descriptions are escaped', () => {
        const actor = makeActor({ type: 'character', system: { description: 'Tall & <quiet>\nScarred' } });
        expect(notes('blades-in-the-dark', actor)).toBe('Tall &amp; &lt;quiet&gt;<br>Scarred');
    });

    it('cairn: uses Role for NPCs and Background for characters', () => {
        const system = { background: 'Thief', biography: '<p>Bio</p>', notes: '<p>N</p>' };
        expect(notes('cairn', makeActor({ type: 'character', system }))).toBe(
            '<p><strong>Background:</strong> Thief</p>'
            + '<div class="token-note-hover-hud-h3">Description</div><p>Bio</p>'
            + '<div class="token-note-hover-hud-h3">Notes</div><p>N</p>',
        );
        expect(notes('cairn', makeActor({ type: 'npc', system: { background: 'Guard' } }))).toBe(
            '<p><strong>Role:</strong> Guard</p>',
        );
    });

    it('CoC7: renders titled biography sections and skips empty ones', () => {
        const actor = makeActor({
            type: 'character',
            system: { biography: [{ title: 'Ideology', value: '<p>Faith</p>' }, { title: 'Empty', value: '' }] },
        });
        expect(notes('CoC7', actor)).toBe('<div class="token-note-hover-hud-h3">Ideology</div><p>Faith</p>');
    });

    it('cyberpunk-red-core: containers list their items', () => {
        const actor = makeActor({ type: 'container', items: [{ name: 'Medkit', type: 'gear' }] });
        expect(notes('cyberpunk-red-core', actor)).toBe('<div class="token-note-hover-hud-h3">Medkit</div><p>gear</p>');
    });

    it('daggerheart: companions show their partner, or nothing if unpartnered', () => {
        const actor = makeActor({ type: 'companion', system: { partner: { name: 'Ava' } } });
        expect(notes('daggerheart', actor)).toBe('<div class="token-note-hover-hud-h3">Partner</div><p>Ava</p>');
        expect(notes('daggerheart', makeActor({ type: 'companion', system: { partner: null } }))).toBeNull();
    });

    it('dnd5e: groups list members, skipping deleted actors', () => {
        const actor = makeActor({
            type: 'group',
            system: {
                members: [{ actor: { name: 'Bree' } }, { actor: null }],
                description: { summary: '<p>Heroes</p>' },
            },
        });
        expect(notes('dnd5e', actor)).toBe(
            '<div class="token-note-hover-hud-h3">GroupMembers</div><ul><li>Bree</li></ul>'
            + '<div class="token-note-hover-hud-h3">GroupDetails</div><p>Heroes</p>',
        );
    });

    it('draw-steel: parties list members from a collection, with director notes on heroes', () => {
        const party = makeActor({ type: 'party', system: { members: { contents: [{ actor: { name: 'Kel' } }, {}] } } });
        expect(notes('draw-steel', party)).toBe('<div class="token-note-hover-hud-h3">PartyMembers</div><ul><li>Kel</li></ul>');

        const hero = makeActor({ type: 'hero', system: { biography: { director: '<p>Plot</p>' } } });
        expect(notes('draw-steel', hero)).toBe('<div class="token-note-hover-hud-h3">DirectorNotes</div><p>Plot</p>');
    });

    it('fate-core-official: GM-flagged notes are GM-only', () => {
        const system = { details: { notes: { value: '<p>Aspects</p>', GM: true } } };
        const actor = makeActor({ type: 'fate-core-official', system });
        expect(notes('fate-core-official', actor, makeCtx({ isGM: false }))).toBeNull();
        expect(notes('fate-core-official', actor, makeCtx({ isGM: true }))).toContain('Aspects');

        const open = makeActor({ type: 'fate-core-official', system: { details: { notes: { value: '<p>Open</p>' } } } });
        expect(notes('fate-core-official', open, makeCtx({ isGM: false }))).toBe('<p>Open</p>');
    });

    it('gurps: renders keyed notes', () => {
        const actor = makeActor({ type: 'character', system: { notes: { '00001': { title: 'Quirk', notes: 'Hums' } } } });
        expect(notes('gurps', actor)).toBe('<div class="token-note-hover-hud-h3">Quirk</div><p>Hums</p>');
    });

    it('pf2e: parties list member names; NPCs include private notes for GMs', () => {
        const party = makeActor({ type: 'party', members: [{ name: 'Seelah' }, { name: 'Ezren' }] });
        expect(notes('pf2e', party)).toBe(
            '<div class="token-note-hover-hud-h3">PartyMembers</div><ul><li>Seelah</li><li>Ezren</li></ul>',
        );
        const npc = makeActor({ type: 'npc', system: { details: { publicNotes: '<p>P</p>', privateNotes: '<p>S</p>' } } });
        expect(notes('pf2e', npc, makeCtx({ isGM: false }))).toBe('<p>P</p>');
        expect(notes('pf2e', npc, makeCtx({ isGM: true }))).toContain('<p>S</p>');
    });

    it('universal-tabletop-system: tokens and chess pieces', () => {
        const token = makeActor({ type: 'token', system: { resource: { value: 3, max: 5 } } });
        expect(notes('universal-tabletop-system', token)).toBe(
            '<div class="token-note-hover-hud-h3">Resource</div>'
            + '<p><strong>Value:</strong> 3</p><p><strong>Max:</strong> 5</p>',
        );
        const chess = makeActor({ type: 'chess', system: { piece: 'knight' } });
        expect(notes('universal-tabletop-system', chess)).toBe('<div class="token-note-hover-hud-h3">Piece</div><p>Knight</p>');
        expect(notes('universal-tabletop-system', makeActor({ type: 'token', system: { resource: null } }))).toBeNull();
    });
});
