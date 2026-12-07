const mongoose = require('mongoose');

const DAY_MS = 24 * 60 * 60 * 1000;

const plantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },        // "Monstera in the living room"
    species: { type: String, default: '', trim: true },         // "Monstera deliciosa"
    location: { type: String, default: '', trim: true },        // "Living room"
    waterEveryDays: { type: Number, required: true, min: 1 },   // watering interval
    lastWatered: { type: Date, default: Date.now }
  },
  {
    timestamps: true,               // adds createdAt / updatedAt
    toJSON: { virtuals: true }      // include the computed fields below in API responses
  }
);

// Computed (not stored in MongoDB): when the plant needs water next
plantSchema.virtual('nextWatering').get(function () {
  return new Date(this.lastWatered.getTime() + this.waterEveryDays * DAY_MS);
});

// Computed: does it need water now?
plantSchema.virtual('isThirsty').get(function () {
  return this.nextWatering <= new Date();
});

module.exports = mongoose.model('Plant', plantSchema);
