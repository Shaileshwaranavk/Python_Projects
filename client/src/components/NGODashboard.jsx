import React, { useEffect, useMemo, useState } from 'react';
import DonationCard from './DonationCard.jsx';
import { acceptDonation, listAvailable, markCollected } from '../api.js';
import { getSocket } from '../socket.js';

export default function NGODashboard() {
  const [radiusKm, setRadiusKm] = useState(12);
  const [geo, setGeo] = useState(null);
  const [donations, setDonations] = useState([]);

  useEffect(() => {
    if (!('geolocation' in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setGeo({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => {},
      { enableHighAccuracy: true, timeout: 5000 }
    );
  }, []);

  const canQuery = useMemo(() => !!(geo && Number.isFinite(geo.lat) && Number.isFinite(geo.lng)), [geo]);

  async function refresh() {
    if (!canQuery) return;
    const list = await listAvailable({ lat: geo.lat, lng: geo.lng, radiusKm });
    setDonations(list);
  }

  useEffect(() => {
    refresh();
  }, [canQuery, radiusKm]);

  useEffect(() => {
    const s = getSocket();
    const onAny = () => refresh();
    s.on('donation:new', onAny);
    s.on('donation:update', onAny);
    return () => { s.off('donation:new', onAny); s.off('donation:update', onAny); };
  }, [canQuery, radiusKm, geo?.lat, geo?.lng]);

  async function handleAccept(donation) {
    const ngoName = prompt('NGO name');
    if (!ngoName) return;
    const contactPerson = prompt('Contact person name');
    if (!contactPerson) return;
    const phone = prompt('Phone number');
    if (!phone) return;
    const pickupTime = prompt('Pickup time (ISO or leave blank)') || undefined;

    await acceptDonation(donation.id, { ngoName, contactPerson, phone, pickupTime, ngoLocation: geo });
    await refresh();
  }

  async function handleCollected(donation) {
    await markCollected(donation.id);
    await refresh();
  }

  return (
    <div>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Nearby Donations</h2>
        <div className="row">
          <div>
            <label>Latitude</label>
            <input className="input" type="number" value={geo?.lat || ''} onChange={(e) => setGeo({ ...(geo || {}), lat: Number(e.target.value) })} />
          </div>
          <div>
            <label>Longitude</label>
            <input className="input" type="number" value={geo?.lng || ''} onChange={(e) => setGeo({ ...(geo || {}), lng: Number(e.target.value) })} />
          </div>
        </div>
        <div className="row" style={{ marginTop: 8 }}>
          <div>
            <label>Radius (km)</label>
            <input className="input" type="number" min="1" value={radiusKm} onChange={(e) => setRadiusKm(Number(e.target.value))} />
          </div>
          <div>
            <label>&nbsp;</label>
            <button className="secondary" onClick={refresh}>Refresh</button>
          </div>
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        {donations.map((d) => (
          <DonationCard key={d.id} donation={d} onAccept={handleAccept} onCollected={handleCollected} />
        ))}
        {donations.length === 0 ? <div className="card">No donations in range.</div> : null}
      </div>
    </div>
  );
}
