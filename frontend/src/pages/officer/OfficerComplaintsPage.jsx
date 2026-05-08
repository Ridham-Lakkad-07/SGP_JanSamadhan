import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageContainer } from '../../components/common/PageContainer';
import { Spinner } from '../../components/common/Spinner';
import { Button } from '../../components/common/Button';
import { complaintApi } from '../../services/api/complaintApi';
import { ROUTES } from '../../constants/routes';
import { formatCategoryLabel } from '../../constants/serviceOptions';

const formatDate = (value) => {
  if (!value) return '-';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? '-' : parsed.toLocaleDateString();
};

export function OfficerComplaintsPage() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const loadComplaints = async () => {
      try {
        setError('');
        const response = await complaintApi.getAssignedComplaints();
        setComplaints(response?.items ?? []);
      } catch (err) {
        setError(err?.message || 'Failed to load complaint details.');
      } finally {
        setIsLoading(false);
      }
    };

    loadComplaints();
  }, []);

  const filteredComplaints = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return complaints.filter((item) => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const searchable = [
        item.referenceId,
        item.id,
        item.citizen,
        item.citizenPhone,
        item.category,
        item.area,
        item.location,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return matchesStatus && (!normalizedSearch || searchable.includes(normalizedSearch));
    });
  }, [complaints, search, statusFilter]);

  const openComplaintDetails = (complaint) => {
    const complaintIdentifier = complaint?.referenceId || complaint?.id;
    if (!complaintIdentifier) return;

    navigate(ROUTES.OFFICER_COMPLAINT_DETAILS.replace(':complaintId', encodeURIComponent(complaintIdentifier)));
  };

  return (
    <PageContainer title="Complaint Details" description="Review assigned complaint information before field action.">
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-3 md:grid-cols-[1fr_220px]">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search reference, citizen, phone, area, or location"
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-sky-700 focus:ring-2 focus:ring-amber-100"
          />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
          >
            <option value="all">All Statuses</option>
            <option value="assigned">Assigned</option>
            <option value="in-progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>

        {error ? <p className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}

        <div className="mt-5">
          {isLoading ? (
            <div className="flex justify-center p-10">
              <Spinner />
            </div>
          ) : filteredComplaints.length === 0 ? (
            <p className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
              No complaint details found for the selected filters.
            </p>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {filteredComplaints.map((complaint) => (
                <article key={complaint.id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase text-slate-500">Reference</p>
                      <h2 className="mt-1 text-lg font-semibold text-sky-900">{complaint.referenceId || complaint.id}</h2>
                    </div>
                    <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold capitalize text-sky-900">
                      {complaint.status || '-'}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-md bg-slate-50 px-3 py-2 text-sm">
                      <p className="text-xs font-semibold uppercase text-slate-500">Citizen</p>
                      <p className="mt-0.5 text-slate-900">{complaint.citizen || '-'}</p>
                      <p className="text-xs text-slate-500">{complaint.citizenPhone || 'Phone not provided'}</p>
                    </div>
                    <div className="rounded-md bg-slate-50 px-3 py-2 text-sm">
                      <p className="text-xs font-semibold uppercase text-slate-500">Submitted</p>
                      <p className="mt-0.5 text-slate-900">{formatDate(complaint.createdAt)}</p>
                      <p className="text-xs text-slate-500">Progress {complaint.progress?.percent ?? 0}%</p>
                    </div>
                    <div className="rounded-md bg-slate-50 px-3 py-2 text-sm">
                      <p className="text-xs font-semibold uppercase text-slate-500">Category</p>
                      <p className="mt-0.5 text-slate-900">{formatCategoryLabel(complaint.category)}</p>
                    </div>
                    <div className="rounded-md bg-slate-50 px-3 py-2 text-sm">
                      <p className="text-xs font-semibold uppercase text-slate-500">Area</p>
                      <p className="mt-0.5 text-slate-900">{complaint.area || '-'}</p>
                    </div>
                  </div>

                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-700">
                    {complaint.description || 'No description provided.'}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-slate-600">{complaint.location || '-'}</p>
                    <Button className="px-3 py-2 text-xs" onClick={() => openComplaintDetails(complaint)}>
                      Open Full Details
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </PageContainer>
  );
}
