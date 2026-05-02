import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { PageContainer } from '../../components/common/PageContainer';
import { FormField } from '../../components/common/FormField';
import { TextInput } from '../../components/common/TextInput';
import { SelectInput } from '../../components/common/SelectInput';
import { Button } from '../../components/common/Button';
import { userApi } from '../../services/api/userApi';
import { Spinner } from '../../components/common/Spinner';

const DEPARTMENTS = [
  'Water Supply',
  'Electricity',
  'Road Maintenance',
  'Sanitation',
  'Public Safety',
  'Health',
  'Education',
  'Transport',
  'Waste Management',
  'Parks and Recreation',
  'Town Planning',
  'Housing',
  'Fire and Emergency',
  'Public Works',
  'Revenue',
];

const AREAS = [
  'Central Zone',
  'North Zone',
  'South Zone',
  'East Zone',
  'West Zone',
  'North-East Zone',
  'North-West Zone',
  'South-East Zone',
  'South-West Zone',
];

export function ManageOfficersPage() {
  const [officers, setOfficers] = useState([]);
  const [latestInvitation, setLatestInvitation] = useState(null);
  const [selectedDepartmentFilter, setSelectedDepartmentFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      field: '',
      area: '',
    },
  });

  const loadOfficers = async () => {
    try {
      const officerResponse = await userApi.getOfficers();
      setOfficers(officerResponse?.officers ?? []);
    } catch (e) {
      setError(e?.message || 'Failed to load officers');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOfficers();
  }, []);

  const filteredOfficers = selectedDepartmentFilter === 'all'
    ? officers
    : officers.filter((officer) => officer.field === selectedDepartmentFilter);

  const onSubmit = async (values) => {
    setMessage('');
    setError('');
    try {
      const response = await userApi.inviteOfficer(values);
      setLatestInvitation(response?.invitation ?? null);
      setMessage('Officer invitation created successfully. The registration token remains valid for 24 hours.');
      reset();
      await loadOfficers();
    } catch (e) {
      setError(e?.message || 'Failed to invite officer');
    }
  };

  return (
    <PageContainer title="Officer Management" description="Invite officers and view registered officers.">
      <form onSubmit={handleSubmit(onSubmit)} className="gov-surface-card max-w-3xl space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Name" error={errors.name?.message} required>
            <TextInput {...register('name', { required: 'Name is required' })} />
          </FormField>
          <FormField label="Email" error={errors.email?.message} required>
            <TextInput type="email" {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Enter a valid email address',
              },
            })} />
          </FormField>
          <FormField label="Department/Category" error={errors.field?.message} required>
            <SelectInput
              {...register('field', { required: 'Department/category is required' })}
              defaultValue=""
            >
              <option value="" disabled>Select department/category</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </SelectInput>
          </FormField>
          <FormField label="Area" error={errors.area?.message} required>
            <SelectInput
              {...register('area', { required: 'Area is required' })}
              defaultValue=""
            >
              <option value="" disabled>Select area</option>
              {AREAS.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </SelectInput>
          </FormField>
        </div>

        {message ? <p className="text-sm text-emerald-700">{message}</p> : null}
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        {latestInvitation ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-slate-800">
            <p className="font-semibold text-slate-900">Latest officer invitation</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <p><span className="font-medium">Officer:</span> {latestInvitation.name}</p>
              <p><span className="font-medium">Email:</span> {latestInvitation.email}</p>
              <p><span className="font-medium">Department/Category:</span> {latestInvitation.field}</p>
              <p><span className="font-medium">Area:</span> {latestInvitation.area}</p>
              <p><span className="font-medium">Valid Until:</span> {latestInvitation.expiresAt ? new Date(latestInvitation.expiresAt).toLocaleString() : '24 hours from issue time'}</p>
            </div>
            {latestInvitation.debugInvitationToken ? (
              <p className="mt-3 break-all rounded-md border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900">
                Registration Token: {latestInvitation.debugInvitationToken}
              </p>
            ) : (
              <p className="mt-3 text-xs text-slate-600">
                Registration token has been sent to the invited officer email address.
              </p>
            )}
          </div>
        ) : null}

        <Button type="submit" isLoading={isSubmitting}>Send Invitation</Button>
      </form>

      <div className="gov-table-wrap mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <h3 className="text-base font-semibold text-slate-800">All Officers</h3>
          <div className="w-full sm:w-72">
            <SelectInput value={selectedDepartmentFilter} onChange={(event) => setSelectedDepartmentFilter(event.target.value)}>
              <option value="all">All departments</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </SelectInput>
          </div>
        </div>
        {isLoading ? (
          <div className="flex justify-center p-10">
            <Spinner />
          </div>
        ) : filteredOfficers.length === 0 ? (
          <div className="p-8 text-sm text-slate-600">No officers found.</div>
        ) : (
          <table className="min-w-full text-sm">
            <thead className="gov-table-head">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Field</th>
                <th className="px-4 py-3">Area</th>
                <th className="px-4 py-3">Category</th>
              </tr>
            </thead>
            <tbody>
              {filteredOfficers.map((officer) => (
                <tr key={officer.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">{officer.name}</td>
                  <td className="px-4 py-3">{officer.email || '-'}</td>
                  <td className="px-4 py-3">{officer.phone || '-'}</td>
                  <td className="px-4 py-3">{officer.field || '-'}</td>
                  <td className="px-4 py-3">{officer.area || '-'}</td>
                  <td className="px-4 py-3">{officer.category || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </PageContainer>
  );
}
