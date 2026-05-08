export const COMPLAINT_CATEGORIES = [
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

export const SERVICE_AREAS = [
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

export const LEGACY_CATEGORY_LABELS = {
  'water-supply': 'Water Supply',
  electricity: 'Electricity',
  'road-maintenance': 'Road Maintenance',
  sanitation: 'Sanitation',
  'public-safety': 'Public Safety',
};

export const formatCategoryLabel = (value, fallback = '-') => LEGACY_CATEGORY_LABELS[value] || value || fallback;
