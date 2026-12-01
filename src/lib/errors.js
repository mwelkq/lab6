// Помилки API та middleware, що перетворює їх на відповідь
// єдиного формату { error, message } (схема Error в openapi.yaml).

class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const badRequest = (message) => new ApiError(400, 'VALIDATION_ERROR', message);
const notFound = (code) => new ApiError(404, 'NOT_FOUND', `Посилання "${code}" не знайдено`);
const aliasTaken = (code) => new ApiError(409, 'ALIAS_TAKEN', `Код "${code}" уже зайнятий`);

// Маршрут не знайдено — підключається після всіх маршрутів
function notFoundHandler(req, res) {
  res.status(404).json({
    error: 'NOT_FOUND',
    message: `Шлях ${req.method} ${req.path} не існує`,
  });
}

// Обробник помилок Express розпізнається за чотирма параметрами.
// Express 5 сам передає сюди помилки з async-обробників (відхилені проміси).
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return res.status(err.status).json({ error: err.code, message: err.message });
  }

  // Помилки express.json(): синтаксис JSON, завелике тіло, невідоме кодування
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'INVALID_JSON', message: 'Тіло запиту не є коректним JSON' });
  }
  if (err.status >= 400 && err.status < 500) {
    return res.status(400).json({ error: 'VALIDATION_ERROR', message: err.message });
  }

  // Усе інше — непередбачена помилка (наприклад, база недоступна).
  // Подробиці пишемо в лог, але не віддаємо клієнту.
  console.error(err);
  res.status(500).json({ error: 'INTERNAL_ERROR', message: 'Внутрішня помилка сервера' });
}

module.exports = { ApiError, badRequest, notFound, aliasTaken, notFoundHandler, errorHandler };
