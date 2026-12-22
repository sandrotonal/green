const contactEndpoint = (import.meta.env.VITE_CONTACT_ENDPOINT || '').trim();
const newsletterEndpoint = (import.meta.env.VITE_NEWSLETTER_ENDPOINT || '').trim();
const donationEndpoint = (import.meta.env.VITE_DONATION_ENDPOINT || '').trim();
const destination = 'hello@greencare.org';

function mailtoUrl(subject, body) {
  return `mailto:${destination}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

async function postJson(endpoint, payload) {
  const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) });
  if (!response.ok) throw new Error(`Mail service returned ${response.status}`);
  return { mode: 'endpoint' };
}

function saveLocalRecord(kind, payload) {
  try {
    const key = 'greencare-submissions';
    const existing = JSON.parse(localStorage.getItem(key) || '[]');
    existing.unshift({ kind, payload, createdAt: new Date().toISOString() });
    localStorage.setItem(key, JSON.stringify(existing.slice(0, 20)));
  } catch {
    /* private browsing can block storage */
  }
}

export async function sendContactMessage(payload) {
  if (contactEndpoint) return postJson(contactEndpoint, payload);
  saveLocalRecord('contact', payload);
  return {
    mode: 'local',
    mailto: mailtoUrl(`GreenCare contact from ${payload.name}`, `Name: ${payload.name}\nEmail: ${payload.email}\n\n${payload.message}`),
  };
}

export async function subscribeToNewsletter(email) {
  if (newsletterEndpoint) return postJson(newsletterEndpoint, { email });
  saveLocalRecord('newsletter', { email });
  return {
    mode: 'local',
    mailto: mailtoUrl('GreenCare newsletter subscription', `Please add ${email} to the GreenCare newsletter.`),
  };
}

export async function createDonationIntent(payload) {
  if (donationEndpoint) return postJson(donationEndpoint, payload);
  saveLocalRecord('donation', payload);
  return {
    mode: 'local',
    mailto: mailtoUrl(`Donation intent — ${payload.amount}`, `I would like to support ${payload.project}.\nAmount: ${payload.amount}\nEmail: ${payload.email}`),
  };
}
