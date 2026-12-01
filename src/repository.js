// Робота з таблицею links. Усі SQL-запити зібрані тут;
// значення передаються параметрами ($1, ${name}) — pg-promise
// екранує їх сам, тож SQL-ін'єкція неможлива.
const { db } = require('./db');

// Код помилки PostgreSQL «порушення UNIQUE»
const UNIQUE_VIOLATION = '23505';

const COLUMNS = 'code, url, clicks, created_at, updated_at';

function insert(code, url) {
  return db.one(
    `INSERT INTO links (code, url) VALUES ($1, $2) RETURNING ${COLUMNS}`,
    [code, url],
  );
}

function findByCode(code) {
  return db.oneOrNone(`SELECT ${COLUMNS} FROM links WHERE code = $1`, [code]);
}

// Сторінка переліку і загальна кількість — в одній транзакції,
// щоб total відповідав саме цьому знімку даних
function list(limit, offset) {
  return db.tx(async (t) => {
    const rows = await t.any(
      `SELECT ${COLUMNS} FROM links ORDER BY created_at DESC, id DESC LIMIT $1 OFFSET $2`,
      [limit, offset],
    );
    const { total } = await t.one('SELECT count(*)::int AS total FROM links');
    return { rows, total };
  });
}

function updateUrl(code, url) {
  return db.oneOrNone(
    `UPDATE links SET url = $2, updated_at = now() WHERE code = $1 RETURNING ${COLUMNS}`,
    [code, url],
  );
}

// true, якщо рядок був видалений
async function remove(code) {
  const result = await db.result('DELETE FROM links WHERE code = $1', [code]);
  return result.rowCount > 0;
}

// Атомарне збільшення лічильника: читання й запис в одному запиті,
// тому одночасні переходи не губляться
async function registerClick(code) {
  const row = await db.oneOrNone(
    'UPDATE links SET clicks = clicks + 1 WHERE code = $1 RETURNING url',
    [code],
  );
  return row ? row.url : null;
}

module.exports = {
  UNIQUE_VIOLATION,
  insert,
  findByCode,
  list,
  updateUrl,
  remove,
  registerClick,
};
