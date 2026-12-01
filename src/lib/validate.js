// Перевірка вхідних даних відповідно до схем openapi.yaml.
const config = require('../config');
const { badRequest } = require('./errors');

const MAX_URL_LENGTH = 2048;
const CODE_PATTERN = /^[A-Za-z0-9_-]{3,32}$/;

// Шляхи сервера, з якими не може збігатися короткий код
const RESERVED_CODES = new Set(['api', 'api-docs', 'health', 'docs']);

const ownHost = new URL(config.baseUrl).host.toLowerCase();

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Тіло має бути JSON-об'єктом лише з дозволеними полями.
// Без заголовка Content-Type: application/json express.json() не розбирає тіло,
// і req.body === undefined — така ситуація теж дає 400.
function checkBody(body, allowed) {
  if (!isPlainObject(body)) {
    throw badRequest('Тіло запиту має бути JSON-об\'єктом (Content-Type: application/json)');
  }
  const extra = Object.keys(body).filter((key) => !allowed.includes(key));
  if (extra.length > 0) {
    throw badRequest(
      `Недозволені поля: ${extra.join(', ')}. Дозволено: ${allowed.join(', ')}`,
    );
  }
}

// Повертає нормалізовану адресу або кидає 400
function validateUrl(value) {
  if (value === undefined) {
    throw badRequest('Поле "url" обов\'язкове');
  }
  if (typeof value !== 'string' || value.trim() === '') {
    throw badRequest('Поле "url" має бути непорожнім рядком');
  }
  if (value.length > MAX_URL_LENGTH) {
    throw badRequest(`Поле "url" довше за ${MAX_URL_LENGTH} символів`);
  }

  let parsed;
  try {
    parsed = new URL(value.trim());
  } catch {
    throw badRequest('Поле "url" має бути абсолютною адресою http або https');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw badRequest('Поле "url" має бути абсолютною адресою http або https');
  }
  if (!parsed.hostname) {
    throw badRequest('Адреса в полі "url" не містить імені хоста');
  }
  if (parsed.username || parsed.password) {
    throw badRequest('Адреса не може містити логін і пароль (user:pass@host)');
  }
  if (parsed.host.toLowerCase() === ownHost) {
    throw badRequest('Адреса не може вести на сам сервіс скорочення посилань');
  }
  return parsed.href;
}

function validateAlias(value) {
  if (typeof value !== 'string' || !CODE_PATTERN.test(value)) {
    throw badRequest(
      'Поле "alias" має містити від 3 до 32 символів: латинські літери, цифри, "_" або "-"',
    );
  }
  if (RESERVED_CODES.has(value.toLowerCase())) {
    throw badRequest(`Код "${value}" зарезервований сервісом`);
  }
  return value;
}

// Параметри limit/offset рядка запиту: ціле число в межах [min, max]
function parseIntParam(raw, name, { min, max, def }) {
  if (raw === undefined) return def;
  if (typeof raw !== 'string' || !/^\d+$/.test(raw)) {
    throw badRequest(`Параметр "${name}" має бути цілим невід'ємним числом`);
  }
  const value = Number(raw);
  if (value < min || (max !== undefined && value > max)) {
    const range = max !== undefined ? `від ${min} до ${max}` : `не менше ${min}`;
    throw badRequest(`Параметр "${name}" має бути ${range}`);
  }
  return value;
}

module.exports = {
  CODE_PATTERN,
  RESERVED_CODES,
  checkBody,
  validateUrl,
  validateAlias,
  parseIntParam,
};
