import { useCallback, useEffect, useState } from 'react';
import { API_BASE_URL, api } from '../api.js';
import { PageHeader } from '../components/common.jsx';

function Row({ label, icon, state }) {
  const tone = state === 'UP' ? 'up' : state === 'CHECKING' ? 'pending' : 'down';
  const text = state === 'UP' ? 'Operational' : state === 'CHECKING' ? 'Checking...' : 'Unavailable';
  return (
    <li className="list-group-item d-flex justify-content-between align-items-center py-3 px-4">
      <span className="d-inline-flex align-items-center gap-2 fw-medium">
        <i className={`bi ${icon} text-secondary`} aria-hidden="true" />{label}
      </span>
      <span className="d-inline-flex align-items-center small">
        <span className={`status-dot ${tone}`} aria-hidden="true" />{text}
      </span>
    </li>
  );
}

export default function StatusPage() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState(null);
  const [checkedAt, setCheckedAt] = useState(null);
  const [checking, setChecking] = useState(true);

  const check = useCallback(() => {
    setChecking(true);
    setError(null);
    api
      .health()
      .then(setHealth)
      .catch((err) => {
        setHealth(null);
        setError(err.message);
      })
      .finally(() => {
        setCheckedAt(new Date());
        setChecking(false);
      });
  }, []);

  useEffect(check, [check]);

  const apiState = checking ? 'CHECKING' : health?.status === 'UP' ? 'UP' : 'DOWN';
  const dbState = checking ? 'CHECKING' : health?.database === 'UP' ? 'UP' : 'DOWN';
  const allUp = apiState === 'UP' && dbState === 'UP';

  return (
    <div className="mx-auto" style={{ maxWidth: 640 }}>
      <PageHeader title="System status" subtitle="Live health of the Digital Library services.">
        <button type="button" className="btn btn-outline-secondary" onClick={check} disabled={checking}>
          <i className="bi bi-arrow-clockwise" aria-hidden="true" />Refresh
        </button>
      </PageHeader>

      {!checking && (
        <div className={`alert ${allUp ? 'alert-success' : 'alert-danger'} d-flex align-items-center gap-2`} role="status">
          <i className={`bi ${allUp ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill'}`} aria-hidden="true" />
          {allUp ? 'All systems operational' : 'Some services are unavailable'}
        </div>
      )}

      <div className="surface overflow-hidden">
        <ul className="list-group list-group-flush">
          <Row label="Web application" icon="bi-window" state="UP" />
          <Row label="Backend API" icon="bi-hdd-network" state={apiState} />
          <Row label="Database" icon="bi-database" state={dbState} />
        </ul>
        <div className="px-4 py-3 small text-secondary border-top" style={{ background: '#f8fafc' }}>
          <div>API endpoint: <code>{API_BASE_URL}</code></div>
          {error && <div className="text-danger mt-1">{error}</div>}
          {checkedAt && <div className="mt-1">Last checked {checkedAt.toLocaleTimeString()}</div>}
        </div>
      </div>
    </div>
  );
}
