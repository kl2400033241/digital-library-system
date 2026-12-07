import { useEffect, useMemo, useState } from 'react';
import { api } from '../../api.js';
import { useAuth } from '../../auth/AuthContext.jsx';
import { Avatar, ErrorAlert, PageHeader, Spinner, formatDate } from '../../components/common.jsx';

export default function UsersPage() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState(null);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    api.adminUsers().then(setUsers).catch(setError);
  }, []);

  const visible = useMemo(() => {
    if (!users) return null;
    const term = filter.trim().toLowerCase();
    return term ? users.filter((u) => `${u.fullName} ${u.email}`.toLowerCase().includes(term)) : users;
  }, [users, filter]);

  const update = async (user, changes) => {
    try {
      const updated = await api.adminUpdateUser(user.id, changes);
      setUsers((list) => list.map((u) => (u.id === updated.id ? updated : u)));
    } catch (err) {
      setError(err);
    }
  };

  const remove = async (user) => {
    if (!window.confirm(`Delete ${user.email}? Their bookmarks and feedback will also be removed.`)) return;
    try {
      await api.adminDeleteUser(user.id);
      setUsers((list) => list.filter((u) => u.id !== user.id));
    } catch (err) {
      setError(err);
    }
  };

  return (
    <>
      <PageHeader title="Users"
        subtitle={users ? `${users.length} registered account${users.length === 1 ? '' : 's'}` : 'Manage roles and account access.'}>
        <div className="search-input">
          <i className="bi bi-search" aria-hidden="true" />
          <input type="search" className="form-control" placeholder="Filter by name or email" value={filter}
            onChange={(e) => setFilter(e.target.value)} aria-label="Filter users" />
        </div>
      </PageHeader>
      <ErrorAlert error={error} onClose={() => setError(null)} />
      {!visible ? <Spinner /> : (
        <div className="surface table-card">
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr><th>User</th><th>Role</th><th>Status</th><th>Joined</th><th className="text-end">Actions</th></tr>
              </thead>
              <tbody>
                {visible.length === 0 && (
                  <tr><td colSpan={5} className="text-center text-secondary py-4">No users match “{filter}”.</td></tr>
                )}
                {visible.map((u) => {
                  const self = u.id === me.id;
                  return (
                    <tr key={u.id}>
                      <td>
                        <div className="d-flex align-items-center gap-3">
                          <Avatar name={u.fullName} />
                          <div>
                            <div className="fw-semibold">
                              {u.fullName}
                              {self && <span className="badge-soft cat-TEXTBOOK ms-2">You</span>}
                            </div>
                            <div className="small text-secondary">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <select className="form-select form-select-sm" style={{ width: 'auto' }} value={u.role} disabled={self}
                          aria-label={`Role for ${u.email}`} onChange={(e) => update(u, { role: e.target.value })}>
                          <option value="ROLE_USER">User</option>
                          <option value="ROLE_ADMIN">Admin</option>
                        </select>
                      </td>
                      <td>
                        <span className={`badge-soft ${u.enabled ? 'status-APPROVED' : 'cat-OTHER'}`}>
                          <i className={`bi ${u.enabled ? 'bi-check-circle' : 'bi-slash-circle'}`} aria-hidden="true" />
                          {u.enabled ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td className="small text-secondary text-nowrap">{formatDate(u.createdAt)}</td>
                      <td className="text-end">
                        <div className="action-group">
                          <button type="button" className="btn btn-sm btn-outline-secondary" disabled={self}
                            onClick={() => update(u, { enabled: !u.enabled })}>
                            <i className={`bi ${u.enabled ? 'bi-person-slash' : 'bi-person-check'}`} aria-hidden="true" />
                            {u.enabled ? 'Disable' : 'Enable'}
                          </button>
                          <button type="button" className="btn btn-sm btn-outline-danger btn-icon" disabled={self}
                            onClick={() => remove(u)} title="Delete user" aria-label={`Delete ${u.email}`}>
                            <i className="bi bi-trash" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
