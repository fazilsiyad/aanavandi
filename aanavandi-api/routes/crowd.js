const express = require('express');
const router  = express.Router();
const db      = require('../config/db');

router.get('/:busId', async (req, res, next) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM crowd_logs WHERE bus_id = ? ORDER BY logged_at DESC LIMIT 1',
      [req.params.busId]
    );
    res.json(rows[0] || { crowd_level: 'LOW', occupancy_pct: 0 });
  } catch (err) { next(err); }
});

router.get('/history/:routeId', async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT day_of_week, hour_of_day,
             ROUND(AVG(occupancy_pct)) AS avg_occupancy,
             (CASE WHEN AVG(occupancy_pct) < 40 THEN 'LOW'
                   WHEN AVG(occupancy_pct) < 70 THEN 'MID'
                   ELSE 'HEAVY' END) AS avg_crowd
      FROM crowd_logs
      WHERE route_id = ? AND logged_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      GROUP BY day_of_week, hour_of_day ORDER BY day_of_week, hour_of_day
    `, [req.params.routeId]);

    const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const summary = days.map((day, i) => {
      const dayRows = rows.filter(r => r.day_of_week === i);
      const avg = dayRows.length
        ? Math.round(dayRows.reduce((a, b) => a + b.avg_occupancy, 0) / dayRows.length) : 0;
      return { day, avg_occupancy: avg, rows: dayRows };
    });
    res.json({ history: rows, daily_summary: summary });
  } catch (err) { next(err); }
});

module.exports = router;