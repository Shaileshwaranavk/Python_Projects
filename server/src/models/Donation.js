import mongoose from 'mongoose';

const GeoPointSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['Point'], default: 'Point', required: true },
    coordinates: { type: [Number], required: true } // [lng, lat]
  },
  { _id: false }
);

const AcceptedBySchema = new mongoose.Schema(
  {
    ngoName: { type: String },
    contactPerson: { type: String },
    phone: { type: String },
    pickupTime: { type: Date },
    location: { type: GeoPointSchema }
  },
  { _id: false }
);

const DonationSchema = new mongoose.Schema(
  {
    foodName: { type: String, required: true, trim: true },
    quantityServings: { type: Number, required: true, min: 1 },
    prepTime: { type: Date },
    expiryTimeApprox: { type: Date },
    notes: { type: String, trim: true },
    contact: {
      hotelName: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      email: { type: String, trim: true },
      address: { type: String, trim: true }
    },
    location: { type: GeoPointSchema, required: true },
    status: {
      type: String,
      enum: ['Available', 'Accepted', 'Collected'],
      default: 'Available',
      index: true
    },
    acceptedBy: { type: AcceptedBySchema },
    createdAt: { type: Date, default: Date.now, index: true },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 3 * 60 * 60 * 1000),
      index: true
    }
  },
  { timestamps: true }
);

DonationSchema.index({ location: '2dsphere' });
DonationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Helper to sanitize output
DonationSchema.methods.toClientJSON = function toClientJSON() {
  const obj = this.toObject({ versionKey: false });
  obj.id = obj._id.toString();
  delete obj._id;
  return obj;
};

export const Donation = mongoose.model('Donation', DonationSchema);
