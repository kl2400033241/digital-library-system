import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { ErrorAlert, RESOURCE_TYPES, TYPE_LABELS } from '../components/common.jsx';

const ACCEPT = '.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.md,.epub,.odt,.rtf';

export default function SubmitPage() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', author: '', subject: '', type: 'TEXTBOOK', description: '' });
  const [file, setFile] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return setError('Please choose a file to upload.');
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, value.trim ? value.trim() : value));
    data.append('file', file);
    setBusy(true);
    setError(null);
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
    <div className="mx-auto" style={{ maxWidth: 720 }}>
      <h1 className="h3 mb-1">{isAdmin ? 'Upload a resource' : 'Submit a resource'}</h1>
      <p className="text-secondary">
        {isAdmin ? 'Uploads by administrators are published immediately.' : 'Submissions are reviewed by an administrator before they appear in the library.'}
      </p>
      <form className="card border-0 shadow-sm" onSubmit={handleSubmit}>
        <div className="card-body p-4">
          <ErrorAlert error={error} onClose={() => setError(null)} />
          <div className="mb-3">
            <label htmlFor="title" className="form-label">Title *</label>
            <input id="title" className="form-control" maxLength={200} required value={form.title} onChange={update('title')} />
          </div>
          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label htmlFor="author" className="form-label">Author</label>
              <input id="author" className="form-control" maxLength={160} value={form.author} onChange={update('author')} />
            </div>
            <div className="col-md-6">
              <label htmlFor="subject" className="form-label">Subject</label>
              <input id="subject" className="form-control" maxLength={100} placeholder="e.g. Computer Science"
                value={form.subject} onChange={update('subject')} />
            </div>
          </div>
          <div className="mb-3">
            <label htmlFor="type" className="form-label">Category *</label>
            <select id="type" className="form-select" value={form.type} onChange={update('type')}>
              {RESOURCE_TYPES.map((t) => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
            </select>
          </div>
          <div className="mb-3">
            <label htmlFor="description" className="form-label">Description</label>
            <textarea id="description" className="form-control" rows={4} maxLength={2000}
              value={form.description} onChange={update('description')} />
          </div>
          <div className="mb-4">
            <label htmlFor="file" className="form-label">File *</label>
            <input id="file" type="file" className="form-control" accept={ACCEPT}
              onChange={(e) => setFile(e.target.files?.[0] || null)} />
            <div className="form-text">PDF, Word, PowerPoint, Excel, EPUB, text or Markdown. Max 20 MB.</div>
          </div>
          <button type="submit" className="btn btn-primary" disabled={busy || !form.title.trim()}>
            {busy ? 'Uploading...' : isAdmin ? 'Upload' : 'Submit for review'}
          </button>
        </div>
      </form>
    </div>
  );
}
