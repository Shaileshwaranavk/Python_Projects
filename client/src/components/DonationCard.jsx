import React from 'react';

export default function DonationCard({ donation, onAccept, onCollected }) {
  const { foodName, quantityServings, contact, status, expiryTimeApprox, createdAt } = donation;
  const expiresIn = (() => {
    const created = new Date(donation.createdAt || createdAt);
    const diffMs = 3 * 60 * 60 * 1000 - (Date.now() - created.getTime());
    if (diffMs <= 0) return 'Expired';
    const minutes = Math.floor(diffMs / 60000);
    return `${Math.floor(minutes / 60)}h ${minutes % 60}m remaining`;
  })();

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <h3 style={{ margin: 0 }}>{foodName}</h3>
          <div className="small">Servings: {quantityServings}</div>
          {expiryTimeApprox ? <div className="small">Approx expiry: {new Date(expiryTimeApprox).toLocaleString()}</div> : null}
          <div className="small">Hotel: {contact?.hotelName} • {contact?.phone}</div>
        </div>
        <div className={`badge ${status}`}>{status}</div>
      </div>
      <div className="small" style={{ marginTop: 8 }}>{expiresIn}</div>

      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        {status === 'Available' && onAccept ? (
          <button onClick={() => onAccept(donation)}>Accept</button>
        ) : null}
        {status === 'Accepted' && onCollected ? (
          <button className="secondary" onClick={() => onCollected(donation)}>Mark Collected</button>
        ) : null}
      </div>
    </div>
  );
}
