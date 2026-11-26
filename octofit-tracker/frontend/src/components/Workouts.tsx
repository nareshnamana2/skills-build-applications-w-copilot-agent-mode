import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Workout = {
  title?: string;
  reason?: string;
};

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<Workout[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const email = encodeURIComponent('mona@example.com');
    getJson<{ suggestions: Workout[] }>(`/api/workouts/suggestions/${email}`)
      .then((data) => setSuggestions(data.suggestions))
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Unable to load workout suggestions'));
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Workout suggestions</h2>
        {suggestions === null && !error && <p role="status">Loading workout suggestions...</p>}
        {error && <p role="alert">Unable to load workout suggestions: {error}</p>}
        {suggestions !== null && suggestions.length === 0 && <p>No workout suggestions available.</p>}
        {suggestions !== null && suggestions.length > 0 && (
          <ul>
            {suggestions.map((workout, index) => (
              <li key={index}>{workout.title ?? 'Workout'}{workout.reason ? ` - ${workout.reason}` : ''}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
