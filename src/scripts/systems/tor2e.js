/** The One Ring 2nd Edition. */
const lore = {
    show: 'npc',
    notes: 'system.description.value',
    gmNotes: 'system.notes.value',
    gmNotesLabel: 'token-note-hover.Notes.Notes',
};

export default {
    id: 'tor2e',
    types: {
        character: { show: 'pc', notes: 'system.history.notes.value' },
        adversary: { show: 'npc', notes: 'system.description.value' },
        npc: { show: 'npc', notes: 'system.description.value' },
        community: lore,
        lore,
    },
};
