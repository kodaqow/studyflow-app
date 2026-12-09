const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { poolPromise } = require('./db/db');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// HTML stránky
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/html/landing-page.html'));
});

// API Endpointy
app.get('/api/status', (req, res) => {
  res.json({
    status: 'OK',
    app: 'StudyFlow',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/courses', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .query('SELECT id, titulek, popis, pristupovy_kod FROM SF_Courses');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ chyba: 'Nepodařilo se načíst kurzy.', detail: err.message });
  }
});

// Budoucí API routy:
// const authRoutes = require('./routes/auth');
// const courseRoutes = require('./routes/courses');
// app.use('/api/auth', authRoutes);
// app.use('/api/courses', courseRoutes);

// Ošetření neexistujících API endpointů (musí být až POD všemi /api routami)
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Endpoint neexistuje.' });
});

// Globální ošetření chyb
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Interní chyba serveru.' });
});

// Spuštění serveru
if (require.main === module) {
  app.listen(PORT, () => {
    const env = process.env.NODE_ENV || 'development';
    const cas = new Date().toLocaleTimeString('cs-CZ');
    console.log(`[${cas}] StudyFlow letí na http://localhost:${PORT} 🚀 (${env})`);
  });
}

module.exports = app;