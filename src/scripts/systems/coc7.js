/** Call of Cthulhu 7th Edition. Investigator biographies are a list of titled sections. */
const personalDescription = 'system.biography.personalDescription.value';

export default {
    id: 'CoC7',
    types: {
        character: {
            show: 'pc',
            render: (actor, h) => h.joinHTML(
                h.toArray(h.get('system.biography')).map((entry) => (
                    h.isBlank(entry?.value) ? '' : h.heading(entry.title) + entry.value
                )),
            ),
        },
        npc: { show: 'npc', notes: personalDescription },
        creature: { notes: personalDescription },
        container: { notes: 'system.description.value' },
    },
};
