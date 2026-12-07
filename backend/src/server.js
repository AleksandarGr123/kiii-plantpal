const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const plantRoutes = require('./routes/plants');

// All configuration comes from environment variables.
// Later, Docker Compose and Kubernetes (ConfigMap / Secret) will set these.
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/plantpal';

const app = express();
app.use(cors());
app.use(express.json());

// Health check - used later by Docker healthchecks and Kubernetes probes
app.get('/api/health', (req, res) => {
  const dbUp = mongoose.connection.readyState === 1;
  res.status(dbUp ? 200 : 503).json({ status: dbUp ? 'ok' : 'db-down' });
});

app.use('/api/plants', plantRoutes);

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => console.log(`PlantPal API listening on port ${PORT}`));
  })
  .catch((err) => {
    console.error('Could not connect to MongoDB:', err.message);
    process.exit(1);
  });
