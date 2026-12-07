import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../../api.js';
import { ErrorAlert, RESOURCE_TYPES, Spinner, StatusBadge, TYPE_LABELS, formatDate } from '../../components/common.jsx';

const TABS = [
  { key: 'PENDING', label: 'Pending' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'REJECTED', label: 'Rejected' },
  { key: '', label: 'All' },
];

function EditModal({ resource, onClose, onSaved }) {
  const [form, setForm] = useState({
    title: resource.title || '',
    author: resource.author || '',
    subject: resource.subject || '',
    type: resource.type,
    description: resource.description || '',
  });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      onSaved(await api.updateResource(resource.id, form));
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <>
      <div className="modal d-block" tabIndex={-1} role="dialog" aria-modal="true">
        <div className="modal-dialog modal-lg modal-dialog-scrollable">
          <form className="modal-content" onSubmit={save}>
            <div className="modal-header">
              <h2 className="modal-title h5">Edit resource</h2>
              <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
            </div>
            <div className="modal-body">
              <ErrorAlert error={error} />
              <div className="mb-3">
                <label className="form-label" htmlFor="e-title">Title</label>
                <input id="e-title" className="form-control" maxLength={200} required value={form.title} onChange={update('title')} />
              </div>
              <div className="row g-3 mb-3">
                <div className="col-md-4">
                  <label className="form-label" htmlFor="e-author">Author</label>
                  <input id="e-author" className="form-control" maxLength={160} value={form.author} onChange={update('author')} />
                </div>
                <div className="col-md-4">
                  <label className="form-label" htmlFor="e-subject">Subject</label>
                  <input id="e-subject" className="form-control" maxLength={100} value={form.subject} onChange={update('subject')} />
                </div>
                <div className="col-md-4">
                  <label className="form-label" htmlFor="e-type">Category</label>
                  <select id="e-type" className="form-select" value={form.type} onChange={update('type')}>
                    {RESOURCE_TYPES.map((t) => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
                  </select>
                </div>
              </div>
              <label className="form-label" htmlFor="e-desc">Description</label>
              <textarea id="e-desc" className="form-control" rows={4} maxLength={2000} value={form.description} onChange={update('description')} />
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={busy || !form.title.trim()}>Save</button>
            </div>
          </form>
        </div>
      </div>
      <div className="modal-backdrop show" />
    </>
  );
}

export default function ManageResourcesPage() {
  const [params, setParams] = useSearchParams();
  const status = params.has('status') ? params.get('status') : 'PENDING';
  const [query, setQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null);

  const load = useCallback(() => {
    setResult(null);
    api.searchResources({ status, q: appliedQuery, size: 50 }).then(setResult).catch(setError);
  }, [status, appliedQuery]);

  useEffect(load, [load]);

  // Open the edit dialog when arriving from a resource page (?edit=id)
  useEffect(() => {
    const editId = params.get('edit');
    if (editId) api.getResource(editId).then(setEditing).catch(setError);
  }, [params]);

  const closeEdit = () => {
    setEditing(null);
    if (params.has('edit')) {
      const next = new URLSearchParams(params);
      next.delete('edit');
      setParams(next, { replace: true });
    }
  };

  const replace = (updated) =>
    setResult((prev) => ({
      ...prev,
      content: prev.content
        .map((r) => (r.id === updated.id ? updated : r))
        .filter((r) => !status || r.status === status),
    }));

  const changeStatus = async (resource, next) => {
    try {
      replace(await api.setResourceStatus(resource.id, next));
    } catch (err) {
      setError(err);
    }
  };

  const remove = async (resource) => {
    if (!window.confirm(`Delete "${resource.title}" permanently?`)) return;
    try {
      await api.deleteResource(resource.id);
      setResult((prev) => ({ ...prev, content: prev.content.filter((r) => r.id !== resource.id) }));
    } catch (err) {
      setError(err);
    }
  };

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 mb-0">Manage resources</h1>
        <Link to="/submit" className="btn btn-primary btn-sm"><i className="bi bi-cloud-upload me-1" />Upload</Link>
      </div>

      <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
        <ul className="nav nav-pills">
          {TABS.map((t) => (
            <li className="nav-item" key={t.key || 'all'}>
              <button type="button" className={`nav-link${status === t.key ? ' active' : ''}`}
                onClick={() => setParams(t.key ? { status: t.key } : { status: '' })}>
                {t.label}
              </button>
            </li>
          ))}
        </ul>
        <form className="ms-md-auto d-flex gap-2" onSubmit={(e) => { e.preventDefault(); setAppliedQuery(query.trim()); }}>
          <input className="form-control form-control-sm" placeholder="Search..." value={query}
            onChange={(e) => setQuery(e.target.value)} aria-label="Search resources" />
          <button className="btn btn-sm btn-outline-primary" type="submit">Go</button>
        </form>
      </div>

      <ErrorAlert error={error} onClose={() => setError(null)} />
      {!result ? <Spinner /> : result.content.length === 0 ? (
        <p className="text-secondary py-4 text-center">No resources in this view.</p>
      ) : (
        <div className="table-responsive card border-0 shadow-sm">
          <table className="table align-middle mb-0">
            <thead>
              <tr><th>Title</th><th>Category</th><th>Uploaded by</th><th>Date</th><th>Status</th><th className="text-end">Actions</th></tr>
            </thead>
            <tbody>
              {result.content.map((r) => (
                <tr key={r.id}>
                  <td>
                    <Link to={`/resources/${r.id}`}>{r.title}</Link>
                    <div className="small text-secondary">{r.subject}</div>
                  </td>
                  <td className="small">{TYPE_LABELS[r.type]}</td>
                  <td className="small">{r.uploadedByName || '—'}</td>
                  <td className="small text-secondary">{formatDate(r.createdAt)}</td>
                  <td><StatusBadge status={r.status} /></td>
                  <td className="text-end text-nowrap">
                    {r.status !== 'APPROVED' && (
                      <button type="button" className="btn btn-sm btn-success me-1" title="Approve" onClick={() => changeStatus(r, 'APPROVED')}>
                        <i className="bi bi-check-lg" />
                      </button>
                    )}
                    {r.status !== 'REJECTED' && (
                      <button type="button" className="btn btn-sm btn-outline-warning me-1" title="Reject" onClick={() => changeStatus(r, 'REJECTED')}>
                        <i className="bi bi-x-lg" />
                      </button>
                    )}
                    <button type="button" className="btn btn-sm btn-outline-secondary me-1" title="Edit" onClick={() => setEditing(r)}>
                      <i className="bi bi-pencil" />
                    </button>
                    <button type="button" className="btn btn-sm btn-outline-danger" title="Delete" onClick={() => remove(r)}>
                      <i className="bi bi-trash" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <EditModal
          resource={editing}
          onClose={closeEdit}
          onSaved={(updated) => {
            if (result) replace(updated);
            closeEdit();
          }}
        />
      )}
    </>
  );
}
