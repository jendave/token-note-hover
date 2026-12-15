/** Tormenta20. */
const biography = 'system.detalhes.biography.value';

export default {
    id: 'tormenta20',
    types: {
        character: { show: 'pc', notes: biography },
        npc: { show: 'npc', notes: biography },
        simple: { show: 'npc', notes: biography },
        bases: { show: 'npc', notes: biography },
        hazard: { show: 'npc', notes: 'system.detalhes.goal' },
    },
};
