/** Blades in the Dark. Most fields are plain text. */
export default {
    id: 'blades-in-the-dark',
    types: {
        character: { show: 'pc', notes: 'system.description', format: 'text' },
        crew: { show: 'pc', notes: 'system.description', format: 'text' },
        npc: { show: 'npc', notes: 'system.notes', format: 'text' },
        '🕛 clock': {
            render: (actor, h) => {
                const value = h.get('system.value');
                const size = h.get('system.type');
                if (h.isBlank(value) && h.isBlank(size)) return null;
                return h.paragraph(`${value ?? 0} / ${size ?? '?'}`);
            },
        },
        factions: {
            show: 'npc',
            render: (actor, h) => h.joinHTML(
                h.items().map((item) => h.joinHTML(h.heading(item.name), h.htmlOrEmpty(item.system?.description))),
            ),
        },
    },
};
