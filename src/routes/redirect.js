// GET /{code} — перехід за коротким посиланням.
// Маршрут підключається ОСТАННІМ, після /api, /api-docs і /health,
// тому не перехоплює ці шляхи.
const { Router } = require('express');
const repo = require('../repository');
const { notFound } = require('../lib/errors');
const { CODE_PATTERN, RESERVED_CODES } = require('../lib/validate');

const router = Router();

router.get('/:code', async (req, res) => {
  const { code } = req.params;

  // Рядок не у форматі коду або зарезервоване слово — такого посилання бути не може
  if (!CODE_PATTERN.test(code) || RESERVED_CODES.has(code.toLowerCase())) {
    throw notFound(code);
  }

  // Express обробляє HEAD тим самим маршрутом, що й GET.
  // HEAD надсилають боти й попередній перегляд посилань — їх не рахуємо.
  const url = req.method === 'HEAD'
    ? (await repo.findByCode(code))?.url
    : await repo.registerClick(code);

  if (!url) throw notFound(code);

  // 302 + no-store: браузер не кешує перенаправлення,
  // тож кожен перехід доходить до сервера і підраховується
  res.set('Cache-Control', 'no-store');
  res.redirect(302, url);
});

module.exports = router;
