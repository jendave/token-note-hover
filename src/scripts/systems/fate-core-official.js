import CONSTANTS from '../constants.js';
import { processNotes } from "../textUtil.js";

export async function fateCoreOfficial(actor, displayImages) {
    // Using a guard here looks cleaner
    if (!actor) {
        return null;
    }

    const actorIsOwner = actor.isOwner ?? true;

    switch (actor.type) {
        case "fate-core-official":
            if (game.settings.get(CONSTANTS.MODULE_ID, 'displayPC')) {
                return await getNotes(displayImages, actor, actorIsOwner);
            } else {
                return null;
            }
        default:
            return null;
    }
}

async function getNotes(displayImages, actor, actorIsOwner) {

    if (actor.system?.details?.notes?.GM && game.user.isGM ) {
        return await processNotes(actor.system?.details?.notes?.value, actorIsOwner, displayImages);
    } else if (!actor.system?.details?.notes?.GM) {
        return await processNotes(actor.system?.details?.notes?.value, actorIsOwner, displayImages);
    } else {
        return null;
    }
}
