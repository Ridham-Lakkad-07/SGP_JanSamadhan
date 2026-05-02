import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { geocodeAddress, reverseGeocode } from '../../utils/reverseGeocode';
import { useForm } from 'react-hook-form';
import { PageContainer } from '../../components/common/PageContainer';
import { FormField } from '../../components/common/FormField';
import { TextInput } from '../../components/common/TextInput';
import { SelectInput } from '../../components/common/SelectInput';
import { Button } from '../../components/common/Button';
import { complaintApi } from '../../services/api/complaintApi';
import { ROUTES } from '../../constants/routes';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const DEFAULT_MAP_CENTER = [22.5726, 88.3639];

function getGeoErrorMessage(error) {
  if (!error) return 'Unable to fetch location.';

  switch (error.code) {
    case 1:
      return 'Location permission denied. Please allow location access and try again.';
    case 2:
      return 'Location information is unavailable. Please try again after a moment.';
    case 3:
      return 'Location request timed out. Please try again.';
    default:
      return 'Unable to fetch location.';
  }
}

export function RegisterComplaintPage() {
  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [selectedFileName, setSelectedFileName] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      category: '',
      area: '',
      description: '',
      location: '',
      priority: 'medium',
      image: null,
    },
  });

  const [selectedLocation, setSelectedLocation] = useState(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState('');

  const getCurrentPosition = () =>
    new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported.'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        resolve,
        reject,
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0,
        }
      );
    });

  const updateLocationFromCoordinates = async (latitude, longitude) => {
    const lat = Number(latitude);
    const lng = Number(longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      throw new Error('Invalid location coordinates');
    }

    setSelectedLocation({ lat, lng });
    try {
      const result = await reverseGeocode(lat, lng);
      const label = String(result?.displayName || '').trim() || `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
      const preciseLocation = `${label} (${lat.toFixed(6)}, ${lng.toFixed(6)})`;
      setValue('location', preciseLocation, { shouldValidate: true, shouldDirty: true });
      setGeoError('');
    } catch {
      const fallback = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
      setValue('location', fallback, { shouldValidate: true, shouldDirty: true });
      setGeoError('Address lookup failed, but coordinates were captured.');
    }
  };

  async function onSubmit(values) {
    try {
      setSubmitError('');
      setSuccessMessage('');
      setGeoError('');

      let preciseCoordinates = selectedLocation;
      let normalizedLocation = String(values.location || '').trim();

      if (!preciseCoordinates) {
        const matchedLocation = await geocodeAddress(normalizedLocation);
        preciseCoordinates = {
          lat: matchedLocation.latitude,
          lng: matchedLocation.longitude,
        };
        normalizedLocation = `${matchedLocation.displayName} (${matchedLocation.latitude.toFixed(6)}, ${matchedLocation.longitude.toFixed(6)})`;
        setSelectedLocation(preciseCoordinates);
        setValue('location', normalizedLocation, { shouldValidate: true, shouldDirty: true });
      }

      if (!preciseCoordinates) {
        throw new Error('Please select location from map or Use My Location.');
      }

      const formData = new FormData();
      formData.append('category', values.category);
      formData.append('area', values.area);
      formData.append('description', values.description);
      formData.append('location', normalizedLocation);
      formData.append('latitude', preciseCoordinates.lat);
      formData.append('longitude', preciseCoordinates.lng);
      formData.append('priority', values.priority);

      if (values.image?.[0]) {
        formData.append('image', values.image[0]);
      }

      const response = await complaintApi.createComplaint(formData);
      const complaintId = response?.complaint?.id;

      const message = complaintId
        ? `Complaint registered successfully. Complaint ID: ${complaintId}`
        : 'Complaint submitted successfully.';
      setSuccessMessage(message);
      window.alert(message);
      setSelectedFileName('');
      reset({
        category: '',
        area: '',
        description: '',
        location: '',
        priority: 'medium',
        image: null,
      });
      setSelectedLocation(null);
      navigate(ROUTES.CITIZEN_LANDING);
    } catch (error) {
      const message = error?.message || 'Failed to submit complaint. Please try again.';
      setSubmitError(message);
      window.alert(message);
    }
  }

  function LocationPicker({ onSelect, currentLocation }) {
    useMapEvents({
      click(e) {
        onSelect(e.latlng);
      },
    });
    return currentLocation ? <Marker position={currentLocation} /> : null;
  }

  function RecenterOnSelection({ position }) {
    const map = useMap();

    useEffect(() => {
      if (position) {
        map.setView(position, Math.max(map.getZoom(), 15));
      }
    }, [map, position]);

    return null;
  }

  return (
    <PageContainer
      title="Register Complaint"
      description="Submit complete complaint details so the department can process your issue quickly."
    >
      <div className="flex justify-center items-start w-full mt-8">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="gov-surface-card space-y-8 p-14 text-lg md:text-xl shadow-2xl rounded-3xl border border-sky-200 bg-white w-full max-w-2xl"
        >
          <FormField label="Complaint Category" error={errors.category?.message} required>
            <SelectInput
              className="text-lg py-2 px-3 rounded-lg border border-sky-200 focus:border-amber-400"
              {...register('category', {
                required: 'Please select a category',
              })}
            >
              <option value="">Select category</option>
              <option value="water-supply">Water Supply</option>
              <option value="electricity">Electricity</option>
              <option value="road-maintenance">Road Maintenance</option>
              <option value="sanitation">Sanitation</option>
              <option value="public-safety">Public Safety</option>
            </SelectInput>
          </FormField>

          <FormField label="Area" error={errors.area?.message} required>
            <SelectInput
              className="text-lg py-2 px-3 rounded-lg border border-sky-200 focus:border-amber-400"
              {...register('area', {
                required: 'Please select an area',
              })}
            >
              <option value="">Select area</option>
              <option value="North Zone">North Zone</option>
              <option value="South Zone">South Zone</option>
              <option value="East Zone">East Zone</option>
              <option value="West Zone">West Zone</option>
              <option value="Central Zone">Central Zone</option>
            </SelectInput>
          </FormField>

          <FormField label="Complaint Description" error={errors.description?.message} required>
            <textarea
              rows={6}
              className="w-full rounded-xl border border-sky-200 bg-white px-4 py-3 text-lg shadow-md outline-none transition placeholder:text-slate-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
              placeholder="Describe the issue with key details"
              {...register('description', {
                required: 'Description is required',
                minLength: { value: 20, message: 'Description should be at least 20 characters' },
              })}
            />
          </FormField>

          <FormField label="Location" error={errors.location?.message} required>
            <div className="flex gap-3 items-center">
              <TextInput
                className="text-lg py-2 px-3 rounded-lg border border-sky-200 focus:border-amber-400 flex-1"
                placeholder="Enter location or landmark"
                {...register('location', {
                  required: 'Location is required',
                })}
              />
              <Button
                type="button"
                className="bg-gradient-to-r from-amber-400 to-amber-500 text-sky-900 font-bold px-6 py-2 rounded-xl shadow hover:bg-amber-400 transition-all text-lg"
                onClick={async () => {
                  try {
                    setGeoLoading(true);
                    setGeoError('');
                    const pos = await getCurrentPosition();
                    const { latitude, longitude } = pos.coords;
                    await updateLocationFromCoordinates(latitude, longitude);
                  } catch (error) {
                    const message = error?.code ? getGeoErrorMessage(error) : (error?.message || 'Unable to fetch location.');
                    setGeoError(message);
                  } finally {
                    setGeoLoading(false);
                  }
                }}
                disabled={geoLoading}
              >
                {geoLoading ? 'Locating...' : 'Use My Location'}
              </Button>
            </div>
            {geoError && <div className="text-xs text-red-500 mt-2">{geoError}</div>}
          </FormField>

          <FormField
            label="Upload Image (Optional)"
            error={errors.image?.message}
          >
            <label className="flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-amber-300 bg-sky-50 px-6 py-6 text-center text-lg text-slate-700 hover:border-amber-400 hover:bg-amber-50 transition-all">
              <span className="font-medium text-sky-900">Click to upload complaint image</span>
              <span className="mt-1 text-xs">PNG, JPG up to 5MB</span>
              {selectedFileName ? <span className="mt-2 text-xs text-sky-800">{selectedFileName}</span> : null}
              <input
                type="file"
                accept="image/png,image/jpeg"
                className="hidden"
                {...register('image', {
                  validate: (files) => {
                    if (!files || files.length === 0) return true;
                    if (files[0].size > 5 * 1024 * 1024) {
                      return 'Image size must be under 5MB';
                    }
                    return true;
                  },
                  onChange: (event) => {
                    const file = event.target.files?.[0];
                    setSelectedFileName(file ? file.name : '');
                  },
                })}
              />
            </label>
          </FormField>

          <FormField label="Select Location on Map" required>
            <div className="w-full" style={{ height: '520px', marginBottom: '1rem', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 2px 16px rgba(0,0,0,0.10)' }}>
              <MapContainer
                center={selectedLocation || DEFAULT_MAP_CENTER}
                zoom={selectedLocation ? 15 : 13}
                style={{ height: '100%', width: '100%' }}
                className="rounded-2xl border border-sky-200"
              >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <RecenterOnSelection position={selectedLocation} />
                <LocationPicker
                  onSelect={async (latlng) => {
                    await updateLocationFromCoordinates(latlng.lat, latlng.lng);
                  }}
                  currentLocation={selectedLocation}
                />
              </MapContainer>
            </div>
            {!selectedLocation ? (
              <p className="mt-2 text-xs text-amber-700">Tip: Select exact point on map or click Use My Location for best location accuracy.</p>
            ) : null}
          </FormField>

          <div className="flex justify-end mt-8">
            <Button
              type="submit"
              className="bg-gradient-to-r from-amber-400 to-amber-500 text-sky-900 font-bold px-8 py-3 rounded-xl shadow hover:bg-amber-400 transition-all text-xl"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Complaint'}
            </Button>
          </div>

          {successMessage ? <p className="text-sm text-emerald-700">{successMessage}</p> : null}
          {submitError ? <p className="text-sm text-red-600">{submitError}</p> : null}
        </form>
      </div>
    </PageContainer>
  );
}