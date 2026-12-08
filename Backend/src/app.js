const express = require('express');
const cors = require('cors');
const helmet = require('helmet');



// Middlewares
const morgan = require("./middlewares/morgan");
const error404 = require("./middlewares/error404");
const errorHandler = require('./middlewares/errorHandler');



// Importación de rutas del proyecto
const authRoutes = require('./routes/auth.routes.js');
const bodiesRoutes = require('./routes/bodies.routes.js');
const usersRoutes = require('./routes/users.routes.js');
const favoritesRoutes = require('./routes/favorites.routes.js');

const app = express();

// 1. Seguridad básica de cabeceras HTTP
app.use(helmet());
app.use(error404);
app.use(errorHandler);

app.use(morgan('[:date[iso]] :method :clean-url :status - :body'));

// 2. Permitir peticiones desde el frontend (ajusta origin si hace falta)
app.use(cors({
    origin: process.env.CLIENT_URL || '*',
    credentials: true
}));

// 3. Logs de peticiones en consola durante desarrollo
app.use(morgan('dev'));

// 4. Leer JSON y datos de formularios en el body de las peticiones
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 5. Ruta rápida de comprobación para ver que el servidor responde
app.get('/', (req, res) => {
    res.send('Hola People');
})

http://localhost:3000/api/users
// 6. Rutas principales de la aplicación
// app.use('/api/auth', authRoutes);
app.use('/api/bodies', bodiesRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/favorites', favoritesRoutes);

// 7. Si entran a una ruta que no existe
app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
});

// 8. Manejo centralizado de errores
app.use((err, req, res, next) => {
    console.error(err);
    const status = err.status || err.statusCode || 500;
    res.status(status).json({
        error: err.message || 'Error interno del servidor'
    });
});

module.exports = app;