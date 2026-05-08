import { useEffect, useMemo, useState } from 'react';
import { Spinner } from '../../components/common/Spinner';
import { complaintApi } from '../../services/api/complaintApi';
import { Button } from '../../components/common/Button';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { PageContainer } from '../../components/common/PageContainer';
import { formatCategoryLabel } from '../../constants/serviceOptions';

export function OfficerDashboardPage() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState('all');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchComplaints = async () => {
    const res = await complaintApi.getAssignedComplaints();
    setComplaints(res?.items ?? []);
  };

  useEffect(() => {
    const load = async () => {
      try {
        setError('');
        await fetchComplaints();
      } catch (e) {
        setError(e?.message || 'Failed to load assigned complaints');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const handleStatusUpdate = async (complaintId, status) => {
    try {
      await complaintApi.updateComplaintStatus({ complaintId, status });
      setMessage('Status updated successfully.');
      setTimeout(() => setMessage(''), 3000);
      await fetchComplaints();
    } catch (e) {
      setError(e?.message || 'Failed to update status');
    }
  };

  const yearOptions = useMemo(() => {
    const years = complaints
      .map((item) => {
        const date = item?.createdAt ? new Date(item.createdAt) : null;
        return Number.isFinite(date?.getTime()) ? String(date.getFullYear()) : null;
      })
      .filter(Boolean);

    return [...new Set(years)].sort((a, b) => Number(b) - Number(a));
  }, [complaints]);

  const filteredComplaints = useMemo(() => {
    if (selectedYear === 'all') return complaints;
    return complaints.filter((item) => {
      if (!item?.createdAt) return false;
      return String(new Date(item.createdAt).getFullYear()) === selectedYear;
    });
  }, [complaints, selectedYear]);

  const workSummary = useMemo(() => {
    const counts = filteredComplaints.reduce((acc, item) => {
      const status = item.status || 'unknown';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

    return {
      totalAssigned: filteredComplaints.length,
      pendingStart: counts.assigned || 0,
      inProgress: counts['in-progress'] || 0,
      resolved: counts.resolved || 0,
    };
  }, [filteredComplaints]);

  const openComplaintDetails = (complaint) => {
    const complaintIdentifier = complaint?.referenceId || complaint?.id;
    if (!complaintIdentifier) return;

    navigate(ROUTES.OFFICER_COMPLAINT_DETAILS.replace(':complaintId', encodeURIComponent(complaintIdentifier)));
  };

  return (
    <PageContainer title="Officer Complaint Workbench" description="Assigned complaints and field resolution status.">
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <h2 className="text-4xl font-bold text-slate-900">Assigned Complaints</h2>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <select
                value={selectedYear}
                onChange={(event) => setSelectedYear(event.target.value)}
                className="h-10 min-w-44 rounded-lg border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="all">All Years</option>
                {yearOptions.map((year) => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
              <Button
                variant="secondary"
                className="h-10 px-4 py-2 text-sm"
                onClick={() => navigate(ROUTES.OFFICER_COMPLAINTS)}
              >
                Open Complaint Details
              </Button>
            </div>
          </div>

          <div className="mt-4 grid gap-4 rounded-lg border border-sky-100 bg-sky-50 p-4 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-center">
            <div>
              <p className="text-sm font-semibold text-sky-950">Field Resolution Desk</p>
              <p className="mt-1 text-sm text-slate-700">
                Showing workload for {selectedYear === 'all' ? 'all years' : selectedYear}. Open complaint details to verify evidence and submit resolution proof.
              </p>
            </div>
            <div className="grid gap-2 text-center sm:grid-cols-2 lg:grid-cols-4 xl:min-w-[520px]">
              <div className="rounded-md bg-white px-3 py-3 shadow-sm">
                <p className="text-lg font-bold text-sky-900">{workSummary.totalAssigned}</p>
                <p className="text-[11px] font-semibold uppercase text-slate-500">Total Assigned</p>
              </div>
              <div className="rounded-md bg-white px-3 py-3 shadow-sm">
                <p className="text-lg font-bold text-indigo-700">{workSummary.pendingStart}</p>
                <p className="text-[11px] font-semibold uppercase text-slate-500">Pending Start</p>
              </div>
              <div className="rounded-md bg-white px-3 py-3 shadow-sm">
                <p className="text-lg font-bold text-amber-700">{workSummary.inProgress}</p>
                <p className="text-[11px] font-semibold uppercase text-slate-500">In Progress</p>
              </div>
              <div className="rounded-md bg-white px-3 py-3 shadow-sm">
                <p className="text-lg font-bold text-emerald-700">{workSummary.resolved}</p>
                <p className="text-[11px] font-semibold uppercase text-slate-500">Resolved</p>
              </div>
            </div>
          </div>

          {message ? <p className="mt-3 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{message}</p> : null}
          {error ? <p className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}

          <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-white">
            {isLoading ? (
              <div className="flex justify-center p-8">
                <Spinner />
              </div>
            ) : filteredComplaints.length === 0 ? (
              <div className="p-4 text-sm text-slate-600">No complaints found for selected year.</div>
            ) : (
              <table className="min-w-full text-sm">
                <thead className="bg-slate-100 text-left text-slate-800">
                  <tr>
                    <th className="px-4 py-3">Reference ID</th>
                    <th className="px-4 py-3">Application Date</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Assignment</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Progress</th>
                    <th className="px-4 py-3">Citizen</th>
                    <th className="w-64 px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredComplaints.map((item) => (
                    <tr key={item.id} className="border-t border-slate-200">
                      <td className="px-4 py-3 font-medium text-slate-900">{item.referenceId || item.id}</td>
                      <td className="px-4 py-3">{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '-'}</td>
                      <td className="px-4 py-3">{formatCategoryLabel(item.category)}</td>
                      <td className="px-4 py-3">
                        <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-900">
                          Assigned task
                        </span>
                      </td>
                      <td className="px-4 py-3 capitalize">{item.status || '-'}</td>
                      <td className="px-4 py-3">{item.progress?.percent ?? 0}%</td>
                      <td className="px-4 py-3">{item.citizen || '-'}</td>
                      <td className="w-64 px-4 py-3 align-top">
                        <div className="grid w-56 grid-cols-2 gap-2">
                          <Button
                            variant="secondary"
                            className="h-11 px-3 py-2 text-xs"
                            onClick={() => openComplaintDetails(item)}
                          >
                            View Details
                          </Button>
                          <Button
                            className="h-11 px-3 py-2 text-xs"
                            onClick={() => handleStatusUpdate(item.id, 'in-progress')}
                            disabled={item.status === 'in-progress' || item.status === 'resolved'}
                          >
                            Start Task
                          </Button>
                          <Button
                            className="col-span-2 h-11 px-3 py-2 text-xs"
                            onClick={() => openComplaintDetails(item)}
                            disabled={item.status === 'resolved'}
                          >
                            Mark Resolved
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
    </PageContainer>
  );
}
