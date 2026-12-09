const express = require('express');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Middleware
app.use(express.json()); // Cteni JSON tela pozadavku
app.use(express.static(path.join(__dirname, '../public')));

// Endpointy
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/html/landing-page.html'));
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Endpoint neexistuje.' });
});

app.get('/api/status', (req, res) => {
  res.json({
    status: 'OK',
    app: 'StudyFlow',
    timestamp: new Date().toISOString()
  });
});

// API routy
// const authRoutes = require('./routes/auth');
// const courseRoutes = require('./routes/courses');
// app.use('/api/auth', authRoutes);
// app.use('/api/courses', courseRoutes);

// Osetreni chyb
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Interní chyba serveru.' });
});

// Spusteni serveru
if (require.main === module) {
  app.listen(PORT, () => {
    const env = process.env.NODE_ENV || 'development';
    const cas = new Date().toLocaleTimeString('cs-CZ');
    console.log(`[${cas}] StudyFlow letí na http://localhost:${PORT} 🚀 (${env})`);
  });
}

module.exports = app;