# Contributing

## Setup

Requires Node 22 or newer.

```sh
npm install
npm run check        # lint + tests + build, the same as CI
```

| Script | Purpose |
| --- | --- |
| `npm run build` | Validate the source and stage the module into `dist/` |
| `npm run build:watch` | Rebuild on every change under `src/` |
| `npm test` / `npm run test:watch` | Run the Vitest suite |
| `npm run lint` / `npm run lint:fix` | ESLint |

There is no bundler. Foundry loads the native ES modules in `src/` directly, so the build only validates and copies.
It fails if `module.json` references a missing file, a relative import doesn't resolve, or a system file isn't
registered. For local testing, symlink `dist/` into your Foundry `Data/modules/token-note-hover` folder and run
`npm run build:watch`.

## Layout

```text
src/
  module.js                     Hook wiring (entry point)
  scripts/
    settings.js                 Setting registration and validated reads
    notes/html.js               Escaping and HTML fragment helpers
    notes/engine.js             Turns a system definition + actor into raw notes HTML
    notes/render.js             Hook -> single enrichHTML pass -> image filtering
    systems/index.js            System id -> lazily imported definition
    systems/*.js                One definition per supported system
    tooltip/TooltipController.js  Hover state machine and the tooltip element
    tooltip/position.js         Pure positioning maths
  styles/token-note-hover.css   Tooltip, arrows and themes
test/                           Vitest suites (jsdom)
```

## Adding a system

1. Create `src/scripts/systems/<name>.js`. Most systems only need paths; [`a5e.js`](src/scripts/systems/a5e.js)
   is the reference:

   ```js
   export default {
       id: 'a5e',                      // the Foundry system id
       types: {                        // keyed by actor type
           character: { show: 'pc', notes: 'system.details.notes' },
           npc: { show: 'npc', notes: 'system.details.notes', gmNotes: 'system.details.privateNotes' },
       },
   };
   ```

   Type options:

   | Option | Meaning |
   | --- | --- |
   | `show` | `'pc'` or `'npc'` ties the type to the "Display Notes for PC/NPC Tokens" setting; omit it to always show |
   | `notes` | Path to the public notes field, or an array of paths (the first non-empty one wins) |
   | `format` | `'text'` for plain-text fields: escapes the text and keeps line breaks |
   | `gmNotes` | Path to a private notes field, added under a heading |
   | `gmNotesLabel` | i18n key for that heading (default: "GM Notes") |
   | `gmNotesVisibleTo` | `'gm'` (default) or `'owner'` |
   | `render(actor, h, ctx)` | Custom renderer for anything more complex |

   `render` receives helpers (`h.get`, `h.first`, `h.items`, `h.section`, `h.list`, `h.labelled`, `h.paragraph`,
   `h.privateSection`, `h.t`, ...) that escape plain text and skip empty values. Use them rather than string
   concatenation so names can't inject markup and missing data never renders as "undefined". Return raw HTML;
   enrichment and image filtering happen later.

2. Register it in [`systems/index.js`](src/scripts/systems/index.js).
3. Add fixtures for any custom `render` function to [`test/systems.test.js`](test/systems.test.js). Path-based
   types are covered automatically by the table-driven tests.
4. Run `npm run check`.
