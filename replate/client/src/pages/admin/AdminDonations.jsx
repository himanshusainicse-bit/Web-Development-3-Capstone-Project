import { useState, useEffect } from 'react';
import { getAdminDonationsApi } from '../../api/admin';
import { toast } from 'sonner';
import { statusColor, formatLabel, formatDate, timeLeft } from '../../utils/helpers';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { Link } from 'react-router-dom';

export default function AdminDonations() {
  const [donations, setDonations] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [status,    setStatus]    = useState('');

  useEffect(() => {
    setLoading(true);
    const params = { limit: 100 };
    if (status) params.status = status;
    getAdminDonationsApi(params)
      .then((res) => setDonations(res.data.data))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, [status]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Donations Management</h1>

      <div className="mb-5 flex gap-2 flex-wrap">
        {['', 'available', 'requested', 'approved', 'picked_up', 'delivered', 'cancelled'].map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              status === s ? 'bg-primary-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {s ? formatLabel(s) : 'All'}
          </button>
        ))}
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  <th className="text-left px-4 py-3">Food</th>
                  <th className="text-left px-4 py-3">Donor</th>
                  <th className="text-left px-4 py-3">Category</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-left px-4 py-3">Expires</th>
                  <th className="text-left px-4 py-3">Posted</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {donations.map((d) => (
                  <tr key={d._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900 max-w-48 truncate">{d.foodName}</td>
                    <td className="px-4 py-3 text-gray-600 text-xs">
                      {d.donor?.businessName || d.donor?.name}<br />
                      <span className="text-gray-400">{d.donor?.email}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{formatLabel(d.category)}</td>
                    <td className="px-4 py-3">
                      <span className={`badge text-xs ${statusColor(d.status)}`}>{formatLabel(d.status)}</span>
                    </td>
                    <td className="px-4 py-3 text-orange-600 text-xs font-medium">{timeLeft(d.expiryTime)}</td>
                    <td className="px-4 py-3 text-gray-400 text-xs">{formatDate(d.createdAt)}</td>
                    <td className="px-4 py-3">
                      <Link to={`/browse/${d._id}`} className="text-xs text-primary-600 hover:underline">View</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {donations.length === 0 && <div className="text-center text-gray-400 text-sm py-10">No donations found</div>}
          </div>
        </div>
      )}
    </div>
  );
}
