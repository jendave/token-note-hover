/** Cyberpunk RED. */
export default {
    id: 'cyberpunk-red-core',
    types: {
        character: { show: 'pc', notes: 'system.information.notes' },
        mook: { show: 'npc', notes: 'system.information.notes' },
        demon: { show: 'npc', notes: 'system.notes' },
        blackIce: { show: 'npc', notes: 'system.notes' },
        container: {
            render: (actor, h) => h.joinHTML(
                h.items().map((item) => h.joinHTML(h.heading(item.name), h.paragraph(item.type))),
            ),
        },
    },
};
