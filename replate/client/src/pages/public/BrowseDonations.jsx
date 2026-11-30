import { useState, useEffect } from 'react';
import { getDonationsApi } from '../../api/donations';
import DonationCard from '../../components/ui/DonationCard';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import { Search, Filter, UtensilsCrossed } from 'lucide-react';
import { FOOD_CATEGORIES } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';
import { createRequestApi } from '../../api/requests';

export default function BrowseDonations() {
  const { user } = useAuth();
  const [donations,  setDonations]  = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [pagination, setPagination] = useState({});
  const [filters,    setFilters]    = useState({ city: '', category: '', page: 1 });
  const [requesting, setRequesting] = useState(null); // donationId being requested

  const fetchDonations = async () => {
    setLoading(true);
    try {
      const params = { status: 'available', limit: 12, ...filters };
      if (!params.city)     delete params.city;
      if (!params.category) delete params.category;
      const res = await getDonationsApi(params);
      setDonations(res.data.data);
      setPagination(res.data.pagination);
    } catch {
      toast.error('Failed to load donations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDonations(); }, [filters]);

  const handleRequest = async (donationId) => {
    if (!user) { toast.error('Please login to request food'); return; }
    if (user.role !== 'ngo') { toast.error('Only NGOs can request donations'); return; }
    if (!user.isVerified) { toast.error('Your account must be verified first'); return; }
    setRequesting(donationId);
    try {
      await createRequestApi({
        donationId,
        requestedQuantity: { value: 1, unit: 'portions' },
        message: 'Requesting this donation for our community.',
      });
      toast.success('Request submitted!');
      fetchDonations();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to submit request');
    } finally {
      setRequesting(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Available Donations</h1>
        <p className="text-gray-500 mt-1">Find surplus food near you and request it for your community</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-8 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-48">
          <label className="form-label text-xs">Search by City</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="e.g. Delhi"
              className="form-input pl-9"
              value={filters.city}
              onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value, page: 1 }))}
            />
          </div>
        </div>

        <div className="min-w-44">
          <label className="form-label text-xs">Category</label>
          <select
            className="form-input"
            value={filters.category}
            onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value, page: 1 }))}
          >
            <option value="">All Categories</option>
            {FOOD_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>

        <button
          onClick={() => setFilters({ city: '', category: '', page: 1 })}
          className="btn-secondary text-sm py-2"
        >
          Clear
        </button>
      </div>

      {/* Results */}
      {loading ? (
        <LoadingSpinner />
      ) : donations.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No donations available"
          description="Check back soon – new listings are added daily."
        />
      ) : (
        <>
          <p className="text-sm text-gray-500 mb-4">{pagination.total} donation(s) found</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {donations.map((d) => (
              <DonationCard
                key={d._id}
                donation={d}
                actions={
                  user?.role === 'ngo' && d.status === 'available' && (
                    <button
                      onClick={() => handleRequest(d._id)}
                      disabled={requesting === d._id}
                      className="btn-primary text-sm py-1.5 flex-1"
                    >
                      {requesting === d._id ? 'Requesting…' : 'Request'}
                    </button>
                  )
                }
              />
            ))}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex justify-center gap-2 mt-10">
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setFilters((f) => ({ ...f, page: p }))}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filters.page === p
                      ? 'bg-primary-600 text-white'
                      : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
