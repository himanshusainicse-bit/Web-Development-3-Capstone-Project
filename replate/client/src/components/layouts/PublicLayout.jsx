import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Leaf, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function PublicLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const getDashPath = () => {
    const paths = { donor: '/donor', ngo: '/ngo', volunteer: '/volunteer', admin: '/admin' };
    return paths[user?.role] || '/dashboard';
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* ── Navbar ── */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <div className="bg-primary-600 text-white rounded-lg p-1.5">
                <Leaf className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-gray-900">
                Re<span className="text-primary-600">Plate</span>
              </span>
            </Link>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-6">
              <Link to="/browse" className="text-gray-600 hover:text-primary-600 font-medium text-sm transition-colors">
                Browse Donations
              </Link>
              {user ? (
                <>
                  <Link to={getDashPath()} className="text-gray-600 hover:text-primary-600 font-medium text-sm transition-colors">
                    Dashboard
                  </Link>
                  <button onClick={() => { logout(); navigate('/'); }} className="btn-secondary text-sm py-1.5 px-3">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login"    className="text-gray-600 hover:text-primary-600 font-medium text-sm">Login</Link>
                  <Link to="/register" className="btn-primary text-sm py-1.5 px-4">Get Started</Link>
                </>
              )}
            </div>

            {/* Mobile hamburger */}
            <button className="md:hidden p-2" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white px-4 pb-4 space-y-2">
            <Link to="/browse" onClick={() => setMenuOpen(false)} className="block py-2 text-gray-700 font-medium">Browse Donations</Link>
            {user ? (
              <>
                <Link to={getDashPath()} onClick={() => setMenuOpen(false)} className="block py-2 text-gray-700 font-medium">Dashboard</Link>
                <button onClick={() => { logout(); navigate('/'); setMenuOpen(false); }} className="block py-2 text-red-600 font-medium">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login"    onClick={() => setMenuOpen(false)} className="block py-2 text-gray-700 font-medium">Login</Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="block py-2 text-primary-600 font-semibold">Get Started</Link>
              </>
            )}
          </div>
        )}
      </nav>

      {/* ── Page content ── */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* ── Footer ── */}
      <footer className="bg-gray-900 text-gray-400 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="bg-primary-600 text-white rounded-lg p-1.5">
                <Leaf className="w-4 h-4" />
              </div>
              <span className="text-white font-bold">Re<span className="text-primary-400">Plate</span></span>
            </div>
            <p className="text-sm">Saving Food, Serving Lives · K.R. Mangalam University Capstone 2024</p>
            <div className="flex gap-4 text-sm">
              <Link to="/browse" className="hover:text-white transition-colors">Browse</Link>
              <Link to="/register" className="hover:text-white transition-colors">Join</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
