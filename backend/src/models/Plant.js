const mongoose = require('mongoose');

const DAY_MS = 24 * 60 * 60 * 1000;

const plantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    species: { type: String, default: '', trim: true },
    location: { type: String, default: '', trim: true },
    waterEveryDays: { type: Number, required: true, min: 1 },
    lastWatered: { type: Date, default: Date.now }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true }
  }
);

// Computed on read, not stored in MongoDB
plantSchema.virtual('nextWatering').get(function () {
  return new Date(this.lastWatered.getTime() + this.waterEveryDays * DAY_MS);
});

plantSchema.virtual('isThirsty').get(function () {
  return this.nextWatering <= new Date();
});

module.exports = mongoose.model('Plant', plantSchema);
