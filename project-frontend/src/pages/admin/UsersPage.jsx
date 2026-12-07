import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { useAuth } from '../../auth/AuthContext.jsx';
import { ErrorAlert, Spinner, formatDate } from '../../components/common.jsx';

export default function UsersPage() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.adminUsers().then(setUsers).catch(setError);
  }, []);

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
      <h1 className="h3 mb-3">Users</h1>
      <ErrorAlert error={error} onClose={() => setError(null)} />
      {!users ? <Spinner /> : (
        <div className="table-responsive card border-0 shadow-sm">
          <table className="table align-middle mb-0">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th className="text-end">Actions</th></tr></thead>
            <tbody>
              {users.map((u) => {
                const self = u.id === me.id;
                return (
                  <tr key={u.id}>
                    <td>{u.fullName}{self && <span className="badge bg-info text-dark ms-2">You</span>}</td>
                    <td className="small">{u.email}</td>
                    <td>
                      <select className="form-select form-select-sm" style={{ width: 'auto' }} value={u.role} disabled={self}
                        aria-label={`Role for ${u.email}`} onChange={(e) => update(u, { role: e.target.value })}>
                        <option value="ROLE_USER">User</option>
                        <option value="ROLE_ADMIN">Admin</option>
                      </select>
                    </td>
                    <td>
                      <span className={`badge bg-${u.enabled ? 'success' : 'secondary'}`}>{u.enabled ? 'Active' : 'Disabled'}</span>
                    </td>
                    <td className="small text-secondary">{formatDate(u.createdAt)}</td>
                    <td className="text-end text-nowrap">
                      <button type="button" className="btn btn-sm btn-outline-secondary me-1" disabled={self}
                        onClick={() => update(u, { enabled: !u.enabled })}>
                        {u.enabled ? 'Disable' : 'Enable'}
                      </button>
                      <button type="button" className="btn btn-sm btn-outline-danger" disabled={self} onClick={() => remove(u)}
                        title="Delete user" aria-label={`Delete ${u.email}`}>
                        <i className="bi bi-trash" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
