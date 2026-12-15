/** Draw Steel. */
const NOTES = 'token-note-hover.Notes';
const biography = {
    notes: 'system.biography.value',
    gmNotes: 'system.biography.director',
    gmNotesLabel: `${NOTES}.DirectorNotes`,
};

export default {
    id: 'draw-steel',
    types: {
        hero: { show: 'pc', ...biography },
        npc: { show: 'npc', ...biography },
        object: { show: 'npc', ...biography },
        retainer: { show: 'npc', ...biography },
        party: {
            show: 'pc',
            render: (actor, h) => h.joinHTML(
                h.section(h.t(`${NOTES}.PartyMembers`), h.list(h.toArray(h.get('system.members')).map((m) => m?.actor?.name))),
                h.section(h.t(`${NOTES}.PartyDetails`), h.get('system.description.value')),
            ),
        },
    },
};
