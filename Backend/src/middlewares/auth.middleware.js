const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  try {
    const cookieToken = req.cookies?.token;
    const authHeader = req.headers.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.split(' ')[1]
        : null;

    const token = cookieToken || bearerToken;

    if (!token) {
      return res.status(401).json({
        error: 'Acceso no autorizado: falta el token de autenticación'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // decoded contiene { id: user.users_id, role: user.role, iat, exp }
    req.user = decoded;
    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'La sesión ha expirado, vuelve a iniciar sesión'
      });
    }

    return res.status(401).json({
      error: 'Token de autenticación no válido'
    });
  }
};

module.exports = authMiddleware;