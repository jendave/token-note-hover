/**
 * Registry of supported game systems, keyed by Foundry system id.
 *
 * Definitions are loaded lazily with dynamic `import()`, so a world only downloads the one file for
 * its own system. To add a system: create `systems/<name>.js` (see `a5e.js`), add it here, and add a
 * fixture to `test/systems.test.js`.
 */
export const SYSTEM_LOADERS = {
    'a5e': () => import('./a5e.js'),
    'alienrpg': () => import('./alienrpg.js'),
    'blades-in-the-dark': () => import('./blades-in-the-dark.js'),
    'cairn': () => import('./cairn.js'),
    'CoC7': () => import('./coc7.js'),
    'cosmere-rpg': () => import('./cosmere-rpg.js'),
    'custom-system-builder': () => import('./custom-system-builder.js'),
    'cyberpunk-red-core': () => import('./cyberpunk-red-core.js'),
    'cyphersystem': () => import('./cyphersystem.js'),
    'D35E': () => import('./d35e.js'),
    'daggerheart': () => import('./daggerheart.js'),
    'dcc': () => import('./dcc.js'),
    'deltagreen': () => import('./deltagreen.js'),
    'dnd5e': () => import('./dnd5e.js'),
    'dragonbane': () => import('./dragonbane.js'),
    'draw-steel': () => import('./draw-steel.js'),
    'dsa5': () => import('./dsa5.js'),
    'fallout': () => import('./fallout.js'),
    'fate-core-official': () => import('./fate-core-official.js'),
    'forbidden-lands': () => import('./forbidden-lands.js'),
    'foundry-ironsworn': () => import('./foundry-ironsworn.js'),
    'gurps': () => import('./gurps.js'),
    'impmal': () => import('./impmal.js'),
    'lancer': () => import('./lancer.js'),
    'mutant-year-zero': () => import('./mutant-year-zero.js'),
    'ose': () => import('./ose.js'),
    'pbta': () => import('./pbta.js'),
    'pf1': () => import('./pf1.js'),
    'pf2e': () => import('./pf2e.js'),
    'rqg': () => import('./rqg.js'),
    'sandbox': () => import('./sandbox.js'),
    'sfrpg': () => import('./sfrpg.js'),
    'shadowdark': () => import('./shadowdark.js'),
    'shadowrun5e': () => import('./shadowrun5e.js'),
    'starwarsffg': () => import('./starwarsffg.js'),
    'swade': () => import('./swade.js'),
    'taf': () => import('./taf.js'),
    'tor2e': () => import('./tor2e.js'),
    'tormenta20': () => import('./tormenta20.js'),
    'twodsix': () => import('./twodsix.js'),
    'universal-tabletop-system': () => import('./universal-tabletop-system.js'),
    'vaesen': () => import('./vaesen.js'),
    'vtm5e': () => import('./vtm5e.js'),
    'wfrp4e': () => import('./wfrp4e.js'),
    'wod5e': () => import('./wod5e.js'),
    'worldbuilding': () => import('./worldbuilding.js'),
    'worldofdarkness': () => import('./worldofdarkness.js'),
    'wrath-and-glory': () => import('./wrath-and-glory.js'),
};

/**
 * Load the definition for a system, or null if the system is not directly supported (the
 * `tokenNoteHover.createContent` hook can still supply content).
 *
 * @param {string} systemId
 * @returns {Promise<import('../notes/engine.js').SystemDefinition|null>}
 */
export async function loadSystemDefinition(systemId) {
    const loader = SYSTEM_LOADERS[systemId];
    if (!loader) return null;
    const module = await loader();
    return module.default ?? null;
}
