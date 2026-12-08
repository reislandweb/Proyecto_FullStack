const isProduction = process.env.NODE_ENV === 'production';

const cookieOptions = {
  httpOnly: true,
  sameSite: isProduction ? 'none' : 'lax',
  secure: isProduction,
  maxAge: 7 * 24 * 60 * 60 * 1000
};

const googleCallback = (req, res, next) => {
  try {
    if (!req.user || !req.user.token) {
      return res.status(401).json({ error: 'No se pudo completar la autenticación con Google' });
    }

    const { token } = req.user;
    res.cookie('token', token, cookieOptions);

    // Al no tener aún definidas las rutas del front, redirigimos a la raíz del front
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    return res.redirect(`${clientUrl}/`);
  } catch (error) {
    return next(error);
  }
};

const getCurrentUser = (req, res) => {
  return res.status(200).json({
    authenticated: true,
    user: req.user
  });
};

const logout = (req, res, next) => {
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: isProduction ? 'none' : 'lax',
    secure: isProduction
  });

  if (typeof req.logout === 'function') {
    return req.logout((err) => {
      if (err) return next(err);
      if (req.session) {
        return req.session.destroy(() => {
          res.clearCookie('connect.sid');
          return res.status(200).json({ message: 'Sesión cerrada correctamente' });
        });
      }
      return res.status(200).json({ message: 'Sesión cerrada correctamente' });
    });
  }

  return res.status(200).json({ message: 'Sesión cerrada correctamente' });
};

module.exports = {
  googleCallback,
  getCurrentUser,
  logout
};