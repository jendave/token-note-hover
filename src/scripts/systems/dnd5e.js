/** D&D 5th Edition. */
const NOTES = 'token-note-hover.Notes';

export default {
    id: 'dnd5e',
    types: {
        character: { show: 'pc', notes: 'system.details.biography.value' },
        npc: { show: 'npc', notes: 'system.details.biography.public' },
        vehicle: { notes: 'system.details.biography.value' },
        encounter: { notes: 'system.description.full' },
        group: {
            render: (actor, h) => h.joinHTML(
                h.section(h.t(`${NOTES}.GroupMembers`), h.list(h.toArray(h.get('system.members')).map((m) => m?.actor?.name))),
                h.section(h.t(`${NOTES}.GroupDetails`), h.joinHTML(h.get('system.description.summary'), h.get('system.description.full'))),
            ),
        },
    },
};
