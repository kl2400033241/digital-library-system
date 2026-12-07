import { Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar.jsx';
import { EmptyState, RequireAuth } from './components/common.jsx';
import { useAuth } from './auth/AuthContext.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import BrowsePage from './pages/BrowsePage.jsx';
import ResourceDetailPage from './pages/ResourceDetailPage.jsx';
import BookmarksPage from './pages/BookmarksPage.jsx';
import SubmitPage from './pages/SubmitPage.jsx';
import MySubmissionsPage from './pages/MySubmissionsPage.jsx';
import StatusPage from './pages/StatusPage.jsx';
import ManageResourcesPage from './pages/admin/ManageResourcesPage.jsx';
import UsersPage from './pages/admin/UsersPage.jsx';
import FeedbackModerationPage from './pages/admin/FeedbackModerationPage.jsx';

function Home() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return <Navigate to={user ? '/dashboard' : '/login'} replace />;
}

export default function App() {
  return (
    <>
      <NavBar />
      <main className="app-main container py-4 py-lg-5">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/status" element={<StatusPage />} />
          <Route path="/dashboard" element={<RequireAuth><DashboardPage /></RequireAuth>} />
          <Route path="/resources" element={<RequireAuth><BrowsePage /></RequireAuth>} />
          <Route path="/resources/:id" element={<RequireAuth><ResourceDetailPage /></RequireAuth>} />
          <Route path="/bookmarks" element={<RequireAuth><BookmarksPage /></RequireAuth>} />
          <Route path="/submit" element={<RequireAuth><SubmitPage /></RequireAuth>} />
          <Route path="/my-submissions" element={<RequireAuth><MySubmissionsPage /></RequireAuth>} />
          <Route path="/admin/resources" element={<RequireAuth admin><ManageResourcesPage /></RequireAuth>} />
          <Route path="/admin/users" element={<RequireAuth admin><UsersPage /></RequireAuth>} />
          <Route path="/admin/feedback" element={<RequireAuth admin><FeedbackModerationPage /></RequireAuth>} />
          <Route
            path="*"
            element={
              <EmptyState icon="bi-signpost-split" title="Page not found"
                message="The page you are looking for does not exist or has moved."
                actionLabel="Go to dashboard" actionTo="/" actionIcon="bi-house" />
            }
          />
        </Routes>
      </main>
      <footer className="app-footer py-3">
        <div className="container d-flex flex-wrap justify-content-between gap-2">
          <span>&copy; {new Date().getFullYear()} Digital Library</span>
          <span>Textbooks, research papers and study guides in one place.</span>
        </div>
      </footer>
    </>
  );
}
