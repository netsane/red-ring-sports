import React, { useEffect, useState } from 'react';
import { Player } from './Player.jsx';

const API = import.meta.env.VITE_API_BASE || '/api';

const SEED_LIVE = [
  { id: 'pl-7', league: 'La Liga', home_team: 'Barcelona', away_team: 'Sevilla', home_score: 0, away_score: 0, status: 'live', stream_url: 'https://playertest.longtailvideo.com/adaptive/elephantsdream/playlist.m3u8', match_day: 'Sun Dec 20', venue: 'Camp Nou' },
  { id: 'pl-5', league: 'Premier League', home_team: 'Brentford', away_team: 'Newcastle', home_score: 0, away_score: 0, status: 'scheduled', stream_url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', match_day: 'Sat Dec 19', venue: 'Gtech' },
  { id: 'pl-6', league: 'Premier League', home_team: 'Liverpool', away_team: 'Tottenham', home_score: 0, away_score: 0, status: 'scheduled', stream_url: 'https://cph-msl.akamaized.net/hls/live/2000341/test/master.m3u8', match_day: 'Sat Dec 19', venue: 'Anfield' },
];

const SEED_BACKLOG = {
  fixtures: [
    { id: 'pl-1', league: 'Premier League', home_team: 'Chelsea', away_team: 'Liverpool', home_score: 3, away_score: 0, status: 'done', highlight_url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', stream_url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', match_day: 'Sat Dec 5', venue: 'Stamford Bridge' },
    { id: 'pl-2', league: 'Premier League', home_team: 'Liverpool', away_team: 'Leeds United', home_score: 0, away_score: 0, status: 'done', highlight_url: 'https://playertest.longtailvideo.com/adaptive/wowzaid3/playlist.m3u8', stream_url: 'https://playertest.longtailvideo.com/adaptive/wowzaid3/playlist.m3u8', match_day: 'Sat Dec 12', venue: 'Anfield' },
    { id: 'pl-3', league: 'Premier League', home_team: 'Arsenal', away_team: 'AFC Bournemouth', home_score: 4, away_score: 1, status: 'done', highlight_url: 'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8', stream_url: 'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8', match_day: 'Sun Dec 13', venue: 'Emirates' },
    { id: 'pl-4', league: 'La Liga', home_team: 'Real Madrid', away_team: 'Girona', home_score: 2, away_score: 1, status: 'done', highlight_url: 'https://devstreaming-cdn.apple.com/videos/streaming/examples/bipbop_16x9/bipbop_16x9_variant.m3u8', stream_url: 'https://devstreaming-cdn.apple.com/videos/streaming/examples/bipbop_16x9/bipbop_16x9_variant.m3u8', match_day: 'Mon Dec 14', venue: 'Bernabeu' },
  ],
  highlights: [
    { id: 'hl-pl-1', title: 'Chelsea 3-0 Liverpool', league: 'Premier League', video_url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', tag: 'recap' },
    { id: 'hl-pl-2', title: 'Liverpool 0-0 Leeds', league: 'Premier League', video_url: 'https://playertest.longtailvideo.com/adaptive/wowzaid3/playlist.m3u8', tag: 'recap' },
  ],
};

export default function App() {
  const [tab, setTab] = useState('live');
  const [live, setLive] = useState(SEED_LIVE);
  const [backlog, setBacklog] = useState(SEED_BACKLOG);
  const [error, setError] = useState('');
  const [stage, setStage] = useState({ url: '', title: '' });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (tab === 'live') {
          const r = await fetch(`${API}/live`);
          if (!r.ok) throw new Error('api');
          const j = await r.json();
          if (!cancelled && j.fixtures?.length) setLive(j.fixtures);
        } else {
          const r = await fetch(`${API}/backlog`);
          if (!r.ok) throw new Error('api');
          const j = await r.json();
          if (!cancelled && (j.fixtures?.length || j.highlights?.length)) {
            setBacklog({ fixtures: j.fixtures || [], highlights: j.highlights || [] });
          }
        }
        if (!cancelled) setError('');
      } catch {
        if (!cancelled) setError('Using offline seed (API optional on Vercel)');
      }
    })();
    return () => { cancelled = true; };
  }, [tab]);

  function playFixture(f) {
    const url = f.status === 'done' ? f.highlight_url || f.stream_url : f.stream_url || f.highlight_url;
    setStage({
      url: url || '',
      title: `${f.home_team} ${f.status === 'done' ? `${f.home_score}-${f.away_score}` : 'vs'} ${f.away_team} · ${f.league}`,
    });
  }

  function playHighlight(h) {
    setStage({ url: h.video_url, title: h.title });
  }

  const list = tab === 'live' ? live : backlog.fixtures;

  return (
    <div className="app">
      <h1>Red Ring Sports · Live &amp; Backlog</h1>
      <p className="muted">Monolith UI · Express+PG when available · offline seed on Vercel</p>
      <div className="tabs">
        <button type="button" className={tab === 'live' ? 'active' : ''} onClick={() => setTab('live')}>Live &amp; upcoming</button>
        <button type="button" className={tab === 'backlog' ? 'active' : ''} onClick={() => setTab('backlog')}>Backlog highlights</button>
      </div>
      {error ? <p className="muted">{error}</p> : null}
      <Player src={stage.url} title={stage.title} />
      <div className="grid">
        {list.map((f) => (
          <button key={f.id} type="button" className="card" onClick={() => playFixture(f)}>
            <div className="badge">{String(f.status).toUpperCase()} · {f.league}</div>
            <h3>{f.home_team} {f.status === 'done' ? `${f.home_score}-${f.away_score}` : 'vs'} {f.away_team}</h3>
            <div className="muted">{f.match_day} · {f.venue}</div>
          </button>
        ))}
      </div>
      {tab === 'backlog' && backlog.highlights?.length ? (
        <>
          <h2 style={{ marginTop: 20 }}>Highlight reel</h2>
          <div className="grid">
            {backlog.highlights.map((h) => (
              <button key={h.id} type="button" className="card" onClick={() => playHighlight(h)}>
                <div className="badge">{h.tag} · {h.league}</div>
                <h3>{h.title}</h3>
              </button>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
