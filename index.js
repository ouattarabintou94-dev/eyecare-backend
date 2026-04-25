const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const patientRoutes = require('./routes/patients');
const appointmentRoutes = require('./routes/appointments');
const alertRoutes = require('./routes/alerts');
const symptomRoutes = require('./routes/symptoms');
const screeningRoutes = require('./routes/screenings');

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/symptoms', symptomRoutes);
app.use('/api/screenings', screeningRoutes);

// Route de test
app.get('/', (req, res) => {
  res.json({ message: 'EyeCare API fonctionne !' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});