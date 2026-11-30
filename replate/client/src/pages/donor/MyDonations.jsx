import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyDonationsApi, deleteDonationApi } from '../../api/donations';
import { toast } from 'sonner';
import { Plus, Trash2, Eye, Leaf } from 'lucide-react';
import { statusColor, formatLabel, formatDate, timeLeft } from '../../utils/helpers';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';

export default function MyDonations() {
  const [donations, setDonations] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [deleting,  setDeleting]  = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getMyDonationsApi({ limit: 50 });
      setDonations(res.data.data);
    } catch { toast.error('Failed to load donations'); }
    finally  { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Remove this donation?')) return;
    setDeleting(id);
    try {
      await deleteDonationApi(id);
      toast.success('Donation removed');
      setDonations((d) => d.filter((x) => x._id !== id));
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete');
    } finally {
      setDeleting(null);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Donations</h1>
        <Link to="/donor/donations/create" className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> New Donation
        </Link>
      </div>

      {donations.length === 0 ? (
        <EmptyState
          icon={Leaf}
          title="No donations yet"
          description="Post your first surplus food listing and start making an impact."
          action={<Link to="/donor/donations/create" className="btn-primary text-sm">Post Your First Donation</Link>}
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Food</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Category</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Quantity</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Expires</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Posted</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {donations.map((d) => (
                  <tr key={d._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900 max-w-48 truncate">{d.foodName}</td>
                    <td className="px-4 py-3 text-gray-600">{formatLabel(d.category)}</td>
                    <td className="px-4 py-3 text-gray-600">{d.quantity?.value} {d.quantity?.unit}</td>
                    <td className="px-4 py-3">
                      <span className={`badge text-xs ${statusColor(d.status)}`}>{formatLabel(d.status)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-orange-600 text-xs font-medium">{timeLeft(d.expiryTime)}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs">{formatDate(d.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link to={`/browse/${d._id}`} className="p-1.5 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                          <Eye className="w-4 h-4" />
                        </Link>
                        {d.status === 'available' && (
                          <button
                            onClick={() => handleDelete(d._id)}
                            disabled={deleting === d._id}
                            className="p-1.5 rounded-md hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
