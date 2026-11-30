import { useState, useEffect } from 'react';
import { getRequestsApi, approveRequestApi, rejectRequestApi } from '../../api/requests';
import { toast } from 'sonner';
import { Check, X, ClipboardList } from 'lucide-react';
import { statusColor, formatLabel, formatDate } from '../../utils/helpers';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';

export default function DonorRequests() {
  const [requests,   setRequests]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [processing, setProcessing] = useState(null);
  const [noteModal,  setNoteModal]  = useState(null); // { id, action }
  const [note,       setNote]       = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await getRequestsApi({ limit: 50 });
      setRequests(res.data.data);
    } catch { toast.error('Failed to load requests'); }
    finally  { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleAction = async () => {
    if (!noteModal) return;
    setProcessing(noteModal.id);
    try {
      if (noteModal.action === 'approve') {
        await approveRequestApi(noteModal.id, { donorNote: note });
        toast.success('Request approved! Pickup task created.');
      } else {
        await rejectRequestApi(noteModal.id, { donorNote: note });
        toast.success('Request rejected.');
      }
      setNoteModal(null);
      setNote('');
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Action failed');
    } finally {
      setProcessing(null);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Incoming Requests</h1>

      {requests.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No requests yet" description="NGOs will appear here when they request your donations." />
      ) : (
        <div className="space-y-4">
          {requests.map((r) => (
            <div key={r._id} className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-blue-700 font-semibold text-sm">{r.ngo?.organizationName?.[0] || r.ngo?.name?.[0]}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{r.ngo?.organizationName || r.ngo?.name}</p>
                    <p className="text-sm text-gray-500">Requested: <span className="font-medium text-gray-700">{r.donation?.foodName}</span></p>
                    <p className="text-sm text-gray-500">
                      Qty: {r.requestedQuantity?.value} {r.requestedQuantity?.unit} · {formatDate(r.createdAt)}
                    </p>
                    {r.message && <p className="text-sm text-gray-600 mt-1 italic">"{r.message}"</p>}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className={`badge text-xs ${statusColor(r.status)}`}>{formatLabel(r.status)}</span>

                {r.status === 'pending' && (
                  <>
                    <button
                      onClick={() => { setNoteModal({ id: r._id, action: 'approve' }); setNote(''); }}
                      className="btn-primary text-sm py-1.5 flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      onClick={() => { setNoteModal({ id: r._id, action: 'reject' }); setNote(''); }}
                      className="btn-danger text-sm py-1.5 flex items-center gap-1.5"
                    >
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Note modal */}
      {noteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <h2 className="text-lg font-bold text-gray-900 mb-1 capitalize">
              {noteModal.action} Request
            </h2>
            <p className="text-sm text-gray-500 mb-4">Add an optional note to send to the NGO.</p>
            <textarea
              rows={3}
              className="form-input"
              placeholder="Note (optional)…"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <div className="flex gap-3 mt-4">
              <button onClick={() => setNoteModal(null)} className="btn-secondary flex-1">Cancel</button>
              <button
                onClick={handleAction}
                disabled={!!processing}
                className={noteModal.action === 'approve' ? 'btn-primary flex-1' : 'btn-danger flex-1'}
              >
                {processing ? 'Processing…' : `Confirm ${noteModal.action}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
