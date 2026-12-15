/** Imperium Maledictum. */
const notes = { notes: 'system.notes.player', gmNotes: 'system.notes.gm' };

export default {
    id: 'impmal',
    types: {
        character: { show: 'pc', ...notes },
        npc: { show: 'npc', ...notes },
        patron: { show: 'npc', ...notes },
        vehicle: { show: 'npc', ...notes },
    },
};
