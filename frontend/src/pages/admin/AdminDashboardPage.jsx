import { useEffect, useState } from 'react';
import { PageContainer } from '../../components/common/PageContainer';
import { StatCard } from '../../components/common/StatCard';
import { CardSkeleton } from '../../components/common/CardSkeleton';
import { complaintApi } from '../../services/api/complaintApi';
import { userApi } from '../../services/api/userApi';
import { SelectInput } from '../../components/common/SelectInput';
import { TextInput } from '../../components/common/TextInput';
import { Spinner } from '../../components/common/Spinner';
import { formatCategoryLabel } from '../../constants/serviceOptions';

export function AdminDashboardPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    total: 0,
    resolved: 0,
    pending: 0,
    accepted: 0,
    assigned: 0,
    rejected: 0,
    officers: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [statsRes, officersRes] = await Promise.all([
          complaintApi.getComplaintStats(),
          userApi.getOfficers(),
        ]);

        const complaintStats = statsRes?.stats ?? {};
        const officers = officersRes?.officers?.length ?? 0;

        setStats({
          total: complaintStats.total ?? 0,
          resolved: complaintStats.resolved ?? 0,
          pending: complaintStats.pending ?? 0,
          accepted: complaintStats.accepted ?? 0,
          assigned: complaintStats.assigned ?? 0,
          rejected: complaintStats.rejected ?? 0,
          officers,
        });
      } catch {
        // keep card defaults
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  useEffect(() => {
    let mounted = true;
    const fetchComplaints = async () => {
      try {
        setError('');
        setTableLoading(true);
        const response = await complaintApi.getAllComplaints({
          status: statusFilter,
          search,
          page: 1,
          limit: 30,
        });
        if (!mounted) return;
        setItems(response?.items || []);
      } catch (err) {
        if (!mounted) return;
        setItems([]);
        setError(err?.message === 'Forbidden'
          ? 'Your current session does not have admin permission. Please log out and sign in with an admin account.'
          : err?.message || 'Failed to load complaints.');
      } finally {
        if (mounted) setTableLoading(false);
      }
    };

    fetchComplaints();
    return () => {
      mounted = false;
    };
  }, [statusFilter, search]);

  return (
    <PageContainer title="Admin Dashboard" description="Overview and complete complaint monitoring in one place.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          <>
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </>
        ) : (
          <>
            <StatCard label="Total Complaints" value={stats.total} />
            <StatCard label="Resolved" value={stats.resolved} tone="success" />
            <StatCard label="Pending" value={stats.pending} tone="warning" />
            <StatCard label="Accepted" value={stats.accepted} />
            <StatCard label="Assigned" value={stats.assigned} />
            <StatCard label="Rejected" value={stats.rejected} tone="danger" />
            <StatCard label="Officers" value={stats.officers} />
          </>
        )}
      </div>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-4 grid gap-3 md:grid-cols-3 md:items-end">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Search</label>
            <TextInput
              placeholder="Complaint reference, citizen, category"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Status</label>
            <SelectInput value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
              <option value="assigned">Assigned</option>
              <option value="in-progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </SelectInput>
          </div>
          <p className="text-right text-sm text-slate-600">Total visible: <span className="font-semibold">{items.length}</span></p>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200">
          {tableLoading ? (
            <div className="flex justify-center p-8">
              <Spinner />
            </div>
          ) : error ? (
            <div className="p-4 text-sm text-red-600">{error}</div>
          ) : items.length === 0 ? (
            <div className="p-4 text-sm text-slate-600">No complaints found for selected filters.</div>
          ) : (
            <table className="min-w-full text-sm">
              <thead className="bg-slate-100 text-left text-slate-800">
                <tr>
                  <th className="px-4 py-3">Reference ID</th>
                  <th className="px-4 py-3">Citizen</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Area</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Resolution</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Progress</th>
                  <th className="px-4 py-3">Officer</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-t border-slate-200">
                    <td className="px-4 py-3 font-medium">{item.referenceId || item.id}</td>
                    <td className="px-4 py-3">{item.citizen || '-'}</td>
                    <td className="px-4 py-3">{formatCategoryLabel(item.category)}</td>
                    <td className="px-4 py-3">{item.area || '-'}</td>
                    <td className="px-4 py-3">{item.location || '-'}</td>
                    <td className="px-4 py-3 max-w-xs truncate" title={item.description || ''}>{item.description || '-'}</td>
                    <td className="px-4 py-3 max-w-xs truncate" title={item.resolutionNote || ''}>
                      {item.resolutionNote || '-'}
                    </td>
                    <td className="px-4 py-3 capitalize">{item.status || '-'}</td>
                    <td className="px-4 py-3">{item.progress?.percent ?? 0}%</td>
                    <td className="px-4 py-3">{item.assignedOfficer?.name || 'Not Assigned'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </PageContainer>
  );
}
