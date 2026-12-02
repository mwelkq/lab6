// REST API посилань: /api/links і /api/links/{code}
// Методи одного шляху згруповано через router.route() (лекція про Express.js).
const { Router } = require('express');
const config = require('../config');
const repo = require('../repository');
const { generateCode } = require('../lib/code');
const { notFound, aliasTaken, methodNotAllowed } = require('../lib/errors');
const { checkBody, validateUrl, validateAlias, parseIntParam } = require('../lib/validate');

const router = Router();

// Скільки разів пробувати новий випадковий код, якщо він уже зайнятий
const MAX_GENERATE_ATTEMPTS = 5;

// Рядок таблиці -> об'єкт схеми Link
function toLink(row) {
  return {
    code: row.code,
    url: row.url,
    shortUrl: `${config.baseUrl}/${row.code}`,
    clicks: row.clicks,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

const isUniqueViolation = (err) => err.code === repo.UNIQUE_VIOLATION;

// GET /api/links — перелік із пагінацією
async function listLinks(req, res) {
  const limit = parseIntParam(req.query.limit, 'limit', { min: 1, max: 100, def: 20 });
  const offset = parseIntParam(req.query.offset, 'offset', { min: 0, def: 0 });

  const { rows, total } = await repo.list(limit, offset);
  res.json({ items: rows.map(toLink), total, limit, offset });
}

// POST /api/links — створення
async function createLink(req, res) {
  checkBody(req.body, ['url', 'alias']);
  const url = validateUrl(req.body.url);

  let row;
  if (req.body.alias !== undefined) {
    // Власний код: збіг з існуючим — конфлікт стану ресурсу (409)
    const alias = validateAlias(req.body.alias);
    try {
      row = await repo.insert(alias, url);
    } catch (err) {
      if (isUniqueViolation(err)) throw aliasTaken(alias);
      throw err;
    }
  } else {
    // Згенерований код: при збігу просто пробуємо інший.
    // Унікальність гарантує обмеження UNIQUE у базі, а не попередній SELECT,
    // тому немає гонки між перевіркою і вставкою.
    for (let attempt = 1; !row; attempt += 1) {
      try {
        row = await repo.insert(generateCode(), url);
      } catch (err) {
        if (!isUniqueViolation(err) || attempt >= MAX_GENERATE_ATTEMPTS) throw err;
      }
    }
  }

  res
    .status(201)
    .location(`/api/links/${encodeURIComponent(row.code)}`)
    .json(toLink(row));
}

// GET /api/links/:code — інформація про посилання (без підрахунку переходу)
async function getLink(req, res) {
  const row = await repo.findByCode(req.params.code);
  if (!row) throw notFound(req.params.code);
  res.json(toLink(row));
}

// PATCH /api/links/:code — зміна лише цільової адреси
async function updateLink(req, res) {
  checkBody(req.body, ['url']);
  const url = validateUrl(req.body.url);

  const row = await repo.updateUrl(req.params.code, url);
  if (!row) throw notFound(req.params.code);
  res.json(toLink(row));
}

// DELETE /api/links/:code
async function deleteLink(req, res) {
  const deleted = await repo.remove(req.params.code);
  if (!deleted) throw notFound(req.params.code);
  res.status(204).end();
}

// Колекція: читати і додавати; інші методи — 405 з Allow
router.route('/')
  .get(listLinks)
  .post(createLink)
  .all(methodNotAllowed(['GET', 'HEAD', 'POST']));

// Окреме посилання: читати, змінювати, видаляти
router.route('/:code')
  .get(getLink)
  .patch(updateLink)
  .delete(deleteLink)
  .all(methodNotAllowed(['GET', 'HEAD', 'PATCH', 'DELETE']));

module.exports = router;
