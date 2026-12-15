/**
 * Small, dependency-free HTML helpers used to assemble tooltip content.
 *
 * Every helper treats `null`, `undefined` and whitespace-only strings as "nothing", so system
 * definitions never leak the literal text "undefined" into a tooltip.
 */

const HTML_ESCAPES = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
};

/**
 * Is the value missing or an empty / whitespace-only string?
 *
 * @param {unknown} value
 * @returns {boolean}
 */
export function isBlank(value) {
    if (value === null || value === undefined) return true;
    if (typeof value === 'string') return value.trim() === '';
    return false;
}

/**
 * Escape a plain-text value for safe insertion into HTML.
 *
 * @param {unknown} value
 * @returns {string} Escaped text, or an empty string for blank values.
 */
export function escapeHTML(value) {
    if (isBlank(value)) return '';
    return String(value).replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);
}

/**
 * Convert a plain-text field (e.g. a textarea) to HTML: escape it and keep its line breaks.
 *
 * @param {unknown} text
 * @returns {string}
 */
export function textToHTML(text) {
    return escapeHTML(text).replace(/\r?\n/g, '<br>');
}

/**
 * Coerce an HTML field value to a string, treating blank values as empty.
 *
 * @param {unknown} html
 * @returns {string}
 */
export function htmlOrEmpty(html) {
    return isBlank(html) ? '' : String(html);
}

/**
 * Join HTML fragments, skipping blank ones.
 *
 * @param {...unknown} parts
 * @returns {string}
 */
export function joinHTML(...parts) {
    return parts.flat().filter((part) => !isBlank(part)).join('');
}

/**
 * A tooltip sub-heading.
 *
 * @param {string} label  Plain-text label (escaped).
 * @returns {string}
 */
export function heading(label) {
    if (isBlank(label)) return '';
    return `<div class="token-note-hover-hud-h3">${escapeHTML(label)}</div>`;
}

/**
 * A heading followed by HTML content. Returns an empty string when the content is blank so empty
 * sections are never rendered.
 *
 * @param {string} label  Plain-text label (escaped).
 * @param {unknown} html  HTML content (not escaped).
 * @returns {string}
 */
export function section(label, html) {
    if (isBlank(html)) return '';
    return heading(label) + String(html);
}

/**
 * A paragraph of plain text.
 *
 * @param {unknown} text
 * @returns {string}
 */
export function paragraph(text) {
    if (isBlank(text)) return '';
    return `<p>${textToHTML(text)}</p>`;
}

/**
 * A "Label: value" paragraph. Skipped when the value is blank.
 *
 * @param {string} label  Plain-text label.
 * @param {unknown} value Plain-text value.
 * @returns {string}
 */
export function labelled(label, value) {
    if (isBlank(value)) return '';
    return `<p><strong>${escapeHTML(label)}:</strong> ${textToHTML(value)}</p>`;
}

/**
 * A bullet list of plain-text items. Blank items are dropped; an empty list renders nothing.
 *
 * @param {Iterable<unknown>} items
 * @returns {string}
 */
export function list(items) {
    const entries = Array.from(items ?? []).filter((item) => !isBlank(item));
    if (entries.length === 0) return '';
    return `<ul>${entries.map((item) => `<li>${textToHTML(item)}</li>`).join('')}</ul>`;
}

/**
 * Remove images from an HTML string using the DOM rather than regular expressions, so text that
 * shares a line with an image is preserved.
 *
 * @param {string} html
 * @param {Document} [doc]
 * @returns {string}
 */
export function stripImages(html, doc = globalThis.document) {
    if (isBlank(html)) return '';
    const template = doc.createElement('template');
    template.innerHTML = html;
    template.content.querySelectorAll('img, picture').forEach((el) => el.remove());
    return template.innerHTML;
}

/**
 * Upper-case the first character of a string.
 *
 * @param {unknown} value
 * @returns {string}
 */
export function capitalize(value) {
    if (isBlank(value)) return '';
    const text = String(value);
    return text.charAt(0).toUpperCase() + text.slice(1);
}
