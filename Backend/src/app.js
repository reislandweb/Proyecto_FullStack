require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const passport = require('passport');
require('./auth/googleAuth.js');

// Middlewares
const morgan = require('./middlewares/morgan');
const error404 = require('./middlewares/error404');
const errorHandler = require('./middlewares/errorHandler');

// Rutas del proyecto
const authRoutes = require('./routes/auth.routes.js');
const bodiesRoutes = require('./routes/bodies.routes.js');
const usersRoutes = require('./routes/users.routes.js');
const favoritesRoutes = require('./routes/favorites.routes.js');
const astronomyRoutes = require('./routes/astronomy.routes.js');

const app = express();

// 1. Seguridad y parseo básico
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// 2. Logs
app.use(morgan('[:date[iso]] :method :clean-url :status - :body'));
app.use(morgan('dev'));

// 3. Sesión y Passport (siempre antes de las rutas de auth)
app.use(
  session({
    secret: process.env.SESSION_SECRET || process.env.JWT_SECRET,
    resave: false,
    saveUninitialized: false
  })
);
app.use(passport.initialize());
app.use(passport.session());

// 4. Healthcheck
app.get('/', (req, res) => {
  res.send('Hola People');
});

// 5. Rutas principales (asegúrate de que CALLBACK_URL coincida con esta ruta)
app.use('/api/auth', authRoutes);
app.use('/api/bodies', bodiesRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/favorites', favoritesRoutes);
app.use('/api/astronomy', astronomyRoutes);

// 6. 404 y manejo centralizado de errores (siempre al final)
app.use(error404);
app.use(errorHandler);

module.exports = app;