import { useState, useEffect } from 'react';
import { getAdminUsersApi, verifyUserApi, toggleUserActiveApi } from '../../api/admin';
import { toast } from 'sonner';
import { Search, ShieldCheck, UserX, UserCheck, Users } from 'lucide-react';
import { formatDate } from '../../utils/helpers';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const roleBadge = {
  donor:     'bg-green-100 text-green-700',
  ngo:       'bg-blue-100 text-blue-700',
  volunteer: 'bg-orange-100 text-orange-700',
  admin:     'bg-purple-100 text-purple-700',
};

export default function AdminUsers() {
  const [users,    setUsers]    = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [verifiedFilter, setVerifiedFilter] = useState('');
  const [processing, setProcessing] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const params = { search, limit: 100 };
      if (roleFilter)    params.role       = roleFilter;
      if (verifiedFilter !== '') params.isVerified = verifiedFilter;
      const res = await getAdminUsersApi(params);
      setUsers(res.data.data);
    } catch { toast.error('Failed to load users'); }
    finally  { setLoading(false); }
  };

  useEffect(() => { load(); }, [search, roleFilter, verifiedFilter]);

  const handleVerify = async (id) => {
    setProcessing(id + '_verify');
    try {
      await verifyUserApi(id);
      toast.success('User verified');
      load();
    } catch (err) { toast.error(err?.response?.data?.message || 'Failed'); }
    finally { setProcessing(null); }
  };

  const handleToggle = async (id) => {
    setProcessing(id + '_toggle');
    try {
      await toggleUserActiveApi(id);
      toast.success('Status updated');
      load();
    } catch (err) { toast.error(err?.response?.data?.message || 'Failed'); }
    finally { setProcessing(null); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">User Management</h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6 bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex-1 min-w-48">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or email"
              className="form-input pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <select className="form-input max-w-40" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="">All Roles</option>
          <option value="donor">Donor</option>
          <option value="ngo">NGO</option>
          <option value="volunteer">Volunteer</option>
        </select>
        <select className="form-input max-w-44" value={verifiedFilter} onChange={(e) => setVerifiedFilter(e.target.value)}>
          <option value="">All Status</option>
          <option value="false">Pending Verification</option>
          <option value="true">Verified</option>
        </select>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">User</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Role</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Verified</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Active</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Joined</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-gray-900">{u.name}</p>
                        <p className="text-xs text-gray-400">{u.email}</p>
                        {u.businessName && <p className="text-xs text-gray-400">{u.businessName}</p>}
                        {u.organizationName && <p className="text-xs text-gray-400">{u.organizationName}</p>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge text-xs ${roleBadge[u.role] || ''}`}>{u.role}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge text-xs ${u.isVerified ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        {u.isVerified ? 'Verified' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge text-xs ${u.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {!u.isVerified && u.role !== 'admin' && (
                          <button
                            onClick={() => handleVerify(u._id)}
                            disabled={processing === u._id + '_verify'}
                            className="btn-primary text-xs py-1 px-2 flex items-center gap-1"
                            title="Verify user"
                          >
                            <ShieldCheck className="w-3 h-3" /> Verify
                          </button>
                        )}
                        {u.role !== 'admin' && (
                          <button
                            onClick={() => handleToggle(u._id)}
                            disabled={processing === u._id + '_toggle'}
                            className={`text-xs py-1 px-2 rounded-md border font-medium flex items-center gap-1 transition-colors ${
                              u.isActive
                                ? 'border-red-200 text-red-600 hover:bg-red-50'
                                : 'border-green-200 text-green-600 hover:bg-green-50'
                            }`}
                            title={u.isActive ? 'Deactivate' : 'Activate'}
                          >
                            {u.isActive ? <UserX className="w-3 h-3" /> : <UserCheck className="w-3 h-3" />}
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && (
              <div className="text-center text-gray-400 text-sm py-10">No users found</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
