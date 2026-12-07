import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import ResourceCard from '../components/ResourceCard.jsx';
import { EmptyState, ErrorAlert, Spinner, StatCard } from '../components/common.jsx';

function Hero({ name, isAdmin }) {
  return (
    <section className="hero mb-4">
      <span className="eyebrow">{isAdmin ? 'Administrator' : 'Digital Library'}</span>
      <h1>Welcome back, {name}</h1>
      <p>
        {isAdmin
          ? 'Review new submissions, keep the catalogue organised and moderate community feedback.'
          : 'Discover textbooks, research papers, study guides and lecture notes shared by your community.'}
      </p>
      <div className="d-flex flex-wrap gap-2">
        {isAdmin ? (
          <>
            <Link to="/admin/resources" className="btn btn-light"><i className="bi bi-list-check" aria-hidden="true" />Review submissions</Link>
            <Link to="/submit" className="btn btn-ghost"><i className="bi bi-cloud-arrow-up" aria-hidden="true" />Upload resource</Link>
            <Link to="/admin/users" className="btn btn-ghost"><i className="bi bi-people" aria-hidden="true" />Manage users</Link>
          </>
        ) : (
          <>
            <Link to="/resources" className="btn btn-light"><i className="bi bi-search" aria-hidden="true" />Search the library</Link>
            <Link to="/bookmarks" className="btn btn-ghost"><i className="bi bi-bookmark" aria-hidden="true" />My bookmarks</Link>
            <Link to="/submit" className="btn btn-ghost"><i className="bi bi-cloud-arrow-up" aria-hidden="true" />Submit a resource</Link>
          </>
        )}
      </div>
    </section>
  );
}

function ResourceSection({ title, items, link }) {
  return (
    <section className="mb-5">
      <div className="section-title">
        <h2>{title}</h2>
        <Link to={link} className="btn btn-sm btn-link px-0">View all<i className="bi bi-arrow-right" aria-hidden="true" /></Link>
      </div>
      {!items ? <Spinner /> : items.length === 0 ? (
        <EmptyState icon="bi-journal" title="Nothing here yet" message="Resources will appear here once they are published." />
      ) : (
        <div className="row g-3 g-lg-4">
          {items.map((r) => <div className="col-md-6 col-lg-4" key={r.id}><ResourceCard resource={r} /></div>)}
        </div>
      )}
    </section>
  );
}

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [latest, setLatest] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.adminStats().then(setStats).catch(setError);
    api.searchResources({ size: 3, sort: 'newest', status: 'PENDING' }).then((p) => setLatest(p.content)).catch(setError);
  }, []);

  return (
    <>
      <ErrorAlert error={error} />
      <div className="row g-3 mb-5">
        <div className="col-6 col-lg-3"><StatCard label="Total resources" value={stats?.totalResources} icon="bi-collection" tone="indigo" to="/admin/resources?status=" /></div>
        <div className="col-6 col-lg-3"><StatCard label="Pending reviews" value={stats?.pendingResources} icon="bi-hourglass-split" tone="amber" to="/admin/resources" /></div>
        <div className="col-6 col-lg-3"><StatCard label="Registered users" value={stats?.totalUsers} icon="bi-people" tone="sky" to="/admin/users" /></div>
        <div className="col-6 col-lg-3"><StatCard label="Total downloads" value={stats?.totalDownloads} icon="bi-download" tone="emerald" /></div>
      </div>
      <section className="mb-4">
        <div className="section-title">
          <h2>Awaiting review</h2>
          <Link to="/admin/resources" className="btn btn-sm btn-link px-0">Open queue<i className="bi bi-arrow-right" aria-hidden="true" /></Link>
        </div>
        {!latest ? <Spinner /> : latest.length === 0 ? (
          <EmptyState icon="bi-check2-all" title="All caught up" message="There are no submissions waiting for review." />
        ) : (
          <div className="row g-3 g-lg-4">
            {latest.map((r) => <div className="col-md-6 col-lg-4" key={r.id}><ResourceCard resource={r} showStatus /></div>)}
          </div>
        )}
      </section>
    </>
  );
}

function UserDashboard() {
  const [summary, setSummary] = useState({});
  const [latest, setLatest] = useState(null);
  const [popular, setPopular] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.searchResources({ size: 3, sort: 'newest' })
      .then((p) => {
        setLatest(p.content);
        setSummary((s) => ({ ...s, total: p.totalElements }));
      })
      .catch(setError);
    api.searchResources({ size: 3, sort: 'downloads' }).then((p) => setPopular(p.content)).catch(setError);
    api.bookmarks().then((b) => setSummary((s) => ({ ...s, bookmarks: b.length }))).catch(() => {});
    api.myResources()
      .then((list) => setSummary((s) => ({
        ...s,
        submissions: list.length,
        pending: list.filter((r) => r.status === 'PENDING').length,
      })))
      .catch(() => {});
  }, []);

  return (
    <>
      <ErrorAlert error={error} />
      <div className="row g-3 mb-5">
        <div className="col-6 col-lg-3"><StatCard label="Total resources" value={summary.total} icon="bi-collection" tone="indigo" to="/resources" /></div>
        <div className="col-6 col-lg-3"><StatCard label="Bookmarks" value={summary.bookmarks} icon="bi-bookmark-star" tone="violet" to="/bookmarks" /></div>
        <div className="col-6 col-lg-3"><StatCard label="My submissions" value={summary.submissions} icon="bi-folder2-open" tone="sky" to="/my-submissions" /></div>
        <div className="col-6 col-lg-3"><StatCard label="Pending review" value={summary.pending} icon="bi-hourglass-split" tone="amber" to="/my-submissions" /></div>
      </div>
      <ResourceSection title="Recently added" items={latest} link="/resources?sort=newest" />
      <ResourceSection title="Most downloaded" items={popular} link="/resources?sort=downloads" />
    </>
  );
}

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();
  return (
    <>
      <Hero name={user.fullName.split(' ')[0]} isAdmin={isAdmin} />
      {isAdmin ? <AdminDashboard /> : <UserDashboard />}
    </>
  );
}
