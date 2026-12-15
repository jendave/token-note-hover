/** Universal Tabletop System. */
const NOTES = 'token-note-hover.Notes';

export default {
    id: 'universal-tabletop-system',
    types: {
        token: {
            show: 'pc',
            render: (actor, h) => h.section(h.t(`${NOTES}.Resource`), h.joinHTML(
                h.labelled(h.t(`${NOTES}.Value`), h.get('system.resource.value')),
                h.labelled(h.t(`${NOTES}.Max`), h.get('system.resource.max')),
            )),
        },
        chess: {
            show: 'npc',
            render: (actor, h) => h.section(h.t(`${NOTES}.Piece`), h.paragraph(h.capitalize(h.get('system.piece')))),
        },
    },
};
