import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PageContainer } from '../../components/common/PageContainer';
import { Spinner } from '../../components/common/Spinner';
import { Button } from '../../components/common/Button';
import { ImagePreviewModal } from '../../components/common/ImagePreviewModal';
import { StatusTimeline } from '../../components/common/StatusTimeline';
import { complaintApi } from '../../services/api/complaintApi';
import { ROUTES } from '../../constants/routes';

const WORKFLOW_ORDER = ['pending', 'accepted', 'assigned', 'in-progress', 'resolved'];

const workflowLabels = {
  pending: 'Complaint Submitted',
  accepted: 'Accepted by Admin',
  assigned: 'Assigned to Officer',
  'in-progress': 'Work In Progress',
  resolved: 'Resolved',
};

const getApiOrigin = () => {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '/api';

  try {
    return new URL(apiBaseUrl, window.location.origin).origin;
  } catch {
    return window.location.origin;
  }
};

const formatDateTime = (value) => {
  if (!value) return '';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? '' : parsed.toLocaleString();
};

const buildTimelineSteps = (status, createdAt, updatedAt) => {
  if (status === 'rejected') {
    return [
      { label: workflowLabels.pending, date: formatDateTime(createdAt), state: 'completed' },
      { label: 'Rejected by Admin', date: formatDateTime(updatedAt), state: 'current' },
    ];
  }

  const normalizedStatus = WORKFLOW_ORDER.includes(status) ? status : 'pending';
  const currentIndex = WORKFLOW_ORDER.indexOf(normalizedStatus);

  return WORKFLOW_ORDER.map((stepKey, index) => {
    const state = index < currentIndex ? 'completed' : index === currentIndex ? 'current' : 'upcoming';
    const date = index <= currentIndex ? (index === 0 ? formatDateTime(createdAt) : formatDateTime(updatedAt)) : '';

    return {
      label: workflowLabels[stepKey],
      date,
      state,
    };
  });
};

export function OfficerComplaintDetailsPage() {
  const { complaintId } = useParams();
  const navigate = useNavigate();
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
        setError(e?.message || 'Unable to load complaint details');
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
    return buildTimelineSteps(complaint.status, complaint.createdAt, complaint.updatedAt);
  }, [complaint]);

  const resolveImageUrl = (imageUrl) => {
    if (!imageUrl) return null;
    if (/^https?:\/\//i.test(imageUrl)) return imageUrl;
    if (imageUrl.startsWith('/')) {
      return `${getApiOrigin()}${imageUrl}`;
    }

    return `${getApiOrigin()}/${imageUrl.replace(/^\/+/, '')}`;
  };

  return (
    <PageContainer
      title={complaint?.referenceId || `Complaint ${complaintId}`}
      description="Detailed officer view of the citizen-submitted complaint, evidence, and workflow status."
      actions={(
        <Button variant="secondary" onClick={() => navigate(ROUTES.OFFICER_DASHBOARD)}>
          Back to Dashboard
        </Button>
      )}
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        {isLoading ? (
          <div className="flex justify-center py-10">
            <Spinner />
          </div>
        ) : error ? (
          <p className="text-sm text-red-600">{error}</p>
        ) : !complaint ? (
          <p className="text-sm text-slate-600">Complaint not found.</p>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Citizen</p>
                  <p className="mt-1 text-sm font-medium text-slate-900">{complaint.citizen || '-'}</p>
                  <p className="mt-1 text-xs text-slate-600">{complaint.citizenEmail || 'No email available'}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Current Status</p>
                  <p className="mt-1 text-sm font-medium capitalize text-slate-900">{complaint.status || '-'}</p>
                  <p className="mt-1 text-xs text-slate-600">Progress: {complaint.progress?.percent ?? 0}%</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Citizen Phone</p>
                  <p className="mt-1 text-sm font-medium text-slate-900">{complaint.citizenPhone || 'Not provided'}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Submitted At</p>
                  <p className="mt-1 text-sm font-medium text-slate-900">{formatDateTime(complaint.createdAt) || '-'}</p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Category</p>
                  <p className="mt-1 text-sm text-slate-900">{complaint.category || '-'}</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Priority</p>
                  <p className="mt-1 text-sm capitalize text-slate-900">{complaint.priority || '-'}</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Area</p>
                  <p className="mt-1 text-sm text-slate-900">{complaint.area || '-'}</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Location</p>
                  <p className="mt-1 text-sm text-slate-900">{complaint.location || '-'}</p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Complaint Description</p>
                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">
                  {complaint.description || 'No description provided.'}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Latitude</p>
                  <p className="mt-1 text-sm text-slate-900">{complaint.latitude || 'Not provided'}</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Longitude</p>
                  <p className="mt-1 text-sm text-slate-900">{complaint.longitude || 'Not provided'}</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Assigned Officer</p>
                  <p className="mt-1 text-sm text-slate-900">{complaint.assignedOfficer?.name || 'Not assigned yet'}</p>
                </div>
              </div>

              {complaint.rejectionReason ? (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  <p className="font-semibold">Rejection Reason</p>
                  <p className="mt-1">{complaint.rejectionReason}</p>
                </div>
              ) : null}

              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-sm font-semibold text-slate-900">Progress Timeline</p>
                <div className="mt-4">
                  <StatusTimeline steps={steps} />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Citizen upload</p>
                    <p className="text-sm text-slate-700">Image uploaded with the complaint</p>
                  </div>
                  <Button
                    variant="secondary"
                    onClick={() => complaint.imageUrl && setSelectedImage(resolveImageUrl(complaint.imageUrl))}
                    disabled={!complaint.imageUrl}
                    className="px-3 py-2 text-xs"
                  >
                    Open Image
                  </Button>
                </div>

                <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
                  {complaint.imageUrl ? (
                    <img
                      src={resolveImageUrl(complaint.imageUrl)}
                      alt={`Complaint ${complaint.referenceId || complaint.id}`}
                      className="h-96 w-full cursor-zoom-in object-cover"
                      onClick={() => setSelectedImage(resolveImageUrl(complaint.imageUrl))}
                    />
                  ) : (
                    <div className="flex h-96 items-center justify-center text-sm text-slate-500">
                      No image uploaded by citizen.
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Task Summary</p>
                <ul className="mt-3 space-y-2 text-sm text-slate-700">
                  <li>Reference: {complaint.referenceId || complaint.id}</li>
                  <li>Status: {complaint.status || '-'}</li>
                  <li>Progress: {complaint.progress?.percent ?? 0}%</li>
                  <li>Citizen: {complaint.citizen || '-'}</li>
                  <li>Location: {complaint.location || '-'}</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      <ImagePreviewModal
        imageUrl={selectedImage}
        altText="Complaint evidence image"
        onClose={() => setSelectedImage(null)}
      />
    </PageContainer>
  );
}