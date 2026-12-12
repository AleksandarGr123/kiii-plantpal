const express = require('express');
const Plant = require('../models/Plant');

const router = express.Router();

// GET /api/plants - all plants, thirsty ones first
router.get('/', async (req, res) => {
  const plants = await Plant.find();
  plants.sort((a, b) => a.nextWatering - b.nextWatering);
  res.json(plants);
});

// POST /api/plants - add a plant
router.post('/', async (req, res) => {
  try {
    const plant = await Plant.create(req.body);
    res.status(201).json(plant);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/plants/:id/water - mark as watered right now
router.post('/:id/water', async (req, res) => {
  const plant = await Plant.findByIdAndUpdate(
    req.params.id,
    { lastWatered: new Date() },
    { returnDocument: 'after' }
  ).catch(() => null);
  if (!plant) return res.status(404).json({ error: 'Plant not found' });
  res.json(plant);
});

// DELETE /api/plants/:id
router.delete('/:id', async (req, res) => {
  const plant = await Plant.findByIdAndDelete(req.params.id).catch(() => null);
  if (!plant) return res.status(404).json({ error: 'Plant not found' });
  res.status(204).end();
});

module.exports = router;
