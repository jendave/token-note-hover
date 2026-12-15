#!/usr/bin/env node
/**
 * Build the distributable module into dist/.
 *
 * The module ships native ES modules that Foundry loads directly, so there is no bundling step.
 * The build validates the source, then stages it with the top-level docs:
 *
 *   - src/module.json parses and every file it references exists
 *   - every system registered in src/scripts/systems/index.js exists, and every system file is registered
 *   - every relative import in src/ resolves to a file
 *   - language files parse
 *
 * Usage: node script/build.mjs [--watch]
 */
import { cp, mkdir, readdir, readFile, rm, stat } from 'node:fs/promises';
import { watch } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const dist = path.join(root, 'dist');
const DOCS = ['README.md', 'CHANGELOG.md', 'LICENSE'];
const IGNORED = new Set(['.DS_Store', 'Thumbs.db', 'desktop.ini']);

async function exists(file) {
    try {
        await stat(file);
        return true;
    } catch {
        return false;
    }
}

async function listFiles(dir) {
    const entries = await readdir(dir, { withFileTypes: true, recursive: true });
    return entries
        .filter((entry) => entry.isFile() && !IGNORED.has(entry.name))
        .map((entry) => path.join(entry.parentPath ?? entry.path, entry.name));
}

async function readJSON(file, errors) {
    try {
        return JSON.parse(await readFile(file, 'utf8'));
    } catch (error) {
        errors.push(`${path.relative(root, file)}: invalid JSON (${error.message})`);
        return null;
    }
}

/**
 * Validate the source tree. Returns a list of human-readable problems.
 *
 * @returns {Promise<string[]>}
 */
export async function validate() {
    const errors = [];
    const manifest = await readJSON(path.join(src, 'module.json'), errors);
    if (manifest) {
        for (const field of ['id', 'title', 'version', 'compatibility']) {
            if (!manifest[field]) errors.push(`module.json: missing "${field}"`);
        }
        const referenced = [
            ...(manifest.esmodules ?? []),
            ...(manifest.scripts ?? []),
            ...(manifest.styles ?? []),
            ...(manifest.languages ?? []).map((lang) => lang.path),
        ];
        for (const file of referenced) {
            if (!(await exists(path.join(src, file)))) errors.push(`module.json references missing file "${file}"`);
        }
        for (const lang of manifest.languages ?? []) {
            await readJSON(path.join(src, lang.path), errors);
        }
    }

    const files = await listFiles(src);
    // `import x from './a.js'`, `export * from './a.js'`, `import './a.js'` and `import('./a.js')`.
    const importPattern = /(?:import|export)\s[^'"]*?from\s*['"](\.[^'"]+)['"]|import\s*\(?\s*['"](\.[^'"]+)['"]/g;
    for (const file of files.filter((f) => f.endsWith('.js'))) {
        const code = await readFile(file, 'utf8');
        for (const match of code.matchAll(importPattern)) {
            const target = path.resolve(path.dirname(file), match[1] ?? match[2]);
            if (!(await exists(target))) {
                errors.push(`${path.relative(root, file)}: import "${match[1] ?? match[2]}" does not exist`);
            }
        }
    }

    const systemsDir = path.join(src, 'scripts', 'systems');
    const registry = await readFile(path.join(systemsDir, 'index.js'), 'utf8');
    const registered = new Set([...registry.matchAll(/import\(\s*['"]\.\/([^'"]+)['"]\s*\)/g)].map((m) => m[1]));
    for (const file of await readdir(systemsDir)) {
        if (file.endsWith('.js') && file !== 'index.js' && !registered.has(file)) {
            errors.push(`systems/${file} is not registered in systems/index.js`);
        }
    }

    return errors;
}

/**
 * Validate and stage the module into dist/.
 */
export async function build() {
    const errors = await validate();
    if (errors.length) {
        throw new Error(`Build failed:\n  - ${errors.join('\n  - ')}`);
    }

    await rm(dist, { recursive: true, force: true });
    await mkdir(dist, { recursive: true });
    await cp(src, dist, {
        recursive: true,
        filter: (source) => !IGNORED.has(path.basename(source)),
    });
    for (const doc of DOCS) {
        const file = path.join(root, doc);
        if (await exists(file)) await cp(file, path.join(dist, doc));
    }
}

/**
 * Run one build and report the result.
 *
 * @returns {Promise<boolean>} Whether the build succeeded.
 */
async function runBuild() {
    const started = Date.now();
    try {
        await build();
        console.log(`Built dist/ in ${Date.now() - started}ms`);
        return true;
    } catch (error) {
        console.error(error.message);
        return false;
    }
}

async function main() {
    const ok = await runBuild();
    if (!process.argv.includes('--watch')) {
        process.exit(ok ? 0 : 1);
    }

    console.log('Watching src/ for changes...');
    let pending = null;
    watch(src, { recursive: true }, () => {
        clearTimeout(pending);
        pending = setTimeout(runBuild, 100);
    });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    main();
}
