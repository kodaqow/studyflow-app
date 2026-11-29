const jwt = require('jsonwebtoken');

function verifyToken(req, res, next) {
  const header = req.headers['authorization'] || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Přístup odepřen. Chybí token.' });
  }

  jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }, (err, payload) => {
    if (err) {
      return res.status(401).json({ error: 'Neplatný nebo vypršelý token.' });
    }
    req.user = { id: payload.id, role: payload.role };
    next();
  });
}

module.exports = verifyToken;