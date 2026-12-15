import { describe, expect, it } from 'vitest';
import { validate } from '../script/build.mjs';

describe('build validation', () => {
    it('finds no problems in the source tree', async () => {
        expect(await validate()).toEqual([]);
    });
});
