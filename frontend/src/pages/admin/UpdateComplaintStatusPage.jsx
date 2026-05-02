import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { PageContainer } from '../../components/common/PageContainer';
import { FormField } from '../../components/common/FormField';
import { TextInput } from '../../components/common/TextInput';
import { TextArea } from '../../components/common/TextArea';
import { SelectInput } from '../../components/common/SelectInput';
import { Button } from '../../components/common/Button';
import { complaintApi } from '../../services/api/complaintApi';

const statusOptions = [
  { value: 'accepted', label: 'Accepted', note: 'Complaint is valid and approved for processing.', tone: 'bg-emerald-50 border-emerald-200 text-emerald-800' },
  { value: 'assigned', label: 'Assigned', note: 'Complaint has been assigned to an officer.', tone: 'bg-blue-50 border-blue-200 text-blue-800' },
  { value: 'in-progress', label: 'In Progress', note: 'Work has started and is currently ongoing.', tone: 'bg-amber-50 border-amber-200 text-amber-800' },
  { value: 'resolved', label: 'Resolved', note: 'Issue has been fixed and closed from admin side.', tone: 'bg-emerald-50 border-emerald-200 text-emerald-800' },
  { value: 'rejected', label: 'Rejected', note: 'Complaint is rejected with a mandatory reason.', tone: 'bg-rose-50 border-rose-200 text-rose-800' },
];

export function UpdateComplaintStatusPage() {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { complaintId: '', status: '', reason: '' },
  });
  const selectedStatus = watch('status');

  const onSubmit = async (values) => {
    try {
      setMessage('');
      setError('');

      const payload = {
        complaintId: values.complaintId,
        status: values.status,
        ...(values.status === 'rejected' ? { reason: values.reason } : {}),
      };

      await complaintApi.updateComplaintStatus(payload);
      setMessage('Complaint status updated successfully.');
      reset({ complaintId: '', status: '', reason: '' });
    } catch (err) {
      setError(err?.message || 'Failed to update complaint status.');
    }
  };

  return (
    <PageContainer title="Update Complaint Status" description="Update current progress of complaint resolution.">
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1.5fr]">
        <section className="gov-surface-card p-5">
          <h3 className="text-lg font-semibold text-slate-900">Status Guide</h3>
          <p className="mt-1 text-sm text-slate-600">Choose the most accurate status before updating.</p>
          <div className="mt-4 space-y-3">
            {statusOptions.map((status) => (
              <article key={status.value} className={`rounded-lg border px-3 py-2.5 ${status.tone}`}>
                <p className="text-sm font-semibold">{status.label}</p>
                <p className="mt-0.5 text-xs">{status.note}</p>
              </article>
            ))}
          </div>
        </section>

        <form onSubmit={handleSubmit(onSubmit)} className="gov-surface-card space-y-4 p-5">
          <FormField label="Complaint Reference / ID" error={errors.complaintId?.message} required>
            <TextInput placeholder="Enter complaint reference or ID" {...register('complaintId', { required: 'Complaint reference or ID is required' })} />
          </FormField>

          <FormField label="Status" error={errors.status?.message} required>
            <SelectInput {...register('status', { required: 'Please select a status' })}>
              <option value="">Select status</option>
              {statusOptions.map((status) => (
                <option key={status.value} value={status.value}>{status.label}</option>
              ))}
            </SelectInput>
          </FormField>

          {selectedStatus === 'rejected' ? (
            <FormField label="Rejection Reason" error={errors.reason?.message} required>
              <TextArea
                rows={5}
                placeholder="Clearly explain why this complaint is being rejected"
                {...register('reason', {
                  validate: (value) => {
                    if (selectedStatus !== 'rejected') {
                      return true;
                    }

                    return value?.trim() ? true : 'Rejection reason is required';
                  },
                })}
              />
            </FormField>
          ) : null}

          {message ? <p className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{message}</p> : null}
          {error ? <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}

          <div className="flex items-center gap-3">
            <Button type="submit" isLoading={isSubmitting}>
              Update Status
            </Button>
            <button
              type="button"
              onClick={() => reset({ complaintId: '', status: '', reason: '' })}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Reset
            </button>
          </div>
        </form>
      </div>
    </PageContainer>
  );
}
