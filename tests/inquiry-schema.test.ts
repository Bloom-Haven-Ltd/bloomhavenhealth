import { describe, expect, it } from 'vitest';

import {
  contactInquirySchema,
  partnerInquirySchema,
  HONEYPOT_FIELD,
  summariseFieldErrors,
  toBackendInquiryPayload,
  toFieldErrors,
} from '@/lib/inquiry/schema';

/**
 * The shared inquiry schema — the one contract both the browser and our own
 * route handlers run. These tests pin the behaviour the forms and the API both
 * depend on, so a change here that would break one of them breaks a test first.
 *
 * What is deliberately exercised is the hostile input, not the happy path: the
 * happy path is a five-field object, and every layer already agrees on it. The
 * interesting cases are the ones where a value *looks* fine to a browser and is
 * not fine to the system behind it — a `\r\n` in a name, a full URL with a
 * query string where only a path was promised, a phone number that survives the
 * backend's digit requirement only after normalisation.
 */

const VALID_CONTACT = {
  name: 'Ama Mensah',
  email: 'ama@example.com',
  phone: '',
  message: 'I could not find the password reset link in the app.',
  topic: 'app_question',
  [HONEYPOT_FIELD]: '',
};

describe('contactInquirySchema — required fields', () => {
  it('accepts a well-formed general message', () => {
    const parsed = contactInquirySchema.safeParse(VALID_CONTACT);
    expect(parsed.success).toBe(true);
  });

  it('rejects a name shorter than the store allows', () => {
    const parsed = contactInquirySchema.safeParse({ ...VALID_CONTACT, name: 'A' });
    expect(parsed.success).toBe(false);
  });

  it('defaults the topic to general when the field is absent', () => {
    const rest = { ...VALID_CONTACT } as Record<string, unknown>;
    delete rest.topic;
    const parsed = contactInquirySchema.safeParse(rest);
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.topic).toBe('general');
  });

  it('refuses a topic outside the closed list', () => {
    const parsed = contactInquirySchema.safeParse({ ...VALID_CONTACT, topic: 'diagnosis' });
    expect(parsed.success).toBe(false);
  });
});

describe('contactInquirySchema — email', () => {
  it.each(['not-an-email', 'a@b', 'spaces in@example.com'])('rejects %s', (email) => {
    expect(contactInquirySchema.safeParse({ ...VALID_CONTACT, email }).success).toBe(false);
  });

  it('accepts a normal address and trims surrounding space', () => {
    const parsed = contactInquirySchema.safeParse({ ...VALID_CONTACT, email: '  ama@example.com ' });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.email).toBe('ama@example.com');
  });
});

describe('contactInquirySchema — phone normalisation', () => {
  it('strips separators and keeps a valid international number', () => {
    const parsed = contactInquirySchema.safeParse({ ...VALID_CONTACT, phone: '+233 24 123-4567' });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.phone).toBe('+233241234567');
  });

  it('treats an empty phone as "not provided", not invalid', () => {
    const parsed = contactInquirySchema.safeParse({ ...VALID_CONTACT, phone: '' });
    expect(parsed.success).toBe(true);
  });

  it('rejects a number with letters in it', () => {
    const parsed = contactInquirySchema.safeParse({ ...VALID_CONTACT, phone: 'CALL ME NOW' });
    expect(parsed.success).toBe(false);
  });
});

describe('contactInquirySchema — message safety', () => {
  it('enforces the length window', () => {
    expect(contactInquirySchema.safeParse({ ...VALID_CONTACT, message: 'too short' }).success).toBe(false);
    expect(
      contactInquirySchema.safeParse({ ...VALID_CONTACT, message: 'x'.repeat(5001) }).success,
    ).toBe(false);
  });

  it('rejects a non-printing control character', () => {
    const parsed = contactInquirySchema.safeParse({
      ...VALID_CONTACT,
      message: `hello\x00world, please help me today`,
    });
    expect(parsed.success).toBe(false);
  });

  it('rejects a lone carriage return, and keeps ordinary line breaks legal', () => {
    expect(
      contactInquirySchema.safeParse({ ...VALID_CONTACT, message: 'line one\rline two but valid' })
        .success,
    ).toBe(false);
    expect(
      contactInquirySchema.safeParse({ ...VALID_CONTACT, message: 'line one\nline two is fine here' })
        .success,
    ).toBe(true);
  });

  it('refuses a line break hidden inside the name', () => {
    const parsed = contactInquirySchema.safeParse({ ...VALID_CONTACT, name: 'Ama\r\nMensah' });
    expect(parsed.success).toBe(false);
  });
});

