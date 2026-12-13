const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const router = express.Router();
const { sql, getPool } = require('../db/db');
const { verifyToken } = require('../middleware/authMiddleware');

function createToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      jmeno: user.jmeno,
      prijmeni: user.prijmeni
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// POST /api/auth/register - registrace noveho uzivatele
router.post('/register', async (req, res) => {
  const { jmeno, prijmeni, email, heslo, role } = req.body;

  if (!jmeno || !prijmeni || !email || !heslo) {
    return res.status(400).json({ error: 'Vyplň jméno, příjmení, e-mail i heslo.' });
  }

  if (heslo.length < 6) {
    return res.status(400).json({ error: 'Heslo musí mít alespoň 6 znaků.' });
  }

  const userRole = role === 'teacher' ? 'teacher' : 'student';

  try {
    const pool = await getPool();
    const hesloHash = await bcrypt.hash(heslo, 10);

    const result = await pool.request()
      .input('jmeno', sql.NVarChar(50), jmeno.trim())
      .input('prijmeni', sql.NVarChar(50), prijmeni.trim())
      .input('email', sql.NVarChar(150), email.trim().toLowerCase())
      .input('heslo_hash', sql.VarChar(255), hesloHash)
      .input('role', sql.VarChar(20), userRole)
      .query(`
        INSERT INTO SF_Users (Jmeno, Prijmeni, Email, Heslo_hash, Role)
        OUTPUT 
          INSERTED.ID AS id,
          INSERTED.Jmeno AS jmeno,
          INSERTED.Prijmeni AS prijmeni,
          INSERTED.Email AS email,
          INSERTED.Role AS role
        VALUES (@jmeno, @prijmeni, @email, @heslo_hash, @role)
      `);

    const user = result.recordset[0];
    const token = createToken(user);

    res.status(201).json({
      message: 'Registrace proběhla úspěšně.',
      token,
      user
    });
  } catch (err) {
    // Kod 2627 nebo 2601 v MS SQL znamena poruseni UNIQUE omezeni (duplicitni e-mail)
    if (err.number === 2627 || err.number === 2601) {
      return res.status(409).json({ error: 'Uživatel s tímto e-mailem už existuje.' });
    }
    console.error('Chyba při registraci:', err.message);
    res.status(500).json({ error: 'Nepodařilo se dokončit registraci.', detail: err.message });
  }
});

// POST /api/auth/login - prihlaseni uzivatele
router.post('/login', async (req, res) => {
  const { email, heslo } = req.body;

  if (!email || !heslo) {
    return res.status(400).json({ error: 'Zadej e-mail a heslo.' });
  }

  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('email', sql.NVarChar(150), email.trim().toLowerCase())
      .query(`
        SELECT 
          ID AS id,
          Jmeno AS jmeno,
          Prijmeni AS prijmeni,
          Email AS email,
          Heslo_hash AS heslo_hash,
          Role AS role
        FROM SF_Users
        WHERE Email = @email
      `);

    if (result.recordset.length === 0) {
      return res.status(401).json({ error: 'Nesprávný e-mail nebo heslo.' });
    }

    const dbUser = result.recordset[0];
    const isMatch = await bcrypt.compare(heslo, dbUser.heslo_hash);

    if (!isMatch) {
      return res.status(401).json({ error: 'Nesprávný e-mail nebo heslo.' });
    }

    const user = {
      id: dbUser.id,
      jmeno: dbUser.jmeno,
      prijmeni: dbUser.prijmeni,
      email: dbUser.email,
      role: dbUser.role
    };

    const token = createToken(user);
    res.json({
      message: 'Přihlášení úspěšné.',
      token,
      user
    });
  } catch (err) {
    console.error('Chyba při přihlášení:', err.message);
    res.status(500).json({ error: 'Chyba serveru při přihlášení.', detail: err.message });
  }
});

// GET /api/auth/me - vrati udaje prihlaseneho uzivatele podle tokenu
router.get('/me', verifyToken, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;