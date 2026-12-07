import { Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar.jsx';
import { RequireAuth } from './components/common.jsx';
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
      <main className="container py-4">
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
              <div className="text-center py-5">
                <h1 className="display-6">Page not found</h1>
                <a href="/">Go home</a>
              </div>
            }
          />
        </Routes>
      </main>
    </>
  );
}
