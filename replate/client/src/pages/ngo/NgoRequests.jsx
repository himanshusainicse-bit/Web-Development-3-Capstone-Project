import { useState, useEffect } from 'react';
import { getRequestsApi, cancelRequestApi } from '../../api/requests';
import { toast } from 'sonner';
import { ClipboardList, X } from 'lucide-react';
import { statusColor, formatLabel, formatDate } from '../../utils/helpers';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import { Link } from 'react-router-dom';

export default function NgoRequests() {
  const [requests,  setRequests]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [canceling, setCanceling] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getRequestsApi({ limit: 50 });
      setRequests(res.data.data);
    } catch { toast.error('Failed to load'); }
    finally  { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleCancel = async (id) => {
    if (!confirm('Cancel this request?')) return;
    setCanceling(id);
    try {
      await cancelRequestApi(id);
      toast.success('Request cancelled');
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed');
    } finally {
      setCanceling(null);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Requests</h1>

      {requests.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No requests yet"
          description="Browse available donations and request food for your community."
          action={<Link to="/ngo/browse" className="btn-primary text-sm">Browse Food</Link>}
        />
      ) : (
        <div className="space-y-4">
          {requests.map((r) => (
            <div key={r._id} className="card p-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-gray-900">{r.donation?.foodName}</h3>
                    <span className={`badge text-xs ${statusColor(r.status)}`}>{formatLabel(r.status)}</span>
                  </div>
                  <p className="text-sm text-gray-500">
                    From: <span className="font-medium text-gray-700">{r.donor?.businessName || r.donor?.name}</span>
                  </p>
                  <p className="text-sm text-gray-500">
                    Requested: {r.requestedQuantity?.value} {r.requestedQuantity?.unit}
                  </p>
                  {r.message && <p className="text-sm text-gray-600 italic mt-1">"{r.message}"</p>}
                  {r.donorNote && (
                    <p className="text-sm text-blue-700 bg-blue-50 rounded px-2 py-1 mt-2">
                      Donor note: {r.donorNote}
                    </p>
                  )}
                  <p className="text-xs text-gray-400 mt-2">{formatDate(r.createdAt)}</p>
                </div>

                {r.status === 'pending' && (
                  <button
                    onClick={() => handleCancel(r._id)}
                    disabled={canceling === r._id}
                    className="btn-secondary text-sm py-1.5 flex items-center gap-1.5 self-start"
                  >
                    <X className="w-3.5 h-3.5" /> Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
