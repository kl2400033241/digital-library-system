import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import ResourceCard from '../components/ResourceCard.jsx';
import { EmptyState, ErrorAlert, PageHeader, RESOURCE_TYPES, Spinner, TYPE_LABELS } from '../components/common.jsx';

const SORT_LABELS = { newest: 'Newest', oldest: 'Oldest', title: 'Title A–Z', downloads: 'Most downloaded' };

export default function BrowsePage() {
  const [params, setParams] = useSearchParams();
  const [subjects, setSubjects] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const q = params.get('q') || '';
  const type = params.get('type') || '';
  const subject = params.get('subject') || '';
  const sort = params.get('sort') || 'newest';
  const page = Number(params.get('page') || 0);
  const [queryInput, setQueryInput] = useState(q);

  useEffect(() => setQueryInput(q), [q]);

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next);
  };

  const load = useCallback(() => {
    setResult(null);
    api.searchResources({ q, type, subject, sort, page, size: 12 }).then(setResult).catch(setError);
  }, [q, type, subject, sort, page]);

  useEffect(load, [load]);
  useEffect(() => {
    api.subjects().then(setSubjects).catch(() => {});
  }, []);

  const updateResource = (id, changes) =>
    setResult((prev) => ({ ...prev, content: prev.content.map((r) => (r.id === id ? { ...r, ...changes } : r)) }));

  const toggleBookmark = async (resource) => {
    try {
      if (resource.bookmarked) await api.removeBookmark(resource.id);
      else await api.addBookmark(resource.id);
      updateResource(resource.id, { bookmarked: !resource.bookmarked });
    } catch (err) {
      setError(err);
    }
  };

  const download = async (resource) => {
    try {
      await api.downloadResource(resource.id, resource.fileName);
      updateResource(resource.id, { downloadCount: resource.downloadCount + 1 });
    } catch (err) {
      setError(err);
    }
  };

  const hasFilters = Boolean(q || type || subject || sort !== 'newest');
  const chips = [
    q && { key: 'q', label: `“${q}”` },
    type && { key: 'type', label: TYPE_LABELS[type] || type },
    subject && { key: 'subject', label: subject },
    sort !== 'newest' && { key: 'sort', label: SORT_LABELS[sort] || sort },
  ].filter(Boolean);

  return (
    <>
      <PageHeader title="Browse resources" subtitle="Search the catalogue by keyword, category or subject." />

      <form className="surface filter-bar" role="search"
        onSubmit={(e) => { e.preventDefault(); setParam('q', queryInput.trim()); }}>
        <div className="row g-2 g-lg-3 align-items-end">
          <div className="col-12 col-lg-4">
            <label htmlFor="q" className="form-label">Search</label>
            <div className="search-input">
              <i className="bi bi-search" aria-hidden="true" />
              <input id="q" type="search" className="form-control" placeholder="Title, author, subject..."
                value={queryInput} onChange={(e) => setQueryInput(e.target.value)} />
            </div>
          </div>
          <div className="col-6 col-md-4 col-lg-2">
            <label htmlFor="type" className="form-label">Category</label>
            <select id="type" className="form-select" value={type} onChange={(e) => setParam('type', e.target.value)}>
              <option value="">All categories</option>
              {RESOURCE_TYPES.map((t) => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
            </select>
          </div>
          <div className="col-6 col-md-4 col-lg-2">
            <label htmlFor="subject" className="form-label">Subject</label>
            <select id="subject" className="form-select" value={subject} onChange={(e) => setParam('subject', e.target.value)}>
              <option value="">All subjects</option>
              {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="col-12 col-md-4 col-lg-2">
            <label htmlFor="sort" className="form-label">Sort by</label>
            <select id="sort" className="form-select" value={sort} onChange={(e) => setParam('sort', e.target.value)}>
              {Object.entries(SORT_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <div className="col-12 col-lg-2 d-flex gap-2">
            <button className="btn btn-primary flex-grow-1" type="submit">
              <i className="bi bi-search" aria-hidden="true" />Search
            </button>
            <button className="btn btn-outline-secondary btn-icon" style={{ width: 38, height: 38 }} type="button"
              title="Reset filters" aria-label="Reset filters" disabled={!hasFilters}
              onClick={() => { setQueryInput(''); setParams(new URLSearchParams()); }}>
              <i className="bi bi-arrow-counterclockwise" aria-hidden="true" />
            </button>
          </div>
        </div>
      </form>

      <ErrorAlert error={error} onClose={() => setError(null)} />

      {!result ? <Spinner /> : (
        <>
          <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
            <span className="text-secondary small me-1">
              <strong className="text-body">{result.totalElements}</strong> resource{result.totalElements === 1 ? '' : 's'} found
            </span>
            {chips.map((chip) => (
              <span className="filter-chip" key={chip.key}>
                {chip.label}
                <button type="button" aria-label={`Remove filter ${chip.label}`} onClick={() => setParam(chip.key, '')}>
                  <i className="bi bi-x" aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>

          {result.content.length === 0 ? (
            <EmptyState icon="bi-search" title="No matching resources"
              message="Try a different keyword or clear some filters to see more results." />
          ) : (
            <div className="row g-3 g-lg-4">
              {result.content.map((r) => (
                <div className="col-sm-6 col-lg-4" key={r.id}>
                  <ResourceCard resource={r} onToggleBookmark={toggleBookmark} onDownload={download} />
                </div>
              ))}
            </div>
          )}

          {result.totalPages > 1 && (
            <nav className="d-flex justify-content-center align-items-center gap-3 mt-4" aria-label="Pagination">
              <button type="button" className="btn btn-outline-secondary" disabled={page === 0}
                onClick={() => setParam('page', String(page - 1))}>
                <i className="bi bi-chevron-left" aria-hidden="true" />Previous
              </button>
              <span className="text-secondary small">Page {page + 1} of {result.totalPages}</span>
              <button type="button" className="btn btn-outline-secondary" disabled={page + 1 >= result.totalPages}
                onClick={() => setParam('page', String(page + 1))}>
                Next<i className="bi bi-chevron-right" aria-hidden="true" />
              </button>
            </nav>
          )}
        </>
      )}
    </>
  );
}
