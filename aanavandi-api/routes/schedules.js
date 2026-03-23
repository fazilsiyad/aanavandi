const express = require('express');
const router  = express.Router();
const db      = require('../config/db');

router.get('/', async (req, res, next) => {
  try {
    const { stopId } = req.query;
    const where  = stopId ? 'WHERE s.stop_id = ?' : '';
    const params = stopId ? [stopId] : [];
    const [rows] = await db.query(`
      SELECT s.*, b.plate_number, b.name AS bus_name, b.climate,
             r.route_number, r.name AS route_name
      FROM schedules s
      JOIN buses b ON s.bus_id = b.id
      JOIN routes r ON b.route_id = r.id
      ${where} ORDER BY s.scheduled_time
    `, params);
    res.json({ schedules: rows });
  } catch (err) { next(err); }
});

module.exports = router;