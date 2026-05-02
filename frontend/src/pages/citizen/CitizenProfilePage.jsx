import { useEffect, useMemo, useState } from 'react';
import { PageContainer } from '../../components/common/PageContainer';
import { FormField } from '../../components/common/FormField';
import { TextInput } from '../../components/common/TextInput';
import { Button } from '../../components/common/Button';
import { Spinner } from '../../components/common/Spinner';
import { userApi } from '../../services/api/userApi';

export function CitizenProfilePage() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [profile, setProfile] = useState(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      try {
        setError('');
        const response = await userApi.getMyProfile();
        if (!isMounted) return;

        const user = response?.user;
        setProfile(user);
        setName(user?.name || '');
        setPhone(user?.phone || '');
        setPreview(user?.profileImage || '');
      } catch (err) {
        if (isMounted) {
          setError(err?.message || 'Failed to fetch profile.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  const basicDetails = useMemo(
    () => [
      { label: 'Email', value: profile?.email || '-' },
      { label: 'Aadhaar Number', value: profile?.aadhaarNumber || '-' },
      { label: 'Role', value: profile?.role || '-' },
      { label: 'Department', value: profile?.field || '-' },
    ],
    [profile]
  );

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];
    setFile(selectedFile || null);
    if (selectedFile) {
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (!name.trim()) {
      setError('Name is required.');
      return;
    }

    const payload = new FormData();
    payload.append('name', name.trim());
    payload.append('phone', phone.trim());
    if (file) {
      payload.append('profileImage', file);
    }

    try {
      setIsSaving(true);
      setError('');
      setMessage('');

      const response = await userApi.updateMyProfile(payload);
      const updatedUser = response?.user;
      setProfile(updatedUser);
      setPreview(updatedUser?.profileImage || preview);
      setMessage('Profile updated successfully.');
    } catch (err) {
      setError(err?.message || 'Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <PageContainer title="My Profile" description="Update your profile picture and basic details.">
        <div className="flex justify-center p-10">
          <Spinner />
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer title="My Profile" description="Update your profile picture and basic details.">
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mx-auto h-36 w-36 overflow-hidden rounded-full border-4 border-amber-300 bg-slate-100">
            {preview ? (
              <img src={preview} alt="Profile" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-4xl text-slate-500">
                {(profile?.name || 'U').slice(0, 1).toUpperCase()}
              </div>
            )}
          </div>
          <p className="mt-4 text-center text-lg font-semibold text-sky-900">{profile?.name || 'User'}</p>
          <p className="text-center text-sm text-slate-500">{profile?.email || '-'}</p>

          <div className="mt-5 space-y-2">
            {basicDetails.map((item) => (
              <div key={item.label} className="rounded-md bg-slate-50 px-3 py-2 text-sm">
                <p className="text-xs font-semibold uppercase text-slate-500">{item.label}</p>
                <p className="mt-0.5 text-slate-800">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={handleSave} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Full Name" required>
              <TextInput value={name} onChange={(event) => setName(event.target.value)} />
            </FormField>

            <FormField label="Phone Number">
              <TextInput value={phone} onChange={(event) => setPhone(event.target.value)} />
            </FormField>

            <FormField label="Profile Image (JPG/PNG)">
              <input
                type="file"
                accept="image/png,image/jpeg"
                onChange={handleFileChange}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700"
              />
            </FormField>
          </div>

          {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
          {message ? <p className="mt-2 text-sm text-emerald-700">{message}</p> : null}

          <div className="mt-4">
            <Button type="submit" isLoading={isSaving}>
              Save Profile
            </Button>
          </div>
        </form>
      </div>
    </PageContainer>
  );
}
