import { useEffect, useState } from 'react';
import { getAdminAnalyticsApi } from '../../api/admin';
import StatCard from '../../components/ui/StatCard';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import {
  Users, UtensilsCrossed, Truck, Heart,
  TrendingUp, AlertCircle, CheckCircle, Package,
} from 'lucide-react';
import { formatLabel } from '../../utils/helpers';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';

const PIE_COLORS = ['#16a34a', '#3b82f6', '#f97316', '#8b5cf6', '#06b6d4', '#f43f5e', '#a3e635'];

const MONTH_NAMES = ['', 'Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function AdminDashboard() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminAnalyticsApi()
      .then((res) => setData(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!data) return <div className="text-center text-gray-500 py-10">Failed to load analytics</div>;

  const monthlyChartData = data.charts.monthlyDonations.map((m) => ({
    name: `${MONTH_NAMES[m._id.month]} ${m._id.year}`,
    donations: m.count,
  }));

  const categoryChartData = data.charts.byCategory.map((c) => ({
    name: formatLabel(c._id),
    value: c.count,
  }));

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Platform overview and analytics</p>
      </div>

      {/* Verification alerts */}
      {data.users.pendingVerification > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl px-4 py-3 mb-6 flex items-center gap-3 text-orange-800">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm">
            <strong>{data.users.pendingVerification}</strong> user(s) pending verification.
            <a href="/admin/users" className="ml-1 underline font-medium">Review now</a>
          </span>
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Users}         label="Total Users"      value={data.users.total}             color="primary" />
        <StatCard icon={UtensilsCrossed} label="Total Donations" value={data.donations.total}        color="orange" />
        <StatCard icon={CheckCircle}   label="Meals Served"     value={data.impact.mealsServed}      color="blue" />
        <StatCard icon={Truck}         label="Deliveries Done"  value={data.pickups.completed}       color="purple" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Users}   label="Donors"     value={data.users.donors}     color="primary" />
        <StatCard icon={Heart}   label="NGOs"       value={data.users.ngos}       color="orange" />
        <StatCard icon={Truck}   label="Volunteers" value={data.users.volunteers} color="blue" />
        <StatCard icon={Package} label="Active Listings" value={data.donations.active} color="purple" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly bar chart */}
        <div className="card p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Monthly Donations (Last 6 Months)</h2>
          {monthlyChartData.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">No data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyChartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="donations" fill="#16a34a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Category pie chart */}
        <div className="card p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Donations by Category</h2>
          {categoryChartData.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">No data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={categoryChartData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value">
                  {categoryChartData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recent registrations */}
      <div className="card p-5 mt-6">
        <h2 className="font-semibold text-gray-900 mb-4">Recent Registrations</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                <th className="text-left px-3 py-2">Name</th>
                <th className="text-left px-3 py-2">Email</th>
                <th className="text-left px-3 py-2">Role</th>
                <th className="text-left px-3 py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.recentUsers.map((u) => (
                <tr key={u._id} className="hover:bg-gray-50">
                  <td className="px-3 py-2 font-medium text-gray-900">{u.name}</td>
                  <td className="px-3 py-2 text-gray-500">{u.email}</td>
                  <td className="px-3 py-2 capitalize text-gray-600">{u.role}</td>
                  <td className="px-3 py-2">
                    <span className={`badge text-xs ${u.isVerified ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {u.isVerified ? 'Verified' : 'Pending'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
