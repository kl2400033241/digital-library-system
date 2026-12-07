import { useCallback, useEffect, useState } from 'react';
import { API_BASE_URL, api } from '../api.js';

export default function StatusPage() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState(null);
  const [checkedAt, setCheckedAt] = useState(null);

  const check = useCallback(() => {
    setError(null);
    api
      .health()
      .then(setHealth)
      .catch((err) => {
        setHealth(null);
        setError(err.message);
      })
      .finally(() => setCheckedAt(new Date()));
  }, []);

  useEffect(check, [check]);

  const up = health?.status === 'UP';

  return (
    <div className="mx-auto" style={{ maxWidth: 560 }}>
      <h1 className="h3 mb-3">System status</h1>
      <div className="card border-0 shadow-sm">
        <ul className="list-group list-group-flush">
          <li className="list-group-item d-flex justify-content-between">
            <span>Frontend</span>
            <span className="badge bg-success">UP</span>
          </li>
          <li className="list-group-item d-flex justify-content-between">
            <span>Backend API</span>
            <span className={`badge bg-${checkedAt ? (up ? 'success' : 'danger') : 'secondary'}`}>
              {checkedAt ? (up ? 'UP' : 'DOWN') : 'CHECKING'}
            </span>
          </li>
          <li className="list-group-item d-flex justify-content-between">
            <span>Database</span>
            <span className={`badge bg-${health?.database === 'UP' ? 'success' : checkedAt ? 'danger' : 'secondary'}`}>
              {health?.database || (checkedAt ? 'UNKNOWN' : 'CHECKING')}
            </span>
          </li>
        </ul>
        <div className="card-body small text-secondary">
          <div>API: <code>{API_BASE_URL}</code></div>
          {error && <div className="text-danger mt-1">{error}</div>}
          {checkedAt && <div className="mt-1">Last checked {checkedAt.toLocaleTimeString()}</div>}
          <button type="button" className="btn btn-outline-primary btn-sm mt-3" onClick={check}>
            <i className="bi bi-arrow-clockwise me-1" />Check again
          </button>
        </div>
      </div>
    </div>
  );
}
