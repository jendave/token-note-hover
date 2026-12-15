/**
 * Lancer. NPC notes are treated as GM-only so players never see GM content by default.
 */
export default {
    id: 'lancer',
    types: {
        pilot: { show: 'pc', notes: 'system.notes' },
        mech: { show: 'pc', notes: 'system.notes' },
        deployable: { show: 'pc', notes: 'system.detail' },
        npc: { show: 'npc', gmNotes: 'system.notes' },
    },
};
