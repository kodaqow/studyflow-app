const jwt = require('jsonwebtoken');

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

module.exports = { createToken };