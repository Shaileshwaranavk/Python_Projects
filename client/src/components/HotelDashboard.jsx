import React, { useEffect, useMemo, useState } from 'react';
import { createDonation, listHotelDonations } from '../api.js';
import { getSocket } from '../socket.js';

export default function HotelDashboard() {
  const [form, setForm] = useState({
    foodName: '',
    quantityServings: 10,
    prepTime: '',
    expiryTimeApprox: '',
    notes: '',
    contact: { hotelName: '', phone: '', email: '', address: '' },
    location: null
  });
  const [myDonations, setMyDonations] = useState([]);
  const canQuery = useMemo(() => !!(form.contact.email || form.contact.phone), [form.contact]);

  useEffect(() => {
    if (!('geolocation' in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setForm((f) => ({ ...f, location: { lat: pos.coords.latitude, lng: pos.coords.longitude } })),
      () => {},
      { enableHighAccuracy: true, timeout: 5000 }
    );
  }, []);

  useEffect(() => {
    if (!canQuery) return;
    listHotelDonations({ email: form.contact.email, phone: form.contact.phone }).then(setMyDonations).catch(() => {});
    const s = getSocket();
    const onUpdate = () => listHotelDonations({ email: form.contact.email, phone: form.contact.phone }).then(setMyDonations).catch(() => {});
    s.on('donation:new', onUpdate);
    s.on('donation:update', onUpdate);
    return () => { s.off('donation:new', onUpdate); s.off('donation:update', onUpdate); };
  }, [canQuery, form.contact.email, form.contact.phone]);

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        quantityServings: Number(form.quantityServings),
        prepTime: form.prepTime ? new Date(form.prepTime).toISOString() : undefined,
        expiryTimeApprox: form.expiryTimeApprox ? new Date(form.expiryTimeApprox).toISOString() : undefined
      };
      await createDonation(payload);
      if (canQuery) {
        const list = await listHotelDonations({ email: form.contact.email, phone: form.contact.phone });
        setMyDonations(list);
      }
      alert('Donation posted');
      setForm((f) => ({ ...f, foodName: '', quantityServings: 10, notes: '' }));
    } catch (err) {
      alert('Failed to create donation');
    }
  }

  return (
    <div>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Post Leftover Food</h2>
        <form onSubmit={handleSubmit}>
          <div className="row">
            <div>
              <label>Food name</label>
              <input className="input" value={form.foodName} onChange={(e) => setForm({ ...form, foodName: e.target.value })} required />
            </div>
            <div>
              <label>Servings</label>
              <input className="input" type="number" min="1" value={form.quantityServings} onChange={(e) => setForm({ ...form, quantityServings: e.target.value })} required />
            </div>
          </div>
          <div className="row">
            <div>
              <label>Preparation time</label>
              <input className="input" type="datetime-local" value={form.prepTime} onChange={(e) => setForm({ ...form, prepTime: e.target.value })} />
            </div>
            <div>
              <label>Expiry time (approx)</label>
              <input className="input" type="datetime-local" value={form.expiryTimeApprox} onChange={(e) => setForm({ ...form, expiryTimeApprox: e.target.value })} />
            </div>
          </div>
          <div>
            <label>Notes</label>
            <textarea className="input" rows="3" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="row">
            <div>
              <label>Hotel name</label>
              <input className="input" value={form.contact.hotelName} onChange={(e) => setForm({ ...form, contact: { ...form.contact, hotelName: e.target.value } })} required />
            </div>
            <div>
              <label>Phone</label>
              <input className="input" value={form.contact.phone} onChange={(e) => setForm({ ...form, contact: { ...form.contact, phone: e.target.value } })} required />
            </div>
          </div>
          <div className="row">
            <div>
              <label>Email</label>
              <input className="input" value={form.contact.email} onChange={(e) => setForm({ ...form, contact: { ...form.contact, email: e.target.value } })} />
            </div>
            <div>
              <label>Address</label>
              <input className="input" value={form.contact.address} onChange={(e) => setForm({ ...form, contact: { ...form.contact, address: e.target.value } })} />
            </div>
          </div>
          <div className="row">
            <div>
              <label>Latitude</label>
              <input className="input" type="number" value={form.location?.lat || ''} onChange={(e) => setForm({ ...form, location: { ...(form.location || {}), lat: Number(e.target.value) } })} required />
            </div>
            <div>
              <label>Longitude</label>
              <input className="input" type="number" value={form.location?.lng || ''} onChange={(e) => setForm({ ...form, location: { ...(form.location || {}), lng: Number(e.target.value) } })} required />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
            <button type="submit">Post Donation</button>
          </div>
        </form>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>My Donations</h2>
        {canQuery ? (
          <div className="small">Showing donations for {form.contact.email || form.contact.phone}</div>
        ) : (
          <div className="small">Enter email or phone to view your donations</div>
        )}
        <div style={{ marginTop: 8 }}>
          {myDonations.map((d) => (
            <div key={d.id} className="card" style={{ background: 'transparent', borderColor: '#263041' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <strong>{d.foodName}</strong>
                  <div className="small">{new Date(d.createdAt).toLocaleString()}</div>
                </div>
                <div className={`badge ${d.status}`}>{d.status}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
