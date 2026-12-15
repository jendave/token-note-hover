/**
 * D&D 3.5 (D35E). NPC-like actors have a single notes field; it is treated as GM-only so players
 * never see GM content by default.
 */
const gmOnly = { show: 'npc', gmNotes: 'system.details.notes.value' };

export default {
    id: 'D35E',
    types: {
        character: { show: 'pc', notes: 'system.details.notes.value' },
        npc: gmOnly,
        object: gmOnly,
        trap: gmOnly,
    },
};
