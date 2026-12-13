const jwt = require('jsonwebtoken');

// Overi, ze uzivatel poslal platny JWT token v hlavicce Authorization
function verifyToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Přístup odepřen. Chybí přihlašovací token.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Obsahuje { id, email, role, jmeno, prijmeni }
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Neplatný nebo vypršelý token.' });
  }
}

// Povoli pristup pouze utivatelum s roli teacher
function requireTeacher(req, res, next) {
  if (!req.user || req.user.role !== 'teacher') {
    return res.status(403).json({ error: 'Tato akce je povolena pouze pro učitele.' });
  }
  next();
}

module.exports = { verifyToken, requireTeacher };