import CONSTANTS from '../constants.js';
import { computeAnchoredPosition, computeCornerPosition } from './position.js';

/**
 * @typedef {object} TooltipContent
 * @property {string} title  Plain-text title (rendered with textContent, never as HTML).
 * @property {string} html   Enriched body HTML.
 */

/**
 * @typedef {object} TooltipDependencies
 * @property {() => import('../settings.js').TooltipSettings} getSettings
 * @property {(token: object) => Promise<TooltipContent|null>} renderContent
 * @property {(token: object, settings: object) => import('./position.js').Rect} getAnchorRect
 * @property {() => {width: number, height: number}} [getViewport]
 * @property {() => number} [getRightInset]   Width reserved on the right of the screen (sidebar).
 * @property {(code: string) => boolean} [isKeyHeld]
 * @property {(theme: string) => string} [resolveTheme]
 * @property {Document} [doc]
 * @property {typeof setTimeout} [setTimer]
 * @property {typeof clearTimeout} [clearTimer]
 */

/**
 * Owns the single tooltip element and the hover state machine.
 *
 * Only one timer is ever pending, and every scheduled or async step carries a sequence number, so
 * fast mouse movement between tokens can never show a stale tooltip or close the wrong one.
 */
export default class TooltipController {
    /** @type {HTMLElement|null} */
    #element = null;

    #timer = null;

    #seq = 0;

    #pointerInside = false;

    /** Token whose tooltip is shown or about to be shown. */
    #token = null;

    #abort = new AbortController();

    /** @param {TooltipDependencies} deps */
    constructor(deps) {
        this.deps = {
            getViewport: () => ({ width: window.innerWidth, height: window.innerHeight }),
            getRightInset: () => 0,
            isKeyHeld: () => false,
            resolveTheme: (theme) => theme,
            doc: globalThis.document,
            setTimer: (...args) => globalThis.setTimeout(...args),
            clearTimer: (...args) => globalThis.clearTimeout(...args),
            ...deps,
        };
    }

    /** The tooltip element, if it has been created. */
    get element() {
        return this.#element;
    }

    /** Is the tooltip currently visible? */
    get isVisible() {
        return Boolean(this.#element && !this.#element.hidden);
    }

    /** The token the tooltip belongs to, if any. */
    get token() {
        return this.#token;
    }

    /**
     * Handle Foundry's `hoverToken` hook.
     *
     * @param {object} token
     * @param {boolean} hovered
     */
    onHover(token, hovered) {
        const settings = this.deps.getSettings();
        if (!settings.hoverEnabled) {
            this.hide();
            return;
        }

        if (hovered) {
            if (token.hasActiveHUD || token.controlled) return;
            if (settings.useHotkey && !this.deps.isKeyHeld(settings.hotkey)) return;
            this.#token = token;
            const seq = this.#schedule(() => this.#open(token, settings, seq), settings.openDelay);
            return;
        }

        // Ignore a late "hover out" from a token we have already moved away from.
        if (token !== this.#token) return;
        if (this.#pointerInside) return;
        this.#schedule(() => this.hide(), settings.closeDelay);
    }

    /** Hide the tooltip immediately and cancel anything pending. */
    hide() {
        this.#cancelTimer();
        this.#seq += 1;
        this.#token = null;
        this.#pointerInside = false;
        if (this.#element) {
            this.#element.hidden = true;
            this.#element.replaceChildren();
        }
    }

    /** Remove the tooltip element and all listeners. */
    destroy() {
        this.hide();
        this.#abort.abort();
        this.#abort = new AbortController();
        this.#element?.remove();
        this.#element = null;
    }

    /**
     * Replace any pending timer with a new one.
     *
     * @param {() => void} callback
     * @param {number} delay
     * @returns {number} The sequence number the callback belongs to.
     */
    #schedule(callback, delay) {
        this.#cancelTimer();
        this.#seq += 1;
        this.#timer = this.deps.setTimer(() => {
            this.#timer = null;
            callback();
        }, delay);
        return this.#seq;
    }

