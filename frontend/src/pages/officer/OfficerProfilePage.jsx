import { useEffect, useMemo, useState } from 'react';
import { PageContainer } from '../../components/common/PageContainer';
import { Spinner } from '../../components/common/Spinner';
import { userApi } from '../../services/api/userApi';
import { complaintApi } from '../../services/api/complaintApi';
import { formatCategoryLabel } from '../../constants/serviceOptions';

const getApiOrigin = () => {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '/api';

  try {
    return new URL(apiBaseUrl, window.location.origin).origin;
  } catch {
    return window.location.origin;
  }
};

const resolveAssetUrl = (value) => {
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith('/')) return `${getApiOrigin()}${value}`;
  return `${getApiOrigin()}/${value.replace(/^\/+/, '')}`;
};

export function OfficerProfilePage() {
  const [profile, setProfile] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setError('');
        const [profileRes, complaintsRes] = await Promise.all([
          userApi.getMyProfile(),
          complaintApi.getAssignedComplaints(),
        ]);

        setProfile(profileRes?.user ?? null);
        setComplaints(complaintsRes?.items ?? []);
      } catch (err) {
        setError(err?.message || 'Failed to load officer profile.');
      } finally {
        setIsLoading(false);
      }
    };

    loadProfile();
  }, []);

  const stats = useMemo(() => {
    const counts = complaints.reduce((acc, item) => {
      const status = item.status || 'unknown';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

    return [
      { label: 'Assigned', value: complaints.length },
      { label: 'In Progress', value: counts['in-progress'] || 0 },
      { label: 'Resolved', value: counts.resolved || 0 },
      { label: 'Pending Start', value: counts.assigned || 0 },
    ];
  }, [complaints]);

  if (isLoading) {
    return (
      <PageContainer title="Officer Profile" description="Your officer scope and assigned complaint summary.">
        <div className="flex justify-center p-10">
          <Spinner />
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer title="Officer Profile" description="Your officer scope and assigned complaint summary.">
      {error ? <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mx-auto flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-4 border-amber-300 bg-slate-100 text-4xl font-semibold text-sky-900">
            {profile?.profileImage ? (
              <img src={resolveAssetUrl(profile.profileImage)} alt="Officer profile" className="h-full w-full object-cover" />
            ) : (
              (profile?.name || 'O').slice(0, 1).toUpperCase()
            )}
          </div>
          <p className="mt-4 text-center text-lg font-semibold text-sky-900">{profile?.name || 'Officer'}</p>
          <p className="text-center text-sm text-slate-500">{profile?.email || '-'}</p>

          <div className="mt-5 space-y-2">
            {[
              { label: 'Phone', value: profile?.phone || '-' },
              { label: 'Department', value: formatCategoryLabel(profile?.field, 'All departments') },
              { label: 'Area', value: profile?.area || 'All areas' },
              { label: 'Category', value: formatCategoryLabel(profile?.category || profile?.field, 'All categories') },
            ].map((item) => (
              <div key={item.label} className="rounded-md bg-slate-50 px-3 py-2 text-sm">
                <p className="text-xs font-semibold uppercase text-slate-500">{item.label}</p>
                <p className="mt-0.5 text-slate-800">{item.value}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((item) => (
              <div key={item.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">{item.label}</p>
                <p className="mt-2 text-3xl font-bold text-sky-900">{item.value}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Officer Access</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                Officers can view citizen name, email, phone, location, complaint description, and uploaded complaint images for assigned complaints.
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                Resolution requires a written note. A proof image can be uploaded when the complaint is marked resolved.
              </div>
            </div>
          </div>
        </section>
      </div>
    </PageContainer>
  );
}
