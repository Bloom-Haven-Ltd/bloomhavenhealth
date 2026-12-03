import { describe, expect, it } from 'vitest';

import {
  FAQ_CATEGORIES,
  FAQ_ITEMS,
  getFaqByCategory,
  getFaqCategoryCounts,
  getFaqById,
  getFaqJsonLd,
  normalizeFaqText,
  searchFaq,
  toSearchableFaqItems,
} from '@/content/faq';

/**
 * The FAQ content contract. These tests are less about "does the search work"
 * (it is ten lines of filtering) and more about the invariants the Phase 8 brief
 * put in charge of this page:
 *
 *   * every question belongs to a real category (§29), so the topic chips never
 *     show a count for something a reader cannot reach;
 *   * ids are unique and URL-safe, because each one is an accordion value *and*
 *     a `/faq#id` deep-link target *and* the anchor in the structured data;
 *   * the `FAQPage` JSON-LD is generated from the same array the page renders
 *     (§41–§43), so the site can never tell a crawler an answer it does not show;
 *   * `source` — the evidence field that governs the whole file — stays on the
 *     server and never rides into the browser payload (§7).
 */

describe('FAQ content integrity', () => {
  const validCategories = new Set(FAQ_CATEGORIES.map((c) => c.id));

  it('gives every item a category that exists', () => {
    for (const item of FAQ_ITEMS) {
      expect([...validCategories]).toContain(item.category);
    }
  });

  it('keeps ids unique', () => {
    const ids = FAQ_ITEMS.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('keeps ids URL-safe (lowercase slug with dashes)', () => {
    for (const item of FAQ_ITEMS) {
      expect(item.id).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it('backs every answer with a source string', () => {
    for (const item of FAQ_ITEMS) {
      expect(item.source.trim().length).toBeGreaterThan(0);
    }
  });

  it('makes the category counts sum to the whole library', () => {
    const counts = getFaqCategoryCounts();
    const total = FAQ_CATEGORIES.reduce((sum, category) => sum + counts[category.id], 0);
    expect(total).toBe(FAQ_ITEMS.length);
  });

  it('returns items in a category filtered to that category', () => {
    const care = getFaqByCategory('care');
    expect(care.length).toBeGreaterThan(0);
    expect(care.every((item) => item.category === 'care')).toBe(true);
  });
});

describe('normalizeFaqText', () => {
  it('folds case, punctuation and whitespace to one comparable form', () => {
    expect(normalizeFaqText('  Re-Schedule!  my   APPointment ')).toBe('re schedule my appointment');
  });

  it('treats a hyphenated and a spaced spelling the same', () => {
    expect(normalizeFaqText('re-schedule')).toBe(normalizeFaqText('re schedule'));
  });
});

describe('searchFaq', () => {
  it('returns everything for an empty query', () => {
    expect(searchFaq(FAQ_ITEMS, '   ')).toHaveLength(FAQ_ITEMS.length);
  });

  it('matches across question, answer and keywords', () => {
    // "112" appears only in an answer/keyword, never in a question title.
    const hits = searchFaq(FAQ_ITEMS, '112');
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.some((item) => item.id === 'urgent-help')).toBe(true);
  });

  it('requires every term to appear (AND, not OR)', () => {
    const both = searchFaq(FAQ_ITEMS, 'escrow refund');
    // Whatever it returns, each hit must contain both folded terms somewhere.
    for (const item of both) {
      const haystack = normalizeFaqText([item.question, item.answer, ...(item.keywords ?? [])].join(' '));
      expect(haystack).toContain('escrow');
      expect(haystack).toContain('refund');
    }
  });

  it('returns nothing for a term that appears nowhere', () => {
    expect(searchFaq(FAQ_ITEMS, 'xylophone')).toHaveLength(0);
  });
});

describe('toSearchableFaqItems', () => {
  it('strips the reviewer-only source field out of the client payload', () => {
    const items = toSearchableFaqItems();
    expect(items).toHaveLength(FAQ_ITEMS.length);
    for (const item of items) {
      expect(item).not.toHaveProperty('source');
      expect(typeof item.haystack).toBe('string');
    }
  });

  it('pre-normalises a haystack that the search terms will find', () => {
    const items = toSearchableFaqItems();
    const urgent = items.find((item) => item.id === 'urgent-help');
    expect(urgent?.haystack).toContain('112');
  });
});

describe('getFaqJsonLd', () => {
  const SITE = 'https://bloomhealth.com';

  it('produces one Question per visible item, from the same array', () => {
    const schema = getFaqJsonLd(SITE);
    expect(schema['@type']).toBe('FAQPage');
    expect(schema.mainEntity).toHaveLength(FAQ_ITEMS.length);
  });

  it('uses the accepted Question / acceptedAnswer shape', () => {
    const schema = getFaqJsonLd(SITE);
    const first = schema.mainEntity[0];
    expect(first['@type']).toBe('Question');
    expect(first.acceptedAnswer['@type']).toBe('Answer');
  });

  it('answers point at the exact anchors the page renders', () => {
    const schema = getFaqJsonLd(SITE);
    expect(schema.mainEntity.every((entry) => entry.acceptedAnswer.url.startsWith(`${SITE}/faq#`))).toBe(true);
  });

  it('mirrors the visible question text, never a different one', () => {
    const schema = getFaqJsonLd(SITE);
    const byId = new Map(FAQ_ITEMS.map((item) => [item.id, item.question]));
    for (const entry of schema.mainEntity) {
      const id = entry.acceptedAnswer.url.split('#')[1];
      expect(entry.name).toBe(byId.get(id));
    }
  });

  it('getFaqById finds a known question and nothing for a made-up one', () => {
    expect(getFaqById('urgent-help')?.category).toBe('care');
    expect(getFaqById('does-not-exist')).toBeUndefined();
  });
});
