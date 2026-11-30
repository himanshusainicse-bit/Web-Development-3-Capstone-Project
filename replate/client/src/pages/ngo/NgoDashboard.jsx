import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getRequestsApi } from '../../api/requests';
import StatCard from '../../components/ui/StatCard';
import { ClipboardList, CheckCircle, XCircle, Search, ArrowRight } from 'lucide-react';
import { statusColor, formatLabel, formatDate } from '../../utils/helpers';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

export default function NgoDashboard() {
  const { user } = useAuth();
  const [stats,   setStats]   = useState(null);
  const [recent,  setRecent]  = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getRequestsApi({ limit: 50 })
      .then((res) => {
        const all = res.data.data;
        setRecent(all.slice(0, 5));
        setStats({
          total:    all.length,
          approved: all.filter((r) => r.status === 'approved').length,
          pending:  all.filter((r) => r.status === 'pending').length,
          rejected: all.filter((r) => r.status === 'rejected').length,
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome, {user?.organizationName || user?.name}! 👋
          </h1>
          <p className="text-gray-500 text-sm mt-1">Find and request surplus food for your community</p>
        </div>
        <Link to="/ngo/browse" className="btn-primary flex items-center gap-2 text-sm">
          <Search className="w-4 h-4" /> Browse Food
        </Link>
      </div>

      {!user?.isVerified && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3 mb-6 text-sm text-yellow-800">
          Your account is pending admin verification. You can browse but not request food until verified.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard icon={ClipboardList} label="Total Requests" value={stats?.total}    color="primary" />
        <StatCard icon={CheckCircle}   label="Approved"       value={stats?.approved} color="orange" />
        <StatCard icon={XCircle}       label="Pending"        value={stats?.pending}  color="blue" />
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">Recent Requests</h2>
          <Link to="/ngo/requests" className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">No requests yet. <Link to="/ngo/browse" className="text-primary-600">Browse available food</Link></p>
        ) : (
          <div className="space-y-3">
            {recent.map((r) => (
              <div key={r._id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <div>
                  <p className="text-sm font-medium text-gray-900">{r.donation?.foodName}</p>
                  <p className="text-xs text-gray-400">{formatDate(r.createdAt)}</p>
                </div>
                <span className={`badge text-xs ${statusColor(r.status)}`}>{formatLabel(r.status)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
