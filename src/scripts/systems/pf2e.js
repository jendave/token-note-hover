/** Pathfinder 2nd Edition. */
const description = { notes: 'system.details.description' };

export default {
    id: 'pf2e',
    types: {
        character: { show: 'pc', notes: 'system.details.biography.appearance' },
        npc: { show: 'npc', notes: 'system.details.publicNotes', gmNotes: 'system.details.privateNotes' },
        familiar: { notes: 'system.details.creature.value' },
        vehicle: description,
        loot: description,
        hazard: description,
        army: description,
        party: {
            render: (actor, h) => h.section(
                h.t('token-note-hover.Notes.PartyMembers'),
                h.list(h.toArray(actor.members).map((member) => member?.name)),
            ),
        },
    },
};
