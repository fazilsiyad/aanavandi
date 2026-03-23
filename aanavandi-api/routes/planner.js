const express = require('express');
const router  = express.Router();
const db      = require('../config/db');

router.get('/', async (req, res, next) => {
  try {
    const { from, to } = req.query;
    if (!from || !to) return res.status(400).json({ error: 'from and to QR codes required' });

    const [fromStops] = await db.query('SELECT * FROM stops WHERE qr_code = ?', [from]);
    const [toStops]   = await db.query('SELECT * FROM stops WHERE qr_code = ?', [to]);
    if (!fromStops.length) return res.status(404).json({ error: 'From stop not found' });
    if (!toStops.length)   return res.status(404).json({ error: 'To stop not found' });

    const [options] = await db.query(`
      SELECT b.id AS bus_id, b.plate_number, b.name AS bus_name, b.climate, b.wifi,
             r.route_number, r.name AS route_name, r.type AS route_type,
             s_from.scheduled_time AS departure, s_to.scheduled_time AS arrival,
             TIMEDIFF(s_to.scheduled_time, s_from.scheduled_time) AS duration,
             f.adult_fare, f.child_fare
      FROM route_stops rs_from
      JOIN route_stops rs_to  ON rs_to.route_id = rs_from.route_id AND rs_to.stop_order > rs_from.stop_order
      JOIN buses   b  ON b.route_id = rs_from.route_id AND b.active = 1
      JOIN routes  r  ON r.id = b.route_id
      JOIN schedules s_from ON s_from.bus_id = b.id AND s_from.stop_id = rs_from.stop_id
      JOIN schedules s_to   ON s_to.bus_id   = b.id AND s_to.stop_id   = rs_to.stop_id
      LEFT JOIN fares f ON f.route_id = r.id AND f.from_stop_id = rs_from.stop_id AND f.to_stop_id = rs_to.stop_id
      WHERE rs_from.stop_id = ? AND rs_to.stop_id = ?
      ORDER BY s_from.scheduled_time LIMIT 5
    `, [fromStops[0].id, toStops[0].id]);

    const dayOfWeek = new Date().getDay();
    for (const opt of options) {
      const [crowd] = await db.query(`
        SELECT ROUND(AVG(occupancy_pct)) AS predicted_occupancy,
               (CASE WHEN AVG(occupancy_pct)<40 THEN 'LOW' WHEN AVG(occupancy_pct)<70 THEN 'MID' ELSE 'HEAVY' END) AS predicted_crowd
        FROM crowd_logs WHERE bus_id = ? AND day_of_week = ? AND logged_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      `, [opt.bus_id, dayOfWeek]);
      opt.crowd_prediction = crowd[0] || { predicted_occupancy: 30, predicted_crowd: 'LOW' };
    }

    const dayNames = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const [trend] = await db.query(`
      SELECT day_of_week, ROUND(AVG(occupancy_pct)) AS avg_occ FROM crowd_logs
      WHERE bus_id IN (SELECT id FROM buses WHERE route_id IN (SELECT route_id FROM route_stops WHERE stop_id = ?))
        AND logged_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      GROUP BY day_of_week ORDER BY avg_occ ASC LIMIT 1
    `, [fromStops[0].id]);

    res.json({
      from: fromStops[0], to: toStops[0], options,
      insight: `Historical data suggests ${dayNames[trend[0]?.day_of_week||2]}s are the least crowded for this route.`,
    });
  } catch (err) { next(err); }
});

module.exports = router;