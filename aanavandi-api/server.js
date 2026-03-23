require('dotenv').config();
const express = require('express');
const cors    = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────
app.use('/api/stops',     require('./routes/stops'));
app.use('/api/buses',     require('./routes/buses'));
app.use('/api/schedules', require('./routes/schedules'));
app.use('/api/crowd',     require('./routes/crowd'));
app.use('/api/tracking',  require('./routes/tracking'));
app.use('/api/plan',      require('./routes/planner'));
app.use('/api/fares',     require('./routes/fares'));
app.use('/api/alerts',    require('./routes/alerts'));
app.use('/api/users',     require('./routes/users'));

// ── Health check ──────────────────────────────────────────────
app.get('/api/health', (req, res) => res.json({ status: 'ok', app: 'Aanavandi API' }));

// ── Error handler ─────────────────────────────────────────────
app.use(require('./middleware/errorHandler'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Aanavandi API running on http://localhost:${PORT}`));