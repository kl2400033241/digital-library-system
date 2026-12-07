import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import ResourceCard from '../components/ResourceCard.jsx';
import { ErrorAlert, RESOURCE_TYPES, Spinner, TYPE_LABELS } from '../components/common.jsx';

export default function BrowsePage() {
  const [params, setParams] = useSearchParams();
  const [subjects, setSubjects] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [queryInput, setQueryInput] = useState(params.get('q') || '');

  const q = params.get('q') || '';
  const type = params.get('type') || '';
  const subject = params.get('subject') || '';
  const sort = params.get('sort') || 'newest';
  const page = Number(params.get('page') || 0);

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

  const toggleBookmark = async (resource) => {
    try {
      if (resource.bookmarked) await api.removeBookmark(resource.id);
      else await api.addBookmark(resource.id);
      setResult((prev) => ({
        ...prev,
        content: prev.content.map((r) => (r.id === resource.id ? { ...r, bookmarked: !r.bookmarked } : r)),
      }));
    } catch (err) {
      setError(err);
    }
  };

  return (
    <>
      <h1 className="h3 mb-3">Browse resources</h1>
      <form
        className="card border-0 shadow-sm mb-4"
        onSubmit={(e) => {
          e.preventDefault();
          setParam('q', queryInput.trim());
        }}
      >
        <div className="card-body row g-2 align-items-end">
          <div className="col-12 col-lg-5">
            <label htmlFor="q" className="form-label small text-secondary">Search</label>
            <div className="input-group">
              <span className="input-group-text"><i className="bi bi-search" /></span>
              <input id="q" className="form-control" placeholder="Title, author, subject..."
                value={queryInput} onChange={(e) => setQueryInput(e.target.value)} />
              <button className="btn btn-primary" type="submit">Search</button>
            </div>
          </div>
          <div className="col-6 col-lg-2">
            <label htmlFor="type" className="form-label small text-secondary">Category</label>
            <select id="type" className="form-select" value={type} onChange={(e) => setParam('type', e.target.value)}>
              <option value="">All categories</option>
              {RESOURCE_TYPES.map((t) => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
            </select>
          </div>
          <div className="col-6 col-lg-3">
            <label htmlFor="subject" className="form-label small text-secondary">Subject</label>
            <select id="subject" className="form-select" value={subject} onChange={(e) => setParam('subject', e.target.value)}>
              <option value="">All subjects</option>
              {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="col-12 col-lg-2">
            <label htmlFor="sort" className="form-label small text-secondary">Sort by</label>
            <select id="sort" className="form-select" value={sort} onChange={(e) => setParam('sort', e.target.value)}>
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="title">Title</option>
              <option value="downloads">Most downloaded</option>
            </select>
          </div>
        </div>
      </form>

      <ErrorAlert error={error} onClose={() => setError(null)} />
      {!result ? <Spinner /> : result.content.length === 0 ? (
        <p className="text-secondary text-center py-5">No resources match your filters.</p>
      ) : (
        <>
          <p className="text-secondary small">{result.totalElements} resource(s) found</p>
          <div className="row g-3">
            {result.content.map((r) => (
              <div className="col-sm-6 col-lg-4" key={r.id}>
                <ResourceCard resource={r} onToggleBookmark={toggleBookmark} />
              </div>
            ))}
          </div>
          {result.totalPages > 1 && (
            <nav className="d-flex justify-content-center mt-4" aria-label="Pagination">
              <div className="btn-group">
                <button type="button" className="btn btn-outline-primary" disabled={page === 0}
                  onClick={() => setParam('page', String(page - 1))}>Previous</button>
                <span className="btn btn-outline-secondary disabled">Page {page + 1} of {result.totalPages}</span>
                <button type="button" className="btn btn-outline-primary" disabled={page + 1 >= result.totalPages}
                  onClick={() => setParam('page', String(page + 1))}>Next</button>
              </div>
            </nav>
          )}
        </>
      )}
    </>
  );
}
