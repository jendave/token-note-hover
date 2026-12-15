/** Cairn. Labels come from the Cairn system's own translations. */
function render(actor, h) {
    const background = h.get('system.background');
    const label = actor.type === 'npc' ? h.t('CAIRN.Role') : h.t('CAIRN.Background');
    return h.joinHTML(
        h.labelled(label, background),
        h.section(h.t('CAIRN.Description'), h.first('system.biography', 'system.description')),
        h.section(h.t('CAIRN.Notes'), h.get('system.notes')),
    );
}

export default {
    id: 'cairn',
    types: {
        character: { show: 'pc', render },
        npc: { show: 'npc', render },
    },
};
