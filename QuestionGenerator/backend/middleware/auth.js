const jwt = require('jsonwebtoken');

module.exports = function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) return res.status(401).json({ success: false, error: 'Unauthorized' });

  const token = match[1];
  const secret = process.env.JWT_SECRET;
  if (!secret) return res.status(500).json({ success: false, error: 'JWT_SECRET not configured' });

  try {
    const payload = jwt.verify(token, secret);
    req.user = { id: payload.sub, email: payload.email };
    return next();
  } catch {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }
};