    #cancelTimer() {
        if (this.#timer !== null) {
            this.deps.clearTimer(this.#timer);
            this.#timer = null;
        }
    }

    /**
     * Render and show the tooltip for a token, unless the hover has moved on in the meantime.
     *
     * @param {object} token
     * @param {object} settings
     * @param {number} seq
     */
    async #open(token, settings, seq) {
        if (seq !== this.#seq || token.hover === false) return;
        const { actor } = token;
        if (!actor || !(actor.permission >= settings.ownershipPermissionsRequired)) return;

        let content;
        try {
            content = await this.deps.renderContent(token);
        } catch (error) {
            console.error(`${CONSTANTS.MODULE_TITLE} | Failed to render notes for "${actor.name}"`, error);
            return;
        }
        if (seq !== this.#seq) return;
        if (!content) {
            this.hide();
            return;
        }

        this.#show(token, content, settings);
    }

    /**
     * @param {object} token
     * @param {TooltipContent} content
     * @param {object} settings
     */
    #show(token, content, settings) {
        const element = this.#ensureElement();
        element.dataset.theme = this.deps.resolveTheme(settings.theme);
        element.style.setProperty('--tnh-font-size', settings.fontSize);
        element.style.setProperty('--tnh-max-width', `${settings.maxWidth}px`);
        if (settings.maxLines > 0) {
            element.style.setProperty('--tnh-max-lines', String(settings.maxLines));
            element.dataset.maxLines = String(settings.maxLines);
        } else {
            element.style.removeProperty('--tnh-max-lines');
            delete element.dataset.maxLines;
        }

        const doc = this.deps.doc;
        const container = doc.createElement('div');
        container.className = 'token-note-hover-hud-container';
        if (settings.showTitle && content.title) {
            const title = doc.createElement('div');
            title.className = 'token-note-hover-hud-h2';
            title.textContent = content.title;
            container.append(title);
        }
        const body = doc.createElement('div');
        body.className = 'token-note-hover-hud-body';
        // Enriched note HTML, rendered the same way Foundry renders it on actor sheets.
        body.innerHTML = content.html;
        container.append(body);
        element.replaceChildren(container);

        // Measure off-screen, then place.
        element.style.visibility = 'hidden';
        element.hidden = false;
        const rect = element.getBoundingClientRect();
        const size = { width: rect.width, height: rect.height };
        const position = this.#computePosition(token, size, settings);
        element.style.left = `${Math.round(position.left)}px`;
        element.style.top = `${Math.round(position.top)}px`;
        element.dataset.placement = position.placement;
        element.style.visibility = '';
    }

    #computePosition(token, size, settings) {
        const viewport = this.deps.getViewport();
        if (!settings.useMousePosition && settings.screenPosition !== 'adjacent-to-token') {
            return computeCornerPosition({
                corner: settings.screenPosition,
                size,
                viewport,
                rightInset: this.deps.getRightInset(),
            });
        }
        return computeAnchoredPosition({
            anchor: this.deps.getAnchorRect(token, settings),
            size,
            viewport,
            placement: settings.placement,
            smart: settings.smartPlacement,
        });
    }

    #ensureElement() {
        if (this.#element) return this.#element;
        const element = this.deps.doc.createElement('div');
        element.id = CONSTANTS.ELEMENT_ID;
        element.className = 'token-note-hover-tooltip';
        element.setAttribute('role', 'tooltip');
        element.hidden = true;

        const { signal } = this.#abort;
        element.addEventListener('pointerenter', () => {
            this.#pointerInside = true;
            this.#cancelTimer();
        }, { signal });
        element.addEventListener('pointerleave', () => {
            this.#pointerInside = false;
            const { closeDelay } = this.deps.getSettings();
            this.#schedule(() => this.hide(), closeDelay);
        }, { signal });

        this.deps.doc.body.append(element);
        this.#element = element;
        return element;
    }
}
