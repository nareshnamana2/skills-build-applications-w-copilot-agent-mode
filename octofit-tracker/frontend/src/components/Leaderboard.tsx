import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type LeaderboardEntry = {
  teamName?: string;
  totalPoints?: number;
  rank?: number;
};

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard')
      .then((data) => setLeaderboard(data.leaderboard))
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Unable to load leaderboard'));
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Leaderboard</h2>
        {leaderboard === null && !error && <p role="status">Loading leaderboard...</p>}
        {error && <p role="alert">Unable to load leaderboard: {error}</p>}
        {leaderboard !== null && leaderboard.length === 0 && <p>No leaderboard rankings or scores yet.</p>}
        {leaderboard !== null && leaderboard.length > 0 && (
          <ol>
            {leaderboard.map((entry, index) => (
              <li key={index}>{entry.teamName ?? 'Team'} - {entry.totalPoints ?? 0} points</li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
