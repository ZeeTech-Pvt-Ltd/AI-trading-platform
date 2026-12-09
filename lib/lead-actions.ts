'use server';

import { site } from '@/lib/site';

export type LeadResult = { ok: boolean; error?: string };

const ENDPOINT = 'https://meridianc-au.com/webactive-gb.php';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** "dogkernel-review" -> "Dogkernel-ATP" */
function offerNameFromSlug(slug: string): string {
  const keyword = slug.replace(/-review$/, '');
  return `${keyword.charAt(0).toUpperCase()}${keyword.slice(1)}-ATP`;
}

export async function submitLead(input: {
  postSlug: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}): Promise<LeadResult> {
  const firstName = (input.firstName ?? '').trim();
  const lastName = (input.lastName ?? '').trim();
  const email = (input.email ?? '').trim();
  const phone = (input.phone ?? '').trim();

  if (!firstName) return { ok: false, error: 'Please enter your first name.' };
  if (!lastName) return { ok: false, error: 'Please enter your last name.' };
  if (!email) return { ok: false, error: 'Please enter your email address.' };
  if (!EMAIL_RE.test(email)) return { ok: false, error: 'Please enter a valid email address.' };
  if (!phone) return { ok: false, error: 'Please enter your phone number.' };

  const payload = {
    email,
    firstName,
    lastName,
    phone,
    offerName: offerNameFromSlug(input.postSlug),
    offerWebsite: `${site.url}/trading/${input.postSlug}`,
  };

  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const text = await res.text();
    let parsed: unknown = null;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }

    // Treat a 2xx as success unless the body is an explicit error payload.
    if (res.ok) {
      if (parsed && typeof parsed === 'object' && parsed !== null) {
        const p = parsed as Record<string, unknown>;
        if (p.error || p.success === false || p.status === 'error' || p.status === 'failed') {
          return { ok: false, error: text };
        }
      }
      return { ok: true };
    }

    return { ok: false, error: text || `Request failed (${res.status})` };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error. Please try again.',
    };
  }
}
