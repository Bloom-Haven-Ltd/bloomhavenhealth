/**
 * Analytics utilities — non-sensitive marketing events.
 *
 * Events are dispatched via `window.dataLayer` (Google Tag Manager / GA4)
 * when available; the homepage renders correctly when analytics is absent.
 *
 * NEVER include: symptoms, diagnoses, conditions, patient IDs, clinical data.
 *
 * Phase 6 addition — resource search is deliberately privacy-safe: we log that
 * a search happened (`result_count` only), never the query string, because a
 * health-resource query can itself reveal a condition. See docs/RESOURCES.md →
 * "Search (privacy-safe)".
 *
 * Phase 7 addition — app-acquisition events follow the same rule: an event may
 * say which app and which platform a visitor chose, because that is product
 * telemetry, but it must never carry anything a visitor typed. See
 * docs/APP_DOWNLOAD.md → "Analytics".
 */

export type AnalyticsEvent =
  | "hero_primary_cta_click"
  | "hero_secondary_cta_click"
  | "service_card_click"
  | "services_cta_click"
  | "how_it_works_view"
  | "resource_card_click"
  | "resource_cta_click"
  | "app_store_click"
  | "google_play_click"
  | "qr_code_view"
  | "faq_open"
  | "faq_close"
  | "contact_cta_click"
  | "partner_cta_click"
  | "final_cta_click"
  | "trust_strip_view"
  // Phase 4 — service discovery & detail pages
  | "service_cta_click"
  | "service_app_download_click"
  | "service_contact_click"
  | "service_faq_open"
  | "service_related_resource_click"
  | "service_related_service_click"
  // Phase 5 — about, trust & credibility
  | "about_mission_interaction"
  | "about_values_interaction"
  | "about_team_profile_click"
  | "about_partner_click"
  | "about_privacy_click"
  | "about_services_cta_click"
  | "about_app_download_click"
  | "about_contact_click"
  | "about_resource_click"
  // Phase 6 — health education & resource platform
  | "resource_view"
  | "resource_search"
  | "resource_filter"
  | "resource_category_click"
  | "resource_share"
  | "resource_related_resource_click"
  | "resource_related_service_click"
  | "myth_fact_view"
  // Phase 7 — app discovery & acquisition
  //
  // These describe *intent to install*, nothing more. The properties we send
  // are always `app_type` (patient|partner), `platform`, `placement`,
  // `page_path` and `cta_name` — never an email, phone number, search term,
  // symptom or any identifier that could be stitched back to a person, and
  // never a device fingerprint (no screen size, fonts or timezone collection).
  | "app_download_page_view"
  | "patient_app_selected"
  | "partner_app_selected"
  | "patient_app_click"
  | "partner_app_click"
  | "app_download_cta_click"
  | "qr_code_download_click"
  // Phase 8 — contact, FAQ and lead capture
  //
  // This is the most sensitive event group on the site, because it sits next to
  // free-text inputs. The rule is absolute: an event may say that a form was
  // submitted, which topic was chosen, which page it was on, and whether we
  // succeeded or failed. It may never carry a name, an email address, a phone
  // number, a message, a search phrase, or a partial of any of those — not even
  // hashed, because a hash of an email address is still that person's email
  // address as soon as anyone has a list to compare it against.
  //
  // Two things are deliberately NOT tracked at all:
  //   * clicks on the emergency and crisis-support links. Someone reading about
  //     suicide or an ambulance is having the worst hour of their life; turning
  //     that into a marketing segment is a breach of trust regardless of what
  //     the analytics vendor's privacy policy says.
  //   * the text of a FAQ search. Only `result_count` is sent — see
  //     `resource_search` above, which made the same call for the same reason.
  | "contact_page_view"
  | "contact_topic_select"
  | "contact_form_submit"
  | "contact_form_success"
  | "contact_form_error"
  | "contact_channel_click"
  | "partner_inquiry_submit"
  | "partner_inquiry_success"
  | "partner_inquiry_error"
  // App-launch waitlist. Same absolute rule as the Phase 8 group above: the
  // events say a form was submitted, which *product interest* was chosen from
  // our own closed list, and whether we succeeded. Never a name, email or phone.
  | "waitlist_page_view"
  | "waitlist_cta_click"
  | "waitlist_form_submit"
  | "waitlist_form_success"
  | "waitlist_form_error"
  | "faq_question_open"
  | "faq_question_close"
  | "faq_search"
  | "faq_category_filter"
  | "faq_clear_search"
  | "faq_contact_cta_click";

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

export function trackEvent(name: AnalyticsEvent, params?: Record<string, string | number | boolean>) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({ event: name, ...params });
}
