import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { DATA_COLLECTED } from '@/content/contact';
import { contactInquirySchema, partnerInquirySchema, HONEYPOT_FIELD } from '@/lib/inquiry/schema';

/**
 * §72 / §73 — the privacy page has to explain everything the forms take, and say
 * nothing the system cannot support.
 *
 * Both halves are checked here because both halves fail silently. A new field on
 * the schema is a one-line change that quietly makes the disclosure page untrue,
 * and a resurrected marketing claim is a sentence someone adds back because it
 * "sounds better". Neither is caught by a type check, and neither shows up in the
 * build, so they are caught here instead.
 *
 * The page source is scanned with its comments stripped: the header of
 * `/privacy` quotes the claims it removed, and those quotes are the record of why
 * they went. Only visitor-facing copy is held to the rule.
 */

const PAGE_PATH = path.join(process.cwd(), 'src', 'app', 'privacy', 'page.tsx');
const PAGE_SOURCE = readFileSync(PAGE_PATH, 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/^[ \t]*\/\/.*$/gm, '');

/**
 * Every persisted schema field, in the words a visitor would recognise it by in
 * the disclosure list. `sourcePath` is "which page you sent it from"; the partner
 * dropdowns are "the type of organisation" and "the kind of partnership".
 */
const DISCLOSURE_TERMS: Record<string, string> = {
  name: 'name',
  email: 'email',
  phone: 'phone',
  message: 'message',
  topic: 'topic',
  sourcePath: 'page',
  organization: 'organisation',
  organizationType: 'organisation',
  partnershipInterest: 'partnership',
};

const SCHEMA_FIELDS = [
  ...new Set([
    ...Object.keys(contactInquirySchema.shape),
    ...Object.keys(partnerInquirySchema.shape),
  ]),
];

/** The honeypot is a schema field, but nothing is ever stored from it. */
const PERSISTED_FIELDS = SCHEMA_FIELDS.filter((field) => field !== HONEYPOT_FIELD);

describe('§72 — the disclosure list covers every field the forms persist', () => {
  const disclosure = [...DATA_COLLECTED.items, ...DATA_COLLECTED.partnerItems, ...DATA_COLLECTED.excludes]
    .join(' ')
    .toLowerCase();

  it('lists each schema field by a term a visitor can match', () => {
    for (const field of PERSISTED_FIELDS) {
      const term = DISCLOSURE_TERMS[field];
      expect(term, `no plain-language term mapped for schema field "${field}"`).toBeTruthy();
      expect(disclosure, `"${field}" is collected but never disclosed`).toContain(term);
    }
  });

  it('does not disclose the honeypot, which is dropped before storage', () => {
    expect(SCHEMA_FIELDS).toContain(HONEYPOT_FIELD);
    expect(PERSISTED_FIELDS).not.toContain(HONEYPOT_FIELD);
    expect(disclosure).not.toContain(HONEYPOT_FIELD);
    expect(disclosure).not.toContain('company website');
  });

  it('keeps the partner extras out of the generic contact list', () => {
    // `/contact` prints `items` alone; a partner-only sentence there would be a
    // disclosure about a form the visitor is not looking at.
    expect(DATA_COLLECTED.items.join(' ')).not.toContain('partnership form');
    expect(DATA_COLLECTED.partnerItems.join(' ')).toContain('partnership form');
  });
});

describe('§73 — the privacy page renders the shared list, not a paraphrase', () => {
  it('imports the same object the forms print', () => {
    expect(PAGE_SOURCE).toContain('DATA_COLLECTED');
    expect(PAGE_SOURCE).toContain('@/content/contact');
  });

  it('links only to routes that exist in this app', () => {
    const hrefs = [...PAGE_SOURCE.matchAll(/href="(\/[^"#]*)"/g)].map((match) => match[1]);
    expect(hrefs.length).toBeGreaterThan(0);
    for (const href of new Set(hrefs)) {
      const page = path.join(process.cwd(), 'src', 'app', ...href.split('/').filter(Boolean), 'page.tsx');
      expect(existsSync(page), `/privacy links to ${href}, which has no page.tsx`).toBe(true);
    }
  });
});

describe('§73 — claims the repository cannot support stay out', () => {
  const BANNED: Array<[string, RegExp]> = [
    ['encryption at rest is not configured anywhere', /banking[- ]grade/i],
    ['no encryption-at-rest setting exists to point at', /encrypted servers/i],
    ['accounts are created with a phone number', /\banonymous(ly)?\b/i],
    ['profiles are not pseudonymous', /pseudonymous/i],
    ['a compliance assertion is a legal statement, not a feature', /hipaa/i],
    ['nor is it a GDPR notice', /gdpr[- ]compliant/i],
    ['no age gate exists', /\b18[- ]35\b/],
    ['no insurance module exists', /insurance part/i],
    ['admin staff hold a role-scoped view', /only you and your\b/i],
  ];

  it.each(BANNED)('omits the removed claim: %s', (_reason, pattern) => {
    expect(PAGE_SOURCE).not.toMatch(pattern);
  });
});
