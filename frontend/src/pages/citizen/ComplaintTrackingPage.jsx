import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { PageContainer } from '../../components/common/PageContainer';
import { StatusTimeline } from '../../components/common/StatusTimeline';
import { complaintApi } from '../../services/api/complaintApi';
import { Spinner } from '../../components/common/Spinner';
import { ImagePreviewModal } from '../../components/common/ImagePreviewModal';
import { resolveAssetUrl } from '../../utils/assetUrl';

const WORKFLOW_ORDER = ['pending', 'accepted', 'assigned', 'in-progress', 'resolved'];

const workflowLabels = {
  pending: 'Complaint Submitted',
  accepted: 'Accepted by Admin',
  assigned: 'Assigned to Officer',
  'in-progress': 'Work In Progress',
  resolved: 'Resolved',
};

const formatDate = (value) => {
  if (!value) return '';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleString();
};

const formatStatus = (status) => String(status || '-').replace('-', ' ');

const getDisplayStatus = (complaint) => {
  if (complaint?.resolutionNote || complaint?.resolutionImageUrl) {
    return 'resolved';
  }

  return complaint?.status || 'pending';
};

const buildTimelineSteps = (status, createdAt, updatedAt) => {
  if (status === 'rejected') {
    return [
      { label: workflowLabels.pending, date: formatDate(createdAt), state: 'completed' },
      { label: 'Rejected by Admin', date: formatDate(updatedAt), state: 'current' },
    ];
  }

  const normalizedStatus = WORKFLOW_ORDER.includes(status) ? status : 'pending';
  const currentIndex = WORKFLOW_ORDER.indexOf(normalizedStatus);

  return WORKFLOW_ORDER.map((stepKey, index) => {
    let state = 'upcoming';
    if (index < currentIndex) state = 'completed';
    if (index === currentIndex) state = 'current';

    const isCurrentOrPast = index <= currentIndex;
    const date = isCurrentOrPast
      ? index === 0
        ? formatDate(createdAt)
        : formatDate(updatedAt)
      : '';

    return {
      label: workflowLabels[stepKey],
      date,
      state,
    };
  });
};

export function ComplaintTrackingPage() {
  const { complaintId } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    const fetchComplaint = async () => {
      try {
        setError('');
        setIsLoading(true);
        const response = await complaintApi.getComplaintById(encodeURIComponent(complaintId));
        setComplaint(response?.complaint ?? null);
      } catch (e) {
        setError(e?.message || 'Unable to fetch complaint details');
      } finally {
        setIsLoading(false);
      }
    };

    if (complaintId) {
      fetchComplaint();
    }
  }, [complaintId]);

  const steps = useMemo(() => {
    if (!complaint) return [];
    return buildTimelineSteps(getDisplayStatus(complaint), complaint.createdAt, complaint.updatedAt);
  }, [complaint]);

  return (
    <PageContainer title={`Track Complaint ${complaint?.referenceId || complaintId}`} description="Follow status updates in real-time.">
      <div className="gov-surface-card p-6 space-y-4">
        {isLoading ? (
          <div className="flex justify-center py-6"><Spinner /></div>
        ) : error ? (
          <p className="text-sm text-red-600">{error}</p>
        ) : !complaint ? (
          <p className="text-sm text-slate-600">Complaint not found.</p>
        ) : (
          <>
            <div className="grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
              <p><span className="font-semibold">Reference ID:</span> {complaint.referenceId || complaint.id}</p>
              <p><span className="font-semibold">Status:</span> <span className="capitalize">{formatStatus(getDisplayStatus(complaint))}</span></p>
              <p><span className="font-semibold">Category:</span> {complaint.category || '-'}</p>
              <p><span className="font-semibold">Location:</span> {complaint.location || '-'}</p>
              <p><span className="font-semibold">Task Progress:</span> {getDisplayStatus(complaint) === 'resolved' ? 100 : complaint.progress?.percent ?? 0}%</p>
              <p><span className="font-semibold">Assigned Officer:</span> {complaint.assignedOfficer?.name || 'Not assigned yet'}</p>
              {complaint.rejectionReason ? (
                <p className="sm:col-span-2 text-red-700"><span className="font-semibold">Rejection Reason:</span> {complaint.rejectionReason}</p>
              ) : null}
            </div>

            {(complaint.resolutionNote || complaint.resolutionImageUrl) ? (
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
            ) : null}

            <StatusTimeline steps={steps} />
          </>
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
