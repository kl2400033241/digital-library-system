import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export default function NavBar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const link = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm">
      <div className="container">
        <Link className="navbar-brand fw-semibold" to={user ? '/dashboard' : '/login'}>
          <i className="bi bi-journal-bookmark-fill me-2" />
          Digital Library
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNav"
          aria-controls="mainNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
          onClick={() => document.getElementById('mainNav')?.classList.toggle('show')}
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="mainNav">
          {user && (
            <ul className="navbar-nav me-auto">
              <li className="nav-item"><NavLink className={link} to="/dashboard">Dashboard</NavLink></li>
              <li className="nav-item"><NavLink className={link} to="/resources">Browse</NavLink></li>
              <li className="nav-item"><NavLink className={link} to="/bookmarks">Bookmarks</NavLink></li>
              <li className="nav-item"><NavLink className={link} to="/submit">{isAdmin ? 'Upload' : 'Submit'}</NavLink></li>
              {!isAdmin && <li className="nav-item"><NavLink className={link} to="/my-submissions">My Submissions</NavLink></li>}
              {isAdmin && (
                <>
                  <li className="nav-item"><NavLink className={link} to="/admin/resources">Manage Resources</NavLink></li>
                  <li className="nav-item"><NavLink className={link} to="/admin/users">Users</NavLink></li>
                  <li className="nav-item"><NavLink className={link} to="/admin/feedback">Feedback</NavLink></li>
                </>
              )}
            </ul>
          )}
          <ul className="navbar-nav ms-auto align-items-lg-center">
            <li className="nav-item"><NavLink className={link} to="/status"><i className="bi bi-activity me-1" />Status</NavLink></li>
            {user ? (
              <>
                <li className="nav-item navbar-text text-white-50 mx-lg-2 small">
                  {user.fullName} <span className="badge bg-light text-primary ms-1">{isAdmin ? 'Admin' : 'User'}</span>
                </li>
                <li className="nav-item">
                  <button type="button" className="btn btn-outline-light btn-sm" onClick={handleLogout}>Log out</button>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item"><NavLink className={link} to="/login">Log in</NavLink></li>
                <li className="nav-item"><NavLink className={link} to="/register">Register</NavLink></li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
