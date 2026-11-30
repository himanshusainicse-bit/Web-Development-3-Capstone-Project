import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { getDonationApi } from '../../api/donations';
import { createRequestApi } from '../../api/requests';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';
import {
  MapPin, Clock, Package, User, Phone, Calendar,
  Leaf, ArrowLeft, CheckCircle, AlertCircle,
} from 'lucide-react';
import { formatDateTime, timeLeft, statusColor, formatLabel } from '../../utils/helpers';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

export default function DonationDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [donation,  setDonation]  = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [requesting, setRequesting] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestData, setRequestData] = useState({ message: '', deliveryAddress: { street:'', city:'', state:'', pincode:'' } });

  useEffect(() => {
    getDonationApi(id)
      .then((res) => { setDonation(res.data.data); })
      .catch(() => toast.error('Donation not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleRequest = async () => {
    setRequesting(true);
    try {
      await createRequestApi({
        donationId: donation._id,
        requestedQuantity: { value: donation.quantity.value, unit: donation.quantity.unit },
        message: requestData.message,
        deliveryAddress: requestData.deliveryAddress,
      });
      toast.success('Request submitted successfully!');
      setShowRequestModal(false);
      navigate('/ngo/requests');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to submit request');
    } finally {
      setRequesting(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!donation) return <div className="p-8 text-center text-gray-500">Donation not found.</div>;

  const imgs = donation.images || [];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Images */}
        <div>
          <div className="rounded-2xl overflow-hidden h-80 bg-gray-100">
            {imgs.length > 0 ? (
              <img src={imgs[activeImg]?.url} alt={donation.foodName} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Leaf className="w-16 h-16 text-gray-300" />
              </div>
            )}
          </div>
          {imgs.length > 1 && (
            <div className="flex gap-2 mt-3">
              {imgs.map((img, i) => (
                <button key={i} onClick={() => setActiveImg(i)} className={`w-16 h-16 rounded-lg overflow-hidden border-2 ${i === activeImg ? 'border-primary-500' : 'border-transparent'}`}>
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <div className="flex items-start justify-between gap-4 mb-2">
            <h1 className="text-2xl font-bold text-gray-900">{donation.foodName}</h1>
            <span className={`badge flex-shrink-0 ${statusColor(donation.status)}`}>{formatLabel(donation.status)}</span>
          </div>
          <span className="badge bg-gray-100 text-gray-700 mb-4">{formatLabel(donation.category)}</span>

          {donation.description && (
            <p className="text-gray-600 text-sm leading-relaxed mb-5">{donation.description}</p>
          )}

          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3 text-gray-700">
              <Package className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <span>{donation.quantity?.value} {donation.quantity?.unit}</span>
              {donation.servings > 1 && <span className="text-gray-400">· ~{donation.servings} servings</span>}
            </div>

            <div className="flex items-center gap-3 text-gray-700">
              <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <span>Prepared: {formatDateTime(donation.preparationTime)}</span>
            </div>

            <div className="flex items-center gap-3">
              <Clock className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <span className="text-orange-600 font-medium">{timeLeft(donation.expiryTime)}</span>
              <span className="text-gray-400 text-xs">(expires {formatDateTime(donation.expiryTime)})</span>
            </div>

            <div className="flex items-start gap-3 text-gray-700">
              <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
              <span>
                {donation.pickupAddress?.street && `${donation.pickupAddress.street}, `}
                {donation.pickupAddress?.city}, {donation.pickupAddress?.state} – {donation.pickupAddress?.pincode}
              </span>
            </div>

            {/* Donor info */}
            <div className="border-t border-gray-100 pt-3 mt-3">
              <div className="flex items-center gap-3 text-gray-700">
                <User className="w-4 h-4 text-gray-400" />
                <span>{donation.donor?.businessName || donation.donor?.name}</span>
              </div>
              {donation.donor?.phone && (
                <div className="flex items-center gap-3 text-gray-700 mt-2">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <span>{donation.donor.phone}</span>
                </div>
              )}
            </div>

            {/* Dietary */}
            {donation.dietaryInfo && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {donation.dietaryInfo.isVegan      && <span className="badge bg-green-100 text-green-700">Vegan</span>}
                {donation.dietaryInfo.isVegetarian && !donation.dietaryInfo.isVegan && <span className="badge bg-lime-100 text-lime-700">Vegetarian</span>}
                {donation.dietaryInfo.isHalal      && <span className="badge bg-teal-100 text-teal-700">Halal</span>}
                {donation.dietaryInfo.containsNuts && <span className="badge bg-yellow-100 text-yellow-700">Contains Nuts</span>}
                {donation.dietaryInfo.containsDairy && <span className="badge bg-orange-100 text-orange-700">Contains Dairy</span>}
              </div>
            )}
          </div>

          {/* CTA */}
          {donation.status === 'available' && user?.role === 'ngo' && (
            <button
              onClick={() => setShowRequestModal(true)}
              className="btn-primary w-full mt-6 py-3"
            >
              Request This Donation
            </button>
          )}
          {!user && (
            <div className="mt-6 p-4 bg-primary-50 rounded-xl text-sm text-primary-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span><a href="/login" className="font-semibold underline">Log in</a> as an NGO to request this donation.</span>
            </div>
          )}
        </div>
      </div>

      {/* Request Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Request Donation</h2>
            <div className="space-y-4">
              <div>
                <label className="form-label">Message to Donor (optional)</label>
                <textarea
                  rows={3}
                  className="form-input"
                  placeholder="Tell the donor about your organisation and why you need this food…"
                  value={requestData.message}
                  onChange={(e) => setRequestData((d) => ({ ...d, message: e.target.value }))}
                />
              </div>
              <div>
                <label className="form-label">Delivery City *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="City"
                  value={requestData.deliveryAddress.city}
                  onChange={(e) => setRequestData((d) => ({ ...d, deliveryAddress: { ...d.deliveryAddress, city: e.target.value } }))}
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowRequestModal(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleRequest} disabled={requesting} className="btn-primary flex-1">
                {requesting ? 'Submitting…' : 'Submit Request'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
