import { describe, expect, it } from 'vitest';
import {
    capitalize, escapeHTML, heading, isBlank, joinHTML, labelled, list, paragraph, section, stripImages, textToHTML,
} from '../src/scripts/notes/html.js';

describe('isBlank', () => {
    it.each([null, undefined, '', '   ', '\n\t'])('treats %j as blank', (value) => {
        expect(isBlank(value)).toBe(true);
    });

    it.each(['x', 0, false, '<p></p>'])('treats %j as present', (value) => {
        expect(isBlank(value)).toBe(false);
    });
});

describe('escapeHTML', () => {
    it('escapes markup characters', () => {
        expect(escapeHTML('<b>"Tom" & \'Jerry\'</b>')).toBe('&lt;b&gt;&quot;Tom&quot; &amp; &#39;Jerry&#39;&lt;/b&gt;');
    });

    it('returns an empty string for missing values instead of "undefined"', () => {
        expect(escapeHTML(undefined)).toBe('');
        expect(escapeHTML(null)).toBe('');
    });

    it('stringifies numbers', () => {
        expect(escapeHTML(0)).toBe('0');
    });
});

describe('textToHTML', () => {
    it('escapes and preserves line breaks', () => {
        expect(textToHTML('a < b\nc\r\nd')).toBe('a &lt; b<br>c<br>d');
    });
});

describe('fragment builders', () => {
    it('skip blank content', () => {
        expect(section('Title', undefined)).toBe('');
        expect(section('Title', '  ')).toBe('');
        expect(paragraph(null)).toBe('');
        expect(labelled('Ship', '')).toBe('');
        expect(list([])).toBe('');
        expect(list([null, undefined, ''])).toBe('');
        expect(heading(undefined)).toBe('');
    });

    it('escape labels and list items', () => {
        expect(heading('<script>')).toBe('<div class="token-note-hover-hud-h3">&lt;script&gt;</div>');
        expect(list(['<i>Bob</i>', 'Ann'])).toBe('<ul><li>&lt;i&gt;Bob&lt;/i&gt;</li><li>Ann</li></ul>');
        expect(labelled('Ship', '<Wayfinder>')).toBe('<p><strong>Ship:</strong> &lt;Wayfinder&gt;</p>');
    });

    it('do not escape HTML content passed to section', () => {
        expect(section('Notes', '<p>hi</p>')).toBe('<div class="token-note-hover-hud-h3">Notes</div><p>hi</p>');
    });

    it('joinHTML drops blank parts and flattens arrays', () => {
        expect(joinHTML('<p>a</p>', undefined, ['', '<p>b</p>', null], '  ')).toBe('<p>a</p><p>b</p>');
    });

    it('capitalize handles blanks', () => {
        expect(capitalize('desert')).toBe('Desert');
        expect(capitalize(undefined)).toBe('');
    });
});

describe('stripImages', () => {
    it('removes images but keeps text on the same line', () => {
        // The old /<img.*>/ regex deleted everything up to the last ">" on the line.
        const html = '<p>Before <img src="a.png"> middle <strong>bold</strong> after</p>';
        expect(stripImages(html)).toBe('<p>Before  middle <strong>bold</strong> after</p>');
    });

    it('removes picture elements', () => {
        expect(stripImages('<picture><source srcset="a.webp"><img src="a.png"></picture><p>x</p>')).toBe('<p>x</p>');
    });

    it('returns an empty string for blank input', () => {
        expect(stripImages(undefined)).toBe('');
    });
});
