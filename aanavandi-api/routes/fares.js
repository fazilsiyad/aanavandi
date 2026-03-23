const express = require('express');
const router  = express.Router();
const db      = require('../config/db');

router.get('/', async (req, res, next) => {
  try {
    const { fromStop, toStop } = req.query;
    const [rows] = await db.query(`
      SELECT f.*, r.route_number, r.name AS route_name,
             s1.name AS from_name, s2.name AS to_name
      FROM fares f
      JOIN routes r  ON f.route_id     = r.id
      JOIN stops  s1 ON f.from_stop_id = s1.id
      JOIN stops  s2 ON f.to_stop_id   = s2.id
      WHERE (? IS NULL OR f.from_stop_id = ?) AND (? IS NULL OR f.to_stop_id = ?)
    `, [fromStop||null,fromStop||null,toStop||null,toStop||null]);
    res.json({ fares: rows });
  } catch (err) { next(err); }
});

module.exports = router;