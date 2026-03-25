/**
 * Contact — NexusHealth outreach / contact form.
 *
 * Route: /contact
 *
 * Also embedded as the sec-outreach section on the Home page.
 */

import React, { useState } from 'react';

interface ContactForm {
  name: string;
  email: string;
  company: string;
  message: string;
}

export default function Contact(): React.ReactElement {
  const [form, setForm] = useState<ContactForm>({ name: '', email: '', company: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async () => {
    setSending(true);
    try {
      await fetch('http://localhost:3001/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, source: 'outreach' }),
      });
      window._toast?.('success', 'Message sent!', "We'll be in touch within 24 hours.");
      setForm({ name: '', email: '', company: '', message: '' });
    } catch {
      window._toast?.('error', 'Error', 'Could not send. Please email us at support@nexushealth.io');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="ctr">
      <div className="lbl">Contact Us</div>
      <h2>Get in touch</h2>
      <div className="contact-form" style={{ maxWidth: '540px', margin: '40px auto 0' }}>
        <div className="form-grp">
          <label className="form-lbl">Name</label>
          <input
            className="inp"
            placeholder="Your name"
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
          />
        </div>
        <div className="form-grp">
          <label className="form-lbl">Email</label>
          <input
            className="inp"
            type="email"
            placeholder="you@hospital.org"
            value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
          />
        </div>
        <div className="form-grp">
          <label className="form-lbl">Company / Hospital</label>
          <input
            className="inp"
            placeholder="Fisher-Titus Medical Center"
            value={form.company}
            onChange={e => setForm(f => ({ ...f, company: e.target.value }))}
          />
        </div>
        <div className="form-grp">
          <label className="form-lbl">Message</label>
          <textarea
            className="inp"
            rows={4}
            placeholder="How can we help?"
            value={form.message}
            onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
          />
        </div>
        <button
          className="form-sub-btn btn-teal"
          disabled={sending}
          onClick={handleSubmit}
        >
          {sending ? 'Sending…' : 'Send Message →'}
        </button>
      </div>
    </div>
  );
}
