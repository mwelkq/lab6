// Налаштування застосунку Express: middleware і маршрути.
// Порядок реєстрації важливий: Express перевіряє їх згори вниз.
const express = require('express');
const swagger = require('./swagger');
const healthRouter = require('./routes/health');
const linksRouter = require('./routes/links');
const redirectRouter = require('./routes/redirect');
const { notFoundHandler, errorHandler } = require('./lib/errors');

const app = express();

app.disable('x-powered-by');

// 1. Розбір JSON-тіла (лише для Content-Type: application/json)
app.use(express.json({ limit: '10kb' }));

// 2. Службові шляхи і API — раніше за /:code, щоб він їх не перехопив
app.use('/api-docs', ...swagger);
app.use(healthRouter);
app.use('/api/links', linksRouter);

// 3. Перехід за коротким кодом — останнім із маршрутів
app.use(redirectRouter);

// 4. Нічого не підійшло — 404; потім обробник помилок
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
