import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getPickupsApi } from '../../api/pickups';
import StatCard from '../../components/ui/StatCard';
import { Truck, CheckCircle, Clock, ArrowRight } from 'lucide-react';
import { statusColor, formatLabel, formatDate } from '../../utils/helpers';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

export default function VolunteerDashboard() {
  const { user } = useAuth();
  const [stats,   setStats]   = useState(null);
  const [recent,  setRecent]  = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPickupsApi({ limit: 50 })
      .then((res) => {
        const all = res.data.data;
        const mine = all.filter((p) => p.volunteer?._id === user?._id || p.volunteer === user?._id);
        setRecent(mine.slice(0, 5));
        setStats({
          available:  all.filter((p) => p.status === 'unassigned').length,
          inProgress: mine.filter((p) => p.status === 'in_progress').length,
          completed:  mine.filter((p) => p.status === 'completed').length,
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome, {user?.name}! 👋</h1>
          <p className="text-gray-500 text-sm mt-1">Help deliver food to those who need it</p>
        </div>
        <Link to="/volunteer/pickups/available" className="btn-primary flex items-center gap-2 text-sm">
          <Truck className="w-4 h-4" /> Find Pickups
        </Link>
      </div>

      {!user?.isVerified && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3 mb-6 text-sm text-yellow-800">
          Pending verification – you cannot accept pickups until an admin verifies your account.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard icon={Truck}       label="Available Pickups" value={stats?.available}  color="primary" />
        <StatCard icon={Clock}       label="In Progress"       value={stats?.inProgress} color="orange" />
        <StatCard icon={CheckCircle} label="Completed"         value={stats?.completed}  color="blue" />
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">My Recent Pickups</h2>
          <Link to="/volunteer/pickups/mine" className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">
            No pickups yet. <Link to="/volunteer/pickups/available" className="text-primary-600">Find one now</Link>
          </p>
        ) : (
          <div className="space-y-3">
            {recent.map((p) => (
              <div key={p._id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <div>
                  <p className="text-sm font-medium text-gray-900">{p.donation?.foodName}</p>
                  <p className="text-xs text-gray-400">{formatDate(p.createdAt)}</p>
                </div>
                <span className={`badge text-xs ${statusColor(p.status)}`}>{formatLabel(p.status)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
