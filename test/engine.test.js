import { describe, expect, it } from 'vitest';
import { buildNotes, canSeePrivateNotes, getPath, isCategoryEnabled, toArray } from '../src/scripts/notes/engine.js';
import { makeActor, makeCtx } from './helpers.js';

const definition = {
    id: 'test',
    types: {
        character: { show: 'pc', notes: 'system.notes' },
        npc: { show: 'npc', notes: 'system.notes', gmNotes: 'system.secret' },
        owned: { notes: 'system.notes', gmNotes: 'system.secret', gmNotesVisibleTo: 'owner' },
        fallback: { notes: ['system.first', 'system.second'] },
        plain: { notes: 'system.text', format: 'text' },
        custom: { render: (actor, h) => h.section('Custom', h.get('system.value')) },
    },
};

describe('getPath', () => {
    it('reads nested values and tolerates missing segments', () => {
        expect(getPath({ a: { b: { c: 1 } } }, 'a.b.c')).toBe(1);
        expect(getPath({ a: null }, 'a.b.c')).toBeUndefined();
        expect(getPath(undefined, 'a')).toBeUndefined();
    });
});

describe('toArray', () => {
    it('normalises collections', () => {
        expect(toArray(undefined)).toEqual([]);
        expect(toArray([1, 2])).toEqual([1, 2]);
        expect(toArray({ contents: [1] })).toEqual([1]);
        expect(toArray(new Map([['a', 1]]))).toEqual([1]);
        expect(toArray(new Set([1]))).toEqual([1]);
        expect(toArray({ x: 1, y: 2 })).toEqual([1, 2]);
    });
});

describe('isCategoryEnabled / canSeePrivateNotes', () => {
    it('gates by PC/NPC settings', () => {
        const ctx = makeCtx({ displayPC: false, displayNPC: true });
        expect(isCategoryEnabled('pc', ctx)).toBe(false);
        expect(isCategoryEnabled('npc', ctx)).toBe(true);
        expect(isCategoryEnabled(undefined, ctx)).toBe(true);
    });

    it('limits private notes by role and setting', () => {
        expect(canSeePrivateNotes('gm', makeCtx({ isGM: false }))).toBe(false);
        expect(canSeePrivateNotes('gm', makeCtx({ showPrivateNotes: false }))).toBe(false);
        expect(canSeePrivateNotes('owner', makeCtx({ isGM: false, isOwner: true }))).toBe(true);
        expect(canSeePrivateNotes('owner', makeCtx({ isGM: true, isOwner: false }))).toBe(false);
    });
});

describe('buildNotes', () => {
    it('returns null for unknown types, missing actors and missing definitions', () => {
        expect(buildNotes(makeActor({ type: 'vehicle' }), definition, makeCtx())).toBeNull();
        expect(buildNotes(null, definition, makeCtx())).toBeNull();
        expect(buildNotes(makeActor(), null, makeCtx())).toBeNull();
    });

    it('reads the notes field', () => {
        const actor = makeActor({ system: { notes: '<p>Hello</p>' } });
        expect(buildNotes(actor, definition, makeCtx())).toBe('<p>Hello</p>');
    });

    it('respects the PC/NPC display settings', () => {
        const actor = makeActor({ system: { notes: '<p>Hello</p>' } });
        expect(buildNotes(actor, definition, makeCtx({ displayPC: false }))).toBeNull();
    });

    it('returns null when every field is empty', () => {
        expect(buildNotes(makeActor({ system: {} }), definition, makeCtx())).toBeNull();
        expect(buildNotes(makeActor({ type: 'npc', system: { notes: ' ' } }), definition, makeCtx())).toBeNull();
    });

    it('adds GM notes for GMs only', () => {
        const actor = makeActor({ type: 'npc', system: { notes: '<p>Public</p>', secret: '<p>Secret</p>' } });
        expect(buildNotes(actor, definition, makeCtx())).toBe(
            '<p>Public</p><div class="token-note-hover-hud-h3">GMNotes</div><p>Secret</p>',
        );
        expect(buildNotes(actor, definition, makeCtx({ isGM: false }))).toBe('<p>Public</p>');
        expect(buildNotes(actor, definition, makeCtx({ showPrivateNotes: false }))).toBe('<p>Public</p>');
    });

    it('shows GM notes without public notes and never prints "undefined"', () => {
        const actor = makeActor({ type: 'npc', system: { secret: '<p>Secret</p>' } });
        const result = buildNotes(actor, definition, makeCtx());
        expect(result).toBe('<div class="token-note-hover-hud-h3">GMNotes</div><p>Secret</p>');
        expect(result).not.toContain('undefined');
    });

    it('supports owner-visible private notes', () => {
        const actor = makeActor({ type: 'owned', system: { secret: '<p>Mine</p>' } });
        expect(buildNotes(actor, definition, makeCtx({ isGM: false, isOwner: true }))).toContain('Mine');
        expect(buildNotes(actor, definition, makeCtx({ isGM: true, isOwner: false }))).toBeNull();
    });

    it('falls back through multiple paths', () => {
        const actor = makeActor({ type: 'fallback', system: { first: '', second: '<p>Second</p>' } });
        expect(buildNotes(actor, definition, makeCtx())).toBe('<p>Second</p>');
    });

    it('escapes plain-text fields', () => {
        const actor = makeActor({ type: 'plain', system: { text: 'a <b>\nb' } });
        expect(buildNotes(actor, definition, makeCtx())).toBe('a &lt;b&gt;<br>b');
    });

    it('uses custom render functions', () => {
        const actor = makeActor({ type: 'custom', system: { value: '<p>v</p>' } });
        expect(buildNotes(actor, definition, makeCtx())).toBe('<div class="token-note-hover-hud-h3">Custom</div><p>v</p>');
        expect(buildNotes(makeActor({ type: 'custom' }), definition, makeCtx())).toBeNull();
    });
});
