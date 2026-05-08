import { useEffect, useState } from 'react';
import { PageContainer } from '../../components/common/PageContainer';
import { Spinner } from '../../components/common/Spinner';
import { SelectInput } from '../../components/common/SelectInput';
import { TextInput } from '../../components/common/TextInput';
import { complaintApi } from '../../services/api/complaintApi';
import { ImagePreviewModal } from '../../components/common/ImagePreviewModal';
import { formatCategoryLabel } from '../../constants/serviceOptions';
import { resolveAssetUrl } from '../../utils/assetUrl';

const DEFAULT_PAGINATION = {
  totalItems: 0,
  totalPages: 1,
  currentPage: 1,
  pageSize: 10,
};

function normalizeItems(payload) {
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload)) return payload;
  return [];
}

function normalizePagination(payload) {
  const source = payload?.pagination ?? {};
  const totalItems = Number(source.totalItems ?? 0);
  const totalPages = Math.max(1, Number(source.totalPages ?? 1));
  const currentPage = Math.max(1, Number(source.currentPage ?? 1));
  const pageSize = Math.max(1, Number(source.pageSize ?? 10));

  return {
    totalItems: Number.isFinite(totalItems) ? totalItems : 0,
    totalPages: Number.isFinite(totalPages) ? totalPages : 1,
    currentPage: Number.isFinite(currentPage) ? currentPage : 1,
    pageSize: Number.isFinite(pageSize) ? pageSize : 10,
  };
}

const isComplaintResolved = (item) =>
  item?.status === 'resolved' || Boolean(item?.resolutionNote || item?.resolutionImageUrl);

const renderAdminActions = ({ item, updatingId, updateStatus }) => {
  if (isComplaintResolved(item)) {
    return (
      <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
        Resolution Accepted
      </span>
    );
  }

  if (item.status === 'rejected') {
    return (
      <span className="inline-flex rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
        Rejected
      </span>
    );
  }

  return (
    <div className="flex gap-2">
      <button
        type="button"
        className="rounded-md border border-emerald-200 px-3 py-1 text-xs font-medium text-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        onClick={() => updateStatus(item.id, 'accepted')}
        disabled={updatingId === item.id || item.status === 'accepted'}
      >
        {updatingId === item.id ? 'Updating...' : 'Accept'}
      </button>
      <button
        type="button"
        className="rounded-md border border-red-200 px-3 py-1 text-xs font-medium text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
        onClick={() => updateStatus(item.id, 'rejected')}
        disabled={updatingId === item.id}
      >
        {updatingId === item.id ? 'Updating...' : 'Reject'}
      </button>
    </div>
  );
};

