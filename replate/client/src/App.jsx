import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Layouts
import PublicLayout   from './components/layouts/PublicLayout';
import DashboardLayout from './components/layouts/DashboardLayout';

// Public pages
import LandingPage    from './pages/public/LandingPage';
import LoginPage      from './pages/public/LoginPage';
import RegisterPage   from './pages/public/RegisterPage';
import BrowseDonations from './pages/public/BrowseDonations';
import DonationDetail from './pages/public/DonationDetail';

// Donor pages
import DonorDashboard  from './pages/donor/DonorDashboard';
import MyDonations     from './pages/donor/MyDonations';
import CreateDonation  from './pages/donor/CreateDonation';
import DonorRequests   from './pages/donor/DonorRequests';

// NGO pages
import NgoDashboard    from './pages/ngo/NgoDashboard';
import NgoRequests     from './pages/ngo/NgoRequests';

// Volunteer pages
import VolunteerDashboard from './pages/volunteer/VolunteerDashboard';
import AvailablePickups   from './pages/volunteer/AvailablePickups';
import MyPickups          from './pages/volunteer/MyPickups';

// Admin pages
import AdminDashboard  from './pages/admin/AdminDashboard';
import AdminUsers      from './pages/admin/AdminUsers';
import AdminDonations  from './pages/admin/AdminDonations';

// Shared
import ProfilePage     from './pages/shared/ProfilePage';
import NotFoundPage    from './pages/shared/NotFoundPage';

// ── Route guards ──────────────────────────────────────────────────────────────
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600" /></div>;
  return user ? children : <Navigate to="/login" replace />;
};

const RoleRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
};

// ── Dashboard redirect based on role ─────────────────────────────────────────
const DashboardRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  const paths = { donor: '/donor', ngo: '/ngo', volunteer: '/volunteer', admin: '/admin' };
  return <Navigate to={paths[user.role] || '/login'} replace />;
};

// ─────────────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <Routes>
      {/* ── Public routes (with top navbar) ── */}
      <Route element={<PublicLayout />}>
        <Route path="/"            element={<LandingPage />} />
        <Route path="/browse"      element={<BrowseDonations />} />
        <Route path="/browse/:id"  element={<DonationDetail />} />
      </Route>

      {/* ── Auth pages (no navbar) ── */}
      <Route path="/login"    element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* ── Dashboard redirect ── */}
      <Route path="/dashboard" element={<PrivateRoute><DashboardRedirect /></PrivateRoute>} />

      {/* ── Donor routes ── */}
      <Route path="/donor" element={<RoleRoute roles={['donor']}><DashboardLayout /></RoleRoute>}>
        <Route index         element={<DonorDashboard />} />
        <Route path="donations"        element={<MyDonations />} />
        <Route path="donations/create" element={<CreateDonation />} />
        <Route path="requests"         element={<DonorRequests />} />
        <Route path="profile"          element={<ProfilePage />} />
      </Route>

      {/* ── NGO routes ── */}
      <Route path="/ngo" element={<RoleRoute roles={['ngo']}><DashboardLayout /></RoleRoute>}>
        <Route index       element={<NgoDashboard />} />
        <Route path="browse"   element={<BrowseDonations />} />
        <Route path="requests" element={<NgoRequests />} />
        <Route path="profile"  element={<ProfilePage />} />
      </Route>

      {/* ── Volunteer routes ── */}
      <Route path="/volunteer" element={<RoleRoute roles={['volunteer']}><DashboardLayout /></RoleRoute>}>
        <Route index         element={<VolunteerDashboard />} />
        <Route path="pickups/available" element={<AvailablePickups />} />
        <Route path="pickups/mine"      element={<MyPickups />} />
        <Route path="profile"           element={<ProfilePage />} />
      </Route>

      {/* ── Admin routes ── */}
      <Route path="/admin" element={<RoleRoute roles={['admin']}><DashboardLayout /></RoleRoute>}>
        <Route index          element={<AdminDashboard />} />
        <Route path="users"   element={<AdminUsers />} />
        <Route path="donations" element={<AdminDonations />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>

      {/* ── 404 ── */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
