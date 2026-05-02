import { useEffect, useMemo, useState } from 'react';
import { Spinner } from '../../components/common/Spinner';
import { complaintApi } from '../../services/api/complaintApi';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/common/Button';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';

export function OfficerDashboardPage() {
  const { authUser, logout } = useAuth();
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

  const handleLogout = () => {
    logout();
    navigate(ROUTES.OFFICER_LOGIN);
  };

  const openComplaintDetails = (complaint) => {
    const complaintIdentifier = complaint?.referenceId || complaint?.id;
    if (!complaintIdentifier) return;

    navigate(ROUTES.OFFICER_COMPLAINT_DETAILS.replace(':complaintId', encodeURIComponent(complaintIdentifier)));
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="h-2 bg-amber-500" />

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-3">
            <img src="/assets/logo-1.svg" alt="logo" className="h-12 w-12 rounded-full border border-slate-200" />
            <div>
              <p className="text-3xl font-semibold text-slate-800">Jan Samadhan</p>
              <p className="text-sm text-slate-500">Officer Grievance Dashboard</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-semibold uppercase text-slate-700">{authUser?.name || 'Officer User'}</p>
              <p className="text-xs text-slate-500">Last Login: {new Date().toLocaleString()}</p>
            </div>
            <button
              onClick={handleLogout}
              className="rounded-lg bg-amber-500 px-6 py-2 text-sm font-semibold text-slate-900 transition hover:bg-amber-400"
            >
              Log Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10">
        <section className="py-6 text-center">
          <h1 className="text-5xl font-extrabold tracking-tight text-slate-900">Officer Complaint Workbench</h1>
          <div className="mx-auto mt-3 h-1 w-24 rounded bg-amber-400" />
        </section>

        <section className="mt-8 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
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
              <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-slate-700">
                Review your assigned tasks, inspect citizen evidence, and update the case when resolved.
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
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredComplaints.map((item) => (
                    <tr key={item.id} className="border-t border-slate-200">
                      <td className="px-4 py-3 font-medium text-slate-900">{item.referenceId || item.id}</td>
                      <td className="px-4 py-3">{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '-'}</td>
                      <td className="px-4 py-3">{item.category || '-'}</td>
                      <td className="px-4 py-3">
                        <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-900">
                          Assigned task
                        </span>
                      </td>
                      <td className="px-4 py-3 capitalize">{item.status || '-'}</td>
                      <td className="px-4 py-3">{item.progress?.percent ?? 0}%</td>
                      <td className="px-4 py-3">{item.citizen || '-'}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="secondary"
                            className="px-3 py-1 text-xs"
                            onClick={() => openComplaintDetails(item)}
                          >
                            View Details
                          </Button>
                          <Button
                            className="px-3 py-1 text-xs"
                            onClick={() => handleStatusUpdate(item.id, 'in-progress')}
                            disabled={item.status === 'in-progress' || item.status === 'resolved'}
                          >
                            Start Task
                          </Button>
                          <Button
                            className="px-3 py-1 text-xs"
                            onClick={() => handleStatusUpdate(item.id, 'resolved')}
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
      </main>
    </div>
  );
}
