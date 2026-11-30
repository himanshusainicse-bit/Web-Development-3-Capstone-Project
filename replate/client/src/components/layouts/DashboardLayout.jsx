import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import {
  Leaf, LayoutDashboard, UtensilsCrossed, ClipboardList,
  Truck, Users, BarChart3, Bell, User, LogOut, Menu, X, ChevronRight,
} from 'lucide-react';
import { useState } from 'react';
import NotificationDropdown from '../ui/NotificationDropdown';

// Nav items per role
const navItems = {
  donor: [
    { to: '/donor',                   icon: LayoutDashboard,  label: 'Dashboard' },
    { to: '/donor/donations',          icon: UtensilsCrossed,  label: 'My Donations' },
    { to: '/donor/donations/create',   icon: ClipboardList,    label: 'Post Food' },
    { to: '/donor/requests',           icon: ClipboardList,    label: 'Requests' },
    { to: '/donor/profile',            icon: User,             label: 'Profile' },
  ],
  ngo: [
    { to: '/ngo',          icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/ngo/browse',   icon: UtensilsCrossed, label: 'Browse Food' },
    { to: '/ngo/requests', icon: ClipboardList,   label: 'My Requests' },
    { to: '/ngo/profile',  icon: User,            label: 'Profile' },
  ],
  volunteer: [
    { to: '/volunteer',                  icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/volunteer/pickups/available', icon: Truck,           label: 'Available Pickups' },
    { to: '/volunteer/pickups/mine',      icon: ClipboardList,   label: 'My Pickups' },
    { to: '/volunteer/profile',           icon: User,            label: 'Profile' },
  ],
  admin: [
    { to: '/admin',           icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/users',     icon: Users,           label: 'Users' },
    { to: '/admin/donations', icon: UtensilsCrossed, label: 'Donations' },
    { to: '/admin/profile',   icon: User,            label: 'Profile' },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const { unreadCount }  = useNotifications();
  const navigate = useNavigate();
  const [sidebarOpen,  setSidebarOpen]  = useState(false);
  const [notifOpen,    setNotifOpen]    = useState(false);

  const items = navItems[user?.role] || [];

  const roleBadgeColor = {
    donor:     'bg-green-100 text-green-700',
    ngo:       'bg-blue-100 text-blue-700',
    volunteer: 'bg-orange-100 text-orange-700',
    admin:     'bg-purple-100 text-purple-700',
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* ── Sidebar ── */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200
        transform transition-transform duration-200
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:relative lg:translate-x-0 lg:flex lg:flex-col
      `}>
        {/* Logo */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="bg-primary-600 text-white rounded-lg p-1.5">
              <Leaf className="w-4 h-4" />
            </div>
            <span className="font-bold text-gray-900 text-lg">
              Re<span className="text-primary-600">Plate</span>
            </span>
          </div>
          <button className="lg:hidden p-1" onClick={() => setSidebarOpen(false)}>
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* User info */}
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center overflow-hidden">
              {user?.avatar
                ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                : <span className="text-primary-700 font-semibold text-sm">{user?.name?.[0]?.toUpperCase()}</span>
              }
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{user?.name}</p>
              <span className={`badge text-xs ${roleBadgeColor[user?.role]}`}>
                {user?.role?.toUpperCase()}
              </span>
            </div>
          </div>
          {!user?.isVerified && user?.role !== 'admin' && (
            <div className="mt-2 text-xs bg-yellow-50 text-yellow-700 border border-yellow-200 rounded px-2 py-1">
              Pending verification
            </div>
          )}
        </div>

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === `/donor` || item.to === '/ngo' || item.to === '/volunteer' || item.to === '/admin'}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                ${isActive
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`
              }
            >
              <item.icon className="w-4 h-4 flex-shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Sidebar overlay (mobile) */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* ── Main content ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between flex-shrink-0">
          <button className="lg:hidden p-1.5 rounded-md hover:bg-gray-100" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-5 h-5 text-gray-600" />
          </button>

          <div className="flex-1 lg:flex-none" />

          {/* Right side: notifications + profile */}
          <div className="flex items-center gap-2">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Bell className="w-5 h-5 text-gray-600" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && <NotificationDropdown onClose={() => setNotifOpen(false)} />}
            </div>
          </div>
        </header>

        {/* Page */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
