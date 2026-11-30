import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getMyDonationsApi } from '../../api/donations';
import { getRequestsApi } from '../../api/requests';
import StatCard from '../../components/ui/StatCard';
import {
  UtensilsCrossed, ClipboardList, CheckCircle, TrendingUp, Plus, ArrowRight,
} from 'lucide-react';
import { statusColor, formatLabel, formatDate } from '../../utils/helpers';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

export default function DonorDashboard() {
  const { user } = useAuth();
  const [stats,    setStats]    = useState(null);
  const [recent,   setRecent]   = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [dRes, rRes] = await Promise.all([
          getMyDonationsApi({ limit: 100 }),
          getRequestsApi({ limit: 5 }),
        ]);
        const all = dRes.data.data;
        setRecent(all.slice(0, 4));
        setRequests(rRes.data.data);
        setStats({
          total:     all.length,
          active:    all.filter((d) => d.status === 'available').length,
          delivered: all.filter((d) => d.status === 'delivered').length,
          pending:   rRes.data.data.filter((r) => r.status === 'pending').length,
        });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome, {user?.businessName || user?.name}! 👋
          </h1>
          <p className="text-gray-500 text-sm mt-1">Manage your food donations and requests</p>
        </div>
        <Link to="/donor/donations/create" className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> Post Donation
        </Link>
      </div>

      {/* Verification banner */}
      {!user?.isVerified && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3 mb-6 text-sm text-yellow-800 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-yellow-400 flex-shrink-0" />
          Your account is pending admin verification. Some features are restricted.
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={UtensilsCrossed}  label="Total Donations"    value={stats?.total}     color="primary" />
        <StatCard icon={TrendingUp}        label="Active Listings"    value={stats?.active}    color="blue" />
        <StatCard icon={CheckCircle}       label="Delivered"          value={stats?.delivered} color="orange" />
        <StatCard icon={ClipboardList}     label="Pending Requests"   value={stats?.pending}   color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent donations */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Recent Donations</h2>
            <Link to="/donor/donations" className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="text-sm text-gray-400 py-4 text-center">No donations yet.</p>
          ) : (
            <div className="space-y-3">
              {recent.map((d) => (
                <div key={d._id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                  <div>
                    <p className="text-sm font-medium text-gray-900 truncate max-w-48">{d.foodName}</p>
                    <p className="text-xs text-gray-400">{formatDate(d.createdAt)}</p>
                  </div>
                  <span className={`badge text-xs ${statusColor(d.status)}`}>{formatLabel(d.status)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending requests */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Incoming Requests</h2>
            <Link to="/donor/requests" className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {requests.length === 0 ? (
            <p className="text-sm text-gray-400 py-4 text-center">No requests yet.</p>
          ) : (
            <div className="space-y-3">
              {requests.map((r) => (
                <div key={r._id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                  <div>
                    <p className="text-sm font-medium text-gray-900 truncate max-w-48">
                      {r.ngo?.organizationName || r.ngo?.name}
                    </p>
                    <p className="text-xs text-gray-400">{r.donation?.foodName}</p>
                  </div>
                  <span className={`badge text-xs ${statusColor(r.status)}`}>{formatLabel(r.status)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
