import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../../api.js';
import {
  EmptyState, ErrorAlert, PageHeader, RESOURCE_TYPES, Spinner, StatusBadge, TYPE_LABELS, TypeBadge, formatDate,
} from '../../components/common.jsx';

const TABS = [
  { key: 'PENDING', label: 'Pending', icon: 'bi-hourglass-split' },
  { key: 'APPROVED', label: 'Approved', icon: 'bi-check-circle' },
  { key: 'REJECTED', label: 'Rejected', icon: 'bi-x-circle' },
  { key: '', label: 'All', icon: 'bi-collection' },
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

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const save = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError('Title is required.');
    setBusy(true);
    try {
      onSaved(await api.updateResource(resource.id, form));
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <div className="modal d-block" tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="edit-title"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
        <form className="modal-content border-0 shadow" onSubmit={save} noValidate>
          <div className="modal-header px-4">
            <h2 id="edit-title" className="modal-title h5">Edit resource</h2>
            <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
          </div>
          <div className="modal-body p-4">
            <ErrorAlert error={error} />
            <div className="mb-3">
              <label className="form-label" htmlFor="e-title">Title</label>
              <input id="e-title" className="form-control" maxLength={200} value={form.title} onChange={update('title')} />
            </div>
            <div className="row g-3 mb-3">
              <div className="col-md-4">
                <label className="form-label" htmlFor="e-type">Category</label>
                <select id="e-type" className="form-select" value={form.type} onChange={update('type')}>
                  {RESOURCE_TYPES.map((t) => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label" htmlFor="e-author">Author</label>
                <input id="e-author" className="form-control" maxLength={160} value={form.author} onChange={update('author')} />
              </div>
              <div className="col-md-4">
                <label className="form-label" htmlFor="e-subject">Subject</label>
                <input id="e-subject" className="form-control" maxLength={100} value={form.subject} onChange={update('subject')} />
              </div>
            </div>
            <label className="form-label" htmlFor="e-desc">Description</label>
            <textarea id="e-desc" className="form-control" rows={4} maxLength={2000} value={form.description} onChange={update('description')} />
          </div>
          <div className="modal-footer px-4">
            <button type="button" className="btn btn-outline-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              <i className="bi bi-check-lg" aria-hidden="true" />{busy ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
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

  const closeEdit = useCallback(() => {
    setEditing(null);
    if (params.has('edit')) {
      const next = new URLSearchParams(params);
      next.delete('edit');
      setParams(next, { replace: true });
    }
  }, [params, setParams]);

  const replace = (updated) =>
    setResult((prev) => prev && ({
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
      <PageHeader title="Manage resources" subtitle="Approve submissions, edit details and keep the catalogue tidy.">
        <Link to="/submit" className="btn btn-primary"><i className="bi bi-cloud-arrow-up" aria-hidden="true" />Upload resource</Link>
      </PageHeader>

      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
        <div className="segmented" role="tablist" aria-label="Filter by status">
          {TABS.map((t) => (
            <button type="button" role="tab" key={t.key || 'all'} aria-selected={status === t.key}
              className={`d-inline-flex align-items-center gap-2${status === t.key ? ' active' : ''}`}
              onClick={() => setParams({ status: t.key })}>
              <i className={`bi ${t.icon}`} aria-hidden="true" />{t.label}
            </button>
          ))}
        </div>
        <form className="d-flex gap-2" role="search" onSubmit={(e) => { e.preventDefault(); setAppliedQuery(query.trim()); }}>
          <div className="search-input">
            <i className="bi bi-search" aria-hidden="true" />
            <input type="search" className="form-control" placeholder="Search resources..." value={query}
              onChange={(e) => setQuery(e.target.value)} aria-label="Search resources" />
          </div>
          <button className="btn btn-outline-secondary" type="submit">Search</button>
        </form>
      </div>

      <ErrorAlert error={error} onClose={() => setError(null)} />
      {!result ? <Spinner /> : result.content.length === 0 ? (
        <EmptyState icon={status === 'PENDING' ? 'bi-check2-all' : 'bi-inbox'}
          title={status === 'PENDING' ? 'No submissions waiting' : 'No resources here'}
          message={status === 'PENDING' ? 'New user submissions will appear here for review.' : 'Nothing matches this view yet.'} />
      ) : (
        <div className="surface table-card">
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr><th>Resource</th><th>Category</th><th>Uploaded by</th><th>Date</th><th>Status</th><th className="text-end">Actions</th></tr>
              </thead>
              <tbody>
                {result.content.map((r) => (
                  <tr key={r.id}>
                    <td style={{ minWidth: 220 }}>
                      <Link to={`/resources/${r.id}`} className="fw-semibold">{r.title}</Link>
                      <div className="small text-secondary">{[r.author, r.subject].filter(Boolean).join(' · ') || '—'}</div>
                    </td>
                    <td><TypeBadge type={r.type} /></td>
                    <td className="small">{r.uploadedByName || '—'}</td>
                    <td className="small text-secondary text-nowrap">{formatDate(r.createdAt)}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td className="text-end">
                      <div className="action-group">
                        {r.status !== 'APPROVED' && (
                          <button type="button" className="btn btn-sm btn-success" title="Approve"
                            onClick={() => changeStatus(r, 'APPROVED')}>
                            <i className="bi bi-check-lg" aria-hidden="true" />Approve
                          </button>
                        )}
                        {r.status !== 'REJECTED' && (
                          <button type="button" className="btn btn-sm btn-outline-secondary btn-icon" title="Reject"
                            aria-label={`Reject ${r.title}`} onClick={() => changeStatus(r, 'REJECTED')}>
                            <i className="bi bi-slash-circle" aria-hidden="true" />
                          </button>
                        )}
                        <button type="button" className="btn btn-sm btn-outline-secondary btn-icon" title="Edit"
                          aria-label={`Edit ${r.title}`} onClick={() => setEditing(r)}>
                          <i className="bi bi-pencil" aria-hidden="true" />
                        </button>
                        <button type="button" className="btn btn-sm btn-outline-danger btn-icon" title="Delete"
                          aria-label={`Delete ${r.title}`} onClick={() => remove(r)}>
                          <i className="bi bi-trash" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editing && (
        <EditModal
          resource={editing}
          onClose={closeEdit}
          onSaved={(updated) => {
            replace(updated);
            closeEdit();
          }}
        />
      )}
    </>
  );
}
