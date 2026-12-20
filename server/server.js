const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { query } = require('./db/pool');

const app = express();
const PORT = Number(process.env.PORT || 4010);

app.use(cors({ origin: true }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'red-ring-sports', time: new Date().toISOString() });
});

/** Live + scheduled (on the ground / upcoming) */
app.get('/api/live', async (_req, res) => {
  try {
    const { rows } = await query(
      `SELECT * FROM fixtures
       WHERE status IN ('live', 'scheduled')
       ORDER BY kickoff_eat ASC`
    );
    res.json({ ok: true, count: rows.length, fixtures: rows });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

/** Backlog: finished games + highlights */
app.get('/api/backlog', async (_req, res) => {
  try {
    const fixtures = await query(
      `SELECT * FROM fixtures WHERE status = 'done' ORDER BY kickoff_eat DESC`
    );
    const highlights = await query(
      `SELECT * FROM backlog_highlights ORDER BY played_at DESC NULLS LAST`
    );
    res.json({
      ok: true,
      fixtures: fixtures.rows,
      highlights: highlights.rows,
    });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

/** All fixtures (optional league filter) */
app.get('/api/fixtures', async (req, res) => {
  try {
    const league = req.query.league;
    const params = [];
    let sql = 'SELECT * FROM fixtures';
    if (league && league !== 'ALL') {
      params.push(league);
      sql += ` WHERE league = $1`;
    }
    sql += ' ORDER BY kickoff_eat ASC';
    const { rows } = await query(sql, params);
    res.json({ ok: true, count: rows.length, fixtures: rows });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

/** One fixture for big stage */
app.get('/api/fixtures/:id', async (req, res) => {
  try {
    const { rows } = await query('SELECT * FROM fixtures WHERE id = $1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ ok: false, error: 'Not found' });
    res.json({ ok: true, fixture: rows[0] });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

// Production: serve Vite build
const dist = path.join(__dirname, '../client/dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(dist, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Sports monolith API → http://0.0.0.0:${PORT}/api`);
});
