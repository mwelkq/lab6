// GET /health — перевірка стану сервера та підключення до бази.
const { Router } = require('express');
const { db } = require('../db');
const { methodNotAllowed } = require('../lib/errors');

const router = Router();

router.route('/health')
  .get(async (req, res) => {
    try {
      await db.one('SELECT 1 AS ok');
      res.status(200).json({ status: 'ok', database: 'up' });
    } catch (err) {
      console.error('Health check: база недоступна:', err.message);
      res.status(503).json({ status: 'error', database: 'down' });
    }
  })
  .all(methodNotAllowed(['GET', 'HEAD']));

module.exports = router;
