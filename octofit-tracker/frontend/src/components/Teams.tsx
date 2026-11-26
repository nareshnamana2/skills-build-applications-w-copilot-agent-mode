import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Team = {
  name?: string;
  members?: string[];
};

export default function Teams() {
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => setTeams(data.teams))
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Unable to load teams'));
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Teams</h2>
        {teams === null && !error && <p role="status">Loading teams...</p>}
        {error && <p role="alert">Unable to load teams: {error}</p>}
        {teams !== null && teams.length === 0 && <p>No teams found.</p>}
        {teams !== null && teams.length > 0 && (
          <ul>
            {teams.map((team, index) => (
              <li key={index}>
                {team.name ?? 'Team'}
                {team.members?.length ? ` - ${team.members.length} member${team.members.length === 1 ? '' : 's'}` : ''}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
