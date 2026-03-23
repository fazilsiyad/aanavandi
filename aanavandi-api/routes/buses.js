const express = require('express');
const router  = express.Router();
const db      = require('../config/db');

router.get('/', async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT b.*, r.route_number, r.name AS route_name, r.type AS route_type,
             r.origin, r.destination
      FROM buses b JOIN routes r ON b.route_id = r.id
      WHERE b.active = 1
    `);
    res.json({ buses: rows });
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const [buses] = await db.query(`
      SELECT b.*, r.route_number, r.name AS route_name, r.type AS route_type,
             r.origin, r.destination, r.distance_km
      FROM buses b JOIN routes r ON b.route_id = r.id
      WHERE b.id = ?
    `, [req.params.id]);
    if (!buses.length) return res.status(404).json({ error: 'Bus not found' });

    const [routeStops] = await db.query(`
      SELECT rs.stop_order, s.id, s.name, s.locality, s.latitude, s.longitude,
             sch.scheduled_time
      FROM route_stops rs
      JOIN stops s ON rs.stop_id = s.id
      LEFT JOIN schedules sch ON sch.stop_id = s.id AND sch.bus_id = ?
      WHERE rs.route_id = ?
      ORDER BY rs.stop_order
    `, [req.params.id, buses[0].route_id]);

    res.json({ bus: buses[0], route_stops: routeStops });
  } catch (err) { next(err); }
});

module.exports = router;