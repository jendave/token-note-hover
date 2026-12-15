/**
 * Pure tooltip positioning maths. No DOM or Foundry access, so it can be unit tested.
 *
 * Placements follow the PowerTip conventions the module used previously, so existing settings keep
 * the same meaning: `n`/`e`/`s`/`w` centre on a side; `ne`/`nw`/`se`/`sw` hang off a corner with a
 * 20px overlap; `-alt` variants align the tooltip edge with the corner.
 */

/** Overlap used by the diagonal placements (matches PowerTip). */
const CORNER_OVERLAP = 20;

/** Fallback orders used by smart placement (from PowerTip). */
export const SMART_PLACEMENT_LISTS = {
    n: ['n', 'ne', 'nw', 's'],
    e: ['e', 'ne', 'se', 'w', 'nw', 'sw', 'n', 's'],
    s: ['s', 'se', 'sw', 'n'],
    w: ['w', 'nw', 'sw', 'e', 'ne', 'se', 'n', 's'],
    nw: ['nw', 'w', 'sw', 'n', 's', 'se'],
    ne: ['ne', 'e', 'se', 'n', 's', 'sw'],
    sw: ['sw', 'w', 'nw', 's', 'n', 'ne'],
    se: ['se', 'e', 'ne', 's', 'n', 'nw'],
    'nw-alt': ['nw-alt', 'n', 'ne-alt', 'sw-alt', 's', 'se-alt', 'w', 'e'],
    'ne-alt': ['ne-alt', 'n', 'nw-alt', 'se-alt', 's', 'sw-alt', 'e', 'w'],
    'sw-alt': ['sw-alt', 's', 'se-alt', 'nw-alt', 'n', 'ne-alt', 'w', 'e'],
    'se-alt': ['se-alt', 's', 'sw-alt', 'ne-alt', 'n', 'nw-alt', 'e', 'w'],
};

/**
 * @typedef {object} Rect
 * @property {number} left
 * @property {number} top
 * @property {number} width
 * @property {number} height
 */

/**
 * @typedef {object} Size
 * @property {number} width
 * @property {number} height
 */

/**
 * The anchor point on the target rectangle for a placement's base direction.
 *
 * @param {Rect} anchor
 * @param {string} base  n, e, s, w, nw, ne, sw or se.
 * @returns {{x: number, y: number}}
 */
function anchorPoint(anchor, base) {
    const { left, top, width, height } = anchor;
    const points = {
        n: { x: left + width / 2, y: top },
        e: { x: left + width, y: top + height / 2 },
        s: { x: left + width / 2, y: top + height },
        w: { x: left, y: top + height / 2 },
        nw: { x: left, y: top },
        ne: { x: left + width, y: top },
        sw: { x: left, y: top + height },
        se: { x: left + width, y: top + height },
    };
    return points[base] ?? points.e;
}

/**
 * Compute the tooltip's top-left corner for one placement.
 *
 * @param {Rect} anchor
 * @param {Size} size
 * @param {string} placement
 * @param {number} offset
 * @returns {{left: number, top: number}}
 */
export function placementCoords(anchor, size, placement, offset) {
    const { x, y } = anchorPoint(anchor, placement.split('-')[0]);
    const { width: w, height: h } = size;
    const above = y - offset - h;
    const below = y + offset;

    switch (placement) {
        case 'n': return { left: x - w / 2, top: above };
        case 's': return { left: x - w / 2, top: below };
        case 'w': return { left: x - offset - w, top: y - h / 2 };
        case 'nw': return { left: x + CORNER_OVERLAP - w, top: above };
        case 'nw-alt': return { left: x, top: above };
        case 'ne': return { left: x - CORNER_OVERLAP, top: above };
        case 'ne-alt': return { left: x - w, top: above };
        case 'sw': return { left: x + CORNER_OVERLAP - w, top: below };
        case 'sw-alt': return { left: x, top: below };
        case 'se': return { left: x - CORNER_OVERLAP, top: below };
        case 'se-alt': return { left: x - w, top: below };
        case 'e':
        default:
            return { left: x + offset, top: y - h / 2 };
    }
}

/**
 * Does a box fit entirely within the viewport?
 *
 * @param {{left: number, top: number}} coords
 * @param {Size} size
 * @param {Size} viewport
 * @returns {boolean}
 */
export function fitsViewport(coords, size, viewport) {
    return coords.left >= 0
        && coords.top >= 0
        && coords.left + size.width <= viewport.width
        && coords.top + size.height <= viewport.height;
}

/**
 * Keep a box inside the viewport. If it is larger than the viewport it is pinned to the top/left.
 *
 * @param {{left: number, top: number}} coords
 * @param {Size} size
 * @param {Size} viewport
 * @returns {{left: number, top: number}}
 */
export function clampToViewport(coords, size, viewport) {
    const clamp = (value, max) => Math.max(0, Math.min(value, max));
    return {
        left: clamp(coords.left, viewport.width - size.width),
        top: clamp(coords.top, viewport.height - size.height),
    };
}

/**
 * Position a tooltip next to an anchor rectangle.
 *
 * @param {object} args
 * @param {Rect} args.anchor        Target rectangle in viewport (client) coordinates.
 * @param {Size} args.size          Tooltip size.
 * @param {Size} args.viewport      Viewport size.
 * @param {string} args.placement   Preferred placement.
 * @param {boolean} [args.smart=true] Try alternative placements that fit the viewport.
 * @param {number} [args.offset=10] Gap between anchor and tooltip.
 * @returns {{left: number, top: number, placement: string}}
 */
export function computeAnchoredPosition({ anchor, size, viewport, placement, smart = true, offset = 10 }) {
    const preferred = SMART_PLACEMENT_LISTS[placement] ? placement : 'e';
    const candidates = smart ? SMART_PLACEMENT_LISTS[preferred] : [preferred];

    let chosen = preferred;
    let coords = placementCoords(anchor, size, preferred, offset);
    for (const candidate of candidates) {
        const candidateCoords = placementCoords(anchor, size, candidate, offset);
        if (fitsViewport(candidateCoords, size, viewport)) {
            chosen = candidate;
            coords = candidateCoords;
            break;
        }
    }

    return { ...clampToViewport(coords, size, viewport), placement: chosen };
}

/**
 * Position a tooltip in a corner of the screen.
 *
 * @param {object} args
 * @param {'top-left'|'top-right'|'bottom-left'|'bottom-right'} args.corner
 * @param {Size} args.size
 * @param {Size} args.viewport
 * @param {number} [args.rightInset=0]  Space reserved on the right (e.g. the Foundry sidebar).
 * @param {number} [args.margin=10]
 * @returns {{left: number, top: number, placement: string}}
 */
export function computeCornerPosition({ corner, size, viewport, rightInset = 0, margin = 10 }) {
    const right = corner.endsWith('right');
    const bottom = corner.startsWith('bottom');
    const coords = {
        left: right ? viewport.width - rightInset - margin - size.width : margin,
        top: bottom ? viewport.height - margin - size.height : margin,
    };
    return { ...clampToViewport(coords, size, viewport), placement: corner };
}
