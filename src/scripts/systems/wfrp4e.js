/** Warhammer Fantasy Roleplay 4th Edition. */
const biography = { notes: 'system.details.biography.value', gmNotes: 'system.details.gmnotes.value' };

export default {
    id: 'wfrp4e',
    types: {
        character: { show: 'pc', ...biography },
        npc: { show: 'npc', ...biography },
        creature: biography,
        vehicle: { notes: 'system.details.description.value', gmNotes: 'system.details.gmdescription.value' },
    },
};
