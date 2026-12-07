import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { ErrorAlert, PageHeader, RESOURCE_TYPES, TYPE_LABELS, formatBytes } from '../components/common.jsx';

const EXTENSIONS = ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'txt', 'md', 'epub', 'odt', 'rtf'];
const ACCEPT = EXTENSIONS.map((e) => `.${e}`).join(',');
const MAX_BYTES = 20 * 1024 * 1024;

export default function SubmitPage() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const fileInput = useRef(null);
  const [form, setForm] = useState({ title: '', author: '', subject: '', type: 'TEXTBOOK', description: '' });
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const fileError = (candidate) => {
    if (!candidate) return 'Choose a file to upload.';
    const ext = candidate.name.split('.').pop().toLowerCase();
    if (!EXTENSIONS.includes(ext)) return 'This file type is not supported.';
    if (candidate.size > MAX_BYTES) return 'The file is larger than 20 MB.';
    return null;
  };

  const pickFile = (candidate) => {
    setFile(candidate || null);
    setErrors((prev) => ({ ...prev, file: candidate ? fileError(candidate) : undefined }));
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = 'Enter a title.';
    const fe = fileError(file);
    if (fe) next.file = fe;
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!validate()) return;
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, value.trim()));
    data.append('file', file);
    setBusy(true);
    try {
      const created = await api.createResource(data);
      navigate(isAdmin ? `/resources/${created.id}` : '/my-submissions');
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto" style={{ maxWidth: 760 }}>
      <PageHeader
        title={isAdmin ? 'Upload a resource' : 'Submit a resource'}
        subtitle={isAdmin ? 'Uploads by administrators are published immediately.'
          : 'Submissions are reviewed by an administrator before they appear in the library.'}
      />
      <form className="surface p-4 p-md-5" onSubmit={handleSubmit} noValidate>
        <ErrorAlert error={error} onClose={() => setError(null)} />

        <h2 className="h6 text-uppercase text-secondary mb-3" style={{ letterSpacing: '0.05em' }}>Details</h2>
        <div className="mb-3">
          <label htmlFor="title" className="form-label">Title <span className="text-danger">*</span></label>
          <input id="title" className={`form-control${errors.title ? ' is-invalid' : ''}`} maxLength={200}
            placeholder="e.g. Introduction to Data Structures" value={form.title} onChange={update('title')}
            aria-invalid={errors.title ? true : undefined} />
          {errors.title && <div className="invalid-feedback">{errors.title}</div>}
        </div>
        <div className="row g-3 mb-3">
          <div className="col-md-4">
            <label htmlFor="type" className="form-label">Category <span className="text-danger">*</span></label>
            <select id="type" className="form-select" value={form.type} onChange={update('type')}>
              {RESOURCE_TYPES.map((t) => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
            </select>
          </div>
          <div className="col-md-4">
            <label htmlFor="author" className="form-label">Author</label>
            <input id="author" className="form-control" maxLength={160} value={form.author} onChange={update('author')} />
          </div>
          <div className="col-md-4">
            <label htmlFor="subject" className="form-label">Subject</label>
            <input id="subject" className="form-control" maxLength={100} placeholder="e.g. Physics"
              value={form.subject} onChange={update('subject')} />
          </div>
        </div>
        <div className="mb-4">
          <label htmlFor="description" className="form-label">Description</label>
          <textarea id="description" className="form-control" rows={4} maxLength={2000}
            placeholder="What does this resource cover?" value={form.description} onChange={update('description')} />
          <div className="form-text text-end">{form.description.length} / 2000</div>
        </div>

        <h2 className="h6 text-uppercase text-secondary mb-3" style={{ letterSpacing: '0.05em' }}>File <span className="text-danger">*</span></h2>
        <input ref={fileInput} id="file" type="file" className="d-none" accept={ACCEPT}
          onChange={(e) => pickFile(e.target.files?.[0])} />
        {file ? (
          <div className={`file-pill${errors.file ? ' border-danger' : ''}`}>
            <span className="stat-icon tone-indigo" style={{ width: '2.5rem', height: '2.5rem' }}>
              <i className="bi bi-file-earmark-arrow-up" aria-hidden="true" />
            </span>
            <div className="flex-grow-1 text-truncate">
              <div className="fw-semibold text-truncate">{file.name}</div>
              <div className="small text-secondary">{formatBytes(file.size)}</div>
            </div>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => fileInput.current?.click()}>Change</button>
            <button type="button" className="btn btn-sm btn-outline-secondary btn-icon" aria-label="Remove file"
              onClick={() => { pickFile(null); if (fileInput.current) fileInput.current.value = ''; }}>
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <label htmlFor="file" className={`drop-zone${dragging ? ' dragging' : ''}${errors.file ? ' is-invalid' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); pickFile(e.dataTransfer.files?.[0]); }}>
            <i className="bi bi-cloud-arrow-up" aria-hidden="true" />
            <span className="fw-semibold">Drop a file here or <span className="text-primary">browse</span></span>
            <span className="small text-secondary">PDF, Word, PowerPoint, Excel, EPUB, text or Markdown, up to 20 MB</span>
          </label>
        )}
        {errors.file && <div className="invalid-feedback d-block">{errors.file}</div>}

        <div className="d-flex flex-wrap justify-content-end gap-2 mt-4 pt-3 border-top">
          <button type="button" className="btn btn-outline-secondary" onClick={() => navigate(-1)}>Cancel</button>
          <button type="submit" className="btn btn-primary px-4" disabled={busy}>
            {busy ? <span className="spinner-border spinner-border-sm" aria-hidden="true" /> : <i className="bi bi-cloud-arrow-up" aria-hidden="true" />}
            {busy ? 'Uploading...' : isAdmin ? 'Upload resource' : 'Submit for review'}
          </button>
        </div>
      </form>
    </div>
  );
}
