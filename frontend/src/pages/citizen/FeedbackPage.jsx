import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { PageContainer } from '../../components/common/PageContainer';
import { FormField } from '../../components/common/FormField';
import { TextInput } from '../../components/common/TextInput';
import { Button } from '../../components/common/Button';
import { Spinner } from '../../components/common/Spinner';
import { ImagePreviewModal } from '../../components/common/ImagePreviewModal';
import { complaintApi } from '../../services/api/complaintApi';
import { resolveAssetUrl } from '../../utils/assetUrl';

export function FeedbackPage() {
  const [message, setMessage] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [complaints, setComplaints] = useState([]);
  const [isLoadingComplaints, setIsLoadingComplaints] = useState(true);
  const [complaintsError, setComplaintsError] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      complaintId: '',
      rating: '5',
      comments: '',
    },
  });
  const selectedRating = watch('rating');

  useEffect(() => {
    let mounted = true;
    const loadComplaints = async () => {
      try {
        setComplaintsError('');
        const response = await complaintApi.getMyComplaints();
        if (!mounted) return;
        setComplaints(response?.items ?? []);
      } catch (err) {
        if (mounted) {
          setComplaintsError(err?.message || 'Failed to load resolved complaints.');
        }
      } finally {
        if (mounted) {
          setIsLoadingComplaints(false);
        }
      }
    };

    loadComplaints();
    return () => {
      mounted = false;
    };
  }, []);

  const resolvedComplaints = useMemo(
    () => complaints.filter((complaint) => complaint.status === 'resolved'),
    [complaints]
  );

  const onSubmit = async (values) => {
    try {
      setSubmitError('');
      setMessage('');
      await complaintApi.submitFeedback(values);
      setMessage('Thank you. Your grievance resolution feedback has been recorded.');
      reset({ complaintId: '', rating: '5', comments: '' });
    } catch (error) {
      setSubmitError(error?.message || 'Unable to submit feedback right now. Please try again.');
    }
  };

  return (
    <PageContainer title="Resolution Feedback" description="Share your feedback after grievance resolution.">
      <div className="grid gap-6 lg:grid-cols-[1.05fr_1.4fr]">
        <aside className="gov-surface-card p-5">
          <h3 className="text-lg font-semibold text-slate-900">Before You Submit</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>Use the exact complaint ID from your dashboard.</li>
            <li>Give an honest rating from 1 (poor) to 5 (excellent).</li>
            <li>Feedback can be submitted once the complaint status is marked as resolved.</li>
          </ul>
          <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            Current Rating: <span className="font-semibold">{selectedRating}/5</span>
          </div>

          <div className="mt-5 rounded-lg border border-slate-200 bg-white p-3">
            <p className="text-sm font-semibold text-slate-900">Resolved Complaints</p>
            {isLoadingComplaints ? (
              <div className="flex justify-center py-4">
                <Spinner size="sm" />
              </div>
            ) : complaintsError ? (
              <p className="mt-2 text-sm text-red-600">{complaintsError}</p>
            ) : resolvedComplaints.length === 0 ? (
              <p className="mt-2 text-sm text-slate-600">No resolved complaints are ready for feedback.</p>
            ) : (
              <div className="mt-3 space-y-3">
                {resolvedComplaints.map((complaint) => (
                  <article key={complaint.id} className="rounded-md border border-emerald-100 bg-emerald-50 p-3 text-sm">
                    <p className="font-semibold text-emerald-900">{complaint.referenceId || complaint.id}</p>
                    <p className="mt-1 text-emerald-900">{complaint.resolutionNote || 'Resolution note not provided.'}</p>
                    {complaint.resolutionImageUrl ? (
                      <button
                        type="button"
                        onClick={() => setSelectedImage(resolveAssetUrl(complaint.resolutionImageUrl))}
                        className="mt-2 text-xs font-semibold text-sky-700 hover:text-sky-900"
                      >
                        View resolution proof
                      </button>
                    ) : null}
                  </article>
                ))}
              </div>
            )}
          </div>
        </aside>

        <form onSubmit={handleSubmit(onSubmit)} className="gov-surface-card space-y-4 p-5">
          <FormField label="Complaint ID" error={errors.complaintId?.message} required>
            <TextInput
              placeholder="Example: 1024"
              {...register('complaintId', { required: 'Complaint ID is required' })}
            />
          </FormField>

          <FormField label="Service Rating" error={errors.rating?.message} required>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((value) => (
                <label
                  key={value}
                  className={`cursor-pointer rounded-lg border px-2 py-2 text-center text-sm font-semibold transition ${
                    String(value) === String(selectedRating)
                      ? 'border-sky-700 bg-sky-700 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <input
                    type="radio"
                    value={value}
                    className="sr-only"
                    {...register('rating', { required: 'Rating is required' })}
                  />
                  {value}
                </label>
              ))}
            </div>
          </FormField>

          <FormField label="Comments" error={errors.comments?.message} required>
            <textarea
              rows={5}
              placeholder="Share your feedback about resolution quality, communication, and response time"
              className="w-full rounded-lg border border-sky-100 px-3 py-2.5 text-sm focus:border-sky-700 focus:outline-none focus:ring-2 focus:ring-amber-100"
              {...register('comments', {
                required: 'Comments are required',
                minLength: { value: 10, message: 'Please enter at least 10 characters' },
              })}
            />
          </FormField>

          {message ? <p className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{message}</p> : null}
          {submitError ? <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">{submitError}</p> : null}

          <Button type="submit" isLoading={isSubmitting}>
            Submit Feedback
          </Button>
        </form>
      </div>

      <ImagePreviewModal
        imageUrl={selectedImage}
        altText="Resolution proof"
        onClose={() => setSelectedImage(null)}
      />
    </PageContainer>
  );
}
