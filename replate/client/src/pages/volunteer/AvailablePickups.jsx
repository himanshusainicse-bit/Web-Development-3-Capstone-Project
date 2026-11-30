import { useState, useEffect } from 'react';
import { getPickupsApi, acceptPickupApi } from '../../api/pickups';
import { toast } from 'sonner';
import { Truck, MapPin, Clock, Package } from 'lucide-react';
import { formatDateTime, timeLeft } from '../../utils/helpers';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';

export default function AvailablePickups() {
  const [pickups,   setPickups]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [accepting, setAccepting] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getPickupsApi({ status: 'unassigned', limit: 20 });
      setPickups(res.data.data);
    } catch { toast.error('Failed to load pickups'); }
    finally  { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleAccept = async (id) => {
    setAccepting(id);
    try {
      await acceptPickupApi(id);
      toast.success('Pickup accepted! Head to the donor location.');
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to accept pickup');
    } finally {
      setAccepting(null);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Available Pickups</h1>
      <p className="text-gray-500 text-sm mb-6">Accept a pickup and deliver food to an NGO</p>

      {pickups.length === 0 ? (
        <EmptyState icon={Truck} title="No pickups available" description="Check back soon – new tasks appear when donors approve requests." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {pickups.map((p) => (
            <div key={p._id} className="card p-5">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-gray-900">{p.donation?.foodName}</h3>
                <span className="badge bg-orange-100 text-orange-700 text-xs">Unassigned</span>
              </div>

              <div className="space-y-2 text-sm mb-4">
                <div className="flex items-center gap-2 text-gray-600">
                  <Package className="w-3.5 h-3.5 text-gray-400" />
                  {p.donation?.quantity?.value} {p.donation?.quantity?.unit}
                </div>
                <div className="flex items-start gap-2 text-gray-600">
                  <MapPin className="w-3.5 h-3.5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-700">Pickup: {p.pickupAddress?.city}</p>
                    {p.deliveryAddress?.city && <p className="text-gray-500">Delivery: {p.deliveryAddress.city}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock className="w-3.5 h-3.5 text-gray-400" />
                  <span className="text-orange-600 font-medium">{timeLeft(p.donation?.expiryTime)}</span>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-3 mb-3 text-xs text-gray-500 space-y-1">
                <p>Donor: {p.donor?.businessName || p.donor?.name} · {p.donor?.phone}</p>
                <p>NGO: {p.ngo?.organizationName || p.ngo?.name}</p>
              </div>

              <button
                onClick={() => handleAccept(p._id)}
                disabled={accepting === p._id}
                className="btn-primary w-full text-sm py-2"
              >
                {accepting === p._id ? 'Accepting…' : 'Accept Pickup'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
