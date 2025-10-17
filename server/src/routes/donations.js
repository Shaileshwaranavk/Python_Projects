import { Router } from 'express';
import mongoose from 'mongoose';
import { Donation } from '../models/Donation.js';

const router = Router();

function getIo(req) {
  return req.app.get('io');
}

// Create donation (Hotel)
router.post('/donations', async (req, res) => {
  try {
    const {
      foodName,
      quantityServings,
      prepTime,
      expiryTimeApprox,
      notes,
      contact,
      location // { lat, lng } OR GeoJSON
    } = req.body || {};

    if (!foodName || !quantityServings || !contact?.hotelName || !contact?.phone || !location) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    let geo;
    if (location?.type === 'Point' && Array.isArray(location?.coordinates)) {
      geo = location;
    } else if (typeof location?.lat === 'number' && typeof location?.lng === 'number') {
      geo = { type: 'Point', coordinates: [location.lng, location.lat] };
    } else {
      return res.status(400).json({ error: 'Invalid location' });
    }

    const donation = await Donation.create({
      foodName,
      quantityServings,
      prepTime: prepTime ? new Date(prepTime) : undefined,
      expiryTimeApprox: expiryTimeApprox ? new Date(expiryTimeApprox) : undefined,
      notes,
      contact,
      location: geo
    });

    getIo(req).emit('donation:new', donation.toClientJSON());
    return res.status(201).json(donation.toClientJSON());
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to create donation' });
  }
});

// List available donations near a location (NGO)
router.get('/donations/available', async (req, res) => {
  try {
    const { lat, lng, radiusKm = '10' } = req.query;
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    const radiusMeters = Math.max(0, parseFloat(radiusKm)) * 1000;

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || !Number.isFinite(radiusMeters)) {
      return res.status(400).json({ error: 'Invalid lat/lng/radiusKm' });
    }

    const threeHoursAgo = new Date(Date.now() - 3 * 60 * 60 * 1000);

    const results = await Donation.find({
      status: 'Available',
      createdAt: { $gt: threeHoursAgo },
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [longitude, latitude] },
          $maxDistance: radiusMeters
        }
      }
    })
      .limit(200)
      .sort({ createdAt: -1 })
      .exec();

    return res.json(results.map((d) => d.toClientJSON()));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch donations' });
  }
});

// Accept a donation (NGO)
router.post('/donations/:id/accept', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid id' });

    const { ngoName, contactPerson, phone, pickupTime, ngoLocation } = req.body || {};
    if (!ngoName || !contactPerson || !phone) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    let ngoGeo;
    if (ngoLocation?.type === 'Point' && Array.isArray(ngoLocation?.coordinates)) {
      ngoGeo = ngoLocation;
    } else if (typeof ngoLocation?.lat === 'number' && typeof ngoLocation?.lng === 'number') {
      ngoGeo = { type: 'Point', coordinates: [ngoLocation.lng, ngoLocation.lat] };
    }

    const updated = await Donation.findOneAndUpdate(
      { _id: id, status: 'Available' },
      {
        $set: {
          status: 'Accepted',
          acceptedBy: {
            ngoName,
            contactPerson,
            phone,
            pickupTime: pickupTime ? new Date(pickupTime) : undefined,
            location: ngoGeo
          }
        }
      },
      { new: true }
    );

    if (!updated) return res.status(409).json({ error: 'Donation not available' });

    getIo(req).emit('donation:update', updated.toClientJSON());
    return res.json(updated.toClientJSON());
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to accept donation' });
  }
});

// Mark collected
router.post('/donations/:id/collected', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid id' });

    const updated = await Donation.findOneAndUpdate(
      { _id: id, status: 'Accepted' },
      { $set: { status: 'Collected' } },
      { new: true }
    );

    if (!updated) return res.status(409).json({ error: 'Donation not in Accepted state' });

    getIo(req).emit('donation:update', updated.toClientJSON());
    return res.json(updated.toClientJSON());
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to mark collected' });
  }
});

// Hotel dashboard list
router.get('/donations/hotel', async (req, res) => {
  try {
    const { email, phone } = req.query;
    if (!email && !phone) return res.status(400).json({ error: 'email or phone required' });

    const q = email ? { 'contact.email': String(email) } : { 'contact.phone': String(phone) };
    const docs = await Donation.find(q).sort({ createdAt: -1 }).limit(200).exec();
    return res.json(docs.map((d) => d.toClientJSON()));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch hotel donations' });
  }
});

// Donation detail
router.get('/donations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid id' });

    const doc = await Donation.findById(id).exec();
    if (!doc) return res.status(404).json({ error: 'Not found' });
    return res.json(doc.toClientJSON());
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch donation' });
  }
});

export default router;
