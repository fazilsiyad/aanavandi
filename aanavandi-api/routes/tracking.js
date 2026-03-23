const express = require('express');
const router  = express.Router();
const db      = require('../config/db');

router.get('/:busId', async (req, res, next) => {
  try {
    const busId = req.params.busId;
    const [buses] = await db.query(`
      SELECT b.*, r.route_number, r.name AS route_name, r.type, r.origin, r.destination
      FROM buses b JOIN routes r ON b.route_id = r.id WHERE b.id = ?
    `, [busId]);
    if (!buses.length) return res.status(404).json({ error: 'Bus not found' });

    const [positions] = await db.query(
      'SELECT * FROM live_positions WHERE bus_id = ? ORDER BY recorded_at DESC LIMIT 1', [busId]);
    const [crowd] = await db.query(
      'SELECT * FROM crowd_logs WHERE bus_id = ? ORDER BY logged_at DESC LIMIT 1', [busId]);
    const [routeStops] = await db.query(`
      SELECT rs.stop_order, s.id, s.name, s.locality, s.latitude, s.longitude, sch.scheduled_time
      FROM route_stops rs
      JOIN stops s ON rs.stop_id = s.id
      LEFT JOIN schedules sch ON sch.stop_id = s.id AND sch.bus_id = ?
      WHERE rs.route_id = ? ORDER BY rs.stop_order
    `, [busId, buses[0].route_id]);
    const [fare] = await db.query(
      'SELECT adult_fare, child_fare FROM fares WHERE route_id = ? ORDER BY adult_fare DESC LIMIT 1',
      [buses[0].route_id]);

    res.json({ bus: buses[0], position: positions[0]||null, crowd: crowd[0]||null, route_stops: routeStops, fare: fare[0]||null });
  } catch (err) { next(err); }
});

module.exports = router;