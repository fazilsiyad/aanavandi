const express = require('express');
const router  = express.Router();
const db      = require('../config/db');

router.get('/', async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT a.*, r.route_number, r.name AS route_name
      FROM alerts a LEFT JOIN routes r ON a.route_id = r.id
      WHERE a.active = 1 AND (a.ends_at IS NULL OR a.ends_at > NOW())
      ORDER BY a.severity DESC, a.starts_at DESC
    `);
    res.json({ alerts: rows });
  } catch (err) { next(err); }
});

module.exports = router;