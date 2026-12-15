/** World of Darkness 5th Edition. Private notes are visible to the actor's owners. */
const notes = {
    notes: 'system.notes',
    gmNotes: 'system.privatenotes',
    gmNotesLabel: 'token-note-hover.Notes.PrivateNotes',
    gmNotesVisibleTo: 'owner',
};

export const wod5eTypes = {
    mortal: { show: 'pc', ...notes },
    vampire: { show: 'pc', ...notes },
    werewolf: { show: 'pc', ...notes },
    hunter: { show: 'pc', ...notes },
    group: { show: 'pc', ...notes },
    ghoul: { show: 'npc', ...notes },
    spc: { show: 'npc', ...notes },
};

export default {
    id: 'wod5e',
    types: wod5eTypes,
};
