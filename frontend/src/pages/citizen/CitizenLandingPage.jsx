
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { complaintApi } from '../../services/api/complaintApi';
import { ROUTES } from '../../constants/routes';
import { Spinner } from '../../components/common/Spinner';
import { formatCategoryLabel } from '../../constants/serviceOptions';

const formatStatus = (status) => String(status || '-').replace('-', ' ');

export function CitizenLandingPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [complaints, setComplaints] = useState([]);
  const [selectedYear, setSelectedYear] = useState('all');

  useEffect(() => {
    let mounted = true;
    const fetchComplaints = async () => {
      try {
        setError('');
        const response = await complaintApi.getMyComplaints();
        if (!mounted) return;
        setComplaints(response?.items || response?.complaints || []);
      } catch (err) {
        if (!mounted) return;
        setError(err?.message || 'Failed to fetch complaints.');
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    fetchComplaints();
    return () => {
      mounted = false;
    };
  }, []);

  const years = useMemo(() => {
    const items = complaints
      .map((item) => {
        const date = item?.createdAt ? new Date(item.createdAt) : null;
        return Number.isFinite(date?.getTime()) ? String(date.getFullYear()) : null;
      })
      .filter(Boolean);
    return [...new Set(items)].sort((a, b) => Number(b) - Number(a));
  }, [complaints]);

  const filteredComplaints = useMemo(() => {
    if (selectedYear === 'all') return complaints;
    return complaints.filter((item) => {
      if (!item?.createdAt) return false;
      const year = String(new Date(item.createdAt).getFullYear());
      return year === selectedYear;
    });
  }, [complaints, selectedYear]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <section className="py-6 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-sky-900 sm:text-5xl">
          Citizen Grievance Dashboard
        </h1>
        <div className="mx-auto mt-3 h-1 w-24 rounded bg-amber-400" />
      </section>

      <section className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <h2 className="text-2xl font-bold text-sky-900">My Complaints</h2>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <select
              value={selectedYear}
              onChange={(event) => setSelectedYear(event.target.value)}
              className="h-10 min-w-44 rounded-lg border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="all">All Years</option>
              {years.map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
            <Link
              to={ROUTES.REGISTER_COMPLAINT}
              className="inline-flex h-10 items-center justify-center rounded-lg bg-amber-500 px-4 text-sm font-semibold text-slate-900 hover:bg-amber-400"
            >
              + Register New Complaint
            </Link>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-white">
          {isLoading ? (
            <div className="flex justify-center p-8">
              <Spinner />
            </div>
          ) : error ? (
            <div className="p-4 text-sm text-red-600">{error}</div>
          ) : filteredComplaints.length === 0 ? (
            <div className="p-4 text-sm text-slate-600">No complaints found for selected year.</div>
          ) : (
            <table className="min-w-full text-sm">
              <thead className="bg-slate-100 text-left text-slate-800">
                <tr>
                  <th className="px-4 py-3">Reference ID</th>
                  <th className="px-4 py-3">Application Date</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Progress</th>
                  <th className="px-4 py-3">Resolution</th>
                  <th className="px-4 py-3">Assigned Officer</th>
                  <th className="px-4 py-3">View</th>
                </tr>
              </thead>
              <tbody>
                {filteredComplaints.map((item) => (
                  <tr key={item.id} className="border-t border-slate-200">
                    <td className="px-4 py-3 font-medium text-slate-900">{item.referenceId || item.id}</td>
                    <td className="px-4 py-3">{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '-'}</td>
                    <td className="px-4 py-3">{formatCategoryLabel(item.category)}</td>
                    <td className="px-4 py-3 capitalize">{formatStatus(item.status)}</td>
                    <td className="px-4 py-3">{item.progress?.percent ?? 0}%</td>
                    <td className="px-4 py-3">
                      {item.resolutionNote ? (
                        <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          Available
                        </span>
                      ) : (
                        <span className="text-xs text-slate-500">Pending</span>
                      )}
                    </td>
                    <td className="px-4 py-3">{item.assignedOfficer?.name || 'Pending Assignment'}</td>
                    <td className="px-4 py-3">
                      <Link
                        to={ROUTES.CITIZEN_COMPLAINT_DETAILS.replace(':complaintId', encodeURIComponent(item.referenceId || item.id))}
                        className="text-sky-700 hover:text-sky-900"
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}
