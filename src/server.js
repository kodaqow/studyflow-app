const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const authRoutes = require('./routes/auth');
const courseRoutes = require('./routes/courses');
const studyRoutes = require('./routes/study');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));


// HTML stranky
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/html/landing-page.html'));
});

// API endpointy
app.get('/api/status', (req, res) => {
  res.json({
    status: 'OK',
    app: 'StudyFlow',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api', studyRoutes);

// Budouci API routy
// const authRoutes = require('./routes/auth');
// const courseRoutes = require('./routes/courses');
// app.use('/api/auth', authRoutes);
// app.use('/api/courses', courseRoutes);

// Osetreni neexistujiciho endpointu
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Endpoint neexistuje.' });
});

// Globalni osetreni chyb
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Interní chyba serveru.' });
});

// Lokalni spusteni serveru
if (require.main === module) {
  app.listen(PORT, () => {
    const env = process.env.NODE_ENV || 'development';
    const cas = new Date().toLocaleTimeString('cs-CZ');
    console.log(`[${cas}] StudyFlow letí na http://localhost:${PORT} 🚀 (${env})`);
  });
}

module.exports = app;