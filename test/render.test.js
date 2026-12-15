import { describe, expect, it } from 'vitest';
import { renderNotes } from '../src/scripts/notes/render.js';
import { makeActor, makeRenderOptions } from './helpers.js';

const definition = {
    id: 'test',
    types: { character: { notes: 'system.notes' } },
};

const SECRET_NOTES = '<p>Public</p><section class="secret"><p>Secret</p></section>';

describe('renderNotes', () => {
    it('shows secrets to owners', async () => {
        const { options } = makeRenderOptions({ definition });
        const actor = makeActor({ system: { notes: SECRET_NOTES }, isOwner: true });
        expect(await renderNotes(actor, options)).toContain('Secret');
    });

    it('hides secrets from non-owners', async () => {
        const { options } = makeRenderOptions({ definition });
        const actor = makeActor({ system: { notes: SECRET_NOTES }, isOwner: false });
        const html = await renderNotes(actor, options);
        expect(html).toContain('Public');
        expect(html).not.toContain('Secret');
    });

    it('enriches exactly once, relative to the actor', async () => {
        // The old code enriched a second time without `secrets`, stripping secrets for everyone.
        const { options, enrichCalls } = makeRenderOptions({ definition });
        const actor = makeActor({ system: { notes: SECRET_NOTES } });
        await renderNotes(actor, options);
        expect(enrichCalls).toHaveLength(1);
        expect(enrichCalls[0].options).toMatchObject({ secrets: true, relativeTo: actor });
    });

    it('strips images after enrichment when images are disabled', async () => {
        const { options } = makeRenderOptions({ definition, displayImages: false });
        const actor = makeActor({ system: { notes: '<p>A <img src="x.png"> B</p>' } });
        expect(await renderNotes(actor, options)).toBe('<p>A  B</p>');
    });

    it('returns null when there is nothing to show', async () => {
        const { options, enrichCalls } = makeRenderOptions({ definition });
        expect(await renderNotes(makeActor({ system: {} }), options)).toBeNull();
        expect(await renderNotes(null, options)).toBeNull();
        expect(enrichCalls).toHaveLength(0);
    });

    describe('tokenNoteHover.createContent hook', () => {
        it('is called with the actor, image setting and a mutable content object', async () => {
            const { options, hookCalls } = makeRenderOptions({ definition });
            const actor = makeActor({ system: { notes: '<p>N</p>' } });
            await renderNotes(actor, options);
            expect(hookCalls).toEqual([['tokenNoteHover.createContent', actor, true, { content: '<p>N</p>' }]]);
        });

        it('can supply content for unsupported systems', async () => {
            const { options } = makeRenderOptions({
                definition: null,
                callHook: (hook, actor, displayImages, data) => { data.content = `<p>${actor.system.bio}</p>`; },
            });
            expect(await renderNotes(makeActor({ system: { bio: 'From hook' } }), options)).toBe('<p>From hook</p>');
        });

        it('content from the hook is enriched and image-filtered too', async () => {
            const { options, enrichCalls } = makeRenderOptions({
                definition,
                displayImages: false,
                callHook: (hook, actor, displayImages, data) => { data.content += '<img src="hook.png"><p>Extra</p>'; },
            });
            const html = await renderNotes(makeActor({ system: { notes: '<p>N</p>' } }), options);
            expect(html).toBe('<p>N</p><p>Extra</p>');
            expect(enrichCalls[0].content).toContain('Extra');
        });

        it('passes an empty string when the system has no notes, so appending is safe', async () => {
            const { options } = makeRenderOptions({
                definition,
                callHook: (hook, actor, displayImages, data) => { data.content = data.content + '<p>GM note</p>'; },
            });
            expect(await renderNotes(makeActor({ system: {} }), options)).toBe('<p>GM note</p>');
        });

        it('can clear the content', async () => {
            const { options } = makeRenderOptions({
                definition,
                callHook: (hook, actor, displayImages, data) => { data.content = null; },
            });
            expect(await renderNotes(makeActor({ system: { notes: '<p>N</p>' } }), options)).toBeNull();
        });
    });
});
