/** Daggerheart. */
export default {
    id: 'daggerheart',
    types: {
        character: { show: 'pc', notes: 'system.biography.background' },
        adversary: { show: 'npc', notes: 'system.notes' },
        environment: { notes: 'system.notes' },
        companion: {
            show: 'npc',
            render: (actor, h) => h.section(h.t('token-note-hover.Notes.Partner'), h.paragraph(h.get('system.partner.name'))),
        },
    },
};
