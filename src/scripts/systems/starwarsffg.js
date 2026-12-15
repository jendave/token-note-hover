/** Star Wars FFG. */
const notes = 'system.biography';

export default {
    id: 'starwarsffg',
    types: {
        character: { show: 'pc', notes },
        vehicle: { show: 'pc', notes },
        homestead: { show: 'pc', notes },
        minion: { show: 'npc', notes },
        rival: { show: 'npc', notes },
        nemesis: { show: 'npc', notes },
    },
};
