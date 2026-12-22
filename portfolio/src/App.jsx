import { useEffect, useState } from 'react';
import { getProfile } from './services/portfolioApi';

export default function App() {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getProfile()
      .then(setProfile)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p style={{ padding: 20, color: 'red' }}>Error: {error}</p>;
  if (!profile) return <p style={{ padding: 20 }}>Connecting to Supabase...</p>;

  return (
    <pre style={{ padding: 20 }}>
      {JSON.stringify(profile, null, 2)}
    </pre>
  );
}