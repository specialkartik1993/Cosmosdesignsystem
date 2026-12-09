import { describe, it, expect } from 'vitest';
import {
  normalizePath, validatePagePath, validateComponentSlug, parseFeedback, clampInt, createRateLimiter,
} from './validation';

const paths = new Set(['/', '/components/button', '/foundations/colors']);
const slugs = new Set(['button', 'input']);

describe('normalizePath', () => {
  it('strips query, hash and trailing slash', () => {
    expect(normalizePath('/components/button/?a=1#x')).toBe('/components/button');
    expect(normalizePath('/')).toBe('/');
  });
  it('rejects non-strings, relative paths and huge input', () => {
    expect(normalizePath(42)).toBeNull();
    expect(normalizePath('components/button')).toBeNull();
    expect(normalizePath('/' + 'a'.repeat(300))).toBeNull();
  });
});

describe('validatePagePath', () => {
  it('accepts only known routes', () => {
    expect(validatePagePath('/components/button/', paths)).toBe('/components/button');
    expect(validatePagePath('/made-up', paths)).toBeNull();
    expect(validatePagePath('/__proto__', paths)).toBeNull();
  });
});

describe('validateComponentSlug', () => {
  it('accepts only known slugs', () => {
    expect(validateComponentSlug('button', slugs)).toBe('button');
    expect(validateComponentSlug('../../etc', slugs)).toBeNull();
    expect(validateComponentSlug(undefined, slugs)).toBeNull();
  });
});

describe('parseFeedback', () => {
  it('accepts a valid vote', () => {
    expect(parseFeedback({ component: 'button', rating: 'up' }, slugs)).toEqual({
      ok: true, value: { component: 'button', rating: 'up', comment: undefined },
    });
  });
  it('trims comments and drops empty ones', () => {
    const r = parseFeedback({ component: 'input', rating: 'down', comment: '  nice  ' }, slugs);
    expect(r.ok && r.value.comment).toBe('nice');
    const e = parseFeedback({ component: 'input', rating: 'down', comment: '   ' }, slugs);
    expect(e.ok && e.value.comment).toBeUndefined();
  });
  it('rejects bad input', () => {
    expect(parseFeedback(null, slugs).ok).toBe(false);
    expect(parseFeedback({ component: 'nope', rating: 'up' }, slugs).ok).toBe(false);
    expect(parseFeedback({ component: 'button', rating: 'meh' }, slugs).ok).toBe(false);
    expect(parseFeedback({ component: 'button', rating: 'up', comment: 'x'.repeat(501) }, slugs).ok).toBe(false);
    expect(parseFeedback({ component: 'button', rating: 'up', comment: 5 }, slugs).ok).toBe(false);
  });
});

describe('clampInt', () => {
  it('clamps and falls back', () => {
    expect(clampInt('500', 20, 1, 50)).toBe(50);
    expect(clampInt('-3', 20, 1, 50)).toBe(1);
    expect(clampInt('abc', 20, 1, 50)).toBe(20);
    expect(clampInt(undefined, 14, 1, 30)).toBe(14);
  });
});

describe('createRateLimiter', () => {
  it('blocks after the limit and resets after the window', () => {
    const allow = createRateLimiter(2, 1000);
    expect(allow('ip', 0)).toBe(true);
    expect(allow('ip', 10)).toBe(true);
    expect(allow('ip', 20)).toBe(false);
    expect(allow('other', 20)).toBe(true);
    expect(allow('ip', 1001)).toBe(true);
  });
});

import { alignRows } from './validation';

describe('alignRows', () => {
  it('lines values up with the requested keys, whatever order rows arrive in', () => {
    const rows = [{ key: 'b', value: 2 }, { key: 'a', value: 1 }];
    expect(alignRows(['a', 'x', 'b'], rows)).toEqual([1, undefined, 2]);
  });
  it('returns all undefined when nothing is found', () => {
    expect(alignRows(['a', 'b'], [])).toEqual([undefined, undefined]);
  });
});
