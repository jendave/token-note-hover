/** GURPS. Notes are a keyed object of `{title, notes}` entries. */
function render(actor, h) {
    return h.joinHTML(
        h.toArray(h.get('system.notes')).map((note) => (
            h.isBlank(note?.notes) && h.isBlank(note?.title) ? '' : h.heading(note.title) + `<p>${h.htmlOrEmpty(note.notes)}</p>`
        )),
    );
}

export default {
    id: 'gurps',
    types: {
        character: { show: 'pc', render },
        enemy: { show: 'npc', render },
    },
};
