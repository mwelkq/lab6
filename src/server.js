// Точка входу: створює застосунок і запускає HTTP-сервер.
const config = require('./config');
const app = require('./app');

const server = app.listen(config.port, () => {
  console.log(`Сервер працює: ${config.baseUrl}`);
  console.log(`Документація API: ${config.baseUrl}/api-docs`);
});

// Коректне завершення при docker compose stop/down (SIGTERM)
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    console.log(`Отримано ${signal}, зупиняю сервер...`);
    server.close(() => process.exit(0));
  });
}
