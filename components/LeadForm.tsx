'use client';

import { useState, type FormEvent } from 'react';

const ENDPOINT = 'https://market.newvectorai.com/api/lead-form';
const CODES: Record<string, string> = { GB: '+44', AU: '+61', CA: '+1', IE: '+353', NZ: '+64' };
const HINTS: Record<string, string> = {
  GB: '07700 900123',
  AU: '0412 345 678',
  CA: '416 555 0123',
  IE: '085 123 4567',
  NZ: '021 123 4567',
  '': '+44 7700 900123',
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const MARKETS = ['GB', 'AU', 'CA', 'IE', 'NZ'];

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

export default function LeadForm({ defaultCountry }: { postSlug?: string; defaultCountry?: string }) {
  const initialCountry =
    defaultCountry && MARKETS.includes(defaultCountry.toUpperCase())
      ? defaultCountry.toUpperCase()
      : 'GB';
  const [country, setCountry] = useState(initialCountry);
  const [msg, setMsg] = useState('');
  const [kind, setKind] = useState<'ok' | 'err' | ''>('');
  const [sending, setSending] = useState(false);
  const [invalid, setInvalid] = useState<Record<string, boolean>>({});

  function track(name: string, extra?: Record<string, unknown>) {
    const p = { form_variant: 'b', form: 'review_snippet', ...(extra || {}) };
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: name, ...p });
    if (typeof window.gtag === 'function') window.gtag('event', name, p);
    if (typeof window.clarity === 'function') {
      try {
        window.clarity('set', 'form_variant', 'b');
        window.clarity('event', name);
      } catch {
        /* never block the form on analytics */
      }
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;

    const form = e.currentTarget;
    const fd = new FormData(form);
    const first = String(fd.get('first_name') || '').trim();
    const last = String(fd.get('last_name') || '').trim();
    const email = String(fd.get('email') || '').trim();
    const phoneRaw = String(fd.get('phone') || '').trim();
    const website = String(fd.get('website') || '');

    const bad: Record<string, boolean> = {};
    if (!first) bad.first_name = true;
    if (!last) bad.last_name = true;
    if (!EMAIL_RE.test(email)) bad.email = true;
    if (phoneRaw.replace(/\D/g, '').length < 6) bad.phone = true;
    setInvalid(bad);
    if (Object.keys(bad).length) {
      setMsg('Please fill in your details correctly.');
      setKind('err');
      return;
    }

    let phone = phoneRaw;
    if (country && CODES[country] && !/^\s*(\+|00)/.test(phone)) {
      phone = `${CODES[country]} ${phone.replace(/^\s*0/, '')}`;
    }

    const payload = {
      first_name: first,
      last_name: last,
      email,
      phone,
      website,
      country: country || undefined,
      page: window.location.href,
      variant: 'b',
    };

    setSending(true);
    setMsg('Sending...');
    setKind('');
    track('submit_attempt');

    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));

      if (json && (json as { ok?: boolean }).ok) {
        track('submit_ok');
        form.reset();
        setCountry(initialCountry);
        setMsg('Thank you. A specialist will call you, usually within one working day.');
        setKind('ok');
      } else {
        track('submit_error', { code: res.status });
        if (res.status === 422 && (json as { errors?: string[] }).errors) {
          const names = (json as { errors: string[] }).errors.map(
            (k) =>
              ({ firstName: 'first_name', lastName: 'last_name', email: 'email', phone: 'phone' }[
                k as string
              ] || k),
          );
          setInvalid(Object.fromEntries(names.map((n) => [n, true])));
          setMsg('Please check your details.');
        } else {
          setMsg('Something went wrong. Please try again in a few minutes.');
        }
        setKind('err');
      }
    } catch {
      track('submit_error', { code: 'network' });
      setMsg('Something went wrong. Please try again in a few minutes.');
      setKind('err');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="ms-lead" data-variant="b">
      <div className="msl-card">
        <div className="msl-top">
          <span className="msl-pill">Free call · No obligation</span>
          <h3>Talk to a specialist before you sign up</h3>
          <p>
            Get a free call. A specialist explains how the platform works, every cost and the
            risks, so you can decide with the full picture.
          </p>
          <ul className="msl-ticks">
            <li>Takes 30 seconds</li>
            <li>No card details</li>
            <li>A real person calls you</li>
          </ul>
        </div>
        <form className="msl-body" onSubmit={onSubmit} noValidate>
          <div className="msl-row">
            <label className="msl-f">
              First name
              <input
                name="first_name"
                autoComplete="given-name"
                maxLength={80}
                required
                placeholder="Alex"
                aria-invalid={invalid.first_name || undefined}
              />
            </label>
            <label className="msl-f">
              Last name
              <input
                name="last_name"
                autoComplete="family-name"
                maxLength={80}
                required
                placeholder="Smith"
                aria-invalid={invalid.last_name || undefined}
              />
            </label>
          </div>
          <label className="msl-f">
            Email address
            <input
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              maxLength={254}
              required
              placeholder="you@example.com"
              aria-invalid={invalid.email || undefined}
            />
          </label>
          <div className="msl-row ph">
            <label className="msl-f">
              Country
              <select
                name="cc"
                autoComplete="country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              >
                <option value="GB">UK +44</option>
                <option value="AU">Australia +61</option>
                <option value="CA">Canada +1</option>
                <option value="IE">Ireland +353</option>
                <option value="NZ">New Zealand +64</option>
                <option value="">Other</option>
              </select>
            </label>
            <label className="msl-f">
              Phone number
              <input
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                maxLength={32}
                required
                placeholder={HINTS[country] || HINTS['']}
                aria-invalid={invalid.phone || undefined}
              />
            </label>
          </div>
          <div className="msl-hp" aria-hidden="true">
            <input name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <button className="msl-btn" type="submit" disabled={sending}>
            Request my free call
          </button>
          <p className="msl-msg" role="status" aria-live="polite">
            {msg}
          </p>
          <p className="msl-trust">
            <span>&#128274; Secure form</span>
            <span>No payment details</span>
            <span>Free, no obligation</span>
          </p>
          <p className="msl-fine">
            We will use these details to contact you about this check and related offers.
          </p>
          <p className="msl-risk">
            <strong>Trading involves risk.</strong> You can lose some or all of the money you put
            in.
          </p>
        </form>
      </div>
    </div>
  );
}
