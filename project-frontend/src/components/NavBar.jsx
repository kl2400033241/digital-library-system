import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { Avatar } from './common.jsx';

export default function NavBar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  // Collapse the mobile menu after navigating
  useEffect(() => setOpen(false), [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const linkClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;
  const item = (to, icon, label) => (
    <li className="nav-item">
      <NavLink className={linkClass} to={to}>
        <i className={`bi ${icon}`} aria-hidden="true" />
        {label}
      </NavLink>
    </li>
  );

  return (
    <nav className="navbar navbar-expand-xl navbar-dark app-navbar sticky-top" aria-label="Main navigation">
      <div className="container">
        <Link className="navbar-brand" to={user ? '/dashboard' : '/login'}>
          <span className="brand-mark"><i className="bi bi-journal-bookmark-fill" aria-hidden="true" /></span>
          Digital Library
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          aria-controls="mainNav"
          aria-expanded={open}
          aria-label="Toggle navigation"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className={`collapse navbar-collapse${open ? ' show' : ''}`} id="mainNav">
          {user && (
            <ul className="navbar-nav me-auto ms-xl-4 gap-xl-1">
              {item('/dashboard', 'bi-grid', 'Dashboard')}
              {item('/resources', 'bi-search', 'Browse')}
              {item('/bookmarks', 'bi-bookmark', 'Bookmarks')}
              {item('/submit', 'bi-cloud-arrow-up', isAdmin ? 'Upload' : 'Submit')}
              {!isAdmin && item('/my-submissions', 'bi-folder2-open', 'My Submissions')}
              {isAdmin && item('/admin/resources', 'bi-collection', 'Resources')}
              {isAdmin && item('/admin/users', 'bi-people', 'Users')}
              {isAdmin && item('/admin/feedback', 'bi-chat-square-text', 'Feedback')}
            </ul>
          )}

          <ul className="navbar-nav ms-auto align-items-xl-center gap-xl-2 nav-account">
            {item('/status', 'bi-activity', 'Status')}
            {user ? (
              <>
                <li className="nav-item d-none d-xl-block"><span className="nav-divider d-block" /></li>
                <li className="nav-item py-2 py-xl-0">
                  <span className="user-chip">
                    <Avatar name={user.fullName} size="sm" />
                    <span className="text-truncate" style={{ maxWidth: 160 }}>{user.fullName}</span>
                    <span className={`role-badge ${isAdmin ? 'admin' : 'user'}`}>{isAdmin ? 'Admin' : 'User'}</span>
                  </span>
                </li>
                <li className="nav-item">
                  <button type="button" className="btn btn-sm btn-outline-light" onClick={handleLogout}>
                    <i className="bi bi-box-arrow-right" aria-hidden="true" />
                    Log out
                  </button>
                </li>
              </>
            ) : (
              <>
                {item('/login', 'bi-box-arrow-in-right', 'Log in')}
                <li className="nav-item">
                  <Link to="/register" className="btn btn-sm btn-primary ms-xl-1">Create account</Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
