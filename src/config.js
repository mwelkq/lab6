// Налаштування застосунку з оточення.
// dotenv читає файл .env (якщо він є) і додає змінні в process.env;
// у Docker змінні приходять із compose.yaml (env_file), а .env в образ не копіюється.
require('dotenv').config({ quiet: true });

function required(name) {
  const value = process.env[name];
  if (!value) {
    console.error(`Не задано змінну оточення ${name} (див. .env.sample)`);
    process.exit(1);
  }
  return value;
}

const port = Number(process.env.PORT || 8080);

module.exports = {
  port,
  // Без кінцевої "/", щоб коротка адреса мала вигляд BASE_URL + "/" + code
  baseUrl: (process.env.BASE_URL || `http://localhost:${port}`).replace(/\/+$/, ''),
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 5432),
    database: required('POSTGRES_DB'),
    user: required('POSTGRES_USER'),
    password: required('POSTGRES_PASSWORD'),
    // Не чекати на недоступну базу довше 3 с — інакше health check зависає
    connectionTimeoutMillis: 3000,
  },
};
