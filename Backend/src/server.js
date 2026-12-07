require('dotenv').config();

const app = require('./app');
const mongoose = require('./config/db_mongo.js'); 

const port = process.env.PORT || 3001;

mongoose.connection.once('open', () => {
    console.log('MongoDB conectado correctamente');

    app.listen(port, () => {
        console.log(`Puerto habilitado en: ${port}`)
    })
})