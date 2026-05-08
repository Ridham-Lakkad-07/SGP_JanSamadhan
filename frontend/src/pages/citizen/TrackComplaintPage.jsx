import { useState } from 'react';
import { PageContainer } from '../../components/common/PageContainer';
import { StatusTimeline } from '../../components/common/StatusTimeline';
import { ImagePreviewModal } from '../../components/common/ImagePreviewModal';
import { complaintApi } from '../../services/api/complaintApi';
import { resolveAssetUrl } from '../../utils/assetUrl';

const WORKFLOW_ORDER = ['pending', 'accepted', 'assigned', 'in-progress', 'resolved'];

const workflowLabels = {
  pending: 'Complaint Submitted',
  accepted: 'Reviewed by Administration',
  assigned: 'Assigned to Department Officer',
  'in-progress': 'Action in Progress',
  resolved: 'Resolved',
};

const formatDate = (value) => {
  if (!value) return '';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleString();
};

const buildTimelineSteps = (status, createdAt, updatedAt) => {
  if (status === 'rejected') {
    return [
      { label: workflowLabels.pending, date: formatDate(createdAt), state: 'completed' },
      { label: 'Rejected with Reason', date: formatDate(updatedAt), state: 'current' },
    ];
  }

  const normalizedStatus = WORKFLOW_ORDER.includes(status) ? status : 'pending';
  const currentIndex = WORKFLOW_ORDER.indexOf(normalizedStatus);

  return WORKFLOW_ORDER.map((stepKey, index) => ({
    label: workflowLabels[stepKey],
    date: index <= currentIndex ? (index === 0 ? formatDate(createdAt) : formatDate(updatedAt)) : '',
    state: index < currentIndex ? 'completed' : index === currentIndex ? 'current' : 'upcoming',
  }));
};

const normalizeComplaintIdentifier = (value) => String(value || '').trim().toUpperCase();

const matchesComplaintIdentifier = (complaint, identifier) => {
  const normalizedIdentifier = normalizeComplaintIdentifier(identifier);
  if (!normalizedIdentifier) return false;

  return [
    complaint?.id,
    complaint?.referenceId,
  ].some((value) => normalizeComplaintIdentifier(value) === normalizedIdentifier);
};

const getDisplayStatus = (complaint) => {
  if (complaint?.resolutionNote || complaint?.resolutionImageUrl) {
    return 'resolved';
  }

  return complaint?.status || 'pending';
};

export function TrackComplaintPage() {
  const [complaintId, setComplaintId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [complaint, setComplaint] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);

  const handleTrack = async (e) => {
    e.preventDefault();
    const trimmedComplaintId = complaintId.trim();

    if (!trimmedComplaintId) {
      setError('Complaint ID or reference is required.');
      return;
    }

    setError('');
    setComplaint(null);
    setIsSubmitting(true);

    try {
      const response = await complaintApi.getMyComplaints();
      const complaintItems = response?.items ?? [];
      const matchedComplaint = complaintItems.find((item) => matchesComplaintIdentifier(item, trimmedComplaintId));

      if (!matchedComplaint) {
        setError('No complaint found in your account for this ID or reference number.');
        return;
      }

      setComplaint(matchedComplaint);
    } catch (err) {
      setError(err?.message || 'Unable to track complaint right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const steps = complaint
    ? buildTimelineSteps(getDisplayStatus(complaint), complaint.createdAt, complaint.updatedAt)
    : [];

  return (
    <PageContainer
      title="Track My Complaint"
      description="Track your complaint status using complaint ID or reference number."
    >
      <div className="mx-auto mt-6 max-w-3xl space-y-6">
        <form onSubmit={handleTrack} className="gov-surface-card flex flex-col gap-4 p-6">
          <input
            type="text"
            className="rounded-lg border border-sky-300 px-4 py-2.5 text-base"
            placeholder="Enter complaint reference or numeric ID (e.g., SGP-2026-000001 or 1)"
            value={complaintId}
            onChange={(e) => setComplaintId(e.target.value)}
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-amber-400 px-6 py-2.5 font-semibold text-slate-900 transition hover:bg-amber-500 disabled:opacity-50"
          >
            {isSubmitting ? 'Tracking...' : 'Track Complaint'}
          </button>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </form>

        {complaint && (
          <div className="gov-surface-card space-y-4 p-6">
            <div className="grid gap-3 text-sm">
              <p>
                <span className="font-semibold text-slate-800">Reference ID:</span>{' '}
                <span className="text-slate-600">{complaint.referenceId || complaint.id}</span>
              </p>
              <p>
                <span className="font-semibold text-slate-800">Current Status:</span>{' '}
                <span className="capitalize text-slate-600">{String(getDisplayStatus(complaint)).replace('-', ' ')}</span>
              </p>
              <p>
                <span className="font-semibold text-slate-800">Progress:</span>{' '}
                <span className="text-slate-600">{getDisplayStatus(complaint) === 'resolved' ? 100 : complaint.progress?.percent ?? 0}%</span>
              </p>
              <p>
                <span className="font-semibold text-slate-800">Assigned Officer:</span>{' '}
                <span className="text-slate-600">
                  {complaint.assignedOfficer?.name || 'Not assigned yet'}
                </span>
              </p>
              {complaint.rejectionReason && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  <span className="font-semibold">Rejection Reason:</span> {complaint.rejectionReason}
                </p>
              )}
            </div>
            {(complaint.resolutionNote || complaint.resolutionImageUrl) && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                <p className="text-sm font-semibold text-emerald-900">Resolution Details</p>
                {complaint.resolutionNote ? (
                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-emerald-900">{complaint.resolutionNote}</p>
                ) : null}
                {complaint.resolutionImageUrl ? (
                  <button
                    type="button"
                    onClick={() => setSelectedImage(resolveAssetUrl(complaint.resolutionImageUrl))}
                    className="mt-3 overflow-hidden rounded-lg border border-emerald-200 bg-white"
                  >
                    <img
                      src={resolveAssetUrl(complaint.resolutionImageUrl)}
                      alt="Resolution proof"
                      className="h-44 w-full object-cover"
                    />
                  </button>
                ) : null}
              </div>
            )}
            <StatusTimeline steps={steps} />
          </div>
        )}
      </div>

      <ImagePreviewModal
        imageUrl={selectedImage}
        altText="Resolution proof"
        onClose={() => setSelectedImage(null)}
      />
    </PageContainer>
  );
}
