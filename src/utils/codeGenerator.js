const crypto = require('crypto');

// Vygeneruje čitelný 7znakový přístupový kód (bez matoucích znaků 0/O, 1/I)
function generateAccessCode(length = 7) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(length);
  let code = '';
  for (let i = 0; i < length; i++) {
    code += chars[bytes[i] % chars.length];
  }
  return code;
}

module.exports = { generateAccessCode };