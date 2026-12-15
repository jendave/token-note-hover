/** Starfinder. */
const biography = { notes: 'system.details.biography.value', gmNotes: 'system.details.biography.gmNotes' };

export default {
    id: 'sfrpg',
    types: {
        character: { show: 'pc', ...biography },
        npc: { show: 'npc', ...biography },
        npc2: { show: 'npc', ...biography },
        drone: biography,
        vehicle: { notes: 'system.details.description.value' },
        hazard: { notes: 'system.details.description.value' },
        starship: { notes: 'system.details.notes' },
    },
};
