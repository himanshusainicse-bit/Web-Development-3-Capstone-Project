import { useState, useEffect } from 'react';
import { getPickupsApi, startPickupApi, completePickupApi } from '../../api/pickups';
import { toast } from 'sonner';
import { Truck, Play, CheckCircle, MapPin, Package } from 'lucide-react';
import { statusColor, formatLabel, formatDate } from '../../utils/helpers';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';

export default function MyPickups() {
  const [pickups,    setPickups]    = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [processing, setProcessing] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getPickupsApi({ limit: 50 });
      // Filter to volunteer's own pickups (excluding unassigned)
      setPickups(res.data.data.filter((p) => p.status !== 'unassigned'));
    } catch { toast.error('Failed to load'); }
    finally  { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleStart = async (id) => {
    setProcessing(id);
    try {
      await startPickupApi(id, {});
      toast.success('Pickup started! Head to delivery location.');
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed');
    } finally { setProcessing(null); }
  };

  const handleComplete = async (id) => {
    setProcessing(id);
    try {
      const formData = new FormData();
      formData.append('notes', 'Delivered successfully');
      await completePickupApi(id, formData);
      toast.success('Delivery completed! Great job 🎉');
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed');
    } finally { setProcessing(null); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Pickups</h1>

      {pickups.length === 0 ? (
        <EmptyState
          icon={Truck}
          title="No pickups yet"
          description="Accept available pickups to see them here."
        />
      ) : (
        <div className="space-y-4">
          {pickups.map((p) => (
            <div key={p._id} className="card p-5 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-semibold text-gray-900">{p.donation?.foodName}</h3>
                  <span className={`badge text-xs ${statusColor(p.status)}`}>{formatLabel(p.status)}</span>
                </div>
                <div className="space-y-1 text-sm text-gray-600">
                  <p className="flex items-center gap-1.5"><Package className="w-3.5 h-3.5 text-gray-400" />{p.donation?.quantity?.value} {p.donation?.quantity?.unit}</p>
                  <p className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-gray-400" />Pickup: {p.pickupAddress?.city} → Delivery: {p.deliveryAddress?.city || '—'}</p>
                  <p className="text-xs text-gray-400">{formatDate(p.createdAt)}</p>
                </div>
              </div>

              <div className="flex gap-2 flex-shrink-0">
                {p.status === 'assigned' && (
                  <button
                    onClick={() => handleStart(p._id)}
                    disabled={processing === p._id}
                    className="btn-primary text-sm py-1.5 flex items-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5" /> Start
                  </button>
                )}
                {p.status === 'in_progress' && (
                  <button
                    onClick={() => handleComplete(p._id)}
                    disabled={processing === p._id}
                    className="btn-primary text-sm py-1.5 flex items-center gap-1.5"
                  >
                    <CheckCircle className="w-3.5 h-3.5" /> Complete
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
