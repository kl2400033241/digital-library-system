import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { ErrorAlert, Spinner, StatusBadge, TypeBadge, formatDate } from '../components/common.jsx';

export default function MySubmissionsPage() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.myResources().then(setItems).catch(setError);
  }, []);

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">My submissions</h1>
        <Link to="/submit" className="btn btn-primary btn-sm"><i className="bi bi-plus-lg me-1" />New submission</Link>
      </div>
      <ErrorAlert error={error} />
      {!items ? <Spinner /> : items.length === 0 ? (
        <p className="text-secondary">You have not submitted any resources yet.</p>
      ) : (
        <div className="table-responsive card border-0 shadow-sm">
          <table className="table align-middle mb-0">
            <thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Submitted</th></tr></thead>
            <tbody>
              {items.map((r) => (
                <tr key={r.id}>
                  <td><Link to={`/resources/${r.id}`}>{r.title}</Link></td>
                  <td><TypeBadge type={r.type} /></td>
                  <td><StatusBadge status={r.status} /></td>
                  <td className="small text-secondary">{formatDate(r.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
