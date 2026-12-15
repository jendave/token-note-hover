/** Fate Core Official. Notes can be flagged GM-only on the sheet. */
export default {
    id: 'fate-core-official',
    types: {
        'fate-core-official': {
            show: 'pc',
            render: (actor, h) => {
                const value = h.get('system.details.notes.value');
                if (!h.get('system.details.notes.GM')) return value;
                return h.privateSection(h.t('token-note-hover.Notes.GMNotes'), value);
            },
        },
    },
};
