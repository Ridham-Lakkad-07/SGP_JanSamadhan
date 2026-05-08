import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { PageContainer } from '../../components/common/PageContainer';
import { FormField } from '../../components/common/FormField';
import { TextInput } from '../../components/common/TextInput';
import { SelectInput } from '../../components/common/SelectInput';
import { userApi } from '../../services/api/userApi';
import { Button } from '../../components/common/Button';
import { complaintApi } from '../../services/api/complaintApi';
import { Spinner } from '../../components/common/Spinner';
import { formatCategoryLabel } from '../../constants/serviceOptions';

export function AssignComplaintPage() {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [officerError, setOfficerError] = useState('');
  const [isOfficerLoading, setIsOfficerLoading] = useState(true);

  const [officers, setOfficers] = useState([]);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { complaintId: '', officerId: '' },
  });

  useEffect(() => {
    async function fetchOfficers() {
      try {
        setOfficerError('');
        setIsOfficerLoading(true);
        const res = await userApi.getOfficers();
        const officerItems = Array.isArray(res?.officers) ? res.officers : [];
        setOfficers(officerItems);
      } catch (e) {
        setOfficers([]);
        setOfficerError(e?.message || 'Failed to load officers list.');
      } finally {
        setIsOfficerLoading(false);
      }
    }
    fetchOfficers();
  }, []);

  const onSubmit = async (values) => {
    try {
      setError('');
      setMessage('');
      await complaintApi.assignComplaint({
        complaintId: values.complaintId,
        officerId: values.officerId,
      });
      setMessage('Complaint assigned successfully.');
      reset();
    } catch (e) {
      setError(e?.message || 'Failed to assign complaint.');
    }
  };

  return (
    <PageContainer title="Assign Complaint" description="Assign a complaint to a field officer using the complaint reference or numeric ID.">
      <form onSubmit={handleSubmit(onSubmit)} className="gov-surface-card max-w-2xl space-y-4">
        <FormField label="Complaint Reference / ID" error={errors.complaintId?.message} required>
          <TextInput placeholder="Example: SGP-2026-000001" {...register('complaintId', { required: 'Complaint reference or ID is required' })} />
        </FormField>
        <FormField label="Officer" error={errors.officerId?.message} required>
          <SelectInput {...register('officerId', { required: 'Officer is required' })} disabled={isOfficerLoading || officers.length === 0}>
            <option value="">Select officer</option>
            {officers.map((officer) => (
              <option key={officer.id} value={officer.id}>
                {officer.name} ({formatCategoryLabel(officer.category || officer.field, 'All categories')}) - {officer.area || 'All areas'} - {officer.email || officer.phone || 'No contact'}
              </option>
            ))}
          </SelectInput>
        </FormField>
        {officerError ? <p className="text-sm text-red-600">{officerError}</p> : null}
        {message ? <p className="text-sm text-emerald-700">{message}</p> : null}
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <Button type="submit" isLoading={isSubmitting}>
          Assign
        </Button>
      </form>

      <div className="gov-table-wrap mt-6">
        <h3 className="px-4 py-3 text-base font-semibold text-slate-800">All Officers</h3>
        {isOfficerLoading ? (
          <div className="flex justify-center p-10">
            <Spinner />
          </div>
        ) : officers.length === 0 ? (
          <div className="p-8 text-sm text-slate-600">No officers available.</div>
        ) : (
          <table className="min-w-full text-sm">
            <thead className="gov-table-head">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Field</th>
                <th className="px-4 py-3">Area</th>
              </tr>
            </thead>
            <tbody>
              {officers.map((officer) => (
                <tr key={officer.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">{officer.name}</td>
                  <td className="px-4 py-3">{officer.email || '-'}</td>
                  <td className="px-4 py-3">{officer.phone || '-'}</td>
                  <td className="px-4 py-3">{formatCategoryLabel(officer.category || officer.field, 'All categories')}</td>
                  <td className="px-4 py-3">{officer.area || 'All areas'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </PageContainer>
  );
}
