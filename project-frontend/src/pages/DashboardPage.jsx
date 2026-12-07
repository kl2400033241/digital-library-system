import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import ResourceCard from '../components/ResourceCard.jsx';
import { ErrorAlert, Spinner } from '../components/common.jsx';

function StatCard({ label, value, icon, variant = 'primary', to }) {
  const body = (
    <div className="card stat-card border-0 shadow-sm h-100">
      <div className="card-body d-flex align-items-center">
        <i className={`bi ${icon} fs-2 text-${variant} me-3`} />
        <div>
          <div className="display-6">{value}</div>
          <div className="text-secondary small">{label}</div>
        </div>
      </div>
    </div>
  );
  return to ? <Link to={to} className="text-decoration-none text-body">{body}</Link> : body;
}

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.adminStats().then(setStats).catch(setError);
  }, []);

  if (error) return <ErrorAlert error={error} />;
  if (!stats) return <Spinner />;

  return (
    <>
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3"><StatCard label="Pending approval" value={stats.pendingResources} icon="bi-hourglass-split" variant="warning" to="/admin/resources" /></div>
        <div className="col-6 col-lg-3"><StatCard label="Approved resources" value={stats.approvedResources} icon="bi-check2-circle" variant="success" to="/resources" /></div>
        <div className="col-6 col-lg-3"><StatCard label="Registered users" value={stats.totalUsers} icon="bi-people" to="/admin/users" /></div>
        <div className="col-6 col-lg-3"><StatCard label="Total downloads" value={stats.totalDownloads} icon="bi-download" variant="info" /></div>
      </div>
      <div className="row g-3">
        <div className="col-md-4">
          <Link to="/submit" className="btn btn-primary w-100 py-3"><i className="bi bi-cloud-upload me-2" />Upload a resource</Link>
        </div>
        <div className="col-md-4">
          <Link to="/admin/resources" className="btn btn-outline-primary w-100 py-3"><i className="bi bi-list-check me-2" />Review submissions</Link>
        </div>
        <div className="col-md-4">
          <Link to="/admin/feedback" className="btn btn-outline-primary w-100 py-3">
            <i className="bi bi-chat-left-text me-2" />Moderate feedback ({stats.totalFeedback})
          </Link>
        </div>
      </div>
    </>
  );
}

function UserDashboard() {
  const [latest, setLatest] = useState(null);
  const [popular, setPopular] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.searchResources({ size: 3, sort: 'newest' }).then((p) => setLatest(p.content)).catch(setError);
    api.searchResources({ size: 3, sort: 'downloads' }).then((p) => setPopular(p.content)).catch(setError);
  }, []);

  const section = (title, items) => (
    <section className="mb-4">
      <h2 className="h5 mb-3">{title}</h2>
      {!items ? <Spinner /> : items.length === 0 ? (
        <p className="text-secondary">Nothing here yet.</p>
      ) : (
        <div className="row g-3">
          {items.map((r) => <div className="col-md-4" key={r.id}><ResourceCard resource={r} /></div>)}
        </div>
      )}
    </section>
  );

  return (
    <>
      <ErrorAlert error={error} />
      <div className="row g-3 mb-4">
        <div className="col-md-4"><Link to="/resources" className="btn btn-primary w-100 py-3"><i className="bi bi-search me-2" />Search the library</Link></div>
        <div className="col-md-4"><Link to="/bookmarks" className="btn btn-outline-primary w-100 py-3"><i className="bi bi-bookmark me-2" />My bookmarks</Link></div>
        <div className="col-md-4"><Link to="/submit" className="btn btn-outline-primary w-100 py-3"><i className="bi bi-cloud-upload me-2" />Submit a resource</Link></div>
      </div>
      {section('Recently added', latest)}
      {section('Most downloaded', popular)}
    </>
  );
}

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();
  return (
    <>
      <div className="mb-4">
        <h1 className="h3 mb-1">Hello, {user.fullName.split(' ')[0]}</h1>
        <p className="text-secondary mb-0">
          {isAdmin ? 'Manage the library, review submissions and moderate feedback.' : 'Find textbooks, research papers and study guides.'}
        </p>
      </div>
      {isAdmin ? <AdminDashboard /> : <UserDashboard />}
    </>
  );
}
