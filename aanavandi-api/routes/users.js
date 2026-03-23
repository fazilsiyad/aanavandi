const express = require('express');
const router  = express.Router();
const db      = require('../config/db');

router.get('/:id', async (req, res, next) => {
  try {
    const [users] = await db.query('SELECT * FROM users WHERE id = ?', [req.params.id]);
    if (!users.length) return res.status(404).json({ error: 'User not found' });
    res.json(users[0]);
  } catch (err) { next(err); }
});

router.get('/:id/favorites', async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT f.*, b.plate_number, b.name AS bus_name, b.climate,
             r.route_number, r.name AS route_name, r.type AS route_type,
             lp.eta_minutes, cl.crowd_level
      FROM favorites f
      JOIN buses b  ON f.bus_id = b.id
      JOIN routes r ON b.route_id = r.id
      LEFT JOIN live_positions lp ON lp.bus_id = b.id
      LEFT JOIN crowd_logs cl ON cl.bus_id = b.id
        AND cl.logged_at = (SELECT MAX(logged_at) FROM crowd_logs WHERE bus_id = b.id)
      WHERE f.user_id = ?
    `, [req.params.id]);
    res.json({ favorites: rows });
  } catch (err) { next(err); }
});

router.post('/:id/favorites', async (req, res, next) => {
  try {
    const { bus_id, notify = 1 } = req.body;
    await db.query('INSERT IGNORE INTO favorites (user_id, bus_id, notify) VALUES (?,?,?)',
      [req.params.id, bus_id, notify]);
    res.json({ success: true });
  } catch (err) { next(err); }
});

router.delete('/:id/favorites/:busId', async (req, res, next) => {
  try {
    await db.query('DELETE FROM favorites WHERE user_id = ? AND bus_id = ?',
      [req.params.id, req.params.busId]);
    res.json({ success: true });
  } catch (err) { next(err); }
});

module.exports = router;