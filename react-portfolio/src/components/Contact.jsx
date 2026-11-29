import { useState } from 'react';
import emailjs from '@emailjs/browser';
import { LINKS } from '../data.jsx';

const gmailLink = (subject = '', body = '') => {
  const params = new URLSearchParams({ view: 'cm', fs: '1', to: LINKS.email, su: subject, body });
  return `https://mail.google.com/mail/?${params.toString()}`;
};

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState(null);
  const [sending, setSending] = useState(false);
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const subject = form.subject ? `${form.subject} from ${form.name}` : '';
  const body = `Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`;
  const draftUrl = gmailLink(subject, body);

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus(null);
    const service = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const template = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const key = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
    if (!service || !template || !key || [service, template, key].some(value => value.startsWith('YOUR_'))) {
      setStatus({ type: 'fallback', text: 'Direct sending is unavailable. Open your message in Gmail to send it.' });
      return;
    }
    setSending(true);
    try {
      await emailjs.send(service, template, { from_name: form.name, from_email: form.email, subject: form.subject, message: form.message, to_name: 'Dhruv', reply_to: form.email }, key);
      setStatus({ type: 'success', text: 'Your message has been sent. Thank you for getting in touch.' });
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch {
      setStatus({ type: 'fallback', text: 'Your message could not be sent directly. You can open it in Gmail and send it there.' });
    } finally {
      setSending(false);
    }
  }

  return <section id="contact" className="contact-section"><div className="section-wrap contact-layout"><div className="contact-details reveal"><p className="eyebrow"><span className="tiny-star"/> GET IN TOUCH</p><h2>Let’s <em>connect.</em></h2><p>Have an AI project, internship opportunity, or collaboration in mind? Send a message or reach me directly.</p><a className="button button-primary gmail-button" href={gmailLink()} target="_blank" rel="noopener noreferrer">Get in touch <span aria-hidden="true">↗</span></a><div className="contact-direct"><a href={gmailLink()} target="_blank" rel="noopener noreferrer"><span>EMAIL</span><strong>{LINKS.email}</strong><small>Open in Gmail ↗</small></a><a href="tel:+919810793427"><span>PHONE</span><strong>+91 98107 93427</strong><small>Call Dhruv ↗</small></a><a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer"><span>LINKEDIN</span><strong>Connect on LinkedIn</strong><small>View profile ↗</small></a></div><a className="contact-mailto" href={`mailto:${LINKS.email}`}>Use your default email app</a></div><form className="contact-form-card reveal" onSubmit={handleSubmit}><div className="contact-form-heading"><div><span>CONTACT FORM</span><h3>Send a message</h3></div><span aria-hidden="true">↗</span></div><p>Tell me a little about what you’re working on.</p><div className="contact-fields"><label>Name<input name="name" value={form.name} onChange={update} autoComplete="name" placeholder="Your name" required maxLength={120}/></label><label>Email<input name="email" type="email" value={form.email} onChange={update} autoComplete="email" placeholder="you@example.com" required maxLength={254}/></label></div><label>What’s this about?<select name="subject" value={form.subject} onChange={update} required><option value="">Select an opportunity</option><option>Internship opportunity</option><option>Freelance project</option><option>Collaboration / open source</option><option>Job opportunity</option><option>General inquiry</option></select></label><label>Message<textarea name="message" value={form.message} onChange={update} rows="5" placeholder="Share a few details about your idea or opportunity..." required maxLength={5000}/></label><button className="button button-primary contact-submit" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send message'} <span aria-hidden="true">↗</span></button><div className={`contact-feedback ${status?.type || ''}`} role="status" aria-live="polite">{status?.text}{status?.type === 'fallback' && <> <a href={draftUrl} target="_blank" rel="noopener noreferrer">Open message in Gmail</a></>}</div></form></div></section>;
}