export function AllComplaintsPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(DEFAULT_PAGINATION);
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');
  const [fetchError, setFetchError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    const debounceTimer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setCurrentPage(1);
    }, 400);

    return () => window.clearTimeout(debounceTimer);
  }, [search]);

  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter]);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        setIsLoading(true);
        setFetchError('');

        const response = await complaintApi.getAllComplaints({
          status: statusFilter,
          search: debouncedSearch,
          page: currentPage,
          limit: 10,
        });

        if (!isMounted) {
          return;
        }

        setItems(normalizeItems(response));
        const nextPagination = normalizePagination(response);
        setPagination(nextPagination);

        if (nextPagination.currentPage && nextPagination.currentPage !== currentPage) {
          setCurrentPage(nextPagination.currentPage);
        }
      } catch (error) {
        if (isMounted) {
          setActionError(error?.message || 'Failed to load complaints.');
          setFetchError(error?.message || 'Failed to load complaints.');
          setItems([]);
          setPagination(DEFAULT_PAGINATION);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [statusFilter, debouncedSearch, currentPage]);

  const updateStatus = async (complaintId, status) => {
    try {
      setUpdatingId(complaintId);
      setActionMessage('');
      setActionError('');

      let reason;
      if (status === 'rejected') {
        reason = window.prompt('Please enter a reason for rejection:')?.trim();
        if (!reason) {
          setActionError('Rejection reason is required.');
          setUpdatingId(null);
          return;
        }
      }

      const response = await complaintApi.updateComplaintStatus({ complaintId, status, reason });
      const updatedComplaint = response?.complaint;

      setItems((prev) => {
        if (statusFilter !== 'all' && statusFilter !== (updatedComplaint?.status || status)) {
          return prev.filter((item) => item.id !== complaintId);
        }

        return prev.map((item) =>
          item.id === complaintId
            ? {
                ...item,
                status: updatedComplaint?.status || status,
                rejectionReason: updatedComplaint?.rejectionReason ?? (status === 'rejected' ? reason : null),
              }
            : item
        );
      });

      setActionMessage(`Complaint ${complaintId} ${status} successfully.`);
    } catch (error) {
      setActionError(error?.message || 'Failed to update complaint status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const resolveImageUrl = resolveAssetUrl;

  const resolvedCurrentPage = pagination.currentPage || currentPage;
  const resolvedTotalPages = pagination.totalPages || 1;

  return (
    <PageContainer title="All Complaints" description="Monitor all complaints raised by citizens.">
      <div className="mb-4 grid gap-3 md:grid-cols-3 md:items-end">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Search</label>
          <TextInput
            placeholder="Complaint ID, citizen, category, location"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Filter by status</label>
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
        <div className="text-sm text-slate-600 md:text-right">
          Total Results: <span className="font-semibold">{pagination.totalItems || 0}</span>
        </div>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="flex justify-center p-10">
            <Spinner />
          </div>
        ) : fetchError ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            <p className="font-semibold">Unable to load complaints</p>
            <p className="mt-1">
              {fetchError === 'Forbidden'
                ? 'Your current session does not have admin permission. Please log out and sign in with an admin account.'
                : fetchError}
            </p>
          </div>
        ) : items.length === 0 ? (
          <div className="p-8 text-sm text-slate-600">No complaints found for selected filters.</div>
        ) : (
          <>
            <div className="space-y-3 lg:hidden">
              {items.map((item) => (
                <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Complaint #{item.id}</p>
                      <p className="text-xs text-slate-600">{item.citizen || '-'}</p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium capitalize text-slate-700">
                      {item.status || '-'}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-slate-700">
                    <p><span className="font-semibold">Category:</span> {formatCategoryLabel(item.category)}</p>
                    <p><span className="font-semibold">Area:</span> {item.area || '-'}</p>
                    <p><span className="font-semibold">Location:</span> {item.location || '-'}</p>
                    <p><span className="font-semibold">Description:</span> {item.description || '-'}</p>
                    {item.rejectionReason ? (
                      <p className="text-red-700"><span className="font-semibold">Rejection Reason:</span> {item.rejectionReason}</p>
                    ) : null}
                    {item.resolutionNote ? (
                      <p className="text-emerald-700"><span className="font-semibold">Resolution:</span> {item.resolutionNote}</p>
                    ) : null}
                  </div>

                  <div className="mt-3">
                    {item.imageUrl || item.resolutionImageUrl ? (
                      <div className="grid gap-2 sm:grid-cols-2">
                        {item.imageUrl ? (
                          <img
                            src={resolveImageUrl(item.imageUrl)}
                            alt={`Complaint ${item.id}`}
                            className="h-28 w-full cursor-zoom-in rounded border border-slate-200 object-cover"
                            onClick={() => setSelectedImage(resolveImageUrl(item.imageUrl))}
                          />
                        ) : null}
                        {item.resolutionImageUrl ? (
                          <img
                            src={resolveImageUrl(item.resolutionImageUrl)}
                            alt={`Resolution proof ${item.id}`}
                            className="h-28 w-full cursor-zoom-in rounded border border-emerald-200 object-cover"
                            onClick={() => setSelectedImage(resolveImageUrl(item.resolutionImageUrl))}
                          />
                        ) : null}
                      </div>
                    ) : (
                      <span className="text-xs text-slate-500">No image</span>
                    )}
                  </div>

                  <div className="mt-4">
                    {renderAdminActions({ item, updatingId, updateStatus })}
                  </div>
                </article>
              ))}
            </div>

            <div className="gov-table-wrap hidden lg:block">
              <table className="min-w-full text-sm">
                <thead className="gov-table-head">
                  <tr>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Citizen</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Area</th>
                    <th className="px-4 py-3">Details</th>
                    <th className="px-4 py-3">Image</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id} className="border-t border-slate-100">
                      <td className="px-4 py-3">{item.id}</td>
                      <td className="px-4 py-3">{item.citizen || '-'}</td>
                      <td className="px-4 py-3">{formatCategoryLabel(item.category)}</td>
                      <td className="px-4 py-3">{item.area || '-'}</td>
                      <td className="px-4 py-3">
                        <div className="space-y-1">
                          <p className="text-xs text-slate-700"><span className="font-semibold">Location:</span> {item.location || '-'}</p>
                          <p className="text-xs text-slate-700"><span className="font-semibold">Description:</span> {item.description || '-'}</p>
                          {item.rejectionReason ? (
                            <p className="text-xs text-red-700"><span className="font-semibold">Rejection Reason:</span> {item.rejectionReason}</p>
                          ) : null}
                          {item.resolutionNote ? (
                            <p className="text-xs text-emerald-700"><span className="font-semibold">Resolution:</span> {item.resolutionNote}</p>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          {item.imageUrl ? (
                            <img
                              src={resolveImageUrl(item.imageUrl)}
                              alt={`Complaint ${item.id}`}
                              className="h-16 w-24 cursor-zoom-in rounded border border-slate-200 object-cover"
                              onClick={() => setSelectedImage(resolveImageUrl(item.imageUrl))}
                            />
                          ) : null}
                          {item.resolutionImageUrl ? (
                            <img
                              src={resolveImageUrl(item.resolutionImageUrl)}
                              alt={`Resolution proof ${item.id}`}
                              className="h-16 w-24 cursor-zoom-in rounded border border-emerald-200 object-cover"
                              onClick={() => setSelectedImage(resolveImageUrl(item.resolutionImageUrl))}
                            />
                          ) : null}
                          {!item.imageUrl && !item.resolutionImageUrl ? (
                            <span className="text-xs text-slate-500">No image</span>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-3">{item.status || '-'}</td>
                      <td className="px-4 py-3">
                        {renderAdminActions({ item, updatingId, updateStatus })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button
          type="button"
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
          disabled={isLoading || resolvedCurrentPage <= 1}
        >
          Previous
        </button>
        <p className="text-sm text-slate-600">
          Page {resolvedCurrentPage} of {resolvedTotalPages}
        </p>
        <button
          type="button"
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          onClick={() => setCurrentPage((prev) => Math.min(resolvedTotalPages, prev + 1))}
          disabled={isLoading || resolvedCurrentPage >= resolvedTotalPages}
        >
          Next
        </button>
      </div>

      {actionMessage ? <p className="mt-4 text-sm text-emerald-700">{actionMessage}</p> : null}
      {actionError && !fetchError ? <p className="mt-4 text-sm text-red-600">{actionError}</p> : null}

      <ImagePreviewModal
        imageUrl={selectedImage}
        altText="Complaint attachment"
        onClose={() => setSelectedImage(null)}
      />
    </PageContainer>
  );
}