describe('contactInquirySchema — source_path is a path, never a URL', () => {
  it('keeps a clean site-relative path', () => {
    const parsed = contactInquirySchema.safeParse({ ...VALID_CONTACT, sourcePath: '/contact' });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.sourcePath).toBe('/contact');
  });

  it('drops a query string rather than storing a third party\'s address', () => {
    const parsed = contactInquirySchema.safeParse({
      ...VALID_CONTACT,
      sourcePath: '/contact?email=victim@example.com',
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.sourcePath).toBeUndefined();
  });

  it('drops an absolute URL', () => {
    const parsed = contactInquirySchema.safeParse({
      ...VALID_CONTACT,
      sourcePath: 'https://evil.example/contact',
    });
    if (parsed.success) expect(parsed.data.sourcePath).toBeUndefined();
  });
});

describe('partnerInquirySchema — organisation context is the point', () => {
  const VALID_PARTNER = {
    name: 'Kwame Boateng',
    email: 'kwame@clinic.example',
    phone: '',
    organization: 'Kumasi Care Clinic',
    organizationType: 'clinic',
    partnershipInterest: 'offer_services',
    message: 'We would like to offer consultations through Bloom Haven.',
    [HONEYPOT_FIELD]: '',
  };

  it('accepts a complete partnership enquiry', () => {
    expect(partnerInquirySchema.safeParse(VALID_PARTNER).success).toBe(true);
  });

  it('requires an organisation name', () => {
    expect(partnerInquirySchema.safeParse({ ...VALID_PARTNER, organization: '' }).success).toBe(false);
  });

  it('requires the two taxonomy fields', () => {
    expect(
      partnerInquirySchema.safeParse({ ...VALID_PARTNER, organizationType: '' }).success,
    ).toBe(false);
    expect(
      partnerInquirySchema.safeParse({ ...VALID_PARTNER, partnershipInterest: '' }).success,
    ).toBe(false);
  });
});

describe('toFieldErrors', () => {
  it('reports the first problem per field and never surfaces the honeypot', () => {
    const parsed = contactInquirySchema.safeParse({
      name: 'A',
      email: 'nope',
      phone: 'abc',
      message: 'short',
      topic: 'general',
      [HONEYPOT_FIELD]: 'spam.example',
    });
    expect(parsed.success).toBe(false);
    if (parsed.success) return;

    const fields = toFieldErrors(parsed.error);
    expect(Object.keys(fields)).toContain('name');
    expect(Object.keys(fields)).toContain('email');
    expect(fields[HONEYPOT_FIELD]).toBeUndefined();
  });
});

describe('summariseFieldErrors', () => {
  it('counts the highlighted fields in one sentence', () => {
    expect(summariseFieldErrors({})).toMatch(/check the form/);
    expect(summariseFieldErrors({ name: 'x' })).toMatch(/highlighted field\b/);
    expect(summariseFieldErrors({ name: 'x', email: 'y' })).toMatch(/2 highlighted fields/);
  });
});

describe('toBackendInquiryPayload', () => {
  it('maps the web topic onto the backend inquiry_type', () => {
    const parsed = contactInquirySchema.parse(VALID_CONTACT);
    const payload = toBackendInquiryPayload(parsed, 'website_contact');
    expect(payload.inquiry_type).toBe('app_question');
    expect(payload.channel).toBe('website_contact');
    expect(payload.email).toBe('ama@example.com');
  });

  it('carries organisation fields only for the partner channel', () => {
    const parsed = partnerInquirySchema.parse({
      name: 'Kwame Boateng',
      email: 'kwame@clinic.example',
      phone: '',
      organization: 'Kumasi Care Clinic',
      organizationType: 'clinic',
      partnershipInterest: 'offer_services',
      message: 'We would like to offer consultations through Bloom Haven.',
      [HONEYPOT_FIELD]: '',
    });

    const asPartner = toBackendInquiryPayload(parsed, 'website_partner');
    expect(asPartner.inquiry_type).toBe('partnership');
    expect(asPartner.organization).toBe('Kumasi Care Clinic');
    expect(asPartner.organization_type).toBe('clinic');
    expect(asPartner.partnership_interest).toBe('offer_services');

    // The same object, hypothetically routed as a contact, must not leak the
    // organisation columns — the channel is what decides that.
    const asContact = toBackendInquiryPayload(parsed, 'website_contact');
    expect(asContact.organization).toBeUndefined();
  });

  it('never forwards the honeypot, so it has exactly one way to be lost', () => {
    const parsed = contactInquirySchema.parse({ ...VALID_CONTACT, [HONEYPOT_FIELD]: 'bot.example' });
    const payload = toBackendInquiryPayload(parsed, 'website_contact') as unknown as Record<string, unknown>;
    expect(payload[HONEYPOT_FIELD]).toBeUndefined();
  });

  it('omits an empty phone rather than sending an empty string', () => {
    const parsed = contactInquirySchema.parse({ ...VALID_CONTACT, phone: '' });
    const payload = toBackendInquiryPayload(parsed, 'website_contact');
    expect(payload.phone).toBeUndefined();
  });
});
