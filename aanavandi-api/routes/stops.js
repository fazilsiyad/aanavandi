const express = require('express');
const router  = express.Router();
const db      = require('../config/db');

router.get('/qr/:code', async (req, res, next) => {
  try {
    const [stops] = await db.query(
      'SELECT * FROM stops WHERE qr_code = ?', [req.params.code]
    );
    if (!stops.length) return res.status(404).json({ error: 'Stop not found' });
    const stop = stops[0];
    const [arrivals] = await db.query(`
      SELECT b.id AS bus_id, b.plate_number, b.name AS bus_name,
             b.climate, b.wifi, b.accessible,
             r.route_number, r.name AS route_name, r.type AS route_type, r.destination,
             s.scheduled_time, lp.eta_minutes, lp.delay_minutes, lp.speed_kmh,
             cl.crowd_level, cl.occupancy_pct
      FROM schedules s
      JOIN buses  b  ON s.bus_id  = b.id
      JOIN routes r  ON b.route_id = r.id
      LEFT JOIN live_positions lp ON lp.bus_id = b.id
      LEFT JOIN crowd_logs cl ON cl.bus_id = b.id
        AND cl.logged_at = (SELECT MAX(logged_at) FROM crowd_logs WHERE bus_id = b.id)
      WHERE s.stop_id = ? AND b.active = 1
      ORDER BY s.scheduled_time LIMIT 10
    `, [stop.id]);
    res.json({ stop, arrivals });
  } catch (err) { next(err); }
});

router.get('/nearby', async (req, res, next) => {
  try {
    const { lat, lng, radius = 1000 } = req.query;
    if (!lat || !lng) return res.status(400).json({ error: 'lat and lng required' });
    const [stops] = await db.query(`
      SELECT *, (6371000 * ACOS(
        COS(RADIANS(?)) * COS(RADIANS(latitude)) *
        COS(RADIANS(longitude) - RADIANS(?)) +
        SIN(RADIANS(?)) * SIN(RADIANS(latitude))
      )) AS distance_m
      FROM stops HAVING distance_m < ? ORDER BY distance_m LIMIT 10
    `, [lat, lng, lat, radius]);
    res.json({ stops });
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM stops WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Stop not found' });
    res.json(rows[0]);
  } catch (err) { next(err); }
});

module.exports = router;