# Changelog

[Token Note Hover](https://foundryvtt.com/packages/token-note-hover)

## [5.1.0](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (unreleased)

* Added a "Maximum Lines" setting that sets how many lines of the note are shown before the tooltip scrolls. 0 (the default) keeps the previous 500px height. ([#7](https://github.com/jendave/token-note-hover/issues/7))
* The tooltip title now stays in place while the note scrolls, and the tooltip is never taller than the screen.
* The tooltip's scroll bar is always visible when the note is longer than the tooltip, including on macOS.

## [5.0.0](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2026-12-13)

* The tooltip is now built into the module instead of relying on the jQuery PowerTip library.
* Secret sections in notes were hidden from everyone, including the actor's owners and the GM. Owners and GMs now see them.
* With "Display Images" off, any text on the same line as an image was deleted along with the image.
* The default "Tooltip Placement" and "Tooltip Position on Screen" settings were invalid, so new installs could place the tooltip in the wrong spot.
* Selecting a token before hovering over any token caused an error.
* The word "undefined" appeared in some tooltips when a field was empty.
* Tooltips failed on actors with missing fields.
* Multiple fixes to various systems.
* Actor and item names containing characters such as `<` could break the tooltip.
* The tooltip now closes after the close delay when the pointer leaves the tooltip itself, not only the token.
* Only the files for your game system are loaded, instead of support for all systems.
* The `tokenNoteHover.createContent` hook keeps the same signature. `contentMap.content` is now an empty string instead of `null` when there are no notes, so appending to it is safe.
* Content added through the hook is now enriched and image-filtered the same way as the module's own content. Secrets are shown only to the actor's owners.
* `canvas.hud.tokenNoteHover` no longer exists.

## [4.1.7](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2026-12-10)

* Added support for [Fate Core Official](https://foundryvtt.com/packages/fate-core-official).

## [4.1.6](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2026-12-09)

* Added support for [Vaesen](https://foundryvtt.com/packages/vaesen).

## [4.1.5](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2026-08-31)

* Added support for [Text-Based Actors](https://foundryvtt.com/packages/taf).

## [4.1.4](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2026-08-30)

* Added support for upcoming v13 version of [Cyberpunk RED](https://foundryvtt.com/packages/cyberpunk-red-core).

## [4.1.3](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2026-08-22)

* Added Faction Actor type for [Ironsworn & Starforged](https://foundryvtt.com/packages/foundry-ironsworn) from the [Starforged Custom Compendiums](https://foundryvtt.com/packages/starforged-custom-oracles) module.

## [4.1.2](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2026-07-10)

* More build fixes.

## [4.1.1](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2026-07-03)

* Fix build

## [4.1.0](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2026-07-03)

* Simplify build system.
* Minor fix for [Ironsworn/Starforged](https://foundryvtt.com/packages/foundry-ironsworn).

## [4.0.15](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2026-06-21)

* Fix null error for actor.

## [4.0.14](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2026-05-23)

* Added support for:
  * [The One Ring 2nd Edition](https://foundryvtt.com/packages/tor2e)
  * [Shadowrun 5th Edition](https://foundryvtt.com/packages/shadowrun5e)

## [4.0.13](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2026-05-21)

* Added support for:
  * [Cosmere Roleplaying Game](https://foundryvtt.com/packages/cosmere-rpg)
  * [Fallout: The Roleplaying Game](https://foundryvtt.com/packages/fallout)
  * [Warhammer 40,000 Roleplay: Imperium Maledictum](https://foundryvtt.com/packages/impmal)

## [4.0.12](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2026-05-21)

* Added support for [LANCER](https://foundryvtt.com/packages/lancer).

## [4.0.11](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2026-04-21)

* Added *Treasury* Actor type for [Ironsworn/Starforged](https://foundryvtt.com/packages/foundry-ironsworn).

## [4.0.10](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2026-04-08)

* Fixed null error with session.activeHover.
* Added support for [3.5e for Foundry VTT](https://foundryvtt.com/packages/D35E).

## [4.0.9](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2026-03-27)

* Updated *Group* Actor type for [D&D 5E](https://foundryvtt.com/packages/dnd5e).

## [4.0.8](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2026-03-23)

* Added support for [Sandbox](https://foundryvtt.com/packages/sandbox).

## [4.0.7](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2026-03-34)

* Fixed bugs and added new actor types for [Draw Steel](https://foundryvtt.com/packages/draw-steel).
  * [Github Issue #36](https://github.com/jendave/token-note-hover/issues/36)

## [4.0.6](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2026-03-11)

* Added support for [Star Wars FFG system for Foundry VTT](https://foundryvtt.com/packages/starwarsffg).

## [4.0.5](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2026-02-25)

* Verified for Foundry v14.
* Added support for [Universal Tabletop System](https://foundryvtt.com/packages/universal-tabletop-system).

## [4.0.4](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2026-02-03)

* Fixed issue where sidebar would jump around if mouse was moved very quickly over tokens.

## [4.0.3](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2026-01-29)

* [Blades in the Dark](https://foundryvtt.com/packages/blades-in-the-dark) improvements.
  * Fixed issue with formatting.
  * Added note for Factions.

## [4.0.2](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2026-01-23)

* Added support for using a HotKey to show the hovered note.

## [4.0.1](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-12-16)

* Added support for new system of [World of Darkness 5e](https://foundryvtt.com/packages/wod5e).

## [4.0.0](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-12-15)

* Added hook API for custom content. Direct system support is no longer necessary. A system can use the hook to inject content into a hovered tooltip. Many thanks to [bithr](https://github.com/bithir) for the code contribution.
* [Token Note Hover](https://foundryvtt.com/packages/token-note-hover) is now system-agnostic. The direct system support remains and the new API can be used to display custom content from the systems themselves. Direct support for new systems can be added upon request.

## [3.0.27](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-12-12)

* Added support for [Mutant Year Zero](https://foundryvtt.com/packages/mutant-year-zero).

## [3.0.26](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-10-29)

* Added support for [Dungeon Crawl Classics](https://foundryvtt.com/packages/dcc).

## [3.0.25](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-10-23)

* Added support for [Tormenta20](https://foundryvtt.com/packages/tormenta20).

## [3.0.24](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-10-23)

* Added support for [Cairn](https://foundryvtt.com/packages/cairn). Code contributed by [DanButcher45](https://github.com/DanButcher45).

## [3.0.23](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-10-21)

* Added support for [Custom System Builder](https://foundryvtt.com/packages/custom-system-builder). Make sure to look at the documentation to configure the fields for the notes.

## [3.0.22](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-10-06)

* Added support for [Old-School Essentials](https://foundryvtt.com/packages/ose).

## [3.0.21](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-08-31)

* Fixed notes for [Draw Steel](https://foundryvtt.com/packages/draw-steel).
* Added support for [Blades in the Dark](https://foundryvtt.com/packages/blades-in-the-dark).
* Added support for [Powered by the Apocalypse](https://foundryvtt.com/packages/pbta).

## [3.0.20](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-08-22)

* Added setting to hide private notes on tooltip.

## [3.0.19](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-08-21)

* Rolled back fix for [issue](https://github.com/jendave/token-note-hover/issues/26). There was a regression bug where the note would disappear too quickly.

## [3.0.18](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-08-15)

* Added support for [Warhammer 40,000 Roleplay: Wrath & Glory](https://foundryvtt.com/packages/wrath-and-glory).
* Added support for [Dragonbane - Drakar och Demoner](https://foundryvtt.com/packages/dragonbane).
* Added support for [World of Darkness 20th edition](https://foundryvtt.com/packages/worldofdarkness).
* Added support for [Forbidden Lands](https://foundryvtt.com/packages/forbidden-lands).
* Added support for [Delta Green](https://foundryvtt.com/packages/deltagreen).

## [3.0.17](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-08-14)

* Added support for [GURPS 4th Edition Game Aid (Unofficial)](https://foundryvtt.com/packages/gurps).
* Workaround for [issue](https://github.com/jendave/token-note-hover/issues/26) when mouse is moved too quickly over multiple tokens.

## [3.0.16](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-08-14)

* Added support for [Daggerheart](https://foundryvtt.com/packages/daggerheart).

## [3.0.15](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-08-12)

* Add *Encounter* Actor type for [D&D 5E](https://foundryvtt.com/packages/dnd5e).
* [D&D 5E](https://foundryvtt.com/packages/dnd5e) 5.1.0 minimum required.

## [3.0.14](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-08-12)

* Tooltip positioning near the token works much better, especially if zoomed in. Helps prevent looping bug.

## [3.0.13](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-08-08)

* Added support for [Shadowdark RPG](https://foundryvtt.com/packages/shadowdark).
* Added support for [Draw Steel](https://foundryvtt.com/packages/draw-steel).

## [3.0.12](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-08-06)

* Added support for [Alien RPG](https://foundryvtt.com/packages/alienrpg).
* Fixed some issues for [World of Darkness 5e](https://foundryvtt.com/packages/vtm5e).

## [3.0.11](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-08-05)

* Added support for [World of Darkness 5e](https://foundryvtt.com/packages/vtm5e).
* Updated formatting in various systems.

## [3.0.10](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-08-04)

* Updated CSS to fix issue where Token Note Hover settings caused problems in multiple system character sheets.
  * [Issue 23](https://github.com/jendave/token-note-hover/issues/23)
  * [Issue 24](https://github.com/jendave/token-note-hover/issues/24)

## [3.0.9](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-07-22)

* Added support for [Cypher System](https://foundryvtt.com/packages/cyphersystem).

## [3.0.8](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-07-17)

* Added support for [Savage Worlds Adventure Edition](https://foundryvtt.com/packages/swade).
* Reformatted README.

## [3.0.7](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-06-15)

* Added support for [Warhammer Fantasy Roleplay 4th Edition](https://foundryvtt.com/packages/wfrp4e).

## [3.0.6](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-06-15)

* Added support for [Pathfinder 1](https://foundryvtt.com/packages/pf1).

## [3.0.5](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-05-23)

* Notes can be disabled for PCs and NPCs. [Issue #21](https://github.com/jendave/token-note-hover/issues/21).
* Fixed TextEditor namespace deprecation warning.

## [3.0.4](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-05-23)

* Notes can be configured to appear in corners of screen. [Issue #20](https://github.com/jendave/token-note-hover/issues/20).
* Notes appearing adjacent to the token or following mouse now appear much closer to the token.

## [3.0.3](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-04-30)

* Fixed versioning issue with [D&D 5E](https://foundryvtt.com/packages/dnd5e).

## [3.0.2](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-04-17)

* Bump version and merge in v12 changes.

## [3.0.1](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-04-14)

* Bump version and merge in v12 changes.

## [3.0.0](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-03-19)

* Updated for [FoundryVTT v13](https://foundryvtt.com/releases/13.338)
* [Token Note Hover](https://foundryvtt.com/packages/token-note-hover) 3.x only runs on [FoundryVTT v13](https://foundryvtt.com/releases/13.338).

## [2.1.17](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-04-17)

* Added support for [Starfinder](https://foundryvtt.com/packages/sfrpg).

## [2.1.16](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-04-14)

* Added support for [Das Schwarze Auge / The Dark Eye (5th Edition)](https://foundryvtt.com/packages/dsa5).

## [2.1.15](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-02-26)

* Adjust module maximum compatibility for v12 only.
* [Token Note Hover](https://foundryvtt.com/packages/token-note-hover) 2.x only runs on [FoundryVTT v12](https://foundryvtt.com/releases/12.331).

## [2.1.14](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-01-20)

* [Pull Request](https://github.com/jendave/token-note-hover/pull/16) from [Syrious](https://github.com/Syrious)
  * Notes no longer display if they are empty.

## [2.1.13](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-01-20)

* [Pull Request](https://github.com/jendave/token-note-hover/pull/15) from [Syrious](https://github.com/Syrious)
  * Added support for [Level Up: Advanced 5th Edition](https://foundryvtt.com/packages/a5e).
  * Refactored all systems into their own files.

## [2.1.12](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2025-01-14)

* Added support for [RuneQuest Glorantha](https://foundryvtt.com/packages/rqg).

## [2.1.11](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2024-12-02)

* Added Location Type for Ironsworn/Starforged.

## [2.1.10](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2024-11-25)

* Added better error handling of missing fields

## [2.1.9](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2024-11-18)

* Fixed issues with D&D 5E and Pathfinder 2e notes.
* Added documentation for the location of the notes for each actor token.

## [2.1.8](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2024-11-03)

* Fix initialization error.

## [2.1.7](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2024-11-03)

* Fix warning.

## [2.1.6](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2024-10-02)

* Fix bug with `Phosphor` theme text color.

## [2.1.5](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2024-09-29)

* Added support for [Ironsworn/Starforged](https://foundryvtt.com/packages/foundry-ironsworn) `Oceanic` theme.

## [2.1.4](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2024-09-28)

* Fixed formatting for notes on [Call of Cthulhu 7th edition](https://foundryvtt.com/packages/CoC7) characters. This required slightly increasing the size of the title on the note.
* Attempt to fix `moving sidebar` issue.

## [2.1.3](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2024-09-25)

* Added support for:
  * [Call of Cthulhu 7th edition](https://foundryvtt.com/packages/CoC7).
  * [Simple Worldbuilding System](https://foundryvtt.com/packages/worldbuilding).

## [2.1.2](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2024-09-22)

* Note won't display when the token is displaying a HUD or is controlled/clicked.

## [2.1.1](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2024-06-22)

* Remove [Zoom/Pan Options](https://foundryvtt.com/packages/zoom-pan-options) from `recommended` in module.json. It was causing confusion.

## [2.1.0](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2024-06-21)

* The tooltip will now close when the pointer is not hovering over the token nor the tooltip. Previously, the tooltip would only close if the pointer hovered the tooltip, then moved off.
* The delay for the opening and closing of the tooltip can be adjusted.

## [2.0.3](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2024-06-21)

* Added support for [Twodsix - Cepheus & Traveller](https://foundryvtt.com/packages/twodsix).

## [2.0.2](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2024-06-20)

* Added setting to enable token title on tooltip.

## [2.0.1](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2024-06-19)

* Added support for [Pathfinder 2e](https://foundryvtt.com/packages/pf2e).

## [2.0.0](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2024-06-18)

* New Features and Changes
  * Complete re-write using [Pin Cushion Module](https://github.com/p4535992/foundryvtt-pin-cushion) as a foundation. As a result, the LICENSE has been changed to the GPLv3.
  * Supports [D&D 5E](https://foundryvtt.com/packages/dnd5e) and [Ironsworn/Starforged](https://foundryvtt.com/packages/foundry-ironsworn).
  * Interaction with the tooltip - clicking on links, scrolling text
  * Adjust placement of tooltips relative to token
  * Tooltip themes
  * Hide images for tooltip display
  * Require token ownership level to display tooltips

## [1.0.4](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2024-06-01)

* Verified for FoundryVTT v12.

## [1.0.3](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2024-03-24)

* Added setting to delay the token note display.

## [1.0.2](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2024-03-22)

* Updated development and build process. Using vite.

## [1.0.1](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2024-03-14)

* Minor update.
  * Fixed deprecated warnings for method calls.
  * Tweaked position slightly so it does not cover up the token.

## [1.0.0](https://github.com/jendave/token-note-hover/blob/main/CHANGELOG.md) (2024-01-19)

* Initial release.
