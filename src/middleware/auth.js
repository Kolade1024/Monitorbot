const ensureAuth = (req, res, next) => {
  if (req.session?.user) {
    return next();
  }
  return res.status(401).json({ message: 'Authentication required' });
};

const attachUser = (req, res, next) => {
  res.locals.user = req.session?.user || null;
  next();
};

module.exports = {
  ensureAuth,
  attachUser
};
