const { pool } = require('./pool');

const SQL = `
CREATE TABLE IF NOT EXISTS fixtures (
  id TEXT PRIMARY KEY,
  league TEXT NOT NULL,
  home_team TEXT NOT NULL,
  away_team TEXT NOT NULL,
  home_score INT DEFAULT 0,
  away_score INT DEFAULT 0,
  kickoff_eat TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'scheduled',
  stream_url TEXT,
  highlight_url TEXT,
  venue TEXT,
  match_day TEXT
);
CREATE TABLE IF NOT EXISTS backlog_highlights (
  id TEXT PRIMARY KEY,
  fixture_id TEXT REFERENCES fixtures(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  league TEXT,
  video_url TEXT NOT NULL,
  played_at TIMESTAMPTZ,
  tag TEXT DEFAULT 'recap'
);
`;

const SEED_FIXTURES = [
  ['pl-1', 'Premier League', 'Chelsea', 'Liverpool', 3, 0, '2026-12-05T15:30:00+03:00', 'done',
   'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
   'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', 'Stamford Bridge', 'Sat Dec 5'],
  ['pl-2', 'Premier League', 'Liverpool', 'Leeds United', 0, 0, '2026-12-12T18:00:00+03:00', 'done',
   'https://playertest.longtailvideo.com/adaptive/wowzaid3/playlist.m3u8',
   'https://playertest.longtailvideo.com/adaptive/wowzaid3/playlist.m3u8', 'Anfield', 'Sat Dec 12'],
  ['pl-3', 'Premier League', 'Arsenal', 'AFC Bournemouth', 4, 1, '2026-12-13T17:00:00+03:00', 'done',
   'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8',
   'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8', 'Emirates', 'Sun Dec 13'],
  ['pl-4', 'La Liga', 'Real Madrid', 'Girona', 2, 1, '2026-12-14T20:00:00+03:00', 'done',
   'https://devstreaming-cdn.apple.com/videos/streaming/examples/bipbop_16x9/bipbop_16x9_variant.m3u8',
   'https://devstreaming-cdn.apple.com/videos/streaming/examples/bipbop_16x9/bipbop_16x9_variant.m3u8', 'Bernabeu', 'Mon Dec 14'],
  ['pl-5', 'Premier League', 'Brentford', 'Newcastle', 0, 0, '2026-12-19T15:30:00+03:00', 'scheduled',
   'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', null, 'Gtech', 'Sat Dec 19'],
  ['pl-6', 'Premier League', 'Liverpool', 'Tottenham', 0, 0, '2026-12-19T20:30:00+03:00', 'scheduled',
   'https://cph-msl.akamaized.net/hls/live/2000341/test/master.m3u8', null, 'Anfield', 'Sat Dec 19'],
  ['pl-7', 'La Liga', 'Barcelona', 'Sevilla', 0, 0, '2026-12-20T18:00:00+03:00', 'live',
   'https://playertest.longtailvideo.com/adaptive/elephantsdream/playlist.m3u8', null, 'Camp Nou', 'Sun Dec 20'],
];

async function main() {
  const client = await pool.connect();
  try {
    await client.query(SQL);
    for (const row of SEED_FIXTURES) {
      await client.query(
        `INSERT INTO fixtures (id, league, home_team, away_team, home_score, away_score, kickoff_eat, status, stream_url, highlight_url, venue, match_day)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
         ON CONFLICT (id) DO UPDATE SET
           home_score=EXCLUDED.home_score, away_score=EXCLUDED.away_score, status=EXCLUDED.status,
           stream_url=EXCLUDED.stream_url, highlight_url=EXCLUDED.highlight_url`,
        row
      );
    }
    for (const row of SEED_FIXTURES.filter((r) => r[7] === 'done')) {
      await client.query(
        `INSERT INTO backlog_highlights (id, fixture_id, title, league, video_url, played_at, tag)
         VALUES ($1,$2,$3,$4,$5,$6,'recap')
         ON CONFLICT (id) DO NOTHING`,
        [`hl-${row[0]}`, row[0], `${row[2]} ${row[4]}-${row[5]} ${row[3]}`, row[1], row[9] || row[8], row[6]]
      );
    }
    console.log('red_ring_sports DB ready + seeded');
  } finally {
    client.release();
    await pool.end();
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
