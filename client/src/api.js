const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export async function createDonation(payload) {
  const res = await fetch(`${API_URL}/api/donations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function listAvailable({ lat, lng, radiusKm }) {
  const p = new URLSearchParams({ lat: String(lat), lng: String(lng), radiusKm: String(radiusKm || 10) });
  const res = await fetch(`${API_URL}/api/donations/available?${p.toString()}`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function acceptDonation(id, payload) {
  const res = await fetch(`${API_URL}/api/donations/${id}/accept`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function markCollected(id) {
  const res = await fetch(`${API_URL}/api/donations/${id}/collected`, { method: 'POST' });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function listHotelDonations({ email, phone }) {
  const p = new URLSearchParams({ ...(email ? { email } : {}), ...(phone ? { phone } : {}) });
  const res = await fetch(`${API_URL}/api/donations/hotel?${p.toString()}`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export function getApiUrl() { return API_URL; }
