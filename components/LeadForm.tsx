'use client';

import { useState, useEffect, type FormEvent } from 'react';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import { submitLead } from '@/lib/lead-actions';

type Status = 'idle' | 'submitting' | 'success' | 'error';

function formatError(error: string): string {
  try {
    return JSON.stringify(JSON.parse(error), null, 2);
  } catch {
    return error;
  }
}

export default function LeadForm({
  postSlug,
  defaultCountry,
}: {
  postSlug: string;
  defaultCountry?: string;
}) {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });

  function update(field: 'firstName' | 'lastName' | 'email' | 'phone', value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  // Every outbound CTA on the page (sidebar, quick verdict, banner/bar buttons)
  // scrolls down to this form instead of navigating away.
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const target = e.target as Element | null;
      const anchor = target?.closest?.('a[rel*="sponsored"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const form = document.getElementById('lead-form');
      if (!form) return;
      e.preventDefault();
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (status === 'submitting') return;
    setStatus('submitting');
    setError('');
    const res = await submitLead({
      postSlug,
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
      phone: form.phone,
    });
    if (res.ok) {
      setStatus('success');
      setForm({ firstName: '', lastName: '', email: '', phone: '' });
    } else {
      setStatus('error');
      setError(res.error ?? 'Something went wrong. Please try again.');
    }
  }

  if (status === 'success') {
    return (
      <div className="btt-leadform btt-leadform--success" id="lead-form" role="status">
        <p className="btt-leadform__thanks">Thank you — your details have been received.</p>
        <p className="btt-leadform__note">We&apos;ll be in touch about this check and related offers.</p>
      </div>
    );
  }

  return (
    <form className="btt-leadform" id="lead-form" onSubmit={onSubmit}>
      <h2 className="btt-leadform__title">Get contacted about this platform</h2>

      <div className="btt-leadform__row">
        <label className="btt-leadform__field">
          <span className="btt-leadform__label">First name</span>
          <input
            type="text"
            name="firstName"
            autoComplete="given-name"
            value={form.firstName}
            onChange={(e) => update('firstName', e.target.value)}
            required
          />
        </label>
        <label className="btt-leadform__field">
          <span className="btt-leadform__label">Last name</span>
          <input
            type="text"
            name="lastName"
            autoComplete="family-name"
            value={form.lastName}
            onChange={(e) => update('lastName', e.target.value)}
            required
          />
        </label>
      </div>

      <label className="btt-leadform__field">
        <span className="btt-leadform__label">Email</span>
        <input
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          value={form.email}
          onChange={(e) => update('email', e.target.value)}
          required
        />
      </label>

      <label className="btt-leadform__field">
        <span className="btt-leadform__label">Phone number</span>
        <PhoneInput
          country={(defaultCountry || 'us').toLowerCase()}
          value={form.phone}
          onChange={(value) => update('phone', value ?? '')}
          preferredCountries={['gb', 'us', 'au', 'ae', 'pk', 'in', 'ca']}
          enableSearch
          disableSearchIcon
          autoFormat
          inputProps={{ required: true, autoComplete: 'tel' }}
        />
      </label>

      <button type="submit" className="btt-leadform__submit" disabled={status === 'submitting'}>
        {status === 'submitting' ? 'Submitting…' : 'Sign up'}
      </button>

      {error ? (
        <div className="btt-leadform__error">
          <span className="btt-leadform__error-label">Submission failed — server response:</span>
          <pre className="btt-leadform__error-json">{formatError(error)}</pre>
        </div>
      ) : null}

      <p className="btt-leadform__disclaimer">
        We will use these details to contact you about this check and related offers.
      </p>
    </form>
  );
}
