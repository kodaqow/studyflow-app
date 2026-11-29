const ROLES = {
  LECTURER: 'lecturer',
  STUDENT: 'student',
};

// Povolí přístup jen uživatelům s jednou z uvedených rolí.
// Použití: router.post('/', verifyToken, requireRole(ROLES.LECTURER), controller)
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Nejste přihlášen.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Nemáte oprávnění k této akci.' });
    }
    next();
  };
}

module.exports = { ROLES, requireRole };